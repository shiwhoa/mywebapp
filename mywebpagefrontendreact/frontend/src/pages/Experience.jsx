import React from 'react';

const experience = [
  {
    company: 'BKO AI, Houston, Texas', role: 'AI Architect / Knowledge Graph Specialist / Databricks Engineer', date: 'Jan 2024 – Current', image: 'Bko.jpg',
    bullets: [
      'Built refinery digital twin models and Neo4j labeled property graphs for semantic search and GraphRAG-powered LLM interaction.',
      'Designed RDF knowledge graphs on Amazon Neptune using W3C ontologies, canonical IRIs, JSON-LD, Turtle, SHACL, and SPARQL.',
      'Built document ingestion, chunking, embedding, vector search, MCP servers, and orchestrator agents with Agent-to-Agent communication.',
      'Created an end-to-end Agent Builder SDK and VS Code extension with guardrails, evaluations, LiteLLM routing, observability, and Terraform-managed IAM.',
      'Built Databricks Bronze-Silver-Gold pipelines, Delta Lake tables, Unity Catalog controls, and secure classic/serverless compute networking.',
      'Configured Databricks AI Gateway and Agent-Bricks for governed, domain-specific refinery telemetry agents.'
    ]
  },
  {
    company: 'EOG Resources, Houston, Texas', role: 'Big Data Engineer / AI Engineer', date: 'Dec 2022 – Jan 2024', image: 'Eog.jpg',
    bullets: [
      'Architected RabbitMQ and Spark Structured Streaming ingestion for high-frequency oil-well telemetry.',
      'Implemented Pydantic and Avro/JSON schema validation, checkpointing, watermarking, and schema evolution.',
      'Built Azure Databricks lakehouse workflows and automated ELT pipelines from Iceberg data lakes into Snowflake.',
      'Created FastAPI endpoints, GraphQL optimization, Hugging Face NLP applications, React.js dashboards, and Next.js monitoring tools.'
    ]
  },
  {
    company: 'ExxonMobil Corporation, Singapore', role: 'Data Scientist / Data Engineer / Technical Lead', date: 'Dec 2016 – Sep 2020', image: 'Exxon.jpg',
    bullets: [
      'Built predictive-maintenance, time-series, regression, and anomaly-detection pipelines for refinery equipment.',
      'Processed millions of daily records from PI System, SAP, and LIMS using Python, Pandas, PySpark, and Apache Airflow.',
      'Established refinery reliability improvements with JMP and Tableau generating approximately $1M USD/year in margin.',
      'Applied linear programming to improve energy and production schedules, generating approximately $1.4M USD/year.'
    ]
  }
];

export default function Experience() {
  return (
    <section className="card-container">
      {experience.map((item) => (
        <article className="profile-card" key={item.company}>
          <img src={`/images/${item.image}`} alt={`${item.company} logo`} />
          <div className="card-content">
            <h2>{item.company}</h2>
            <p><em>{item.role}</em> <span className="date"><strong>{item.date}</strong></span></p>
            <ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
          </div>
        </article>
      ))}
    </section>
  );
}
