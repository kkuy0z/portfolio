import React, { useEffect, useState } from 'react';

const sections = [
  { id: 'top', number: '00', label: 'HOME' },
  { id: 'projects', number: '01', label: 'PROJECTS' },
  { id: 'about', number: '02', label: 'PROFILE' },
  { id: 'contact', number: '03', label: 'CONTACT' }
];

export default function ArcNavigation() {
  const [active, setActive] = useState('top');

  useEffect(() => {
    const targets = sections.map(section => document.getElementById(section.id)).filter(Boolean);
    if (!('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: '-28% 0px -48% 0px', threshold: [0, 0.12, 0.3, 0.55] });

    targets.forEach(target => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  const navigate = (event, id) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    setActive(id);
    target.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start'
    });
    window.history.replaceState(null, '', `#${id}`);
  };

  return (
    <div className="arc-navigation-shell">
      <span className="arc-navigation-backdrop" aria-hidden="true" />
      <span className="arc-navigation-edge" tabIndex={0} aria-label="Abrir navegação" />
      <nav className="arc-navigation" aria-label="Navegação por seções">
      <span className="arc-navigation__heading">INDEX / 04</span>
      <div className="arc-navigation__hub" aria-hidden="true"><span>ARC</span><small>SELECT</small></div>
      <span className="arc-navigation__rail" aria-hidden="true" />
      <ul className="arc-navigation__list">
        {sections.map((section, index) => {
          const offset = index - (sections.length - 1) / 2;
          const isActive = active === section.id;
          return (
            <li className="arc-navigation__item" key={section.id}>
              <a
                className={`arc-navigation__link${isActive ? ' is-active' : ''}`}
                href={`#${section.id}`}
                onClick={event => navigate(event, section.id)}
                aria-current={isActive ? 'location' : undefined}
                style={{
                  '--arc-offset': offset,
                  '--arc-scale': isActive ? 1 : 1 - Math.abs(offset) * 0.055
                }}
              >
                <span className="arc-navigation__number">{section.number}</span>
                <span className="arc-navigation__label">{section.label}</span>
                <span className="arc-navigation__arrow" aria-hidden="true">↗</span>
              </a>
            </li>
          );
        })}
      </ul>
      <span className="arc-navigation__foot">SCROLL TO EXPLORE</span>
      </nav>
    </div>
  );
}
