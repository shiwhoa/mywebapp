import React from 'react';
import { about } from '../../content/profile';
import RichText from '../components/RichText';

export default function About() {
  return (
    <section className="about-section">
      <div className="about-text">
        <h1>{about.greeting}</h1>
        {about.paragraphs.map((paragraph) => (
          <p key={paragraph}><RichText text={paragraph} /></p>
        ))}
      </div>
      <div className="about-image">
        <img src={about.photo.src} alt={about.photo.alt} />
      </div>
    </section>
  );
}
