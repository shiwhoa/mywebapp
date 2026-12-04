import React from 'react';

export default function About() {
  return (
    <section className="about-section">
      <div className="about-text">
        <h1>Hi, I'm Shiva!</h1>
        <p>
          I'm a <strong>Seasoned Semantic Ontology specialist and AI Architect</strong> with Neo4j Professional
          with certifications in Databricks architect and Neo4j certifications amongst others.
        </p>
        <p>
          I combine deep <strong>Oil &amp; Gas and Energy industry</strong> domain knowledge with experience
          building knowledge graphs, semantic ontologies, agentic systems, streaming pipelines, and
          Databricks lakehouse solutions.
        </p>
        <p>
          My work spans Neo4j, RDF/RDF-star, Amazon Neptune, Agent-to-Agent frameworks, MCP servers,
          Unity Catalog, real-time IoT telemetry, and cloud-scale agent deployment.
        </p>
      </div>
      <div className="about-image">
        <img src="/images/shiva.jpg" alt="P Shiva Kumar" />
      </div>
    </section>
  );
}
