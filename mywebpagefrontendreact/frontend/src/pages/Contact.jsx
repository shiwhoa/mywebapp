import React from 'react';
import { Box, Button, Link, Paper, Stack, TextField, Typography } from '@mui/material';

export default function Contact() {
  return (
    <section className="contact-section">
      <div className="contact-grid">
        <div className="contact-info">
          <Typography variant="h4" component="h2">Contact <span>Me</span></Typography>
          <Typography sx={{ mt: 2 }}>📞 +1 (806) 412-8900</Typography>
          <Typography sx={{ mt: 1 }}>✉️ pshiva6991@gmail.com</Typography>
          <Typography sx={{ mt: 1 }}>📍 Houston, Texas, USA</Typography>
        </div>

        <BoxForm />
      </div>

      <Paper className="contact-card" elevation={3}>
        <Typography variant="h5" component="h2">Connect with Me</Typography>
        <Stack direction="row" spacing={3} justifyContent="center" flexWrap="wrap">
          <Link href="https://github.com/shiwhoa" target="_blank" rel="noopener noreferrer">GitHub</Link>
          <Link href="https://www.linkedin.com/in/p-shiva-kumar/" target="_blank" rel="noopener noreferrer">LinkedIn</Link>
          <Link href="https://shiwhoa.github.io/pshivak" target="_blank" rel="noopener noreferrer">Webpage</Link>
        </Stack>
      </Paper>
    </section>
  );
}

function BoxForm() {
  return (
    <Box component="form" action="https://formspree.io/f/xrbgpnba" method="POST" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <TextField id="name" name="name" label="Your Name" required />
      <TextField id="email" name="email" label="Your Email" type="email" required />
      <TextField id="message" name="message" label="Your Message" multiline rows={5} required />
      <Button type="submit" variant="contained" sx={{ alignSelf: 'flex-start', borderRadius: 25 }}>SEND</Button>
    </Box>
  );
}
