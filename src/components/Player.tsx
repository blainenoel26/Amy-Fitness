"use client";

import { useRouter } from "next/navigation";
import MotionDemo from "@/components/Motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { EXERCISES, canDo, gearText, videoUrl, type Exercise } from "@/lib/exercises";
import { SWITCH_SECONDS, buildSteps, estimateMinutes, getDay, weekInfo, workSeconds, type SessionLength, type SetStep, type Step } from "@/lib/program";
import { convert, fmt, stepWeight, suggest } from "@/lib/progression";
import { currentWeek, lastSetsFor, saveSession, updateSettings, useStore, uuid, type Feel, type SetLog } from "@/lib/store";

interface Entry {
  exerciseId: string;
  reps: number | null;
  weight: number | null;
  seconds: number | null;
}

interface Active {
  id: string;
  dayId: string;
  week: number;
  length: SessionLength;
  startedAt: number;
  idx: number;
  entries: Record<string, Entry>;
  swaps: Record<string, string>;
  order?: string[]; // station letters, once something is moved to later
  feel: Record<string, Feel["v"]>;
}

const K_ACTIVE = "amy.active";
const GET_READY = 10; // seconds before a set that doesn't follow a rest

function loadActive(dayId: string): Active | null {
  try {
    const a = JSON.parse(localStorage.getItem(K_ACTIVE) ?? "null") as Active | null;
    return a && a.dayId === dayId ? a : null;
  } catch {
    return null;
  }
}

// ---------- audio + haptics ----------
let audio: AudioContext | null = null;
function unlockAudio() {
  try {
    audio ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (audio.state === "suspended") void audio.resume();
  } catch {
    /* no audio */
  }
}
function beep(times = 1, freq = 880, dur = 0.2, gain = 0.4) {
  try {
    navigator.vibrate?.(times > 1 ? [200, 100, 200, 100, 300] : Math.round(dur * 1000));
    if (!audio) return;
    for (let i = 0; i < times; i++) {
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.frequency.value = freq;
      o.connect(g);
      g.connect(audio.destination);
      const t = audio.currentTime + i * 0.28;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.start(t);
      o.stop(t + dur + 0.02);
    }
  } catch {
    /* ignore */
  }
}

function useWakeLock() {
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    const req = async () => {
      try {
        const wl = (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } }).wakeLock;
        if (wl && document.visibilityState === "visible") lock = await wl.request("screen");
      } catch {
        /* not supported */
      }
    };
    void req();
    const onVis = () => void req();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      void lock?.release();
    };
  }, []);
}

function clock(sec: number) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// ---------- one shared timer for ready / work / rest ----------
type Phase = "idle" | "ready" | "work" | "rest";

function useTimer(onDone: (phase: Phase) => void) {
  const [endAt, setEndAt] = useState<number | null>(null);
  const [pausedLeft, setPausedLeft] = useState<number | null>(null);
  const [total, setTotal] = useState(0);
  const [now, setNow] = useState(Date.now());
  const phaseRef = useRef<Phase>("idle");
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    if (endAt == null) return;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= endAt) {
        setEndAt(null);
        done.current(phaseRef.current);
      }
    }, 200);
    return () => clearInterval(t);
  }, [endAt]);

  return {
    left: pausedLeft ?? (endAt == null ? 0 : Math.max(0, (endAt - now) / 1000)),
    total,
    running: endAt != null,
    paused: pausedLeft != null,
    start(sec: number, phase: Phase) {
      phaseRef.current = phase;
      const n = Date.now();
      setNow(n);
      setTotal(sec);
      setPausedLeft(null);
      setEndAt(n + sec * 1000);
    },
    pause() {
      if (endAt == null) return;
      setPausedLeft(Math.max(0, (endAt - Date.now()) / 1000));
      setEndAt(null);
    },
    resume() {
      if (pausedLeft == null) return;
      const n = Date.now();
      setNow(n);
      setEndAt(n + pausedLeft * 1000);
      setPausedLeft(null);
    },
    add(sec: number) {
      if (endAt != null) setEndAt(endAt + sec * 1000);
      else if (pausedLeft != null) setPausedLeft(pausedLeft + sec);
      setTotal((t) => t + sec);
    },
    stop() {
      setEndAt(null);
      setPausedLeft(null);
    },
  };
}

