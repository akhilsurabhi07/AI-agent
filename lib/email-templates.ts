// ── Email template type ──────────────────────────────────────────────────────
export interface EmailTemplate {
  id: string;
  name: string;
  icon: string;
  getTemplate: (appUrl: string) => { subject: string; body: string };
}

// ── Shared layout wrapper ────────────────────────────────────────────────────
function wrap(title: string, content: string, ctaText: string, ctaUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#f4f2ee;font-family:'DM Sans',system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ee;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06);">

<!-- Header -->
<tr><td style="background:linear-gradient(135deg,#5b52e8,#7c3aed);padding:36px 32px;text-align:center;">
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
    <tr>
      <td style="width:36px;height:36px;border-radius:10px;background:rgba(255,255,255,0.2);text-align:center;vertical-align:middle;font-size:18px;line-height:36px;">⚡</td>
      <td style="padding-left:10px;font-family:'DM Sans',system-ui,sans-serif;font-size:20px;font-weight:800;color:#ffffff;letter-spacing:-0.02em;">ReshireAI</td>
    </tr>
  </table>
  <p style="margin:12px 0 0;font-size:22px;font-weight:700;color:#ffffff;line-height:1.3;">${title}</p>
</td></tr>

<!-- Body -->
<tr><td style="padding:32px 32px 24px;">
  ${content}
</td></tr>

<!-- CTA -->
<tr><td style="padding:0 32px 32px;text-align:center;">
  <a href="${ctaUrl}" style="display:inline-block;padding:14px 36px;background:linear-gradient(135deg,#5b52e8,#7c3aed);color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;border-radius:10px;font-family:'DM Sans',system-ui,sans-serif;letter-spacing:0.02em;">${ctaText}</a>
</td></tr>

<!-- Footer -->
<tr><td style="padding:20px 32px;border-top:1px solid #f0ede8;text-align:center;">
  <p style="margin:0 0 6px;font-size:12px;color:#a8a29e;">You're receiving this because you signed up for ReshireAI.</p>
  <a href="${ctaUrl}/unsubscribe" style="font-size:12px;color:#78716c;text-decoration:underline;">Unsubscribe</a>
  <p style="margin:10px 0 0;font-size:11px;color:#d6d3d1;">© ${new Date().getFullYear()} ReshireAI. All rights reserved.</p>
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}

