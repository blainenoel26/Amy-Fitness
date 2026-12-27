import type { Exercise } from "./exercises";
import type { Feel, SetLog, Unit } from "./store";

const KG_PER_LB = 0.45359237;

export function convert(weight: number, from: Unit, to: Unit) {
  if (from === to) return weight;
  return from === "kg" ? weight / KG_PER_LB : weight * KG_PER_LB;
}

function roundTo(w: number, step: number) {
  return Math.round(w / step) * step;
}

// Dumbbells come in fixed sizes, so step along a typical rack.
const RACK: Record<Unit, number[]> = {
  lb: [2, 3, 5, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80],
  kg: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36],
};

export function stepWeight(ex: Exercise, w: number, unit: Unit, dir: 1 | -1) {
  if (ex.gear.includes("db")) {
    const rack = RACK[unit];
    const next = dir === 1 ? rack.find((r) => r > w) : [...rack].reverse().find((r) => r < w);
    if (next != null) return next;
    if (dir === -1) return 0;
  }
  return Math.max(0, w + dir * (ex.inc?.[unit] ?? 5));
}

// Closest weight that actually exists on the rack or stack.
function snap(ex: Exercise, w: number, unit: Unit) {
  if (ex.gear.includes("db")) return RACK[unit].reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a));
  return roundTo(w, unit === "kg" ? 2.5 : 5) || w;
}

export interface Suggestion {
  weight: number | null;
  note: string;
  lastSummary: string | null;
}

// How it felt last time decides the next weight. "Just right" twice running,
// with every rep done, also earns a small step up.
export function suggest(
  ex: Exercise,
  last: { sets: SetLog[]; unit: Unit } | null,
  feel: Feel | undefined,
  repRange: [number, number] | null,
  unit: Unit,
  deload: boolean,
): Suggestion {
  const lastSummary = summarize(last, unit);
  if (!ex.weighted) return { weight: null, note: "", lastSummary };
  const step = 0.5;
  const weights = last?.sets.map((s) => s.weight).filter((w): w is number => w != null) ?? [];

  if (!last || !weights.length) {
    const lb = ex.start ?? 5;
    const w = unit === "lb" ? lb : snap(ex, convert(lb, "lb", "kg"), unit);
    return { weight: w, note: "First time: this is just a light starting guess. Change it if your first set feels too easy or too hard.", lastSummary };
  }

  const base = roundTo(convert(weights[weights.length - 1], last.unit, unit), step);
  if (deload) return { weight: snap(ex, base * 0.8, unit), note: "Lighter week: about 80% of your usual weight. Pick the closest one.", lastSummary };
  if (feel?.v === "easy") return { weight: stepWeight(ex, base, unit, 1), note: "Last time felt easy, so try a little more", lastSummary };
  if (feel?.v === "hard") return { weight: stepWeight(ex, base, unit, -1) || base, note: "Last time was tough, so this is a little lighter", lastSummary };
  const fullReps = last.sets.every((s) => s.seconds != null || (s.reps ?? 0) >= (repRange?.[1] ?? 0));
  if (feel?.v === "right" && feel.streak >= 2 && fullReps) return { weight: stepWeight(ex, base, unit, 1), note: "Just right twice in a row. Ready for a little more!", lastSummary };
  return { weight: base, note: "Same weight as last time", lastSummary };
}

function summarize(last: { sets: SetLog[]; unit: Unit } | null, unit: Unit) {
  if (!last) return null;
  return last.sets
    .map((s) => {
      const amt = s.seconds != null ? `${s.seconds}s` : `${s.reps ?? "?"}`;
      return s.weight != null ? `${amt} × ${fmt(convert(s.weight, last.unit, unit))}` : amt;
    })
    .join(", ");
}

export function fmt(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, "");
}
