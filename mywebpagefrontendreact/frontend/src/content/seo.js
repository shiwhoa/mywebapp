// How the site appears in Google/Bing results, AI search answers, and link previews
// (LinkedIn, Slack, iMessage...). None of this text is shown on the pages themselves.

// The address search engines should treat as the real one (www.pshivak.com shows the same site).
export const siteUrl = 'https://pshivak.com';

// Browser-tab / search-result title. Each page's title is "<page> · <siteName>", the home page is just siteName.
export const siteName = "Shiva's Profile";

// Who the site is about (used for structured data that search engines and AI assistants read).
export const person = {
  name: 'P Shiva Kumar',
  alternateName: 'Shiva',
  jobTitle: 'AI Architect and Knowledge Graph Specialist',
  image: '/images/shiva.jpg',
  knowsAbout: [
    'Semantic ontologies', 'Knowledge graphs', 'GraphRAG', 'Agentic AI', 'Neo4j', 'Amazon Neptune',
    'RDF', 'SPARQL', 'SHACL', 'Databricks', 'Unity Catalog', 'Data engineering', 'Streaming data pipelines',
    'Oil and gas industry', 'Energy industry'
  ]
};

// Default description (about 150 characters works best; search results cut off longer text).
export const description =
  'P Shiva Kumar: AI Architect and Ontologist in Houston specializing in knowledge graphs, semantic ontologies, GraphRAG, agentic AI and Databricks.';

// Per-page descriptions; pages not listed use the default above.
export const pageDescriptions = {
  experience: 'Experience of P Shiva Kumar at BKO AI, EOG Resources and ExxonMobil: knowledge graphs, agentic AI, Databricks, and IoT data pipelines.',
  education: 'P Shiva Kumar: MS in Computer Science, Texas Tech University; BEng in Chemical Engineering, National University of Singapore.',
  technical: 'Technical skills of P Shiva Kumar: Python, graph and vector databases, AWS, Azure, Databricks, agent frameworks, and big data.',
  certifications: 'Certifications and awards of P Shiva Kumar: Neo4j Certified Professional, Neo4j Graph Data Science, TigerGraph, Databricks Platform Architect.',
  resume: 'Résumé of P Shiva Kumar, AI Architect and Knowledge Graph Specialist. View or download the PDF.',
  contact: 'Contact P Shiva Kumar in Houston, Texas: email, phone, GitHub and LinkedIn.'
};
