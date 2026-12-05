// Certifications page: intro line, then each group is shown as a heading with gold cards.

export const intro = 'Professional Certifications and awards';

export const certifications = [
  { name: 'Neo4j Certified Professional', issuer: 'Neo4j', category: 'Graph Database' },
  { name: 'Neo4j Graph Data Science Certification', issuer: 'Neo4j', category: 'Graph Data Science' },
  { name: 'TigerGraph Associate Certification', issuer: 'TigerGraph', category: 'Graph Database' },
  { name: 'AWS Databricks Platform Architect', issuer: 'Databricks / AWS', category: 'Cloud Data Platform' },
  { name: 'Azure Databricks Platform Architect', issuer: 'Databricks / Microsoft', category: 'Cloud Data Platform' }
];

export const awards = [
  { name: 'Best NLP Hack', issuer: 'Texas A&M Hackathon', category: 'Hackathon' },
  { name: 'Outstanding Award — Plant Turnaround', issuer: 'ExxonMobil', category: 'Industry Award' },
  { name: 'Plant Restart Award', issuer: 'ExxonMobil', category: 'Industry Award' }
];

export const groups = [
  { title: 'Certifications', items: certifications },
  { title: 'Awards', items: awards }
];
