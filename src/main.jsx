import React from 'react';
import { createRoot } from 'react-dom/client';
import FlexCarousel from './FlexCarousel.jsx';
import './FlexCarousel.css';
import './flex-theme.css';

// The typography and chrome artwork live inside each WebGL texture,
// so every letter bends with the same liquid lens as its panel.
const artwork = (eyebrow, word, subheading, variant = 0) => {
  const layouts = [
    { x: 790, y: 365, rotate: -24, path: 'M710 170 C900 80 1080 180 1010 330 C960 440 760 470 700 350 C650 270 650 210 710 170Z' },
    { x: 830, y: 360, rotate: 18, path: 'M760 150 C930 90 1080 210 1000 360 C930 490 740 430 700 310 C675 230 700 175 760 150Z' },
    { x: 790, y: 350, rotate: -12, path: 'M720 190 C820 80 1050 130 1040 290 C1030 450 850 490 730 390 C640 315 650 245 720 190Z' },
    { x: 850, y: 355, rotate: 30, path: 'M760 160 C900 60 1080 170 1030 320 C980 470 800 460 710 340 C650 250 690 200 760 160Z' },
    { x: 800, y: 360, rotate: -32, path: 'M720 180 C850 75 1060 145 1030 300 C1000 455 810 475 710 360 C650 285 665 220 720 180Z' }
  ];
  const p = layouts[variant % layouts.length];
  const safe = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 760">
  <defs>
    <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#171717"/><stop offset=".16" stop-color="#fff"/>
      <stop offset=".29" stop-color="#555"/><stop offset=".43" stop-color="#f8f8f8"/>
      <stop offset=".56" stop-color="#777"/><stop offset=".72" stop-color="#171717"/>
      <stop offset=".86" stop-color="#eee"/><stop offset="1" stop-color="#333"/>
    </linearGradient>
    <radialGradient id="glow"><stop stop-color="#aaa" stop-opacity=".3"/><stop offset="1" stop-color="#080808" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M34 0H0V34" fill="none" stroke="#aaa" stroke-opacity=".2"/></pattern>
    <filter id="soft"><feGaussianBlur stdDeviation="24"/></filter>
  </defs>
  <rect width="1200" height="760" fill="#080808"/>
  <rect width="1200" height="760" fill="url(#grid)"/>
  <ellipse cx="${p.x}" cy="350" rx="370" ry="300" fill="url(#glow)" filter="url(#soft)"/>
  <path d="${p.path}" fill="url(#chrome)" stroke="#f5f5f5" stroke-opacity=".8" stroke-width="3"/>
  <path d="M690 330 C780 220 910 240 1010 170" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3"/>
  <ellipse cx="${p.x}" cy="350" rx="245" ry="105" fill="none" stroke="#eee" stroke-width="13" transform="rotate(${p.rotate} ${p.x} 350)"/>
  <ellipse cx="${p.x}" cy="350" rx="175" ry="260" fill="none" stroke="#aaa" stroke-opacity=".7" stroke-width="2" transform="rotate(${-p.rotate} ${p.x} 350)"/>
  <path d="M0 590H1200" stroke="#777" stroke-opacity=".7"/>
  <text x="64" y="92" fill="#ddd" font-family="monospace" font-size="23" letter-spacing="5">ELOISE A. BORGES  /  SELECTED DIGITAL WORK</text>
  <text x="64" y="170" fill="#888" font-family="monospace" font-size="17" letter-spacing="6">${safe(eyebrow)}</text>
  <text x="48" y="490" fill="#f5f5f5" font-family="Arial, Helvetica, sans-serif" font-size="148" font-weight="900" letter-spacing="-10">${safe(word)}</text>
  <text x="70" y="550" fill="#aaa" font-family="monospace" font-size="22" letter-spacing="5">${safe(subheading)}</text>
  <path d="M65 300H1135" stroke="#888" stroke-opacity=".8" stroke-width="2"/>
  <text x="68" y="365" fill="#fff" stroke="#fff" stroke-width=".7" font-family="monospace" font-size="48" font-weight="800" letter-spacing="2">BUILD. CODE. INNOVATE.</text>
  <text x="70" y="420" fill="#f0f0f0" font-family="monospace" font-size="31" font-weight="700" letter-spacing="1">✦ FRONT-END DEVELOPMENT</text>
  <text x="70" y="465" fill="#f0f0f0" font-family="monospace" font-size="31" font-weight="700" letter-spacing="1">✦ BACK-END &amp; APIs</text>
  <text x="70" y="510" fill="#f0f0f0" font-family="monospace" font-size="31" font-weight="700" letter-spacing="1">✦ DATABASE DESIGN</text>
  <text x="1125" y="735" text-anchor="end" fill="#aaa" font-family="monospace" font-size="16">0${variant + 1} / 05</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
};

const projects = [
  {src:artwork('SCHOOL MANAGEMENT SYSTEM','GOSCHOOL','FULL STACK · NODE.JS · MYSQL',0),alt:'Arte cromada tipográfica do GoSchool',title:'GoSchool',subtitle:'FULL STACK · NODE.JS · MYSQL'},
  {src:artwork('RESOURCE SCHEDULER','RESERVE','WEB APP · JAVASCRIPT · MYSQL',1),alt:'Arte cromada tipográfica do Sistema de Reservas',title:'Sistema de Reservas',subtitle:'WEB APP · JAVASCRIPT · MYSQL'},
  {src:artwork('PROGRESSIVE WEB APP','MINYU','PWA · JAVASCRIPT · JSON',2),alt:'Arte cromada tipográfica do Minyu Restaurante',title:'Minyu Restaurante',subtitle:'PWA · JAVASCRIPT · JSON'},
  {src:artwork('WORLD CUP 2026','FIFA','REST API · JAVASCRIPT',3),alt:'Arte cromada tipográfica da Copa do Mundo 2026',title:'World Cup 2026',subtitle:'REST API · JAVASCRIPT'},
  {src:artwork('MANAGEMENT SYSTEM','VETCARE','HTML · CSS · MYSQL',4),alt:'Arte cromada tipográfica da Gestão Veterinária',title:'Gestão Veterinária',subtitle:'HTML · CSS · MYSQL'}
];

const root = document.getElementById('flex-carousel-root');
if (root) createRoot(root).render(
  <div className="flex-carousel-frame">
    <FlexCarousel items={projects} preset="liquid" intro="rise" fit="landscape" cardHeight={0.62} gap={18} radius={3} squeeze={0.2} liquid={0.35} dispersion={0.55} focusOnClick autoplay interval={5.2} captions={false} captureWheel
      onSelect={(index) => { const urls=['https://github.com/kkuy0z/goschool',null,'https://github.com/kkuy0z/Minyu-Restaurante',null,null]; if(urls[index]) window.open(urls[index],'_blank','noopener,noreferrer'); }} />
  </div>
);

const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const reveal=document.querySelectorAll('.reveal');
if(!reduced && 'IntersectionObserver' in window){
  const observer=new IntersectionObserver((entries,obs)=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');obs.unobserve(entry.target);}}),{threshold:.12,rootMargin:'0px 0px -30px 0px'});
  reveal.forEach((item,i)=>{item.style.transitionDelay=((i%3)*65)+'ms';observer.observe(item);});
}else reveal.forEach(item=>item.classList.add('visible'));
const progress=document.querySelector('.progress');let ticking=false;
const update=()=>{const max=document.documentElement.scrollHeight-window.innerHeight;if(progress)progress.style.width=(max>0?window.scrollY/max*100:0)+'%';ticking=false;};
window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(update);ticking=true;}},{passive:true});update();
const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();