export default function Player({ dayId }: { dayId: string }) {
  const router = useRouter();
  const store = useStore();
  const { settings, sessions } = store;
  const auto = settings.autoAdvance;
  const day = getDay(dayId)!;
  useWakeLock();

  const [active, setActive] = useState<Active | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [showHow, setShowHow] = useState(false);
  const [showSwap, setShowSwap] = useState(false);
  const [showBusy, setShowBusy] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  // Start or resume
  useEffect(() => {
    if (!store.loaded || active) return;
    const resumed = loadActive(dayId);
    setActive(
      resumed ?? {
        id: uuid(),
        dayId,
        week: currentWeek(sessions, settings),
        length: settings.length,
        startedAt: Date.now(),
        idx: 0,
        entries: {},
        swaps: {},
        feel: {},
      },
    );
  }, [store.loaded, active, dayId, sessions, settings]);

  useEffect(() => {
    if (active) localStorage.setItem(K_ACTIVE, JSON.stringify(active));
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const tick = () => setElapsed((Date.now() - active.startedAt) / 1000);
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [active]);

  const info = weekInfo(active?.week ?? 1);
  const length = active?.length ?? 45;
  const steps = useMemo(
    () => buildSteps(day, info, { length, equipment: settings.equipment, swaps: active?.swaps, order: active?.order }),
    [day, info.week, info.cycle, length, settings.equipment, active?.swaps, active?.order], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const idx = active?.idx ?? 0;
  const step: Step | undefined = steps[idx];

  // ---------- current-set form values ----------
  const [weight, setWeight] = useState<string>("");
  const [reps, setReps] = useState<number>(0);

  const setStep = step?.kind === "set" ? step : null;
  const ex = setStep?.ex ?? null;
  const last = ex ? lastSetsFor(sessions, ex.id) : null;
  const sug = ex && setStep ? suggest(ex, last, settings.feel[ex.id], setStep.repRange, settings.unit, setStep.deload) : null;

  useEffect(() => {
    if (!setStep || !ex || !active) return;
    const existing = active.entries[setStep.key];
    const prevKey = Object.keys(active.entries)
      .reverse()
      .find((k) => active.entries[k].exerciseId === ex.id);
    const prev = prevKey ? active.entries[prevKey] : null;
    const w = existing?.weight ?? prev?.weight ?? sug?.weight ?? null;
    setWeight(w == null ? "" : fmt(w));
    const fallbackReps = setStep.repRange ? setStep.repRange[1] : parseInt(setStep.target) || 10;
    setReps(existing?.reps ?? prev?.reps ?? fallbackReps);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, ex?.id, active?.id]);

  // ---------- flow control ----------
  const timer = useTimer((p) => handlers.current[p]?.());

  const resetUi = () => {
    setShowHow(false);
    setShowSwap(false);
    setShowBusy(false);
  };

  const startWork = (i: number) => {
    const st = steps[i];
    if (!st || st.kind === "plan") return;
    const secs = st.kind === "warmup" ? st.move.seconds : workSeconds(st, settings.pace);
    setPhase("work");
    timer.start(secs, "work");
    beep(1, 990, 0.15);
  };

  // Move to step i. `flowing` = we're in the automatic flow (after a rest or warm-up move).
  const enter = (i: number, flowing: boolean) => {
    const target = Math.max(0, Math.min(steps.length, i));
    timer.stop();
    resetUi();
    setActive((a) => (a ? { ...a, idx: target } : a));
    const st = steps[target];
    if (!st) {
      setPhase("idle");
      return;
    }
    // A new station always waits for a tap: she has to walk over and set up.
    if (!auto || !flowing || st.kind === "plan" || (st.kind === "set" && st.opens)) {
      setPhase("idle");
      return;
    }
    if (st.kind === "warmup") startWork(target);
    else if (steps[target - 1]?.kind === "set" && phase === "rest") startWork(target);
    else {
      setPhase("ready");
      timer.start(GET_READY, "ready");
    }
  };

  const commit = () => {
    if (!setStep || !ex) return;
    const w = parseFloat(weight);
    const timed = setStep.seconds != null;
    const entry: Entry = {
      exerciseId: ex.id,
      reps: timed ? null : reps,
      weight: ex.weighted && !Number.isNaN(w) ? w : null,
      seconds: timed ? setStep.seconds : null,
    };
    setActive((a) => (a ? { ...a, entries: { ...a.entries, [setStep.key]: entry } } : a));
  };

  const finishWork = () => {
    timer.stop();
    if (!step) return;
    if (step.kind === "plan") return;
    if (step.kind === "warmup") {
      beep(1, 660);
      enter(idx + 1, auto);
      return;
    }
    commit();
    beep(2, 660);
    if (idx + 1 >= steps.length) {
      enter(steps.length, false);
      return;
    }
    setPhase("rest");
    timer.start(step.rest, "rest");
  };

  const finishRest = () => {
    commit(); // pick up any edits made while resting
    beep(1, 990, 0.3);
    enter(idx + 1, true);
  };

  // Called when the user taps Start / Resume from idle.
  const begin = () => {
    unlockAudio();
    if (!step) return;
    if (step.kind === "plan") {
      enter(idx + 1, false);
      if (auto) startWork(idx + 1);
    } else if (step.kind === "warmup" || !auto) startWork(idx);
    else {
      setPhase("ready");
      timer.start(GET_READY, "ready");
    }
  };

  const handlers = useRef<Partial<Record<Phase, () => void>>>({});
  handlers.current = {
    ready: () => startWork(idx),
    work: finishWork,
    rest: finishRest,
  };

  // 3-2-1 countdown ticks and the side-switch cue
  const lastTick = useRef<number | null>(null);
  useEffect(() => {
    if (!timer.running) return;
    const sec = Math.ceil(timer.left);
    if (sec === lastTick.current) return;
    lastTick.current = sec;
    if ((phase === "ready" || phase === "rest") && sec >= 1 && sec <= 3) beep(1, 660, 0.08);
    // heads-up that the current timer is about to end
    if (sec === 10 && timer.total > 15 && phase !== "ready") beep(2, 1250, 0.1, 0.48); // 20% louder than other cues
    if (phase === "work" && ex?.perSide && setStep) {
      const side = (timer.total - SWITCH_SECONDS) / 2;
      const el = timer.total - timer.left;
      if (Math.abs(el - side) < 0.6) beep(2, 520, 0.12);
    }
  }, [timer.left, timer.running, timer.total, phase, ex?.perSide, setStep]);

  if (!active || !store.loaded) return <div className="screen center muted">Loading…</div>;

  const progress = Math.min(1, idx / steps.length);
  const remainingMin = estimateMinutes(steps.slice(idx), settings.pace);
  const exit = () => {
    timer.stop();
    router.push("/");
  };

  // One tap after an exercise decides its next weight.
  const feelCard = (e: Exercise) => (
    <div className="card feature">
      <b>How did {e.name} feel?</b>
      <div className="feel">
        {(
          [
            ["easy", "Easy"],
            ["right", "Just right"],
            ["hard", "Too hard"],
          ] as const
        ).map(([v, label]) => (
          <button
            key={v}
            className={active.feel[e.id] === v ? "on" : ""}
            aria-pressed={active.feel[e.id] === v}
            onClick={() => setActive((a) => (a ? { ...a, feel: { ...a.feel, [e.id]: v } } : a))}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="small muted">This picks your weight for next time.</div>
    </div>
  );

  // ---------- finished ----------
  if (!step) {
    const entries = Object.values(active.entries);
    const finalSet = steps.filter((x): x is SetStep => x.kind === "set").at(-1);
    const wentUp = [...new Set(entries.map((e) => e.exerciseId))].filter((id) => {
      const best = Math.max(...entries.filter((e) => e.exerciseId === id).map((e) => e.weight ?? 0));
      const prev = lastSetsFor(sessions, id);
      return prev && best > Math.max(...prev.sets.map((x) => convert(x.weight ?? 0, prev.unit, settings.unit))) + 0.1;
    });
    const finish = () => {
      const sets: SetLog[] = steps
        .filter((s): s is SetStep => s.kind === "set" && !!active.entries[s.key])
        .map((s) => {
          const e = active.entries[s.key];
          return { exerciseId: e.exerciseId, setIndex: s.set, reps: e.reps, weight: e.weight, seconds: e.seconds };
        });
      saveSession({
        id: active.id,
        dayId,
        week: active.week,
        startedAt: new Date(active.startedAt).toISOString(),
        completedAt: new Date().toISOString(),
        durationSec: Math.round((Date.now() - active.startedAt) / 1000),
        unit: settings.unit,
        sets,
      });
      // Remember how each exercise felt; that decides the next weight.
      if (!info.deload) {
        const feel = { ...settings.feel };
        for (const id of new Set(entries.map((e) => e.exerciseId))) {
          const v = active.feel[id];
          if (!v) delete feel[id];
          else feel[id] = { v, streak: v === "right" && feel[id]?.v === "right" && !wentUp.includes(id) ? feel[id].streak + 1 : 1 };
        }
        updateSettings({ feel });
      }
      localStorage.removeItem(K_ACTIVE);
      router.push("/?done=1");
    };
    return (
      <div className="screen">
        <div className="finish">
          <div className="big-emoji">🎉</div>
          <h1>You did it, Amy!</h1>
          <p className="muted">
            Workout {day.letter} · {day.name} · Week {info.week}
          </p>
          <div className="stats">
            <div>
              <b>{clock(elapsed)}</b>
              <span>time</span>
            </div>
            <div>
              <b>{entries.length}</b>
              <span>sets</span>
            </div>
            <div>
              <b>{sessions.length + 1}</b>
              <span>workouts total</span>
            </div>
          </div>
          {wentUp.length > 0 && (
            <div className="card tight">
              <b className="accent">You went up in weight</b>
              <span className="small muted">{wentUp.map((id) => EXERCISES[id].name).join(", ")}</span>
            </div>
          )}
          {/* The last exercise has no rest screen, so ask here. */}
          {finalSet?.ex.weighted && !finalSet.deload && active.entries[finalSet.key] && feelCard(finalSet.ex)}
          <p className="muted small">Cool down with 2 or 3 minutes of easy walking, then a gentle thigh and chest stretch.</p>
          <button className="btn primary block" onClick={finish}>
            Save workout
          </button>
          <button className="btn ghost block" onClick={() => enter(steps.length - 1, false)}>
            Back to last set
          </button>
        </div>
      </div>
    );
  }

  const header = (
    <div className="player-top">
      <button className="icon-btn" onClick={exit} aria-label="Exit (progress is saved)">
        ✕
      </button>
      <div className="grow">
        <div className="bar">
          <div style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="small muted row-between">
          <span>
            Workout {day.letter} · Week {info.week}{info.deload ? " · Lighter week" : ""}
          </span>
          <span>
            {clock(elapsed)} · ~{remainingMin} min left
          </span>
        </div>
      </div>
    </div>
  );

  const pauseBtn = (
    <button className="btn ghost" onClick={() => (timer.paused ? timer.resume() : timer.pause())} aria-label={timer.paused ? "Resume" : "Pause"}>
      {timer.paused ? "▶" : "❚❚"}
    </button>
  );

  // ---------- warm-up ----------
  if (step.kind === "warmup") {
    const firstSet = steps.findIndex((s) => s.kind === "set");
    return (
      <div className="screen player">
        {header}
        <div className="chip">
          Warm-up {step.index + 1}/{step.total}
        </div>
        <h1 className="ex-name">{step.move.name}</h1>
        <p className="lead">{step.move.cue}</p>
        <div className={`timer-ring ${timer.paused ? "paused" : ""}`}>{phase === "work" ? clock(timer.left) : clock(step.move.seconds)}</div>
        {phase === "work" ? (
          <div className="control-row">
            {pauseBtn}
            <button className="btn ghost grow" onClick={finishWork}>
              Next move ›
            </button>
          </div>
        ) : (
          <button className="btn primary block" onClick={begin}>
            ▶ Start
          </button>
        )}
        <button className="btn ghost block" onClick={() => enter(firstSet, auto && phase !== "idle")}>
          Skip warm-up ››
        </button>
      </div>
    );
  }

  // ---------- today's plan ----------
  if (step.kind === "plan") {
    const stations = steps.filter((x): x is SetStep => x.kind === "set" && x.opens);
    return (
      <div className="screen player">
        {header}
        <div className="chip">Workout {day.letter}</div>
        <h1 className="ex-name">Today&apos;s plan</h1>
        <p className="muted">
          {info.firstWeek
            ? "Your first week is short on purpose. Go light, learn the moves, and leave feeling good."
            : "You don't need to collect anything now. The app takes you to one spot at a time."}
        </p>
        <div className="card tight">
          <div className="weight-row">
            <span className="block-label sm">☼</span>
            <span className="grow">Warm-up</span>
            <span className="small muted">{Math.round(steps.reduce((n, x) => n + (x.kind === "warmup" ? x.move.seconds : 0), 0) / 60)} min</span>
          </div>
          {stations.map((st, i) => (
            <div key={st.key} className="weight-row">
              <span className="block-label sm">{i + 1}</span>
              <div className="grow">
                {steps
                  .filter((x): x is SetStep => x.kind === "set" && x.station === st.station && x.set === 1)
                  .map((x) => {
                    const w = suggest(x.ex, lastSetsFor(sessions, x.ex.id), settings.feel[x.ex.id], x.repRange, settings.unit, x.deload).weight;
                    return (
                      <div key={x.key} className="row-between">
                        <span>{x.ex.name}</span>
                        <span className="small muted nowrap">{w == null ? "" : `${x.ex.pair ? "2 × " : ""}${fmt(w)} ${settings.unit}`}</span>
                      </div>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
        <button className="btn primary block" onClick={begin}>
          Start warm-up
        </button>
        <p className="small muted center-text">Your progress is saved if you leave and come back.</p>
      </div>
    );
  }

  // ---------- set ----------
  const s = step;
  const exercise = s.ex;
  const nextSet = steps.slice(idx + 1).find((x): x is SetStep => x.kind === "set");
  const nextEx = nextSet?.ex ?? null;
  const weighted = exercise.weighted;
  const timed = s.seconds != null;
  const order = active.order ?? [...new Set(steps.filter((x): x is SetStep => x.kind === "set").map((x) => x.station))];
  const stationNum = order.indexOf(s.station) + 1;
  const nextStation = steps.findIndex((x, i) => i > idx && x.kind === "set" && x.station !== s.station);
  const skipStation = () => enter(nextStation === -1 ? steps.length : nextStation, false);
  // Trade places with the next station. The step index stays put and now
  // points at the first set of the station that moved up.
  const doLater = () => {
    const o = [...order];
    [o[stationNum - 1], o[stationNum]] = [o[stationNum], o[stationNum - 1]];
    setActive((a) => (a ? { ...a, order: o } : a));
    resetUi();
  };
  const canDoLater = s.opens && stationNum < order.length;
  const pickSwap = (id: string) => {
    timer.stop();
    setPhase("idle");
    setActive((a) => (a ? { ...a, swaps: { ...a.swaps, [s.plannedId]: id } } : a));
    resetUi();
  };

  const inputs = (
    <div className="inputs">
      {weighted && (
        <div className="field">
          <label>Weight ({settings.unit}{exercise.pair ? " each" : ""})</label>
          <div className="stepper">
            <button aria-label="Less weight" onClick={() => setWeight((w) => fmt(stepWeight(exercise, parseFloat(w) || 0, settings.unit, -1)))}>−</button>
            <input inputMode="decimal" value={weight} placeholder="0" onChange={(e) => setWeight(e.target.value)} />
            <button aria-label="More weight" onClick={() => setWeight((w) => fmt(stepWeight(exercise, parseFloat(w) || 0, settings.unit, 1)))}>+</button>
          </div>
        </div>
      )}
      {!timed && !(phase === "idle" && s.opens && !active.entries[s.key]) && (
        <div className="field">
          <label>Reps{exercise.perSide ? " / side" : ""}</label>
          <div className="stepper">
            <button onClick={() => setReps((r) => Math.max(0, r - 1))}>−</button>
            <input inputMode="numeric" value={reps} onChange={(e) => setReps(parseInt(e.target.value) || 0)} />
            <button onClick={() => setReps((r) => r + 1)}>+</button>
          </div>
        </div>
      )}
    </div>
  );

  // ---------- rest ----------
  if (phase === "rest") {
    const askFeel = weighted && !s.deload && s.set === s.totalSets;
    return (
      <div className="screen player">
        {header}
        <div className="chip rest-chip">Rest{timer.paused ? " — paused" : ""}</div>
        <div className={`timer-ring rest ${timer.paused ? "paused" : ""}`}>{clock(timer.left)}</div>
        <div className="control-row">
          <button className="btn ghost" onClick={() => timer.add(15)}>
            +15s
          </button>
          {pauseBtn}
          <button className="btn ghost grow" onClick={finishRest}>
            {s.closes ? "Next station ›" : "Skip rest ›"}
          </button>
        </div>
        {askFeel && feelCard(exercise)}
        {nextSet && nextEx && (
          <div className="card next-up">
            <div className="small muted">{s.closes ? "Next station" : "Up next"}</div>
            <div className="h3">{nextEx.name}</div>
            <div className="muted">
              {s.closes ? `${gearText(nextEx)} · ` : `Set ${nextSet.set} of ${nextSet.totalSets} · `}
              {nextSet.target}
            </div>
          </div>
        )}
        {(weighted || !timed) && (
          <div className="card">
            <div className="small muted">
              Saved {exercise.name}, set {s.set}. Change it if yours was different:
            </div>
            {inputs}
          </div>
        )}
      </div>
    );
  }

  // ---------- ready / work / idle ----------
  const swapOptions = [EXERCISES[s.plannedId], ...EXERCISES[s.plannedId].swaps.map((id) => EXERCISES[id])].filter(
    (e) => e.id !== exercise.id,
  );

  let sideLabel = "";
  if (phase === "work" && exercise.perSide) {
    const side = (timer.total - SWITCH_SECONDS) / 2;
    const el = timer.total - timer.left;
    sideLabel = el < side ? "Side 1" : el < side + SWITCH_SECONDS ? "Switch sides!" : "Side 2";
  }

  const ringText =
    phase === "ready" || phase === "work" ? clock(timer.left) : clock(workSeconds(s, settings.pace));

  const swapCard = (
    <div className="card">
      <div className="small muted">Works the same muscles</div>
      {swapOptions.map((o) => (
        <button key={o.id} className="swap-opt" onClick={() => pickSwap(o.id)}>
          <span>{o.name}</span>
          <span className="small muted">{canDo(o, settings.equipment) ? gearText(o) : `needs ${gearText(o).toLowerCase()}`}</span>
        </button>
      ))}
    </div>
  );
  const noteField = (
    <input
      key={exercise.id}
      className="search"
      maxLength={60}
      aria-label="My note for this exercise"
      placeholder="My note, e.g. seat on 4"
      defaultValue={settings.notes[exercise.id] ?? ""}
      onBlur={(e) => {
        const v = e.target.value.trim();
        if (v !== (settings.notes[exercise.id] ?? "")) updateSettings({ notes: { ...settings.notes, [exercise.id]: v } });
      }}
    />
  );
  const partner = s.opens ? steps.find((x): x is SetStep => x.kind === "set" && x.station === s.station && x.ex.id !== exercise.id) : undefined;

  // Arriving at a new station: no clock running, everything needed to set up.
  if (phase === "idle" && s.opens && !active.entries[s.key]) {
    return (
      <div className="screen player">
        {header}
        <div className="row-between">
          <div className="chip">
            Station {stationNum} of {order.length}
          </div>
          <div className="small muted">{gearText(exercise)}</div>
        </div>
        <h1 className="ex-name">{exercise.name}</h1>
        <div className="muted small">{exercise.muscles}</div>
        <div className="muted">
          {s.totalSets} {s.totalSets === 1 ? "set" : "sets"} of {s.target}
        </div>
        <MotionDemo key={exercise.id} id={exercise.id} />
        {partner && (
          <div className="card tight small">
            <span>
              <b>Paired with {partner.ex.name}.</b> Go back and forth between the two in the same spot
              {partner.ex.weighted ? `, so grab ${gearText(partner.ex).toLowerCase()} for both` : ""}.
            </span>
          </div>
        )}
        <div className="card">
          <b>Get set up</b>
          <ul className="cues">
            {exercise.setup.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          {exercise.gear.length > 0 && noteField}
        </div>
        {weighted && (
          <div className="card">
            {inputs}
            {sug?.note && <div className="small muted">{sug.note}</div>}
          </div>
        )}
        <div className="card">
          <b>How to do it</b>
          <ol className="cues">
            {exercise.cues.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ol>
          <div className="small warn">Avoid: {exercise.avoid}</div>
          <a className="btn ghost sm" href={videoUrl(exercise)} target="_blank" rel="noreferrer">
            ▶ Watch a video
          </a>
        </div>
        <button className="btn ghost block" aria-expanded={showBusy} onClick={() => setShowBusy((v) => !v)}>
          {exercise.gear.length ? "Taken, or not for you today?" : "Not for you today?"}
        </button>
        {showBusy && (
          <>
            {canDoLater && (
              <button className="btn block" onClick={doLater}>
                Do the next station first
              </button>
            )}
            {swapCard}
            <button className="link small" onClick={skipStation}>
              Skip this station
            </button>
          </>
        )}
        <div className="bottom-bar">
          <button className="btn ghost" onClick={() => enter(idx - 1, false)} aria-label="Back">
            ‹
          </button>
          <button
            className="btn primary grow"
            onClick={() => {
              unlockAudio();
              if (!auto) return startWork(idx);
              setPhase("ready");
              timer.start(GET_READY, "ready");
            }}
          >
            I&apos;m set up, start
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen player">
      {header}
      <div className="row-between">
        <div className="chip">
          Station {stationNum} of {order.length}
        </div>
        <div className="small muted">
          Set {s.set} of {s.totalSets}
        </div>
      </div>

      <h1 className="ex-name">{exercise.name}</h1>
      <div className="muted small">{exercise.muscles}</div>
      {exercise.id !== s.plannedId && <div className="small accent">In place of {EXERCISES[s.plannedId].name}</div>}

      <div className="work-row">
        <div className="target">
          <div className="target-main">{s.target}</div>
          {s.left && <div className="small muted">Finish with {s.left} reps left in you</div>}
        </div>
        {(auto || timed) && (
          <div className="mini-timer">
            <div className={`timer-ring small-ring ${phase === "ready" ? "ready" : ""} ${timer.paused ? "paused" : ""}`}>{ringText}</div>
            <div className="small center-text accent">
              {phase === "ready" ? "Get ready" : phase === "work" ? sideLabel || (timer.paused ? "Paused" : "Go!") : "Set time"}
            </div>
          </div>
        )}
      </div>

      {phase === "idle" ? (
        auto || timed ? (
          <button className="btn primary block" onClick={begin}>
            ▶ {auto ? (Object.keys(active.entries).length ? "Resume" : "Start") : "Start timer"}
          </button>
        ) : null
      ) : (
        <div className="control-row">
          {pauseBtn}
          {phase === "ready" ? (
            <button className="btn primary grow" onClick={() => startWork(idx)}>
              Start now
            </button>
          ) : (
            <button className="btn primary grow" onClick={finishWork}>
              ✓ Done
            </button>
          )}
          <button className="btn ghost" onClick={() => timer.add(15)}>
            +15s
          </button>
        </div>
      )}

      {inputs}

      {(sug?.lastSummary || sug?.note) && (
        <div className="card tight">
          {sug?.lastSummary && (
            <div className="small">
              <span className="muted">Last time:</span> {sug.lastSummary} {weighted ? settings.unit : ""}
            </div>
          )}
          {sug?.note && <div className="small muted">{sug.note}</div>}
        </div>
      )}

      <div className="row gap wrap">
        <button className="btn ghost sm" onClick={() => setShowHow((v) => !v)}>
          {showHow ? "Hide" : "How to"}
        </button>
        <button className="btn ghost sm" onClick={() => setShowSwap((v) => !v)}>
          ⇄ Swap
        </button>
        <a className="btn ghost sm" href={videoUrl(exercise)} target="_blank" rel="noreferrer">
          ▶ Video
        </a>
      </div>

      {showHow && (
        <div className="card">
          <MotionDemo key={exercise.id} id={exercise.id} />
          <ol className="cues">
            {exercise.cues.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ol>
          <div className="small warn">Avoid: {exercise.avoid}</div>
        </div>
      )}

      {showSwap && swapCard}

      <div className="bottom-bar">
        <button className="btn ghost" disabled={idx === 0} onClick={() => enter(idx - 1, false)} aria-label="Previous set">
          ‹
        </button>
        {auto ? (
          <>
            <button className="btn ghost grow" onClick={() => enter(idx + 1, phase !== "idle")}>
              Skip set
            </button>
            <button className="btn ghost grow" onClick={skipStation}>
              Skip station
            </button>
          </>
        ) : (
          <>
            <button className="btn primary grow" onClick={finishWork}>
              ✓ Log set{s.rest ? ` · rest ${s.rest}s` : ""}
            </button>
            <button className="btn ghost" onClick={skipStation} aria-label="Skip station">
              ››
            </button>
          </>
        )}
      </div>
    </div>
  );
}
