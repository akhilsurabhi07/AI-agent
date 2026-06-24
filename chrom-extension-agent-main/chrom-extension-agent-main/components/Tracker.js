"use client";
import { useApp } from "@/lib/store";

const STAGES = [
  { key: "applied", label: "Applied" },
  { key: "screening", label: "Screening" },
  { key: "interview", label: "Interview" },
  { key: "offer", label: "Offer" },
];

export default function Tracker({ onUpgrade }) {
  const { applications, moveApplication, planObj } = useApp();

  if (!planObj.features.tracker) {
    return (
      <div className="card" style={{ padding: 28, textAlign: "center" }}>
        <div className="eyebrow">Tracker</div>
        <p style={{ maxWidth: 360, margin: "10px auto", color: "var(--ink-2)" }}>
          Track every application from applied to offer — auto-updated as the agent works. Available on Gold.
        </p>
        <button className="btn gold" onClick={() => onUpgrade?.("tracker")}>Unlock with Gold</button>
      </div>
    );
  }

  return (
    <div>
      <div className="kanban">
        {STAGES.map((st) => {
          const items = applications.filter((a) => a.stage === st.key);
          return (
            <div key={st.key} className="kcol">
              <h4><span>{st.label}</span><span className="muted">{items.length}</span></h4>
              {items.map((a) => (
                <div key={a.id} className="kcard">
                  <div style={{ fontWeight: 500 }}>{a.title}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{a.company}</div>
                  <div className="row gap8" style={{ marginTop: 6 }}>
                    {STAGES.filter((s) => s.key !== st.key).map((s) => (
                      <button key={s.key} className="btn sm" style={{ padding: "3px 7px", fontSize: 11 }} onClick={() => moveApplication(a.id, s.key)}>
                        → {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {items.length === 0 && <div className="muted" style={{ fontSize: 12, padding: "4px 6px" }}>Empty</div>}
            </div>
          );
        })}
      </div>
      {applications.length === 0 && (
        <p className="muted" style={{ fontSize: 13, marginTop: 12 }}>
          Nothing here yet — apply to a job and it lands in “Applied”.
        </p>
      )}
    </div>
  );
}
