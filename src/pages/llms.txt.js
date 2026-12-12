// /llms.txt — a plain-text summary of who Ahmed is and what he offers, for AI
// assistants and search tools (ChatGPT, Claude, Perplexity) that read it when
// they look up the site. Built from the same data as the pages, so it stays current.
import { getCollection } from 'astro:content';
import resume from '../data/resume.json';
import services from '../data/services.json';

export async function GET(context) {
  const site = context.site.toString().replace(/\/$/, '');
  const posts = (await getCollection('blog')).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

  const price = (s) => {
    const items = s.pricing?.items ?? [];
    const nums = items.map((i) => Number(String(i.price).replace(/[^\d.]/g, ''))).filter((n) => n > 0);
    return nums.length ? ` From US$${Math.min(...nums)}.` : '';
  };

  const lines = [
    `# ${resume.name}`,
    '',
    `> ${resume.name} is a freelance software developer based in ${resume.contact.location}, working remotely with clients worldwide. ` +
      'He builds full-stack web apps (React, Node.js, Python), Solidity smart contracts with Foundry, Go backend services, ' +
      'Android apps from existing websites (Capacitor), AI integrations, and Open Journal Systems (OJS) upgrades. ' +
      'He also runs Spectra, a video and audio analysis service for Urdu, Punjabi, Roman Urdu, Hindi and English.',
    '',
    `Contact: ${site}/contact · Email: ${resume.contact.email} · GitHub: ${resume.contact.github} · LinkedIn: ${resume.contact.linkedin} · Upwork: ${resume.contact.upwork}`,
    '',
    '## Services',
    '',
    ...services.services.map((s) => `- [${s.navLabel}](${site}/services/${s.slug}): ${s.shortDesc}${price(s)}`),
    '',
    '## Projects',
    '',
    ...resume.projects
      .filter((p) => p.resume !== false)
      .map((p) => `- ${p.name}: ${p.resumeDesc || p.shortDesc || ''}${p.url ? ` (${p.url})` : ''}`),
    '',
    '## Articles',
    '',
    ...posts.map((p) => `- [${p.data.title}](${site}/blog/${p.id}): ${p.data.excerpt}`),
    '',
    '## Key pages',
    '',
    `- [About](${site}/about)`,
    `- [Projects](${site}/projects)`,
    `- [Services](${site}/services)`,
    `- [Resources and guides](${site}/resources)`,
    `- [Blog](${site}/blog)`,
    '',
  ];

  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
