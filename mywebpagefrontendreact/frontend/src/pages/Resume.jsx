import React, { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import DownloadIcon from '@mui/icons-material/Download';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Render the PDF with PDF.js so it displays in every browser (including phones and
// browsers whose built-in PDF viewer is turned off), instead of relying on <iframe>.
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

export default function Resume() {
  const resumeUrl = '/Resume/pdf/P SHIVA KUMAR_RESUME 2027.pdf';
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [width, setWidth] = useState(0);
  const viewerRef = useRef(null);

  // Size the page to the viewer's width so it fits any screen.
  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const goTo = (n, scroll = false) => {
    setPageNumber(Math.min(Math.max(n, 1), numPages || 1));
    if (scroll) viewerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Left/right arrow keys turn pages (ignored while typing in a field).
  useEffect(() => {
    const onKey = (e) => {
      if (/input|textarea|select/i.test(e.target.tagName)) return;
      if (e.key === 'ArrowLeft') setPageNumber((p) => Math.max(p - 1, 1));
      if (e.key === 'ArrowRight') setPageNumber((p) => Math.min(p + 1, numPages || 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [numPages]);

  // `scroll` is set for the bottom bar so the new page starts at its top.
  const pager = (scroll) => numPages > 1 && (
    <nav className="resume-pager" aria-label="Résumé pages">
      <button type="button" onClick={() => goTo(pageNumber - 1, scroll)} disabled={pageNumber <= 1}>
        ‹ Previous
      </button>
      <span aria-live="polite">Page {pageNumber} of {numPages}</span>
      <button type="button" onClick={() => goTo(pageNumber + 1, scroll)} disabled={pageNumber >= numPages}>
        Next ›
      </button>
    </nav>
  );

  const fallback = (
    <p className="resume-message">
      The résumé couldn’t be displayed here. <a href={resumeUrl} target="_blank" rel="noreferrer">Open the PDF</a> instead.
    </p>
  );

  return (
    <section className="resume-section">
      <div className="resume-toolbar">
        {pager(false) || <span />}
        <a className="resume-download" href={resumeUrl} download>
          <DownloadIcon fontSize="small" aria-hidden="true" />
          <span className="label-full">Download P Shiva Kumar resume PDF</span>
          <span className="label-short">Download resume PDF</span>
        </a>
      </div>
      <div className="resume-viewer" ref={viewerRef} aria-label="P Shiva Kumar 2027 résumé">
        <Document
          file={resumeUrl}
          onLoadSuccess={({ numPages: n }) => { setNumPages(n); setPageNumber(1); }}
          loading={<p className="resume-message">Loading résumé…</p>}
          error={fallback}
        >
          {width > 0 && numPages > 0 && (
            <Page key={pageNumber} pageNumber={pageNumber} width={width} className="resume-page" />
          )}
        </Document>
      </div>
      {pager(true)}
    </section>
  );
}