// ── Templates ────────────────────────────────────────────────────────────────
export const EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    id: 'ats_score',
    name: 'Check Your ATS Score',
    icon: '📊',
    getTemplate: (appUrl) => ({
      subject: '📊 Do you know your resume ATS score?',
      body: wrap(
        'Check Your ATS Score',
        `<p style="margin:0 0 16px;font-size:15px;color:#1c1917;line-height:1.6;">Hey {{name}},</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">Did you know that <strong style="color:#5b52e8;">75% of resumes</strong> are rejected by ATS systems before a human ever sees them?</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">Our AI-powered ATS scanner analyzes your resume against industry standards and gives you an instant score with actionable feedback.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 16px;background:#f9f7f4;border-radius:12px;padding:0;">
  <tr><td style="padding:16px 24px;">
    <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#5b52e8;">What you'll get:</p>
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.8;">✅ Overall ATS compatibility score<br/>✅ Keyword analysis for your role<br/>✅ Formatting issue detection<br/>✅ Quick-fix suggestions</p>
  </td></tr>
</table>`,
        'Check My ATS Score →',
        `${appUrl}/dashboard`,
      ),
    }),
  },
  {
    id: 'create_resume',
    name: 'Create Your First Resume',
    icon: '📝',
    getTemplate: (appUrl) => ({
      subject: '📝 Ready to build your perfect resume?',
      body: wrap(
        'Create Your First Resume',
        `<p style="margin:0 0 16px;font-size:15px;color:#1c1917;line-height:1.6;">Welcome {{name}}! 👋</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">Thanks for joining ReshireAI! You're one step away from creating a resume that <strong style="color:#5b52e8;">actually gets interviews</strong>.</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">Our AI-powered builder helps you craft a professional, ATS-optimized resume in minutes — not hours.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 16px;background:#f9f7f4;border-radius:12px;">
  <tr><td style="padding:16px 24px;">
    <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#5b52e8;">Get started in 3 steps:</p>
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.8;">1️⃣ Choose from stunning templates<br/>2️⃣ Fill in your details (AI auto-generates bullets!)<br/>3️⃣ Download your polished PDF</p>
  </td></tr>
</table>
<p style="margin:0;font-size:14px;color:#78716c;line-height:1.6;">It takes less than 5 minutes. Seriously.</p>`,
        'Create My Resume →',
        `${appUrl}/dashboard`,
      ),
    }),
  },
  {
    id: 'upgrade_pro',
    name: 'Upgrade to Pro',
    icon: '⚡',
    getTemplate: (appUrl) => ({
      subject: '⚡ Unlock the full power of ReshireAI Pro',
      body: wrap(
        'Upgrade to Pro',
        `<p style="margin:0 0 16px;font-size:15px;color:#1c1917;line-height:1.6;">Hey {{name}},</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">You've been using ReshireAI — and we think you're ready to <strong style="color:#5b52e8;">take it to the next level</strong>.</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">With Pro, you get everything you need to land your dream job:</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 16px;">
  <tr><td style="padding:12px 16px;background:#f9f7f4;border-radius:10px;margin-bottom:8px;">
    <p style="margin:0;font-size:14px;color:#1c1917;line-height:1.8;">
      ⚡ <strong>Unlimited AI Credits</strong> — Generate bullet points, summaries & more<br/>
      🎨 <strong>Premium Templates</strong> — Stand out with exclusive designs<br/>
      🤖 <strong>AI Job Agent</strong> — Auto-find matching jobs for your profile<br/>
      📊 <strong>Advanced ATS</strong> — Detailed breakdown + role-specific analysis<br/>
      ✉️ <strong>Cold Email Generator</strong> — Reach hiring managers directly<br/>
      💬 <strong>AI Career Coach</strong> — Unlimited chat with your personal assistant
    </p>
  </td></tr>
</table>
<p style="margin:0;font-size:14px;color:#78716c;line-height:1.6;">Join thousands of professionals who upgraded and got hired faster.</p>`,
        'Upgrade to Pro →',
        `${appUrl}/pricing`,
      ),
    }),
  },
  {
    id: 'new_feature',
    name: 'New Feature: AI Job Agent',
    icon: '🤖',
    getTemplate: (appUrl) => ({
      subject: '🤖 NEW: AI Job Agent just launched!',
      body: wrap(
        'Introducing AI Job Agent',
        `<p style="margin:0 0 16px;font-size:15px;color:#1c1917;line-height:1.6;">Hey {{name}},</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">We just shipped something <strong style="color:#5b52e8;">game-changing</strong> — and you're among the first to know.</p>
<p style="margin:0 0 20px;font-size:15px;color:#44403c;line-height:1.6;">Meet the <strong>AI Job Agent</strong> 🤖 — your personal job search assistant that:</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 20px;">
  <tr><td style="padding:16px 20px;background:linear-gradient(135deg,rgba(91,82,232,0.06),rgba(124,58,237,0.06));border-radius:12px;border-left:4px solid #5b52e8;">
    <p style="margin:0;font-size:14px;color:#1c1917;line-height:2;">
      🔍 Analyzes your resume to understand your skills<br/>
      🎯 Finds perfectly matching job opportunities<br/>
      📊 Scores each match based on your profile<br/>
      📝 Generates tailored cover letters instantly<br/>
      💡 Gives you a personalized job search strategy
    </p>
  </td></tr>
</table>
<p style="margin:0;font-size:14px;color:#78716c;line-height:1.6;">Stop spending hours searching for jobs. Let AI do the heavy lifting.</p>`,
        'Try AI Job Agent →',
        `${appUrl}/dashboard`,
      ),
    }),
  },
  {
    id: 'special_offer',
    name: 'Special 50% Off Pro',
    icon: '🎉',
    getTemplate: (appUrl) => ({
      subject: '🎉 Limited Time: 50% OFF ReshireAI Pro!',
      body: wrap(
        'Special 50% Off Pro',
        `<p style="margin:0 0 16px;font-size:15px;color:#1c1917;line-height:1.6;">Hey {{name}},</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">We're running an <strong style="color:#e11d48;">exclusive flash sale</strong> — and you're on the list.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 20px;">
  <tr><td style="padding:24px;background:linear-gradient(135deg,#fef2f2,#fff1f2);border-radius:12px;text-align:center;border:1px solid #fecdd3;">
    <p style="margin:0 0 4px;font-size:40px;font-weight:800;color:#e11d48;font-family:'DM Sans',system-ui,sans-serif;">50% OFF</p>
    <p style="margin:0 0 8px;font-size:15px;color:#44403c;font-weight:600;">ReshireAI Pro — Limited Time Only</p>
    <p style="margin:0;font-size:13px;color:#78716c;">Use code <strong style="color:#e11d48;background:#fef2f2;padding:2px 8px;border-radius:4px;">RESUME50</strong> at checkout</p>
  </td></tr>
</table>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 16px;background:#f9f7f4;border-radius:10px;">
  <tr><td style="padding:14px 20px;">
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.8;">
      ✅ Unlimited AI credits &nbsp;•&nbsp; ✅ Premium templates<br/>
      ✅ AI Job Agent &nbsp;•&nbsp; ✅ Cold email generator<br/>
      ✅ Priority support &nbsp;•&nbsp; ✅ All future features
    </p>
  </td></tr>
</table>
<p style="margin:0;font-size:13px;color:#e11d48;font-weight:600;">⏰ Offer expires in 48 hours. Don't miss out!</p>`,
        'Claim 50% Off →',
        `${appUrl}/pricing`,
      ),
    }),
  },
  {
    id: 'resume_tips',
    name: 'Resume Tips & Tricks',
    icon: '💡',
    getTemplate: (appUrl) => ({
      subject: '💡 5 resume tips that actually get interviews',
      body: wrap(
        'Resume Tips & Tricks',
        `<p style="margin:0 0 16px;font-size:15px;color:#1c1917;line-height:1.6;">Hey {{name}},</p>
<p style="margin:0 0 16px;font-size:15px;color:#44403c;line-height:1.6;">We've reviewed thousands of resumes. Here are the <strong style="color:#5b52e8;">top 5 tips</strong> that separate the ones that get interviews from the ones that get ignored:</p>

<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 8px;">
  <tr><td style="padding:12px 16px;background:#f9f7f4;border-radius:10px;margin-bottom:6px;">
    <p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#5b52e8;">1. Quantify everything</p>
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.5;">"Increased revenue by 40%" beats "Responsible for sales" every time.</p>
  </td></tr>
</table>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 8px;">
  <tr><td style="padding:12px 16px;background:#f9f7f4;border-radius:10px;">
    <p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#5b52e8;">2. Lead with action verbs</p>
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.5;">Start bullets with "Spearheaded", "Launched", "Architected" — not "Worked on".</p>
  </td></tr>
</table>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 8px;">
  <tr><td style="padding:12px 16px;background:#f9f7f4;border-radius:10px;">
    <p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#5b52e8;">3. Match keywords to the job</p>
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.5;">Mirror the exact terms from the job description. ATS systems match literally.</p>
  </td></tr>
</table>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 8px;">
  <tr><td style="padding:12px 16px;background:#f9f7f4;border-radius:10px;">
    <p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#5b52e8;">4. Keep it to one page</p>
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.5;">Unless you're 10+ years in — one focused page beats two weak ones.</p>
  </td></tr>
</table>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 16px;">
  <tr><td style="padding:12px 16px;background:#f9f7f4;border-radius:10px;">
    <p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#5b52e8;">5. Use our ATS scanner</p>
    <p style="margin:0;font-size:13px;color:#57534e;line-height:1.5;">Get an instant score and know exactly what to fix before applying.</p>
  </td></tr>
</table>

<p style="margin:0;font-size:14px;color:#78716c;line-height:1.6;">Ready to apply these tips? Our AI can do it for you instantly.</p>`,
        'Optimize My Resume →',
        `${appUrl}/dashboard`,
      ),
    }),
  },
];
