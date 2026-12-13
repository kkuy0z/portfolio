import React, { useEffect, useRef, useState } from 'react';

const sections = [
  { id: 'top', number: '00', label: 'HOME' },
  { id: 'projects', number: '01', label: 'PROJECTS' },
  { id: 'about', number: '02', label: 'PROFILE' },
  { id: 'contact', number: '03', label: 'CONTACT' }
];

const normalizeAngle = angle => {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
};

export default function ArcNavigation() {
  const [active, setActive] = useState('top');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [dismissed, setDismissed] = useState(false);
  const navRef = useRef(null);
  const rotorRef = useRef(null);
  const dragRef = useRef(null);
  const rotationRef = useRef(0);
  const audioRef = useRef(null);
  const soundEnabledRef = useRef(true);
  const suppressClickRef = useRef(false);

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

  const playSpinEffect = direction => {
    if (!soundEnabledRef.current || typeof window === 'undefined') return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    try {
      const context = audioRef.current || new AudioContextClass();
      audioRef.current = context;
      if (context.state === 'suspended') context.resume();

      const now = context.currentTime;
      const oscillator = context.createOscillator();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();

      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(direction > 0 ? 620 : 260, now);
      oscillator.frequency.exponentialRampToValueAtTime(direction > 0 ? 145 : 820, now + 0.19);
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1050, now);
      filter.Q.setValueAtTime(1.15, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      oscillator.connect(filter);
      filter.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.23);
    } catch {
      // Audio is optional; navigation must work even if the browser blocks sound.
    }
  };

  const setRotation = (nextRotation, direction = 1) => {
    const previousTurns = Math.floor(Math.abs(rotationRef.current) / 270);
    const nextTurns = Math.floor(Math.abs(nextRotation) / 270);
    rotationRef.current = nextRotation;
    if (rotorRef.current) {
      rotorRef.current.style.transform = `rotate(${nextRotation}deg)`;
    }
    if (nextTurns > previousTurns) playSpinEffect(direction);
  };

  const handlePointerDown = event => {
    if (event.button !== undefined && event.button !== 0) return;
    if (event.target.closest('a, button')) return;
    if (window.matchMedia('(max-width: 700px)').matches) return;
    const nav = navRef.current;
    if (!nav) return;

    const rect = nav.getBoundingClientRect();
    const centerX = rect.left + rect.width * 0.76;
    const centerY = rect.top + rect.height * 0.5;
    const angle = Math.atan2(event.clientY - centerY, event.clientX - centerX);

    dragRef.current = {
      pointerId: event.pointerId,
      centerX,
      centerY,
      lastAngle: angle,
      lastDelta: 0,
      lastTime: performance.now(),
      moved: false
    };

    if (rotorRef.current) rotorRef.current.style.transition = 'none';
    try {
      nav.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is optional.
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass && !audioRef.current) {
      try {
        audioRef.current = new AudioContextClass();
      } catch {
        audioRef.current = null;
      }
    }
    if (audioRef.current?.state === 'suspended') audioRef.current.resume();
  };

  const handlePointerMove = event => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;

    const angle = Math.atan2(event.clientY - drag.centerY, event.clientX - drag.centerX);
    const delta = normalizeAngle(angle - drag.lastAngle);
    if (Math.abs(delta) > 0.035) {
      drag.moved = true;
      drag.lastDelta = delta * (180 / Math.PI);
      setRotation(rotationRef.current + drag.lastDelta, Math.sign(delta) || 1);
      drag.lastAngle = angle;
      drag.lastTime = performance.now();
    }
  };

  const finishPointer = event => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;

    dragRef.current = null;
    if (drag.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => { suppressClickRef.current = false; }, 250);
      const inertia = Math.max(-105, Math.min(105, drag.lastDelta * 5.5));
      if (Math.abs(inertia) > 4) {
        if (rotorRef.current) rotorRef.current.style.transition = 'transform .78s cubic-bezier(.16,1,.3,1)';
        setRotation(rotationRef.current + inertia, Math.sign(inertia));
      }
    }

    try {
      if (navRef.current?.hasPointerCapture(event.pointerId)) navRef.current.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore browsers that do not support pointer capture.
    }
  };

  const navigate = (event, id) => {
    if (suppressClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    setActive(id);
    setDismissed(true);
    target.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start'
    });
    window.history.replaceState(null, '', `#${id}`);
  };

  const toggleSound = event => {
    event.stopPropagation();
    const next = !soundEnabledRef.current;
    soundEnabledRef.current = next;
    setSoundEnabled(next);
    if (next) playSpinEffect(1);
  };

  return (
    <div className={`arc-navigation-shell${dismissed ? ' is-dismissed' : ''}`}>
      <span className="arc-navigation-backdrop" aria-hidden="true" />
      <span className="arc-navigation-edge" tabIndex={0} aria-label="Abrir navegação" onPointerEnter={() => setDismissed(false)} onFocus={() => setDismissed(false)} />
      <nav
        ref={navRef}
        className="arc-navigation"
        aria-label="Navegação por seções"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointer}
        onPointerCancel={finishPointer}
      >
        <div className="arc-navigation__rotor" ref={rotorRef}>
          <span className="arc-navigation__heading">INDEX / 04</span>
          <div className="arc-navigation__hub">
            <span className="arc-navigation__hub-core" />
            <button
              className="arc-navigation__sound"
              type="button"
              onPointerDown={event => event.stopPropagation()}
              onClick={toggleSound}
              aria-label={soundEnabled ? 'Desativar efeitos sonoros' : 'Ativar efeitos sonoros'}
              aria-pressed={soundEnabled}
            >
              {soundEnabled ? 'SFX ON' : 'SFX OFF'}
            </button>
          </div>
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
          <span className="arc-navigation__foot">DRAG TO ROTATE · 360°</span>
        </div>
      </nav>
    </div>
  );
}
