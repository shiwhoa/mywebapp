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
import { brandName } from '../../content/profile';
import { hiddenPages, homePage, pages } from '../../content/navigation';
import { pageTitle } from '../seo';

const navigationItems = pages.map(({ path, label }) => [`/${path}`, label]);

const routeTitles = Object.fromEntries(
  [...pages, ...hiddenPages].map(({ path, title }) => [`/${path}`, title])
);
routeTitles['/'] = routeTitles[`/${homePage}`];

export default function Layout({ mode, setMode }) {
  const location = useLocation();
  // Heading comes straight from the address so it is right in the prerendered HTML too.
  const title = routeTitles[location.pathname] || routeTitles['/'];
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode);
    localStorage.setItem('theme', mode);
  }, [mode]);

  // Browser-tab title for the current page (e.g. "Experience · Shiva's Profile").
  useEffect(() => {
    document.title = pageTitle(location.pathname.replace(/^\//, '') || homePage);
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
        <NavLink className="brand-name" to={`/${homePage}`}>{brandName}</NavLink>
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
        <h1>{title}</h1>
      </section>

      <main className="page-content">
        <Outlet />
      </main>

      <footer className="site-footer">
        <p>
          Privacy: this site counts visits without cookies (page, approximate location such as
          city and postal area as estimated from the connection, and the network or company
          name of the connection). IP addresses are not stored, and visit data is deleted after
          about 3 months.
        </p>
      </footer>
    </div>
  );
}
