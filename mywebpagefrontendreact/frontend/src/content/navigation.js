// The site's pages, in menu order.
// `path` is the page address (pshivak.com/<path>), `label` is the menu text,
// `title` is the big heading at the top of the page.
// `icon` picks the heading icon: about, experience, education, skills, certifications, resume, contact.

export const pages = [
  { path: 'about', label: 'About', title: 'About', icon: 'about' },
  { path: 'experience', label: 'Experience', title: 'Experience', icon: 'experience' },
  { path: 'education', label: 'Education', title: 'Education', icon: 'education' },
  { path: 'technical', label: 'Technical Skills', title: 'Technical Skills', icon: 'skills' },
  { path: 'certifications', label: 'Certifications', title: 'Certifications', icon: 'certifications' },
  { path: 'resume', label: 'Resume', title: 'Resume', icon: 'resume' },
  { path: 'contact', label: 'Contact', title: 'Contact', icon: 'contact' }
];

// Page shown at pshivak.com/ and for unknown addresses.
export const homePage = 'about';
