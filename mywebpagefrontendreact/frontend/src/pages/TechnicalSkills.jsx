import React from 'react';
import { Box, Chip, Stack, Typography } from '@mui/material';

const groups = [
  ['Programming Languages', ['Python', 'C#', 'Java', 'JavaScript', 'TypeScript']],
  ['Query Languages', ['SQL', 'OpenCypher', 'Cypher', 'SPARQL', 'Gremlin']],
  ['AWS', ['Bedrock', 'Lambda', 'Step Functions', 'Kinesis', 'Glue', 'EventBridge', 'CloudWatch', 'API Gateway', 'DynamoDB']],
  ['Azure', ['Functions', 'Logic Apps', 'Data Factory', 'Event Hub', 'Event Grid', 'Monitor', 'API Management', 'CosmosDB']],
  ['Databricks', ['Unity Catalog', 'Genie One', 'Agent Bricks', 'AI Gateway', 'Delta Lake', 'DBT', 'Spark', 'Serverless Compute', 'Databricks SQL']],
  ['Infrastructure as Code', ['Terraform', 'AWS CloudFormation', 'Azure ARM', 'Bicep']],
  ['Frontend', ['React.js', 'Next.js', 'Streamlit']],
  ['Backend', ['Node.js', 'Web3.js', 'Django', 'Flask', 'FastAPI']],
  ['Containerization', ['Docker', 'Kubernetes']],
  ['Big Data', ['Kafka', 'Pulsar', 'RabbitMQ', 'Spark', 'Flink']],
  ['Databases', ['Oracle', 'Microsoft SQL Server', 'PostgreSQL', 'Iceberg', 'Snowflake', 'MongoDB']],
  ['GenAI Databases', ['Pinecone', 'Neo4j Knowledge Graph', 'Amazon Neptune', 'TigerGraph', 'Apache Jena']],
  ['Agent Frameworks', ['LangChain', 'LangGraph', 'Llama-Index']],
  ['Machine Learning', ['Regression', 'Classification', 'Reinforcement Learning', 'Bagging', 'Boosting', 'Stacking']],
  ['Deep Learning', ['CNN', 'RNN', 'Transformers']],
  ['Awards', ['Texas A&M Hackathon — Best NLP Hack', 'ExxonMobil Outstanding Award — Plant Turnaround', 'ExxonMobil Plant Restart Award']]
];

export default function TechnicalSkills() {
  return (
    <Box component="section" className="skills-section">
      {groups.map(([title, skills]) => (
        <Box className="pill-wrapper" key={title}>
          <Typography component="span" className="pill-title">{title}:</Typography>
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" className="pill-container">
            {skills.map((skill) => (
              <Chip key={skill} label={skill} variant="outlined" />
            ))}
          </Stack>
        </Box>
      ))}
    </Box>
  );
}
