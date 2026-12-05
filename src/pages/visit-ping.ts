// Sends a phone notification (via ntfy) when someone opens the site.
import type { APIRoute } from 'astro';
export const prerender = false;
const TOPIC = 'ahmed-visits-f1750607b29c692c';
const BOTS = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|whatsapp|telegram|discord|vercel|python|curl|wget|axios|node-fetch|go-http/i;

function flag(cc: string) {
  if (!cc || cc.length !== 2) return '🌍';
  return String.fromCodePoint(...[...cc.toUpperCase()].map(c => 0x1f1e6 + c.charCodeAt(0) - 65));
}

function device(ua: string) {
  if (/iphone|ipad/i.test(ua)) return 'iPhone';
  if (/android/i.test(ua)) return 'Android';
  if (/windows/i.test(ua)) return 'Windows';
  if (/mac os/i.test(ua)) return 'Mac';
  if (/linux/i.test(ua)) return 'Linux';
  return 'Unknown device';
}

async function notifyVisit({ site, origin, path, ref, headers, event, detail }: { site: string; origin: string; path?: string; ref?: string; headers: Headers; event?: string; detail?: string }) {
  const ua = headers.get('user-agent') || '';
  if (!ua || BOTS.test(ua)) return 'bot';
  const cc = headers.get('x-vercel-ip-country') || '';
  const city = decodeURIComponent(headers.get('x-vercel-ip-city') || '');
  const cleanPath = String(path || '/').slice(0, 200);
  const ev = String(event || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  // Keep line breaks (the "Left after …" summary lists one page per line).
  const det = String(detail || '').split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 15).join('\n').slice(0, 1200);
  let from = 'direct';
  try { if (ref) from = new URL(ref).hostname.replace(/^www\./, ''); } catch {}
  if (from && origin && from === new URL(origin).hostname.replace(/^www\./, '')) from = 'direct';
  const where = [city, cc].filter(Boolean).join(', ') || 'Unknown location';
  await fetch('https://ntfy.sh/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      topic: TOPIC,
      title: ev ? `${flag(cc)} ${site}: ${ev}` : `${flag(cc)} ${site} visitor`,
      // The "Left after …" summary already lists every page, so it skips the Page line.
      message: (det ? det + '\n' : '') + (ev && ev.startsWith('Left after') ? '' : `${ev ? 'Page: ' : ''}${cleanPath}\n`) + `From: ${from} · ${device(ua)} · ${where}`,
      tags: [ev ? 'point_right' : 'eyes'],
      click: origin + cleanPath,
    }),
  });
  return 'sent';
}

export const POST: APIRoute = async ({ request }) => {
  let data: any = {};
  try { data = await request.json(); } catch {}
  const origin = new URL(request.url).origin;
  try {
    await notifyVisit({ site: 'Portfolio', origin, path: data.path, ref: data.ref, headers: request.headers, event: data.event, detail: data.detail });
  } catch {}
  return new Response(null, { status: 204 });
};
