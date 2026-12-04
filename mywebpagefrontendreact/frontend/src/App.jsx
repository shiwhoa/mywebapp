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
import './App.css';

function App() {
  const [mode, setMode] = useState(() => localStorage.getItem('theme') || 'light');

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
            <Route index element={<Navigate to="/about" replace />} />
            <Route path="about" element={<About />} />
            <Route path="experience" element={<Experience />} />
            <Route path="education" element={<Education />} />
            <Route path="technical" element={<TechnicalSkills />} />
            <Route path="certifications" element={<Certifications />} />
            <Route path="resume" element={<Resume />} />
            <Route path="contact" element={<Contact />} />
            <Route path="*" element={<Navigate to="/about" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
