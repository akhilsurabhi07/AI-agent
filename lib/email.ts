import { Resend } from 'resend';

// Lazy singleton — only instantiated at call time so the missing key
// doesn't crash the build when RESEND_API_KEY isn't set yet.
function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

const FROM = process.env.RESEND_FROM_EMAIL
  ? (process.env.RESEND_FROM_EMAIL.includes('<') ? process.env.RESEND_FROM_EMAIL : `ReshireAI <${process.env.RESEND_FROM_EMAIL}>`)
  : 'ReshireAI <admin@reshire.in>';
const SITE = process.env.NEXT_PUBLIC_APP_URL ?? 'https://ReshireAI-ivory-beta.vercel.app';

export async function sendPaymentSuccessEmail(params: {
  to:     string;
  name:   string;
  plan:   'pro' | 'premium';
  amount: number;
}) {
  const { to, name, plan, amount } = params;
  const isPremium  = plan === 'premium';
  const planName   = isPremium ? 'Premium' : 'Pro';
  const credits    = isPremium ? 500 : 100;
  const color      = isPremium ? '#d97706' : '#5b52e8';
  const icon       = isPremium ? '👑' : '⚡';
  const firstName  = name?.split(' ')[0] || 'there';

  try {
    await getResend()?.emails.send({
      from:    FROM,
      to,
      subject: `${icon} Your ReshireAI ${planName} Plan is Active!`,
      html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0ede8;font-family:'DM Sans',Arial,sans-serif;">
  <div style="max-width:560px;margin:40px auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

    <!-- Header -->
    <div style="background:${color};padding:36px 40px;text-align:center;">
      <div style="font-size:48px;margin-bottom:12px;">${icon}</div>
      <h1 style="color:#fff;font-size:26px;font-weight:800;margin:0;font-family:Arial,sans-serif;">
        ${planName} Plan Activated!
      </h1>
      <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:15px;">
        Welcome to ReshireAI ${planName}, ${firstName}
      </p>
    </div>

    <!-- Body -->
    <div style="padding:36px 40px;">
      <p style="font-size:16px;color:#1c1917;margin:0 0 20px;">Hi ${firstName},</p>
      <p style="font-size:15px;color:#57534e;line-height:1.7;margin:0 0 28px;">
        Your payment of <strong>₹${amount}/month</strong> was successful. Your <strong>${planName} plan</strong> is now active and your account has been upgraded.
      </p>

      <!-- Plan details box -->
      <div style="background:${color}0d;border:1px solid ${color}33;border-radius:14px;padding:22px 24px;margin-bottom:28px;">
        <p style="font-size:13px;font-weight:700;color:${color};text-transform:uppercase;letter-spacing:0.08em;margin:0 0 14px;">Your Plan Includes</p>
        <div style="display:grid;gap:10px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="width:20px;height:20px;background:${color}22;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;">✓</span>
            <span style="font-size:14px;color:#374151;"><strong>${credits} AI credits</strong> every month (resets automatically)</span>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="width:20px;height:20px;background:${color}22;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;">✓</span>
            <span style="font-size:14px;color:#374151;"><strong>Unlimited resumes</strong> — create as many as you need</span>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="width:20px;height:20px;background:${color}22;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;">✓</span>
            <span style="font-size:14px;color:#374151;"><strong>All templates</strong> and full ATS analysis</span>
          </div>
          ${isPremium ? `
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="width:20px;height:20px;background:${color}22;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;">✓</span>
            <span style="font-size:14px;color:#374151;"><strong>Unlimited AI chatbot</strong> + Chrome Extension access</span>
          </div>` : ''}
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="width:20px;height:20px;background:${color}22;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;">↻</span>
            <span style="font-size:14px;color:#374151;">Auto-renews at <strong>₹${amount}/month</strong> — cancel anytime from Settings</span>
          </div>
        </div>
      </div>

      <!-- CTA -->
      <div style="text-align:center;margin-bottom:28px;">
        <a href="${SITE}/dashboard" style="display:inline-block;padding:16px 40px;background:${color};color:#fff;font-size:15px;font-weight:700;text-decoration:none;border-radius:12px;box-shadow:0 4px 16px ${color}44;">
          Go to Dashboard →
        </a>
      </div>

      <p style="font-size:13px;color:#a8a29e;line-height:1.6;margin:0;">
        Questions? Reply to this email or contact us at <a href="mailto:admin@reshire.in" style="color:${color};text-decoration:none;">admin@reshire.in</a>.<br>
        To cancel your subscription, go to <a href="${SITE}/dashboard/settings" style="color:${color};text-decoration:none;">Settings → Billing</a>.
      </p>
    </div>

    <!-- Footer -->
    <div style="background:#faf7f4;padding:20px 40px;border-top:1px solid #e8e4de;text-align:center;">
      <p style="font-size:12px;color:#a8a29e;margin:0;">
        © 2026 ReshireAI · <a href="${SITE}/privacy" style="color:#a8a29e;">Privacy</a> · <a href="${SITE}/terms" style="color:#a8a29e;">Terms</a>
      </p>
    </div>
  </div>
</body>
</html>
      `,
    });
  } catch (err) {
    // Silent fail — email is non-critical; plan upgrade already succeeded
    console.error('[Email] sendPaymentSuccessEmail failed:', err);
  }
}

export async function sendMonthlyRenewalEmail(params: {
  to:   string;
  name: string;
  plan: 'pro' | 'premium';
}) {
  const { to, name, plan } = params;
  const planName  = plan === 'premium' ? 'Premium' : 'Pro';
  const credits   = plan === 'premium' ? 500 : 100;
  const color     = plan === 'premium' ? '#d97706' : '#5b52e8';
  const firstName = name?.split(' ')[0] || 'there';

  try {
    await getResend()?.emails.send({
      from:    FROM,
      to,
      subject: `↻ Your ReshireAI ${planName} plan has renewed — ${credits} fresh credits ready`,
      html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f0ede8;font-family:'DM Sans',Arial,sans-serif;">
  <div style="max-width:520px;margin:40px auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:${color};padding:28px 36px;text-align:center;">
      <p style="color:#fff;font-size:32px;margin:0 0 8px;">↻</p>
      <h2 style="color:#fff;font-size:22px;font-weight:800;margin:0;">${planName} Renewed Successfully</h2>
    </div>
    <div style="padding:32px 36px;">
      <p style="font-size:15px;color:#1c1917;margin:0 0 16px;">Hi ${firstName},</p>
      <p style="font-size:15px;color:#57534e;line-height:1.7;margin:0 0 24px;">
        Your <strong>${planName} plan</strong> has been renewed and your <strong>${credits} AI credits</strong> have been reset for this month.
      </p>
      <div style="text-align:center;margin-bottom:24px;">
        <a href="${SITE}/dashboard" style="display:inline-block;padding:14px 32px;background:${color};color:#fff;font-size:14px;font-weight:700;text-decoration:none;border-radius:12px;">
          Start Using Credits →
        </a>
      </div>
      <p style="font-size:12px;color:#a8a29e;text-align:center;margin:0;">
        To cancel, visit <a href="${SITE}/dashboard/settings" style="color:${color};">Settings → Billing</a>
      </p>
    </div>
  </div>
</body>
</html>
      `,
    });
  } catch (err) {
    console.error('[Email] sendMonthlyRenewalEmail failed:', err);
  }
}

