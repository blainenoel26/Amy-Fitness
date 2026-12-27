"use client";

import { Fragment, useState } from "react";
import MotionDemo from "@/components/Motion";
import { EXERCISES, GYM_IDS, HOME_IDS, gearText } from "@/lib/exercises";

export default function ExercisesPage() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const list = [...GYM_IDS, ...HOME_IDS].map((id) => EXERCISES[id]).filter((e) =>
    `${e.name} ${e.muscles} ${e.pattern} ${gearText(e)}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="screen">
      <h1>Exercises</h1>
      <input className="search" placeholder="Search by name, muscle or machine" value={q} onChange={(e) => setQ(e.target.value)} />
      {list.map((e, i) => (
        <Fragment key={e.id}>
        {HOME_IDS.includes(e.id) && !HOME_IDS.includes(list[i - 1]?.id) && <h3 className="section">For at-home days</h3>}
        <div className="card tight">
          <button className="ex-row" onClick={() => setOpen(open === e.id ? null : e.id)}>
            <div>
              <b>{e.name}</b>
              <div className="small muted">{e.muscles}</div>
            </div>
            <span className="pill">{e.pattern}</span>
          </button>
          {open === e.id && (
            <div className="ex-detail">
              <MotionDemo id={e.id} />
              <div className="small muted">
                {gearText(e)}
                {e.perSide ? " · each side" : ""}
              </div>
              <b className="small">Get set up</b>
              <ul className="cues">
                {e.setup.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <b className="small">How to do it</b>
              <ol className="cues">
                {e.cues.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ol>
              <div className="small warn">Avoid: {e.avoid}</div>
            </div>
          )}
        </div>
        </Fragment>
      ))}
    </div>
  );
}
