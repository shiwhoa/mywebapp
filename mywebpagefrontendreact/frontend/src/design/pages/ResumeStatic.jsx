import React from 'react';
import DownloadIcon from '@mui/icons-material/Download';
import { resume } from '../../content/resume';

// Plain version of the Resume page: what the build-time prerender writes into resume.html,
// and what shows for a moment while the browser loads the PDF viewer (Resume.jsx).
export default function ResumeStatic() {
  return (
    <section className="resume-section">
      <div className="resume-toolbar">
        <span />
        <a className="resume-download" href={resume.pdf} download>
          <DownloadIcon fontSize="small" aria-hidden="true" />
          <span className="label-full">{resume.downloadLabel}</span>
          <span className="label-short">{resume.downloadLabelShort}</span>
        </a>
      </div>
      <div className="resume-viewer" aria-label={resume.title}>
        <p className="resume-message">Loading résumé…</p>
      </div>
    </section>
  );
}
