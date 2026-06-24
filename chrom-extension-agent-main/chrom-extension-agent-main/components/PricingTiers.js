"use client";
import { useApp } from "@/lib/store";
import { PLANS } from "@/lib/plans";

const FEATURES = [
  ["match", "Match score"],
  ["tailor", "Resume tailor"],
  ["autoApply", "Auto apply"],
  ["tracker", "Application tracker"],
];

export default function PricingTiers({ highlight }) {
  const { plan, verifyPlan } = useApp();

  // In production: clicking a paid plan opens Razorpay/Stripe checkout, your
  // server records the subscription, mints a signed plan token, and the app
  // calls verifyPlan(token). Here we simulate it with the demo token.
  async function choose(id) {
    if (id === "free") return verifyPlan("demo:free");
    // TODO: replace with real checkout, then verify the returned token.
    await verifyPlan(`demo:${id}`);
  }

  return (
    <div className="pricegrid">
      {Object.values(PLANS).map((p) => {
        const featured = p.id === "pro";
        const current = plan === p.id;
        return (
          <div key={p.id} className={`card tier ${featured ? "feat" : ""}`}>
            <div className="row between">
              <strong style={{ fontSize: 16 }}>{p.name}</strong>
              {featured && <span className="lock-note" style={{ background: "var(--accent-soft)", color: "var(--accent-ink)" }}>Most popular</span>}
            </div>
            <div className="price" style={{ marginTop: 6 }}>₹{p.price}<span style={{ fontSize: 14, color: "var(--muted)", fontWeight: 400 }}>/mo</span></div>
            <p className="muted" style={{ fontSize: 13, margin: "2px 0 14px" }}>{p.blurb}</p>
            <div style={{ borderTop: "1px solid var(--line)", paddingTop: 10, flex: 1 }}>
              {FEATURES.map(([k, label]) => (
                <div key={k} className="feat-row">
                  <span className={p.features[k] ? "on" : "off"}>{p.features[k] ? "✓" : "—"}</span>
                  <span style={{ color: p.features[k] ? "var(--ink)" : "var(--muted)" }}>
                    {label}{k === "match" && p.matchLimit !== Infinity ? ` · ${p.matchLimit}/mo` : ""}
                  </span>
                </div>
              ))}
            </div>
            <button
              className={`btn ${p.id === "gold" ? "gold" : "primary"}`}
              style={{ marginTop: 14, width: "100%" }}
              disabled={current}
              onClick={() => choose(p.id)}
            >
              {current ? "Current plan" : p.id === "free" ? "Downgrade" : `Choose ${p.name}`}
            </button>
          </div>
        );
      })}
    </div>
  );
}
