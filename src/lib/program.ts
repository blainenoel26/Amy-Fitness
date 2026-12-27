import { EXERCISES, WARMUP, resolveExercise, type EquipmentSettings, type Exercise, type Role, type WarmupMove } from "./exercises";

// 12-week beginner program, 3 full-body gym sessions a week. One station at a
// time (no hopping between two machines); only mat or dumbbell moves that
// share a spot are paired.

export type PhaseKey = "learn" | "build" | "strong";

export interface RoleScheme {
  sets: number;
  reps: [number, number];
  left: string; // reps left in the tank
  rest: number;
}

export interface Phase {
  key: PhaseKey;
  name: string;
  weeks: string;
  goal: string;
  roles: Record<"main" | "accessory", RoleScheme>;
}

export const PHASES: Record<PhaseKey, Phase> = {
  learn: {
    key: "learn",
    name: "Learn",
    weeks: "Weeks 1–4",
    goal: "Get to know the machines and movements with comfortable weights. Finish every set feeling you could do 3 or 4 more.",
    roles: {
      main: { sets: 3, reps: [10, 12], left: "3–4", rest: 60 },
      accessory: { sets: 2, reps: [12, 15], left: "3", rest: 45 },
    },
  },
  build: {
    key: "build",
    name: "Build",
    weeks: "Weeks 5–8",
    goal: "You know the moves, so now the weights go up a little at a time. Finish sets with about 2 reps left.",
    roles: {
      main: { sets: 3, reps: [10, 12], left: "2", rest: 75 },
      accessory: { sets: 3, reps: [12, 15], left: "2", rest: 45 },
    },
  },
  strong: {
    key: "strong",
    name: "Strong",
    weeks: "Weeks 9–12",
    goal: "Fewer reps with heavier weights. This is where all that practice pays off.",
    roles: {
      main: { sets: 3, reps: [8, 10], left: "1–2", rest: 90 },
      accessory: { sets: 3, reps: [10, 12], left: "1–2", rest: 45 },
    },
  },
};

export interface WeekInfo {
  cycle: number;
  week: number; // 1-12 within the cycle
  phase: Phase;
  firstWeek: boolean; // very first week: one set fewer to limit soreness
  deload: boolean; // lighter recovery week
}

export function weekInfo(absoluteWeek: number): WeekInfo {
  const w = Math.max(1, absoluteWeek);
  const cycle = Math.floor((w - 1) / 12) + 1;
  const week = ((w - 1) % 12) + 1;
  const phase = week <= 4 ? PHASES.learn : week <= 8 ? PHASES.build : PHASES.strong;
  return { cycle, week, phase, firstWeek: w === 1, deload: week === 8 || (week === 1 && cycle > 1) };
}

interface Block {
  title: string;
  items: { id: string; role: Role }[]; // more than one = alternate in the same spot
  minLength?: SessionLength;
  maxSets?: number; // keeps slower one-side-at-a-time moves from overrunning
}

export interface Day {
  id: string;
  letter: string;
  name: string;
  focus: string;
  blocks: Block[];
}

const main = (id: string): Block => ({ title: "Main lift", items: [{ id, role: "main" }] });
const extra = (minLength: SessionLength, ...ids: string[]): Block => ({
  title: ids.length > 1 ? "Pair, one spot" : "Toning extra",
  minLength,
  items: ids.map((id) => ({ id, role: "accessory" as const })),
});
const core = (...ids: string[]): Block => ({ title: "Abs", items: ids.map((id) => ({ id, role: "core" as const })) });

