"use client";
import PricingTiers from "@/components/PricingTiers";

export default function PricingPage() {
  return (
    <main className="shell">
      <header className="topbar" style={{ padding: "18px 0" }}>
        <div className="brand"><span className="mark">⚡</span> ReShire</div>
        <a className="btn sm" href="/">Back to app</a>
      </header>
      <div style={{ margin: "12px 0 22px" }}>
        <h1 style={{ fontSize: 30 }}>Pricing</h1>
        <p className="muted">Free gets you hooked. Pro helps you apply smarter. Gold applies for you.</p>
      </div>
      <PricingTiers />
    </main>
  );
}
