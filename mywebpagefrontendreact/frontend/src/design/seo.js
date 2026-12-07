// Builds each page's <head> tags for search engines, AI crawlers and link previews,
// from the text in content/seo.js plus the rest of content/. Used at build time by
// scripts/prerender.mjs (and pageTitle() also by Layout to set the browser-tab title).
import { hiddenPages, homePage, pages } from '../content/navigation';
import { contact, socialLinks } from '../content/profile';
import { description, pageDescriptions, person, siteName, siteUrl } from '../content/seo';
import { experience } from '../content/experience';
import { resume as resumeContent } from '../content/resume';
import { education } from '../content/education';
import { awards, certifications } from '../content/certifications';
import { faq } from '../content/faq';
import { skillGroups } from '../content/skills';

const firstPart = (text) => text.split(',')[0].trim();
// Social links other than this website itself (GitHub, LinkedIn...).
const externalProfiles = () => socialLinks.filter((l) => !l.href.includes(new URL(siteUrl).hostname));

export const isHidden = (path) => hiddenPages.some((p) => p.path === path);

export function pageTitle(path) {
  const page = [...pages, ...hiddenPages].find((p) => p.path === path);
  return !page || path === homePage ? siteName : `${page.title} · ${siteName}`;
}

export function pageUrl(path) {
  return `${siteUrl}/${path}`;
}

function personData() {
  const [city, region, country] = contact.location.split(',').map((s) => s.trim());
  const current = experience[0];
  return {
    '@type': 'Person',
    '@id': `${siteUrl}/#person`,
    name: person.name,
    alternateName: person.alternateName,
    jobTitle: person.jobTitle,
    url: siteUrl,
    image: siteUrl + person.image,
    address: { '@type': 'PostalAddress', addressLocality: city, addressRegion: region, addressCountry: country },
    worksFor: current && { '@type': 'Organization', name: firstPart(current.company) },
    alumniOf: education.map((e) => ({ '@type': 'CollegeOrUniversity', name: firstPart(e.name) })),
    hasCredential: certifications.map((c) => ({
      '@type': 'EducationalOccupationalCredential',
      name: c.name,
      recognizedBy: { '@type': 'Organization', name: c.issuer }
    })),
    knowsAbout: person.knowsAbout,
    sameAs: externalProfiles().map((l) => l.href)
  };
}

// Schema.org JSON-LD: the site, the person, and (on the home/about page) a ProfilePage.
export function structuredData(path) {
  const url = pageUrl(path);
  const graph = [
    { '@type': 'WebSite', '@id': `${siteUrl}/#website`, url: siteUrl, name: siteName, about: { '@id': `${siteUrl}/#person` } },
    personData(),
    {
      '@type': path === homePage ? 'ProfilePage' : 'WebPage',
      '@id': `${url}#page`,
      url,
      name: pageTitle(path),
      description: pageDescriptions[path] || description,
      isPartOf: { '@id': `${siteUrl}/#website` },
      ...(path === homePage ? { mainEntity: { '@id': `${siteUrl}/#person` } } : { about: { '@id': `${siteUrl}/#person` } })
    }
  ];
  return { '@context': 'https://schema.org', '@graph': graph };
}

const escapeAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// All <head> tags for one page, as an HTML string.
export function headTags(path) {
  const title = pageTitle(path);
  // Private pages: just a title and "don't index"; no description, canonical, previews or structured data.
  if (isHidden(path)) {
    return [`<title>${escapeAttr(title)}</title>`, '<meta name="robots" content="noindex, nofollow" />'].join('\n    ');
  }
  const desc = pageDescriptions[path] || description;
  const url = pageUrl(path);
  const image = siteUrl + person.image;
  const json = JSON.stringify(structuredData(path)).replace(/</g, '\\u003c');
  return [
    `<title>${escapeAttr(title)}</title>`,
    `<meta name="description" content="${escapeAttr(desc)}" />`,
    `<meta name="robots" content="index, follow" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="profile" />`,
    `<meta property="og:site_name" content="${escapeAttr(siteName)}" />`,
    `<meta property="og:title" content="${escapeAttr(title)}" />`,
    `<meta property="og:description" content="${escapeAttr(desc)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:alt" content="${escapeAttr(person.name)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(desc)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<script type="application/ld+json">${json}</script>`
  ].join('\n    ');
}

// /llms.txt: a plain-text (Markdown) summary for AI assistants, per the llms.txt proposal
// (llmstxt.org). Generated from content/ on every build by scripts/prerender.mjs.
export function llmsText() {
  const lines = [
    `# ${person.name}`,
    '',
    `> ${faq[0].a}`,
    '',
    `Website: ${siteUrl} · Location: ${contact.location}`,
    `Profiles: ${externalProfiles().map((l) => `[${l.label}](${l.href})`).join(', ')}`,
    '',
    '## Pages',
    '',
    ...pages.map((p) => `- [${p.title}](${pageUrl(p.path)}): ${pageDescriptions[p.path] || description}`),
    '',
    '## Quick facts',
    '',
    ...faq.slice(1).flatMap(({ q, a }) => [`### ${q}`, '', a, '']),
    '## Experience',
    '',
    ...experience.flatMap((job) => [`### ${job.role}, ${job.company} (${job.date})`, '', ...job.bullets.map((b) => `- ${b}`), '']),
    '## Education',
    '',
    ...education.map((e) => `- ${e.degree}, ${e.name} (${e.date})`),
    '',
    '## Certifications',
    '',
    ...certifications.map((c) => `- ${c.name} (${c.issuer})`),
    '',
    '## Awards',
    '',
    ...awards.map((a) => `- ${a.name}, ${a.issuer}`),
    '',
    '## Technical skills',
    '',
    ...skillGroups.map(([group, items]) => `- ${group}: ${items.join(', ')}`),
    '',
    `## Résumé`,
    '',
    `- [PDF](${siteUrl}${encodeURI(resumeContent.pdf)})`,
    ''
  ];
  return lines.join('\n').replace(/\*\*/g, '');
}

export { pages, homePage, hiddenPages };
