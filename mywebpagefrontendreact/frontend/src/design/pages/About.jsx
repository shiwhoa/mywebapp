import React from 'react';
import { about } from '../../content/profile';
import { faq, faqTitle } from '../../content/faq';
import RichText from '../components/RichText';

export default function About() {
  return (
    <>
      <section className="about-section">
        <div className="about-text">
          <p className="about-tagline">{about.tagline}</p>
          <h2 className="about-greeting">{about.greeting}</h2>
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph}><RichText text={paragraph} /></p>
          ))}
        </div>
        <div className="about-image">
          <img src={about.photo.src} alt={about.photo.alt} />
        </div>
      </section>

      <section className="faq-section" aria-labelledby="faq-title">
        <h2 id="faq-title" className="faq-title">{faqTitle}</h2>
        <dl className="faq-list">
          {faq.map(({ q, a }) => (
            <div className="faq-item" key={q}>
              <dt>{q}</dt>
              <dd>{a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
