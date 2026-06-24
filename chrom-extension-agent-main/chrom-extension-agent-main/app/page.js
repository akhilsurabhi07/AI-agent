"use client";
import { useState } from "react";
import { useApp } from "@/lib/store";
import Onboarding from "@/components/Onboarding";
import JobFeed from "@/components/JobFeed";
import Tracker from "@/components/Tracker";
import PricingTiers from "@/components/PricingTiers";

export default function Home() {
  const { plan, ready } = useApp();
  const [tab, setTab] = useState("apply");
  const [upgradeFor, setUpgradeFor] = useState(null);

  const onUpgrade = () => { setUpgradeFor(true); setTab("plans"); };

  if (!ready) return null;

  return (
    <>
      <header className="topbar">
        <div className="brand"><span className="mark">⚡</span> ReShire</div>
        <button className={`planpill ${plan}`} onClick={() => setTab("plans")}>
          <span className="dot" /> {plan[0].toUpperCase() + plan.slice(1)} plan
        </button>
      </header>

      <main className="shell">
        <div style={{ marginBottom: 18 }}>
          <h1 style={{ fontSize: 30 }}>Apply on autopilot</h1>
          <p className="muted" style={{ maxWidth: 560 }}>
            One profile. The agent scores each job, tailors your resume, applies above your threshold, and tracks the rest.
          </p>
        </div>

        <div style={{ maxWidth: 360, marginBottom: 18 }}>
          <div className="tabbar">
            <button className={`tab ${tab === "apply" ? "active" : ""}`} onClick={() => setTab("apply")}>Apply</button>
            <button className={`tab ${tab === "tracker" ? "active" : ""}`} onClick={() => setTab("tracker")}>Tracker</button>
            <button className={`tab ${tab === "plans" ? "active" : ""}`} onClick={() => setTab("plans")}>Plans</button>
          </div>
        </div>

        {tab === "apply" && (
          <div className="grid-main">
            <Onboarding />
            <JobFeed onUpgrade={onUpgrade} />
          </div>
        )}

        {tab === "tracker" && <Tracker onUpgrade={onUpgrade} />}

        {tab === "plans" && (
          <div>
            {upgradeFor && (
              <p className="muted" style={{ marginBottom: 12 }}>
                That feature needs a higher plan — here’s what unlocks it.
              </p>
            )}
            <PricingTiers />
          </div>
        )}
      </main>
    </>
  );
}
