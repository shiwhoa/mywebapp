import React from 'react';

export default function Resume() {
  const resumeUrl = '/Resume/pdf/P SHIVA KUMAR_RESUME 2027.pdf';

  return (
    <section className="resume-section">
      <iframe src={resumeUrl} title="P. Shiva Kumar 2027 résumé" />
      <a className="download-link" href={resumeUrl} download>Download the 2027 résumé PDF</a>
    </section>
  );
}
