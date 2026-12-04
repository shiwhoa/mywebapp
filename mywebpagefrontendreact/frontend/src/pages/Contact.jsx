import React from 'react';
import { Box, Button, Link, Paper, TextField, Typography } from '@mui/material';
import GitHub from '@mui/icons-material/GitHub';
import LinkedIn from '@mui/icons-material/LinkedIn';
import LanguageOutlined from '@mui/icons-material/LanguageOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import MailOutlined from '@mui/icons-material/MailOutlined';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';

// Contact detail row: outlined icon in the accent color, then the text (optionally a link).
function Detail({ icon: Icon, href, children, first }) {
  return (
    <Typography className="contact-detail" sx={{ mt: first ? 2 : 1 }}>
      <Icon className="contact-detail-icon" fontSize="small" aria-hidden="true" />
      {href ? <Link href={href} color="inherit" underline="hover">{children}</Link> : children}
    </Typography>
  );
}

export default function Contact() {
  return (
    <section className="contact-section">
      <div className="contact-grid">
        <div className="contact-info">
          <Typography variant="h4" component="h2">Contact <span>Me</span></Typography>
          <Detail icon={PhoneOutlined} href="tel:+18064128900" first>+1 (806) 412-8900</Detail>
          <Detail icon={MailOutlined} href="mailto:pshiva6991@gmail.com">pshiva6991@gmail.com</Detail>
          <Detail icon={LocationOnOutlined}>Houston, Texas, USA</Detail>
        </div>

        <BoxForm />
      </div>

      <Paper className="contact-card" elevation={3}>
        <Typography variant="h5" component="h2">Connect with Me</Typography>
        <div className="contact-links">
          <a href="https://github.com/shiwhoa" target="_blank" rel="noopener noreferrer">
            <GitHub fontSize="small" aria-hidden="true" />GitHub
          </a>
          <a href="https://www.linkedin.com/in/p-shiva-kumar/" target="_blank" rel="noopener noreferrer">
            <LinkedIn fontSize="small" aria-hidden="true" />LinkedIn
          </a>
          <a href="https://www.pshivak.com" target="_blank" rel="noopener noreferrer">
            <LanguageOutlined fontSize="small" aria-hidden="true" />Website
          </a>
        </div>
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
