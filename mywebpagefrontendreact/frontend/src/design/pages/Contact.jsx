import React from 'react';
import { Box, Button, Link, Paper, TextField, Typography } from '@mui/material';
import GitHub from '@mui/icons-material/GitHub';
import LinkedIn from '@mui/icons-material/LinkedIn';
import LanguageOutlined from '@mui/icons-material/LanguageOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import MailOutlined from '@mui/icons-material/MailOutlined';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import SendOutlined from '@mui/icons-material/SendOutlined';
import { contact, socialLinks } from '../../content/profile';

// Icons for "Connect with Me" buttons, keyed by content/profile.js socialLinks `icon`.
const socialIcons = {
  github: GitHub,
  linkedin: LinkedIn,
  website: LanguageOutlined
};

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
          <Detail icon={PhoneOutlined} href={`tel:${contact.phone.dial}`} first>{contact.phone.display}</Detail>
          <Detail icon={MailOutlined} href={`mailto:${contact.email}`}>{contact.email}</Detail>
          <Detail icon={LocationOnOutlined}>{contact.location}</Detail>
        </div>

        <BoxForm />
      </div>

      <Paper className="contact-card" elevation={3}>
        <Typography variant="h5" component="h2">Connect with Me</Typography>
        <div className="contact-links">
          {socialLinks.map(({ label, href, icon }) => {
            const Icon = socialIcons[icon] || LanguageOutlined;
            return (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                <Icon fontSize="small" aria-hidden="true" />{label}
              </a>
            );
          })}
        </div>
      </Paper>
    </section>
  );
}

function BoxForm() {
  return (
    <Box component="form" action={contact.formAction} method="POST" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <TextField id="name" name="name" label="Your Name" required />
      <TextField id="email" name="email" label="Your Email" type="email" required />
      <TextField id="message" name="message" label="Your Message" multiline rows={5} required />
      <Button
        type="submit"
        variant="contained"
        size="large"
        endIcon={<SendOutlined />}
        sx={{
          alignSelf: { xs: 'stretch', sm: 'flex-end' },
          minWidth: 180,
          py: 1.25,
          borderRadius: 1,
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '1rem',
          boxShadow: 'none',
          '&:hover': { boxShadow: '0 6px 18px rgba(36, 87, 166, 0.35)' }
        }}
      >
        Send message
      </Button>
    </Box>
  );
}
