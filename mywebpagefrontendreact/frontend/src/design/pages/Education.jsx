import React from 'react';
import { education } from '../../content/education';

export default function Education() {
  return (
    <section className="card-container">
      {education.map((item) => (
        <article className="profile-card" key={item.name}>
          <img src={`/images/${item.image}`} alt={item.name} />
          <div className="card-content">
            <h2>{item.name}</h2>
            <p><em>{item.degree}</em> <span className="date"><strong>{item.date}</strong></span></p>
            {item.details.map((detail) => <p key={detail}><strong>{detail}</strong></p>)}
          </div>
        </article>
      ))}
    </section>
  );
}
