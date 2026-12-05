import React from 'react';
import { experience } from '../../content/experience';

export default function Experience() {
  return (
    <section className="card-container">
      {experience.map((item) => (
        <article className="profile-card" key={item.company}>
          <img src={`/images/${item.image}`} alt={`${item.company} logo`} />
          <div className="card-content">
            <h2>{item.company}</h2>
            <p><em>{item.role}</em> <span className="date"><strong>{item.date}</strong></span></p>
            <ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
          </div>
        </article>
      ))}
    </section>
  );
}
