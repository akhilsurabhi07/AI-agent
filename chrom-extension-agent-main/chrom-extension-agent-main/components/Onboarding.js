"use client";
import { useApp } from "@/lib/store";

export default function Onboarding() {
  const { profile, setProfile, threshold, update, planObj } = useApp();

  return (
    <div className="card" style={{ padding: 18 }}>
      <div className="eyebrow">Your profile</div>
      <p className="muted" style={{ fontSize: 13, margin: "4px 0 14px" }}>
        Set this once. Every agent reuses it.
      </p>

      <label className="statlabel">Resume</label>
      <div style={{ marginTop: 4, display: "flex", flexDirection: "column", gap: 10 }}>
        <div>
          <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", padding: "10px 12px", border: "1px solid var(--line)", borderRadius: "6px", backgroundColor: "var(--bg-secondary)", transition: "all 0.2s" }}>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.txt"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setProfile({ resumeFile: file.name, resume: file.name });
                }
              }}
              style={{ display: "none" }}
            />
            <span>📄</span>
            <span>{profile.resumeFile ? `✓ ${profile.resumeFile}` : "Upload Resume"}</span>
          </label>
          <p className="muted" style={{ fontSize: 12, margin: "4px 0 0" }}>Supported: PDF, DOC, DOCX, TXT</p>
        </div>
      </div>

      <Field label="Portfolio URL" v={profile.portfolioUrl} on={(v) => setProfile({ portfolioUrl: v })} ph="https://yourportfolio.com" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 }}>
        <Field label="Headline" v={profile.headline} on={(v) => setProfile({ headline: v })} ph="Frontend engineer" />
        <Field label="Location" v={profile.location} on={(v) => setProfile({ location: v })} ph="Bengaluru" />
        <Field label="Notice period" v={profile.noticePeriod} on={(v) => setProfile({ noticePeriod: v })} ph="30 days" />
        <Field label="Expected CTC" v={profile.expectedCtc} on={(v) => setProfile({ expectedCtc: v })} ph="₹24 LPA" />
      </div>

      <div style={{ marginTop: 18, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
        <div className="row between">
          <span className="statlabel">Auto-apply above</span>
          <strong style={{ color: "var(--signal-ink)" }}>{threshold}%</strong>
        </div>
        <input
          type="range" min="0" max="100" step="1" value={threshold}
          onChange={(e) => update({ threshold: Number(e.target.value) })}
          style={{ width: "100%", marginTop: 8, accentColor: "var(--signal)" }}
        />
        <p className="muted" style={{ fontSize: 12, margin: "6px 0 0" }}>
          Jobs below this are skipped — the score gates the apply, so you never spray-and-pray.
        </p>
        {!planObj.features.autoApply && (
          <span className="lock-note" style={{ marginTop: 10 }}>Auto-apply is a Gold feature</span>
        )}
      </div>
    </div>
  );
}

function Field({ label, v, on, ph }) {
  return (
    <div>
      <label className="statlabel">{label}</label>
      <input className="input" style={{ marginTop: 4 }} value={v} placeholder={ph} onChange={(e) => on(e.target.value)} />
    </div>
  );
}
