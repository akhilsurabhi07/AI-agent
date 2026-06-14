import { Resend } from 'resend';

// ── Lazy singleton (same pattern as lib/groq.ts) ─────────────────────────────
let _resend: Resend | null = null;

export function getResend(): Resend {
  if (!_resend) {
    _resend = new Resend(process.env.RESEND_API_KEY!);
  }
  return _resend;
}

const FROM = () => process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

// ── Send a single email ──────────────────────────────────────────────────────
export async function sendEmail(
  to: string,
  subject: string,
  html: string,
): Promise<{ id?: string; error?: string }> {
  try {
    const { data, error } = await getResend().emails.send({
      from: FROM(),
      to,
      subject,
      html,
    });
    if (error) return { error: error.message };
    return { id: data?.id };
  } catch (err: any) {
    return { error: err.message ?? 'Failed to send email' };
  }
}

// ── Send batch emails (chunked into groups of 50) ────────────────────────────
export async function sendBatchEmails(
  recipients: string[],
  subject: string,
  html: string,
): Promise<{ sent: number; errors: string[] }> {
  const chunkSize = 50;
  let sent = 0;
  const errors: string[] = [];

  for (let i = 0; i < recipients.length; i += chunkSize) {
    const chunk = recipients.slice(i, i + chunkSize);
    try {
      const batch = chunk.map((to) => ({
        from: FROM(),
        to,
        subject,
        html,
      }));
      const { data, error } = await getResend().batch.send(batch);
      if (error) {
        errors.push(`Chunk ${Math.floor(i / chunkSize) + 1}: ${error.message}`);
      } else {
        sent += data?.data?.length ?? chunk.length;
      }
    } catch (err: any) {
      errors.push(`Chunk ${Math.floor(i / chunkSize) + 1}: ${err.message}`);
    }
  }

  return { sent, errors };
}
