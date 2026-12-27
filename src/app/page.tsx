"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { resolveExercise } from "@/lib/exercises";
import { DAYS, LENGTHS, blocksFor, buildSteps, estimateMinutes, weekInfo } from "@/lib/program";
import { currentWeek, daysDoneThisWeek, nextDayId, updateSettings, useStore } from "@/lib/store";

export default function Today() {
  const { sessions, settings, loaded } = useStore();
  const [resumeDay, setResumeDay] = useState<string | null>(null);

  useEffect(() => {
    try {
      const a = JSON.parse(localStorage.getItem("amy.active") ?? "null");
      setResumeDay(a?.dayId ?? null);
    } catch {
      /* ignore */
    }
  }, []);

  if (!loaded) return <div className="screen center muted">Loading…</div>;

  const absWeek = currentWeek(sessions, settings);
  const info = weekInfo(absWeek);
  const next = DAYS.find((d) => d.id === nextDayId(sessions, settings))!;
  const done = daysDoneThisWeek(sessions, settings);
  const steps = buildSteps(next, info, { length: settings.length, equipment: settings.equipment });
  const eq = settings.equipment;
  const atHome = !eq.machine && !eq.cable;

  const exercisesFor = (dayId: string) =>
    blocksFor(DAYS.find((d) => d.id === dayId)!, settings.length).flatMap((b) => b.items.map((i) => resolveExercise(i.id, eq).name));

  return (
    <div className="screen">
      <header className="hero">
        <div className="small muted">
          Hi Amy · Week {info.week} of 12{info.cycle > 1 ? ` · Round ${info.cycle}` : ""}
        </div>
        <h1>{info.deload ? "Lighter week" : info.phase.name}</h1>
        <p className="muted">{info.deload ? "Fewer sets and lighter weights, so your body can catch up. Enjoy it." : info.phase.goal}</p>
        <div className="week-dots">
          {DAYS.map((d) => (
            <span key={d.id} className={done.includes(d.id) ? "on" : d.id === next.id ? "next" : ""}>
              {d.letter}
            </span>
          ))}
        </div>
      </header>

      {resumeDay && (
        <Link href={`/workout/${resumeDay}`} className="card resume">
          <b>Resume workout in progress ›</b>
          <div className="small muted">Workout {DAYS.find((d) => d.id === resumeDay)?.letter}. Your sets are saved</div>
        </Link>
      )}

      <div className="card feature">
        <div className="small muted">Up next</div>
        <h2>
          {next.letter}: {next.name}
        </h2>
        <div className="small muted">
          {next.focus} · ~{estimateMinutes(steps, settings.pace)} min
        </div>
        <div className="seg" role="group" aria-label="Session length">
          {LENGTHS.map((l) => (
            <button key={l.value} className={settings.length === l.value ? "on" : ""} onClick={() => updateSettings({ length: l.value })}>
              {l.label}
            </button>
          ))}
        </div>
        <div className="small muted">
          {info.firstWeek ? "Week 1 has fewer sets, so these run shorter while you settle in." : LENGTHS.find((l) => l.value === settings.length)?.hint}
        </div>
        <ul className="ex-list">
          {exercisesFor(next.id).map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
        <Link href={`/workout/${next.id}`} className="btn primary block">
          ▶ Start workout
        </Link>
      </div>

      <div className="card">
        <div className="row-between">
          <div>
            <b>At home today</b>
            <div className="small muted">Swaps the machines for dumbbell and mat moves</div>
          </div>
          <button
            className={`toggle ${atHome ? "on" : ""}`}
            aria-label="At home today"
            aria-pressed={atHome}
            onClick={() => updateSettings({ equipment: { ...eq, machine: atHome, cable: atHome, bench: atHome, box: atHome, kb: atHome } })}
          >
            <span />
          </button>
        </div>
      </div>

      <h3 className="section">This week&apos;s workouts</h3>
      <div className="day-grid">
        {DAYS.map((d) => (
          <Link key={d.id} href={`/workout/${d.id}`} className={`card day-card ${done.includes(d.id) ? "done" : ""}`}>
            <div className="small muted">Workout {d.letter}{done.includes(d.id) ? " ✓" : ""}</div>
            <b>{d.name}</b>
            <div className="small muted">~{estimateMinutes(buildSteps(d, info, { length: settings.length, equipment: eq }), settings.pace)} min</div>
          </Link>
        ))}
      </div>

      {sessions.length > 0 && (
        <p className="small muted center-text">
          {sessions.length} workout{sessions.length === 1 ? "" : "s"} logged · last:{" "}
          {new Date(sessions[sessions.length - 1].completedAt).toLocaleDateString()}
        </p>
      )}
    </div>
  );
}
