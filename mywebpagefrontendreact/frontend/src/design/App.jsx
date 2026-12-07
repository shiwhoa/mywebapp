import React, { Suspense, lazy, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import Layout from './components/Layout';
import About from './pages/About';
import Experience from './pages/Experience';
import Education from './pages/Education';
import TechnicalSkills from './pages/TechnicalSkills';
import Certifications from './pages/Certifications';
import ResumeStatic from './pages/ResumeStatic';
import Contact from './pages/Contact';
import Stats from './pages/Stats';
import { homePage, pages } from '../content/navigation';
import './styles/App.css';

// The Resume page's PDF viewer (react-pdf) only works in a browser and is large, so it is
// loaded on demand there; the build-time prerender (import.meta.env.SSR) uses a plain version.
const Resume = import.meta.env.SSR ? ResumeStatic : lazy(() => import('./pages/Resume'));

// Which design page renders each address listed in content/navigation.js.
const pageComponents = {
  about: About,
  experience: Experience,
  education: Education,
  technical: TechnicalSkills,
  certifications: Certifications,
  resume: Resume,
  contact: Contact
};

// `Router`/`routerProps` let scripts/prerender.mjs render a given address at build time.
function App({ Router = BrowserRouter, routerProps = {} }) {
  const [mode, setMode] = useState(() => (typeof localStorage !== 'undefined' && localStorage.getItem('theme')) || 'dark');

  const theme = useMemo(() => createTheme({
    palette: {
      mode,
      primary: { main: '#2457A6' },
      background: {
        default: mode === 'dark' ? '#111827' : '#F7F8FA',
        paper: mode === 'dark' ? '#1F2937' : '#FFFFFF'
      }
    },
    typography: {
      fontFamily: 'Poppins, Arial, sans-serif'
    }
  }), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router {...routerProps}>
        <Routes>
          <Route element={<Layout mode={mode} setMode={setMode} />}>
            <Route index element={<Navigate to={`/${homePage}`} replace />} />
            {pages.filter(({ path }) => pageComponents[path]).map(({ path }) => {
              const Page = pageComponents[path];
              return <Route key={path} path={path} element={<Suspense fallback={<ResumeStatic />}><Page /></Suspense>} />;
            })}
            <Route path="stats" element={<Stats />} />
            <Route path="*" element={<Navigate to={`/${homePage}`} replace />} />
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
