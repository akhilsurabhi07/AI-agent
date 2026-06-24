"use client";
import { useEffect, useState } from "react";

const STEPS = [
  { key: "match", label: "Confirming match score" },
  { key: "tailor", label: "Tailoring your resume" },
  { key: "fill", label: "Filling the application" },
  { key: "submit", label: "Submitting (with your sign-off)" },
  { key: "track", label: "Added to tracker" },
];

// The "video animation of applying" — a staged, beam-driven sequence.
// Each step animates in turn; onDone fires when the run completes.
export default function ApplyAnimation({ job, onDone, onClose }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (active >= STEPS.length) {
      const t = setTimeout(() => onDone?.(), 600);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setActive((a) => a + 1), 900);
    return () => clearTimeout(t);
  }, [active, onDone]);

  const pct = Math.min(100, Math.round((active / STEPS.length) * 100));

  return (
    <div className="card applywrap" style={{ padding: 18 }}>
      <div className="row between" style={{ marginBottom: 12 }}>
        <div>
          <div className="eyebrow">Applying</div>
          <strong style={{ fontSize: 15 }}>{job.title}</strong>{" "}
          <span className="muted" style={{ fontSize: 13 }}>· {job.company}</span>
        </div>
        <button className="btn sm" onClick={onClose}>Close</button>
      </div>

      <div style={{ height: 3, background: "var(--line)", borderRadius: 2, marginBottom: 8 }}>
        <div className="beam" style={{ width: `${pct}%` }} />
      </div>

      <div className="stepline">
        {STEPS.map((s, i) => {
          const done = i < active;
          const running = i === active && active < STEPS.length;
          return (
            <div key={s.key} className={`step ${done ? "on" : ""} ${running ? "on run" : ""}`}>
              <div className="ring">{done ? "✓" : running ? "" : i + 1}</div>
              <span style={{ fontSize: 14 }}>{s.label}</span>
            </div>
          );
        })}
      </div>

      {active >= STEPS.length && (
        <div style={{ marginTop: 10, fontSize: 13 }} className="muted">
          Done — review the submission in your tracker.
        </div>
      )}
    </div>
  );
}
