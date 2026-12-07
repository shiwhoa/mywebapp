// The site's pages, in menu order.
// `path` is the page address (pshivak.com/<path>), `label` is the menu text,
// `title` is the big heading at the top of the page.

export const pages = [
  { path: 'about', label: 'About', title: 'About' },
  { path: 'experience', label: 'Experience', title: 'Experience' },
  { path: 'education', label: 'Education', title: 'Education' },
  { path: 'technical', label: 'Technical Skills', title: 'Technical Skills' },
  { path: 'certifications', label: 'Certifications', title: 'Certifications' },
  { path: 'resume', label: 'Resume', title: 'Resume' },
  { path: 'contact', label: 'Contact', title: 'Contact' }
];

// Private pages: not in the menu or sitemap, and search engines are told not to index them.
// pshivak.com/stats shows visitor statistics; it must be protected with Cloudflare Access
// (see docs/stats-page.md).
export const hiddenPages = [
  { path: 'stats', title: 'Site stats' }
];

// Page shown at pshivak.com/ and for unknown addresses.
export const homePage = 'about';
