import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Switch,
  Tooltip
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';

const routeTitles = {
  '/': ['About', '👨‍💼'],
  '/about': ['About', '👨‍💼'],
  '/experience': ['Experience', '💼'],
  '/education': ['Education', '🎓'],
  '/technical': ['Technical Skills', '🔧'],
  '/certifications': ['Certifications', '🏅'],
  '/resume': ['Resume', '📋'],
  '/contact': ['Contact', '✉️']
};

const navigationItems = [
  ['/about', 'About'],
  ['/experience', 'Experience'],
  ['/education', 'Education'],
  ['/technical', 'Technical Skills'],
  ['/certifications', 'Certifications'],
  ['/resume', 'Resume'],
  ['/contact', 'Contact']
];

export default function Layout({ mode, setMode }) {
  const location = useLocation();
  const [title, setTitle] = useState(routeTitles['/']);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode);
    localStorage.setItem('theme', mode);
  }, [mode]);

  useEffect(() => {
    setTitle(routeTitles[location.pathname] || routeTitles['/']);
  }, [location.pathname]);

  const closeDrawer = () => setMobileOpen(false);

  const drawer = (
    <List sx={{ width: 280, pt: 1 }}>
      {navigationItems.map(([path, label]) => (
        <ListItemButton
          key={path}
          component={NavLink}
          to={path}
          onClick={closeDrawer}
          selected={location.pathname === path}
        >
          <ListItemText primary={label} />
        </ListItemButton>
      ))}
    </List>
  );

  return (
    <div className="portfolio-page">
      <header className="top-nav">
        <NavLink className="brand-name" to="/about">~P Shiva K~</NavLink>
        <nav className="nav-links desktop-nav" aria-label="Main navigation">
          {navigationItems.map(([path, label]) => (
            <NavLink key={path} to={path}>{label}</NavLink>
          ))}
        </nav>
        <IconButton
          className="mobile-menu-button"
          color="inherit"
          aria-label="Open navigation menu"
          onClick={() => setMobileOpen(true)}
        >
          <MenuIcon />
        </IconButton>
        <Tooltip title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} theme`}>
          <Switch
            checked={mode === 'dark'}
            onChange={() => setMode(mode === 'dark' ? 'light' : 'dark')}
            slotProps={{ input: { 'aria-label': 'Toggle color theme' } }}
          />
        </Tooltip>
      </header>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={closeDrawer}
        ModalProps={{ keepMounted: true }}
      >
        {drawer}
      </Drawer>

      <section className="title-section">
        <h1>{title[1]} {title[0]}</h1>
      </section>

      <main className="page-content">
        <Outlet />
      </main>
    </div>
  );
}
