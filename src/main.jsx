import React from 'react';
import { createRoot } from 'react-dom/client';
import FlexCarousel from './FlexCarousel.jsx';
import './FlexCarousel.css';
import './flex-theme.css';

const artwork = (heading, subheading) => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 760"><defs><linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".25" stop-color="#555"/><stop offset=".48" stop-color="#eee"/><stop offset=".7" stop-color="#222"/><stop offset="1" stop-color="#fff"/></linearGradient><pattern id="g" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#888" stroke-opacity=".3"/></pattern></defs><rect width="1200" height="760" fill="#080808"/><rect width="1200" height="760" fill="url(#g)"/><rect x="70" y="65" width="1060" height="630" fill="#111" stroke="#aaa" stroke-width="3"/><path d="M70 130H1130" stroke="#ddd" stroke-width="35"/><text x="105" y="112" fill="#080808" font-family="monospace" font-size="24">'+heading+'</text><ellipse cx="600" cy="365" rx="250" ry="150" fill="none" stroke="url(#m)" stroke-width="28" transform="rotate(-25 600 365)"/><ellipse cx="600" cy="365" rx="160" ry="250" fill="none" stroke="#aaa" stroke-width="5" transform="rotate(35 600 365)"/><text x="110" y="570" fill="#eee" font-family="monospace" font-size="52" letter-spacing="5">'+subheading+'</text><text x="110" y="630" fill="#888" font-family="monospace" font-size="20">ELOISE A. BORGES / DIGITAL WORKS</text></svg>';
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
};
const projects = [
 {src:artwork('GoSchool / Dashboard','SCHOOL MANAGEMENT'),alt:'Arte conceitual do GoSchool',title:'GoSchool',subtitle:'FULL STACK · NODE.JS · MYSQL'},
 {src:artwork('Resource Scheduler','BOOKING SYSTEM'),alt:'Arte conceitual do Sistema de Reservas',title:'Sistema de Reservas',subtitle:'WEB APP · JAVASCRIPT · MYSQL'},
 {src:artwork('MINYU / Restaurant','PROGRESSIVE WEB APP'),alt:'Arte conceitual do Minyu Restaurante',title:'Minyu Restaurante',subtitle:'PWA · JAVASCRIPT · JSON'},
 {src:artwork('FIFA / World Cup 2026','API INTEGRATION'),alt:'Arte conceitual do projeto Copa do Mundo 2026',title:'World Cup 2026',subtitle:'REST API · JAVASCRIPT'},
 {src:artwork('Veterinary / Management','MANAGEMENT SYSTEM'),alt:'Arte conceitual do projeto Gestão Veterinária',title:'Gestão Veterinária',subtitle:'HTML · CSS · MYSQL'}
];
const root = document.getElementById('flex-carousel-root');
if (root) createRoot(root).render(
 <div className="flex-carousel-frame">
  <FlexCarousel items={projects} preset="liquid" intro="rise" fit="landscape" cardHeight={0.62} gap={18} radius={3} squeeze={0.2} liquid={0.35} dispersion={0.55} focusOnClick autoplay interval={5.2} captions captureWheel
   onSelect={(index) => { const urls=['https://github.com/kkuy0z/goschool',null,'https://github.com/kkuy0z/Minyu-Restaurante',null,null]; if(urls[index]) window.open(urls[index],'_blank','noopener,noreferrer'); }} />
  <div className="flex-carousel-project-links"><a href="https://github.com/kkuy0z/goschool" target="_blank" rel="noreferrer">GOSCHOOL ↗</a><a href="https://github.com/kkuy0z/Minyu-Restaurante" target="_blank" rel="noreferrer">MINYU ↗</a><a href="https://github.com/kkuy0z" target="_blank" rel="noreferrer">GITHUB ↗</a></div>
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
