import React, { useEffect, useMemo, useState } from 'react';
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
  const [motion, setMotion] = useState(34);
  const [depth, setDepth] = useState(250);
  const [spacing, setSpacing] = useState(42);
  const [paused, setPaused] = useState(false);
  const items = useMemo(() => technologies, []);

  useEffect(() => {
    const root = document.querySelector('.tech-spiral');
    if (!root) return;
    root.style.setProperty('--spiral-duration', `${motion}s`);
    root.style.setProperty('--spiral-depth', `${depth}px`);
    root.style.setProperty('--spiral-spacing', `${spacing}px`);
  }, [motion, depth, spacing]);

  useEffect(() => {
    const section = document.querySelector('.tech-spiral');
    if (!section) return;
    let frame = 0;
    const updateScrollProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const scrollableDistance = Math.max(1, section.offsetHeight - window.innerHeight);
        const travelled = Math.min(scrollableDistance, Math.max(0, -rect.top));
        const progress = travelled / scrollableDistance;\n        section.style.setProperty('--scroll-progress', String(progress));\n        section.style.setProperty('--scroll-offset', `${-progress * 430}px`);\n        section.style.setProperty('--scroll-rotation', `${progress * 1080}deg`);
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
    <section className={`tech-spiral${paused ? ' is-paused' : ''}`} aria-label="Espiral 3D de tecnologias">
      <header className="tech-spiral__header">
        <div>
          <span className="tech-spiral__eyebrow">02 / TOOLKIT</span>
          <h3>INFINITE SPIRAL<span>_</span></h3>
          <p>Uma hélice 3D de tecnologias em movimento contínuo.</p>
        </div>
        <button className="tech-spiral__pause" type="button" onClick={() => setPaused(value => !value)}>
          {paused ? 'RETOMAR ↗' : 'PAUSAR II'}
        </button>
      </header>

      <div className="tech-spiral__stage" style={{ '--spiral-count': items.length }}>
        <div className="tech-spiral__scene">
          <div className="tech-spiral__orbit" aria-hidden="true" />
          <div className="tech-spiral__helix">
            {items.map((tech, index) => (
              <article className="tech-spiral__item" key={tech.name}
                style={{ '--item-index': index, '--item-angle': `${index * (360 / items.length)}deg`, '--item-y': `${(index - (items.length - 1) / 2) * spacing}px` }}>
                <div className="tech-spiral__image">
                  <img src={`https://cdn.simpleicons.org/${tech.icon}/ffffff`} alt="" loading="lazy"
                    onError={event => { event.currentTarget.style.display = 'none'; event.currentTarget.nextElementSibling.hidden = false; }} />
                  <span className="tech-spiral__fallback" hidden>{tech.name.slice(0, 2).toUpperCase()}</span>
                </div>
                <strong>{tech.name}</strong>
                <small>{tech.type}</small>
              </article>
            ))}
          </div>
        </div>
        <span className="tech-spiral__axis">360° / CONTINUOUS ROTATION</span>
      </div>

      <div className="tech-spiral__controls" aria-label="Controles da espiral">
        <label><span>MOTION <b>{motion}s</b></span><input type="range" min="12" max="70" value={motion} onChange={event => setMotion(Number(event.target.value))} /></label>
        <label><span>DEPTH <b>{depth}px</b></span><input type="range" min="150" max="380" step="10" value={depth} onChange={event => setDepth(Number(event.target.value))} /></label>
        <label><span>SPACING <b>{spacing}px</b></span><input type="range" min="22" max="64" step="2" value={spacing} onChange={event => setSpacing(Number(event.target.value))} /></label>
      </div>
      <footer className="tech-spiral__footer"><span>INTERFACES / SYSTEMS / DATA</span><span>12 TECHNOLOGIES · DRAG NOT REQUIRED</span></footer>
    </section>
  );
}
