import React from 'react';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { skillGroups } from '../../content/skills';

export default function TechnicalSkills() {
  return (
    <Box component="section" className="skills-section">
      {skillGroups.map(([title, skills]) => (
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
