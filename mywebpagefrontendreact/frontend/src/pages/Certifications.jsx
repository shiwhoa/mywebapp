import React from 'react';
import { Box, Card, CardContent, Chip, Grid, Typography } from '@mui/material';

const certifications = [
  {
    name: 'Neo4j Certified Professional',
    issuer: 'Neo4j',
    category: 'Graph Database'
  },
  {
    name: 'Neo4j Graph Data Science Certification',
    issuer: 'Neo4j',
    category: 'Graph Data Science'
  },
  {
    name: 'TigerGraph Associate Certification',
    issuer: 'TigerGraph',
    category: 'Graph Database'
  },
  {
    name: 'AWS Databricks Platform Architect',
    issuer: 'Databricks / AWS',
    category: 'Cloud Data Platform'
  },
  {
    name: 'Azure Databricks Platform Architect',
    issuer: 'Databricks / Microsoft',
    category: 'Cloud Data Platform'
  }
];

export default function Certifications() {
  return (
    <Box component="section" className="certifications-section" sx={{ maxWidth: 1100, mx: 'auto' }}>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 760 }}>
        Professional certifications demonstrating expertise across graph databases, data science, and cloud-scale Databricks platforms.
      </Typography>

      <Grid container spacing={3}>
        {certifications.map((certification) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={certification.name}>
            <Card
              variant="outlined"
              sx={{
                height: '100%',
                borderRadius: 3,
                borderColor: 'rgba(201, 162, 39, 0.55)',
                boxShadow: 'inset 0 3px 0 #C9A227, 0 8px 24px rgba(31, 41, 55, 0.05)',
                transition: 'transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  borderColor: '#C9A227',
                  boxShadow: 'inset 0 3px 0 #C9A227, 0 14px 30px rgba(31, 41, 55, 0.10)'
                }
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Chip
                  label={certification.category}
                  size="small"
                  sx={{
                    mb: 2,
                    bgcolor: '#C9A227',
                    color: '#1F2937',
                    fontWeight: 700,
                    border: '1px solid #DDBA45'
                  }}
                />
                <Typography variant="h6" component="h2" sx={{ fontWeight: 700, lineHeight: 1.35 }}>
                  {certification.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                  Issuer: {certification.issuer}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
