"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { PLANS } from "@/lib/plans";

const AppCtx = createContext(null);
export const useApp = () => useContext(AppCtx);

const KEY = "reshire_state_v1";

const initial = {
  plan: "free",
  profile: { resume: "", resumeFile: "", portfolioUrl: "", headline: "", location: "", noticePeriod: "", expectedCtc: "", workAuth: "Indian citizen" },
  threshold: 75,
  matchesUsed: 0,
  applications: [], // { id, title, company, stage }
};

export function AppProvider({ children }) {
  const [state, setState] = useState(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...initial, ...JSON.parse(raw) });
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
    }
  }, [state, ready]);

  const update = (patch) => setState((s) => ({ ...s, ...patch }));
  const setProfile = (patch) => setState((s) => ({ ...s, profile: { ...s.profile, ...patch } }));

  // Verify the plan against the website's signed token (see /api/verify-plan).
  const verifyPlan = async (token) => {
    try {
      const r = await fetch("/api/verify-plan", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const d = await r.json();
      update({ plan: d.plan || "free" });
      return d;
    } catch { return { plan: "free", verified: false }; }
  };

  const addApplication = (job, stage = "applied") =>
    setState((s) => {
      if (s.applications.some((a) => a.id === job.id)) return s;
      return { ...s, applications: [{ id: job.id, title: job.title, company: job.company, stage }, ...s.applications] };
    });

  const moveApplication = (id, stage) =>
    setState((s) => ({ ...s, applications: s.applications.map((a) => (a.id === id ? { ...a, stage } : a)) }));

  const planObj = PLANS[state.plan] || PLANS.free;

  return (
    <AppCtx.Provider value={{ ...state, ready, planObj, update, setProfile, verifyPlan, addApplication, moveApplication }}>
      {children}
    </AppCtx.Provider>
  );
}
