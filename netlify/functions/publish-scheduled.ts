import type { Config } from '@netlify/functions';

const MAX_RETRIES = 3;

async function triggerScheduledPublish(url: string, secret: string): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secret}`,
          'Content-Type': 'application/json',
        },
      });
      if (res.ok) return res;
      lastError = new Error(`HTTP ${res.status}: ${await res.text()}`);
    } catch (err) {
      lastError = err;
    }
    if (attempt < MAX_RETRIES) {
      await new Promise((r) => setTimeout(r, attempt * 1500));
    }
  }
  throw lastError;
}

export default async function handler() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || '').replace(/\/$/, '');
  const cronSecret = process.env.CRON_SECRET;

  if (!siteUrl || !cronSecret) {
    console.error('[ScheduledPublish] Missing NEXT_PUBLIC_SITE_URL or CRON_SECRET');
    return new Response('Missing configuration', { status: 500 });
  }

  try {
    const res = await triggerScheduledPublish(`${siteUrl}/api/cron/publish-scheduled`, cronSecret);
    const body = await res.text();
    console.log('[ScheduledPublish] Completed:', body);
    return new Response(body, { status: 200 });
  } catch (err) {
    console.error('[ScheduledPublish] Failed after retries:', err);
    return new Response('Scheduled publish failed', { status: 500 });
  }
}

export const config: Config = {
  schedule: '*/5 * * * *',
};
