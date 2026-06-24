// Single source of truth for what each plan unlocks.
// The same map is used by the UI (to show/lock features) and by the API
// routes (to actually enforce access server-side).

export const PLANS = {
  free: {
    id: "free",
    name: "Free",
    price: 0,
    blurb: "The hook — installs & sign-ups",
    matchLimit: 5, // match checks per month
    features: { match: true, tailor: false, autoApply: false, tracker: false },
  },
  pro: {
    id: "pro",
    name: "Pro",
    price: 299,
    blurb: "Apply smarter, yourself",
    matchLimit: Infinity,
    features: { match: true, tailor: true, autoApply: false, tracker: false },
  },
  gold: {
    id: "gold",
    name: "Gold",
    price: 599,
    blurb: "We apply for you",
    matchLimit: Infinity,
    features: { match: true, tailor: true, autoApply: true, tracker: true },
  },
};

export const FEATURE_MIN_PLAN = {
  match: "free",
  tailor: "pro",
  autoApply: "gold",
  tracker: "gold",
};

export function planAllows(planId, feature) {
  const plan = PLANS[planId] || PLANS.free;
  return Boolean(plan.features[feature]);
}

// IMPORTANT: real enforcement must verify the plan server-side from a token
// your website signs. See /api/verify-plan. Never trust a plan value that
// originates in the browser.
