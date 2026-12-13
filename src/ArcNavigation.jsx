import React, { useEffect, useState } from 'react';

const sections = [
  { id: 'top', number: '00', label: 'HOME' },
  { id: 'projects', number: '01', label: 'PROJECTS' },
  { id: 'about', number: '02', label: 'PROFILE' },
  { id: 'contact', number: '03', label: 'CONTACT' }
];

export default function ArcNavigation() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const nodes = sections
      .map((section, index) => ({ ...section, index, node: document.getElementById(section.id) }))
      .filter(section => section.node);

    if (!nodes.length) return undefined;

    const observer = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) {
        const match = nodes.find(section => section.node === visible.target);
        if (match) setActive(match.index);
      }
    }, { rootMargin: '-32% 0px -42% 0px', threshold: [0, 0.15, 0.35, 0.6] });

    nodes.forEach(section => observer.observe(section.node));
    return () => observer.disconnect();
  }, []);

  const navigate = id => {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    setActive(sections.findIndex(section => section.id === id));
  };

  return (
    <nav className="arc-navigation" aria-label="Navegação por seções">
      <span className="arc-navigation__eyebrow">NAV / 00—03</span>
      <div className="arc-navigation__list">
        {sections.map((section, index) => {
          const offset = index - active;
          const distance = Math.abs(offset);
          return (
            <button
              className={`arc-navigation__item ${index === active ? 'is-active' : ''}`}
              key={section.id}
              type="button"
              style={{
                '--arc-y': `${offset * 52}px`,
                '--arc-x': `${distance * distance * 9}px`,
                '--arc-rotation': `${offset * -5}deg`,
                '--arc-scale': 1 - distance * 0.09,
                '--arc-opacity': Math.max(0.38, 1 - distance * 0.2)
              }}
              aria-current={index === active ? 'location' : undefined}
              onClick={() => navigate(section.id)}
            >
              <span className="arc-navigation__number">{section.number}</span>
              <span className="arc-navigation__label">{section.label}</span>
              <span className="arc-navigation__indicator" aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <span className="arc-navigation__footer">SELECT / SCROLL</span>
    </nav>
  );
}
