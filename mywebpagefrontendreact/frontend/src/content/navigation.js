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

// Page shown at pshivak.com/ and for unknown addresses.
export const homePage = 'about';
