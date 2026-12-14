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
    const section = document.querySelector('.tech-spiral');
    if (!section) return;
    section.style.setProperty('--spiral-duration', `${motion}s`);
    section.style.setProperty('--spiral-depth', `${depth}px`);
    section.style.setProperty('--spiral-spacing', `${spacing}px`);
  }, [motion, depth, spacing]);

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
    <section className={`tech-spiral${paused ? ' is-paused' : ''}`} aria-label="Espiral 3D de tecnologias">
      <header className="tech-spiral__header">
        <div>
          <span className="tech-spiral__eyebrow">02 / TOOLKIT</span>
          <h2>INFINITE SPIRAL<span>_</span></h2>
          <p>Uma hélice 3D com as tecnologias que utilizo — percorra a espiral ao rolar a página.</p>
        </div>
        <button className="tech-spiral__pause" type="button" onClick={() => setPaused(value => !value)}>
          {paused ? 'RETOMAR ↗' : 'PAUSAR II'}
        </button>
      </header>

      <div className="tech-spiral__stage" style={{ '--spiral-count': items.length }}>
        <div className="tech-spiral__scene">
          <div className="tech-spiral__orbit" aria-hidden="true" />
          <div className="tech-spiral__scroll-rotor">
            <div className="tech-spiral__helix">
              {items.map((tech, index) => (
                <article className="tech-spiral__item" key={tech.name}
                  style={{
                    '--item-index': index,
                    '--item-angle': `${index * (360 / items.length)}deg`,
                    '--item-y': `${(index - (items.length - 1) / 2) * spacing}px`
                  }}>
                  <div className="tech-spiral__image">
                    <img src={`https://cdn.simpleicons.org/${tech.icon}/ffffff`} alt="" loading="lazy"
                      onError={event => {
                        event.currentTarget.style.display = 'none';
                        event.currentTarget.nextElementSibling.hidden = false;
                      }} />
                    <span className="tech-spiral__fallback" hidden>{tech.name.slice(0, 2).toUpperCase()}</span>
                  </div>
                  <strong>{tech.name}</strong>
                  <small>{tech.type}</small>
                </article>
              ))}
            </div>
          </div>
        </div>
        <span className="tech-spiral__axis">SCROLL TO TRAVEL / 12 TECHNOLOGIES</span>
      </div>

      <div className="tech-spiral__controls" aria-label="Controles da espiral">
        <label><span>MOTION <b>{motion}s</b></span><input type="range" min="12" max="70" value={motion} onChange={event => setMotion(Number(event.target.value))} /></label>
        <label><span>DEPTH <b>{depth}px</b></span><input type="range" min="150" max="380" step="10" value={depth} onChange={event => setDepth(Number(event.target.value))} /></label>
        <label><span>SPACING <b>{spacing}px</b></span><input type="range" min="22" max="64" step="2" value={spacing} onChange={event => setSpacing(Number(event.target.value))} /></label>
      </div>
      <footer className="tech-spiral__footer"><span>INTERFACES / SYSTEMS / DATA</span><span>12 TECHNOLOGIES · SCROLL INTERACTION</span></footer>
    </section>
  );
}
