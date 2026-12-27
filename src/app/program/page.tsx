import { EXERCISES } from "@/lib/exercises";
import { DAYS, PHASES, PRINCIPLES, SOURCES, buildSteps, estimateMinutes, weekInfo, type Day, type SessionLength } from "@/lib/program";

const ROLE_LABEL = { main: "Main", accessory: "Toning" } as const;
const GYM = { machine: true, cable: true, db: true, kb: true, bench: true, box: true };
const mins = (d: Day, length: SessionLength) => estimateMinutes(buildSteps(d, weekInfo(5), { length, equipment: GYM }), "normal");

export default function ProgramPage() {
  return (
    <div className="screen">
      <h1>Your plan</h1>
      <p className="muted">
        12 weeks, 3 workouts a week, with a rest day between them when you can (Monday, Wednesday and Friday is a classic). Pick 30, 45 or
        60 minutes before each one. Miss a day? Just pick up where you left off.
      </p>

      <h3 className="section">Phases</h3>
      {Object.values(PHASES).map((p) => (
        <div key={p.key} className="card">
          <div className="row-between">
            <b>{p.name}</b>
            <span className="small muted">{p.weeks}</span>
          </div>
          <p className="small muted">{p.goal}</p>
          <table className="scheme">
            <thead>
              <tr>
                <th></th>
                <th>Sets</th>
                <th>Reps</th>
                <th>Reps left</th>
                <th>Rest</th>
              </tr>
            </thead>
            <tbody>
              {(Object.keys(ROLE_LABEL) as (keyof typeof ROLE_LABEL)[]).map((r) => {
                const s = p.roles[r];
                return (
                  <tr key={r}>
                    <td>{ROLE_LABEL[r]}</td>
                    <td>{s.sets}</td>
                    <td>{`${s.reps[0]}–${s.reps[1]}`}</td>
                    <td>{s.left}</td>
                    <td>{s.rest}s</td>
                  </tr>
                );
              })}
              <tr>
                <td>Abs</td>
                <td>1–3</td>
                <td colSpan={3}>rounds, by workout length</td>
              </tr>
              <tr>
                <td>Cardio</td>
                <td>1</td>
                <td colSpan={3}>3 to 12 min, by workout length</td>
              </tr>
            </tbody>
          </table>
        </div>
      ))}
      <div className="card tight small">
        <span><b>Easier weeks:</b> week 1 has fewer sets while you settle in, and week 8 is lighter so you can recover.</span>
      </div>

      <h3 className="section">The three workouts</h3>
      {DAYS.map((d) => (
        <div key={d.id} className="card">
          <div className="row-between">
            <b>
              {d.letter}: {d.name}
            </b>
            <span className="small muted">
              ~{mins(d, 30)} / {mins(d, 45)} / {mins(d, 60)} min
            </span>
          </div>
          <div className="small muted">{d.focus}</div>
          {d.blocks.map((b, bi) => (
            <div key={bi} className="block-row">
              <span className="block-label">{bi + 1}</span>
              <div>
                <div className="small muted">
                  {b.title}
                  {b.minLength ? ` · ${b.minLength}+ min sessions` : ""}
                </div>
                {b.items.map((i) => (
                  <div key={i.id}>
                    {EXERCISES[i.id].name}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}

      <h3 className="section">Why it works</h3>
      {PRINCIPLES.map((p) => (
        <div key={p.title} className="card tight">
          <b>{p.title}</b>
          <p className="small muted">{p.body}</p>
        </div>
      ))}

      <h3 className="section">Where this comes from</h3>
      <ul className="sources">
        {SOURCES.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer">
              {s.label}
            </a>
          </li>
        ))}
      </ul>
      <p className="small muted">
        Not medical advice. If you have pain, an injury or a health condition, check with a doctor or physical therapist
        before starting.
      </p>
    </div>
  );
}
