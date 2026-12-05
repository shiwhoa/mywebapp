import React, { useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import Layout from './components/Layout';
import About from './pages/About';
import Experience from './pages/Experience';
import Education from './pages/Education';
import TechnicalSkills from './pages/TechnicalSkills';
import Certifications from './pages/Certifications';
import Resume from './pages/Resume';
import Contact from './pages/Contact';
import { homePage, pages } from '../content/navigation';
import './styles/App.css';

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

function App() {
  const [mode, setMode] = useState(() => localStorage.getItem('theme') || 'dark');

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
      <BrowserRouter>
        <Routes>
          <Route element={<Layout mode={mode} setMode={setMode} />}>
            <Route index element={<Navigate to={`/${homePage}`} replace />} />
            {pages.filter(({ path }) => pageComponents[path]).map(({ path }) => {
              const Page = pageComponents[path];
              return <Route key={path} path={path} element={<Page />} />;
            })}
            <Route path="*" element={<Navigate to={`/${homePage}`} replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
