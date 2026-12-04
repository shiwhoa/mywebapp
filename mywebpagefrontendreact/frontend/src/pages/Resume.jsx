import React, { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Render the PDF with PDF.js so it displays in every browser (including phones and
// browsers whose built-in PDF viewer is turned off), instead of relying on <iframe>.
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

export default function Resume() {
  const resumeUrl = '/Resume/pdf/P SHIVA KUMAR_RESUME 2027.pdf';
  const [numPages, setNumPages] = useState(0);
  const [width, setWidth] = useState(0);
  const viewerRef = useRef(null);

  // Size pages to the viewer's width so they fit any screen.
  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fallback = (
    <p className="resume-message">
      The résumé couldn’t be displayed here. <a href={resumeUrl} target="_blank" rel="noreferrer">Open the PDF</a> instead.
    </p>
  );

  return (
    <section className="resume-section">
      <div className="resume-viewer" ref={viewerRef} aria-label="P Shiva Kumar 2027 résumé">
        <Document
          file={resumeUrl}
          onLoadSuccess={({ numPages: n }) => setNumPages(n)}
          loading={<p className="resume-message">Loading résumé…</p>}
          error={fallback}
        >
          {width > 0 && Array.from({ length: numPages }, (_, i) => (
            <Page key={i} pageNumber={i + 1} width={width} className="resume-page" />
          ))}
        </Document>
      </div>
      <a className="download-link" href={resumeUrl} download>Download P Shiva Kumar resume PDF</a>
    </section>
  );
}
