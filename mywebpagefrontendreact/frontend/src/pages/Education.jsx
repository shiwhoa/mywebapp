import React from 'react';

const education = [
  { name: 'Texas Tech University, Lubbock, Texas', degree: 'Master of Science in Computer Science (GPA 3.90/4.00)', date: 'Jan 2021 – Dec 2022', image: 'TTU.jpg', details: ['Focus: Transformers, GPT, and AI', 'Master’s thesis: Metaphor detection using Transformer models'] },
  { name: 'National University of Singapore, Singapore', degree: 'Bachelor of Engineering in Chemical Engineering (Honors)', date: 'Aug 2012 – Sep 2016', image: 'NUS.jpg', details: ['Focus: Process Engineering and Refinery Operations'] }
];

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
