/* ATELIER REVIVA — Page d'accueil : aperçu du portfolio et de la boutique (Google Sheets), menu actif au défilement */
(function () {
  'use strict';
  const API = 'https://script.google.com/macros/s/AKfycbxUNcPUhB7HPZa6l9rCJaNuNPS1ngCbYOpYr_2m65ub1KtEpGh5nN0tAGjOFbc-wMHR6g/exec';
  const $ = id => document.getElementById(id);
  const el = (tag, attrs, enfants) => {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => { if (k === 'text') n.textContent = v; else if (v != null) n.setAttribute(k, v); });
    (enfants || []).forEach(c => c && n.appendChild(c));
    return n;
  };
  const lire = action => fetch(API + '?action=' + action).then(r => r.json());

  /* Aperçu du portfolio : les 6 réalisations les plus récentes */
  const piste = $('accueilPortfolio');
  if (piste) {
    lire('realisations').then(d => {
      const projets = (d && d.projets || []).filter(p => (p.photos && p.photos.length) || p.avant).slice(0, 6);
      if (!projets.length) { piste.hidden = true; return; }
      projets.forEach(p => {
        const apres = (p.photos && p.photos[0]) || p.avant;
        const avecAvant = p.avant && p.photos && p.photos.length;
        piste.appendChild(el('a', { class: 'v4-frame', href: 'portfolio.html#projet-' + encodeURIComponent(p.code || '') }, [
          el('img', { class: 'ap', src: apres.mini || apres.url, alt: p.nom || 'Réalisation', loading: 'lazy' }),
          avecAvant ? el('span', { class: 't', text: 'avant' }) : null,
          avecAvant ? el('img', { class: 'av', src: p.avant.mini || p.avant.url, alt: (p.nom || 'Meuble') + ' avant sa transformation', loading: 'lazy' }) : null,
          el('figcaption', {}, [document.createTextNode(p.nom || ''), el('i', { text: p.meuble || '' })]),
        ]));
      });
    }).catch(() => { piste.hidden = true; });
  }

  /* Aperçu de la boutique : jusqu'à 3 pièces disponibles ou réservées */
  const grille = $('accueilMeubles');
  if (grille) {
    const vide = () => { grille.hidden = true; $('accueilMeublesVide').hidden = false; };
    lire('inventaire').then(d => {
      const meubles = (d && d.meubles || []).filter(m => m.statut === 'Disponible' || m.statut === 'Réservé').slice(0, 3);
      if (!meubles.length) return vide();
      meubles.forEach(m => {
        const photo = m.photos && m.photos[0];
        grille.appendChild(el('a', { class: 'op-b', href: 'meubles.html#meuble-' + encodeURIComponent(m.code || '') }, [
          photo ? el('img', { src: photo.mini || photo.url, alt: m.nom, loading: 'lazy' }) : null,
          el('div', {}, [
            el('em', { text: m.statut }),
            el('strong', { text: m.nom }),
            m.dimensions ? el('span', { text: m.dimensions }) : null,
            m.prix ? el('span', { class: 'prix', text: Number(m.prix).toLocaleString('fr-CA') + ' $' }) : null,
          ]),
        ]));
      });
    }).catch(vide);
  }

  /* Menu : la section visible est soulignée */
  const liens = [...document.querySelectorAll('.nav-link[href^="#"]')];
  const sections = liens.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entrees => {
      entrees.forEach(e => {
        if (!e.isIntersecting) return;
        liens.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    sections.forEach(s => io.observe(s));
  }
})();