// Day ids are unique to this app because the database is shared.
export const DAYS: Day[] = [
  {
    id: "amy-a",
    letter: "A",
    name: "Legs, Chest & Back",
    focus: "Thighs, glutes, chest, back, arms, abs",
    blocks: [main("leg-press"), main("chest-press"), main("cable-row"), main("db-rdl"), extra(45, "db-lateral-raise", "db-curl"), extra(60, "glute-kickback"), core("ab-crunch-machine"), core("cable-woodchop")],
  },
  {
    id: "amy-b",
    letter: "B",
    name: "Glutes, Back & Arms",
    focus: "Glutes, back of thighs, back, arms, abs",
    blocks: [main("kb-deadlift"), main("lat-pulldown"), main("db-hip-thrust"), main("db-incline-press"), extra(45, "leg-curl"), extra(45, "triceps-pushdown"), extra(60, "face-pull"), core("cable-crunch"), core("db-russian-twist")],
  },
  {
    id: "amy-c",
    letter: "C",
    name: "Legs, Glutes & Arms",
    focus: "Thighs, glutes, shoulders, back, arms, abs",
    blocks: [main("goblet-squat"), main("db-shoulder-press"), main("db-row"), { ...main("db-step-up"), maxSets: 2 }, { ...extra(45, "db-reverse-lunge"), maxSets: 2 }, { ...extra(45, "db-hammer-curl", "db-overhead-triceps"), maxSets: 2 }, extra(60, "leg-extension"), core("db-crunch"), core("pallof-press")],
  },
];

export function getDay(id: string) {
  return DAYS.find((d) => d.id === id);
}

export type SessionLength = 30 | 45 | 60;
export const LENGTHS: { value: SessionLength; label: string; hint: string }[] = [
  { value: 30, label: "30 min", hint: "The main lifts and a round of abs" },
  { value: 45, label: "45 min", hint: "The standard workout, with a toning extra or two" },
  { value: 60, label: "60 min", hint: "Everything, with more extras and abs" },
];
const LENGTH_ADJ: Record<SessionLength, { main: number; accessory: number; core: number }> = {
  30: { main: 0, accessory: 0, core: 1 },
  45: { main: 0, accessory: 0, core: 2 },
  60: { main: 0, accessory: 1, core: 3 },
};

export function blocksFor(day: Day, length: SessionLength) {
  return day.blocks.filter((b) => !b.minLength || length >= b.minLength);
}

// ---------- Flattened guided steps ----------

export type SetStep = {
  kind: "set";
  key: string; // stable even if stations are reordered
  station: string; // block letter
  stationTitle: string;
  opens: boolean; // first set at a station: wait for a tap, she has to walk there and set up
  closes: boolean; // last set at a station
  plannedId: string;
  ex: Exercise; // after swaps and equipment
  role: Role;
  set: number;
  totalSets: number;
  repRange: [number, number] | null;
  target: string;
  seconds: number | null;
  left: string | null;
  rest: number;
  deload: boolean;
};
export type Step = { kind: "plan" } | { kind: "warmup"; move: WarmupMove; index: number; total: number } | SetStep;

const PHASE_INDEX: Record<PhaseKey, 0 | 1 | 2> = { learn: 0, build: 1, strong: 2 };

export interface BuildOptions {
  length: SessionLength;
  equipment: EquipmentSettings;
  swaps?: Record<string, string>;
  order?: string[]; // station letters, when something was moved to later
}

export function buildSteps(day: Day, info: WeekInfo, { length, equipment, swaps = {}, order }: BuildOptions): Step[] {
  const adj = LENGTH_ADJ[length];
  const pi = PHASE_INDEX[info.phase.key];
  const stations = new Map<string, SetStep[]>();

  blocksFor(day, length).forEach((block, bi) => {
    const letter = "ABCDEFGHIJ"[bi];
    const roundsFor = (role: Role) => {
      let n = role === "core" ? adj.core : info.phase.roles[role].sets + adj[role];
      if (role !== "core") n = Math.max(2, n);
      if (block.maxSets) n = Math.min(n, block.maxSets);
      if (info.firstWeek || info.deload) n = Math.max(role === "core" ? 1 : 2, n - 1);
      return n;
    };
    const rounds = Math.max(...block.items.map((i) => roundsFor(i.role)));
    const out: SetStep[] = [];
    for (let r = 1; r <= rounds; r++) {
      block.items.forEach((item, idx) => {
        const ex = EXERCISES[swaps[item.id]] ?? resolveExercise(item.id, equipment);
        const lastInRound = idx === block.items.length - 1;
        const side = ex.perSide ? " each side" : "";
        const scheme = item.role === "core" ? null : info.phase.roles[item.role];
        const seconds = ex.mode === "time" ? (ex.seconds?.[pi] ?? 30) : null;
        const repRange = scheme && seconds == null ? scheme.reps : null;
        out.push({
          kind: "set",
          key: `${letter}${idx + 1}-${r}`,
          station: letter,
          stationTitle: block.title,
          opens: r === 1 && idx === 0,
          closes: r === rounds && lastInRound,
          plannedId: item.id,
          ex,
          role: item.role,
          set: r,
          totalSets: rounds,
          repRange,
          target: seconds != null ? `${seconds}s${side}` : repRange ? `${repRange[0]}–${repRange[1]} reps${side}` : `${ex.fixedTarget?.[pi] ?? "10"} reps${side}`,
          seconds,
          left: scheme ? (info.deload ? "4" : scheme.left) : null,
          rest: lastInRound ? (scheme?.rest ?? 30) : 20,
          deload: info.deload,
        });
      });
    }
    stations.set(letter, out);
  });

  const letters = order && order.length === stations.size && order.every((l) => stations.has(l)) ? order : [...stations.keys()];
  return [
    { kind: "plan" },
    ...WARMUP.map((move, i): Step => ({ kind: "warmup", move, index: i, total: WARMUP.length })),
    ...letters.flatMap((l) => stations.get(l)!),
  ];
}

