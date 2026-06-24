// Single source of truth for what each plan unlocks.
// Used by the chrome-agent UI (to show/lock features) and by the API
// routes (to actually enforce access server-side).

export const PLANS = {
  free: {
    id: 'free',
    name: 'Free',
    price: 0,
    blurb: 'The hook — installs & sign-ups',
    matchLimit: 5, // match checks per month
    features: { match: true, tailor: false, autoApply: false, tracker: false },
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    price: 149,
    originalPrice: 299,
    blurb: 'Apply smarter, yourself',
    matchLimit: Infinity,
    features: { match: true, tailor: true, autoApply: false, tracker: false },
  },
  gold: {
    id: 'gold',
    name: 'Gold',
    price: 299,
    originalPrice: 599,
    blurb: 'We apply for you',
    matchLimit: Infinity,
    features: { match: true, tailor: true, autoApply: true, tracker: true },
  },
} as const;

export type PlanId = keyof typeof PLANS;

export const FEATURE_MIN_PLAN = {
  match: 'free',
  tailor: 'pro',
  autoApply: 'gold',
  tracker: 'gold',
};

export function planAllows(planId: string, feature: string): boolean {
  const plan = PLANS[planId as PlanId] || PLANS.free;
  return Boolean((plan.features as Record<string, boolean>)[feature]);
}
