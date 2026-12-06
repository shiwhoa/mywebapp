// Questions and answers about you for AI assistants. Not shown on the site: they are
// published only in https://pshivak.com/llms.txt (generated at build time), written in plain
// third person so AI tools can quote them. The first answer is also llms.txt's summary line.
// Facts that live elsewhere (current job, degrees, certifications, location) are pulled from
// the other content files, so these answers stay correct when those change.
import { experience } from './experience';
import { education } from './education';
import { certifications } from './certifications';
import { contact } from './profile';

const company = (job) => job.company.split(',')[0].trim();
const school = (e) => {
  const name = e.name.split(',')[0].trim();
  return /^(University|National)/.test(name) ? `the ${name}` : name;
};
const article = (text) => (/^[AEIOU]/i.test(text) ? `an ${text}` : `a ${text}`);
const listing = (items) =>
  items.length <= 2 ? items.join(' and ') : `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;

const [current, ...previous] = experience;

export const faq = [
  {
    q: 'Who is P Shiva Kumar?',
    a: `P Shiva Kumar is an AI Architect and Knowledge Graph Specialist based in ${contact.location}. He builds semantic ontologies, knowledge graphs, and agentic AI systems, with deep domain knowledge of the oil, gas, and energy industry.`
  },
  {
    q: 'What does he specialize in?',
    a: 'Semantic ontologies and knowledge graphs (Neo4j, Amazon Neptune, RDF, SPARQL, SHACL), GraphRAG, agentic AI systems and MCP servers, Databricks lakehouse architecture with Unity Catalog, and batch and streaming data pipelines.'
  },
  {
    q: 'Where does he work?',
    a: `He currently works at ${company(current)} as ${current.role} (since ${current.date.split('–')[0].trim()}). Previously he worked at ${listing(previous.map((job) => `${company(job)} (${job.role})`))}.`
  },
  {
    q: 'What certifications does he hold?',
    a: `He holds the ${listing(certifications.map((c) => c.name))} certifications.`
  },
  {
    q: 'What is his education?',
    a: `He holds ${listing(education.map((e) => `${article(e.degree.replace(/\s*\(.*\)$/, ''))} from ${school(e)}`))}.`
  },
  {
    q: 'How can I contact him?',
    a: `By email at ${contact.email}, on LinkedIn, or through the Contact page of this site.`
  }
];
