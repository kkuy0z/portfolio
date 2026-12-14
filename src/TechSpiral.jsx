import React, { useEffect, useMemo } from 'react';
import './TechSpiral.css';

const technologies = [
  { name: 'HTML5', type: 'MARKUP', icon: 'html5' },
  { name: 'CSS3', type: 'STYLING', icon: 'css3' },
  { name: 'JavaScript', type: 'LANGUAGE', icon: 'javascript' },
  { name: 'Node.js', type: 'RUNTIME', icon: 'nodedotjs' },
  { name: 'Express', type: 'FRAMEWORK', icon: 'express' },
  { name: 'MySQL', type: 'DATABASE', icon: 'mysql' },
  { name: 'REST APIs', type: 'INTEGRATION', icon: 'fastapi' },
  { name: 'React', type: 'LIBRARY', icon: 'react' },
  { name: 'RabbitMQ', type: 'MESSAGING', icon: 'rabbitmq' },
  { name: 'Git / GitHub', type: 'VERSIONING', icon: 'github' },
  { name: 'PWA', type: 'WEB APP', icon: 'pwa' },
  { name: 'Chart.js', type: 'DATA VIZ', icon: 'chartdotjs' }
];

export default function TechSpiral() {
  const items = useMemo(() => technologies, []);

  useEffect(() => {
    const section = document.querySelector('.tech-spiral');
    if (!section) return;
    let frame = 0;
    const updateScrollProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const distance = Math.max(1, section.offsetHeight - window.innerHeight);
        const travelled = Math.min(distance, Math.max(0, -rect.top));
        const progress = travelled / distance;
        section.style.setProperty('--scroll-progress', String(progress));
        section.style.setProperty('--scroll-offset', `${-progress * 680}px`);
        section.style.setProperty('--scroll-rotation', `${progress * 1080}deg`);
      });
    };
    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateScrollProgress);
      window.removeEventListener('resize', updateScrollProgress);
    };
  }, []);

  return (
    <section className="tech-spiral" aria-label="Espiral 3D de tecnologias">
      <div className="tech-spiral__stage" style={{ '--spiral-count': items.length }}>
        <div className="tech-spiral__scene">
          <div className="tech-spiral__scroll-rotor">
            <div className="tech-spiral__helix">
              {items.map((tech, index) => (
                <article
                  className="tech-spiral__item"
                  key={tech.name}
                  style={{
                    '--item-index': index,
                    '--item-angle': `${index * (360 / items.length)}deg`,
                    '--item-y': `${(index - (items.length - 1) / 2) * 42}px`
                  }}
                >
                  <div className="tech-spiral__image">
                    <img
                      src={`https://cdn.simpleicons.org/${tech.icon}/ffffff`}
                      alt=""
                      loading="lazy"
                      onError={event => {
                        event.currentTarget.style.display = 'none';
                        event.currentTarget.nextElementSibling.hidden = false;
                      }}
                    />
                    <span className="tech-spiral__fallback" hidden>{tech.name.slice(0, 2).toUpperCase()}</span>
                  </div>
                  <strong>{tech.name}</strong>
                  <small>{tech.type}</small>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