export async function sendOTPEmail(params: {
  to:  string;
  otp: string;
}) {
  const { to, otp } = params;
  const color = '#5b52e8';

  try {
    const resend = getResend();
    if (!resend) throw new Error('Resend is not configured');

    await resend.emails.send({
      from:    FROM,
      to,
      subject: `🔑 Your Password Reset OTP — ReshireAI`,
      html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0ede8;font-family:'DM Sans',Arial,sans-serif;">
  <div style="max-width:480px;margin:40px auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <!-- Header -->
    <div style="background:${color};padding:28px 36px;text-align:center;">
      <div style="font-size:40px;margin-bottom:8px;">🔑</div>
      <h2 style="color:#fff;font-size:22px;font-weight:800;margin:0;font-family:Arial,sans-serif;">Reset Your Password</h2>
    </div>
    <!-- Body -->
    <div style="padding:32px 36px;text-align:center;">
      <p style="font-size:15px;color:#57534e;line-height:1.7;margin:0 0 20px;text-align:left;">
        You requested a password reset for your ReshireAI account. Please use the following One-Time Password (OTP) to reset your password. This OTP is valid for 15 minutes.
      </p>
      
      <!-- OTP display box -->
      <div style="background:#faf7f4;border:1.5px dashed #cdc8c0;border-radius:12px;padding:16px 24px;margin-bottom:24px;display:inline-block;letter-spacing:6px;font-size:32px;font-weight:800;color:${color};font-family:monospace;">
        ${otp}
      </div>

      <p style="font-size:13px;color:#a8a29e;line-height:1.6;margin:0;text-align:left;">
        If you did not request this, you can safely ignore this email. Your password will remain unchanged.
      </p>
    </div>
    <!-- Footer -->
    <div style="background:#faf7f4;padding:20px;border-top:1px solid #e8e4de;text-align:center;">
      <p style="font-size:12px;color:#a8a29e;margin:0;">
        © 2026 ReshireAI
      </p>
    </div>
  </div>
</body>
</html>
      `,
    });
  } catch (err) {
    console.error('[Email] sendOTPEmail failed:', err);
    throw err;
  }
}