export type Pace = "relaxed" | "normal" | "quicker";
export const PACES: { value: Pace; label: string }[] = [
  { value: "relaxed", label: "Relaxed" },
  { value: "normal", label: "Normal" },
  { value: "quicker", label: "Quicker" },
];
const SEC_PER_REP: Record<Pace, number> = { relaxed: 3.5, normal: 2.8, quicker: 2.2 };

export const SWITCH_SECONDS = 5;
const STATION_SETUP = 60; // walking over, adjusting the seat (estimate only)

// Time allowed for a set: top of the rep range at the chosen pace, plus a few
// seconds to get going. Per-side work runs both sides with a switch gap.
export function workSeconds(s: SetStep, pace: Pace) {
  const reps = s.repRange ? s.repRange[1] : parseInt(s.target) || 10;
  const per = s.seconds ?? Math.round(reps * SEC_PER_REP[pace] + (s.ex.perSide ? 3 : 5));
  return s.ex.perSide ? per * 2 + SWITCH_SECONDS : per;
}

export function estimateMinutes(steps: Step[], pace: Pace) {
  let s = 0;
  for (const st of steps) {
    if (st.kind === "plan") s += 30;
    else if (st.kind === "warmup") s += st.move.seconds;
    else s += workSeconds(st, pace) + (st.closes ? 0 : st.rest) + (st.opens ? STATION_SETUP : 0);
  }
  return Math.round(s / 60);
}

export const PRINCIPLES = [
  { title: "What “toning” really is", body: "Muscle tone comes from building some muscle. Lifting weights that feel challenging, a few times a week, is what does it. Building muscle is gradual, so you stay in control of how far you take it." },
  { title: "Machines count", body: "Studies comparing machines with free weights find similar muscle growth. Machines guide the movement for you, dumbbells add balance and control, and this plan uses both. You never need a barbell." },
  { title: "“Reps left” tells you if the weight is right", body: "At the end of a set, ask how many more you could have done with good form. The plan starts at 3 or 4 left and works toward 1 or 2. You don't need to go until you can't move." },
  { title: "Weights follow how it feels", body: "After each exercise the app asks how it felt. “Easy” moves the weight up next time, “Too hard” brings it down, and two “Just right” sessions in a row nudge it up." },
  { title: "Three days, whole body", body: "Each workout covers your whole body, with extra work for your glutes, legs, arms and abs. Legs, back and abs come up every time, so missing a day never means missing them for the week." },
  { title: "Some soreness is normal", body: "Feeling stiff for a day or two is common in the first couple of weeks and fades as you get used to it. The first week has fewer sets for that reason. Sharp or joint pain is different: stop that exercise and swap it." },
  { title: "Eat to support it", body: "Muscle needs food to grow. Regular meals with some protein in each will help you see results, so this isn't a program to eat less on." },
];

export const SOURCES = [
  { label: "ACSM (2026): updated resistance training guidelines", url: "https://acsm.org/resistance-training-guidelines-update-2026/" },
  { label: "Haugen et al. (2023): free weights vs machines, a review of 13 studies", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10426227/" },
  { label: "Schoenfeld et al. (2016): how often to train each muscle", url: "https://pubmed.ncbi.nlm.nih.gov/27102172/" },
];
