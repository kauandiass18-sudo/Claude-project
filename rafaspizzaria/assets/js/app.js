/* =========================================================================
   Rafa's Pizzaria · app.js
   Lê tudo de config.js (window.RAFAS). Usa GSAP, ScrollTrigger e Lenis
   (pasta vendor) para as animações, e funciona sem eles também.
   ========================================================================= */
(() => {
  'use strict';

  const C = window.RAFAS;
  if (!C) return;

  /* ---------- utilidades ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const html = document.documentElement;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = !reduz && window.gsap && window.ScrollTrigger;
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const celular = () => matchMedia('(max-width: 820px)').matches;
  const f = n => Math.round(n * 10) / 10;
  const rad = g => g * Math.PI / 180;
  const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const reais = v => 'R$ ' + v.toLocaleString('pt-BR');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normal = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const minusc1 = s => s.charAt(0).toLowerCase() + s.slice(1);

  const porId = Object.fromEntries(C.cardapio.map(s => [s.id, s]));
  const tipoDe = id => C.categorias[porId[id].categoria].tipo;
  const SINGULAR = { tradicional: 'tradicional', especial: 'especial', doce: 'doce', doceEspecial: 'doce especial' };
  const FRACAO = { 2: '½', 3: '⅓', 4: '¼' };
  // Na prévia em arquivo único, window.RAFAS_IMG traz as imagens embutidas; no site, o caminho fica como está.
  const arq = p => (window.RAFAS_IMG && window.RAFAS_IMG[p]) || p;
  const fotoDe = id => (C.fotos && C.fotos[id] ? `assets/img/sabores/${C.fotos[id]}` : null);
  const ingredientesCompletos = s => tipoDe(s.id) === 'salgada'
    ? `Molho, mussarela, ${minusc1(s.ingredientes)} e orégano.`
    : `${s.ingredientes}.`;
  const precosMin = () => {
    const ps = Object.values(C.precos);
    return { P: Math.min(...ps.map(p => p.P)), G: Math.min(...ps.map(p => p.G)) };
  };

  if (G) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  /* =======================================================================
     ILUSTRAÇÕES: cada sabor vira uma pizza desenhada em SVG, sempre igual
     (sorteio com semente pelo id). Raio 100, centro (0,0).
     ======================================================================= */
  const Ilustra = (() => {
    const TAU = Math.PI * 2;

    function rngDe(seed) {
      let a = seed >>> 0;
      return () => {
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    function hash(str) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
      return h >>> 0;
    }
    // contorno orgânico (queijo, poças, bolhas)
    function blob(r, R, v, n = 14) {
      const p = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, rr = R * (1 - v / 2 + r() * v);
        p.push([Math.cos(a) * rr, Math.sin(a) * rr]);
      }
      let d = `M${f(p[0][0])} ${f(p[0][1])}`;
      for (let i = 0; i < n; i++) {
        const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
        d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
      }
      return d + 'Z';
    }
    // pontos espalhados num disco, com distância mínima
    function pontos(r, n, rMax, minD) {
      const out = [];
      let t = 0;
      while (out.length < n && t++ < n * 70) {
        const a = r() * TAU, d = Math.sqrt(r()) * rMax, x = Math.cos(a) * d, y = Math.sin(a) * d;
        let ok = true;
        for (let i = 0; i < out.length; i++) {
          const dx = out[i][0] - x, dy = out[i][1] - y;
          if (dx * dx + dy * dy < minD * minD) { ok = false; break; }
        }
        if (ok) out.push([x, y]);
      }
      return out;
    }
    const poli = (r, n, d0, d1) => {
      const p = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + r() * .6, d = d0 + r() * (d1 - d0);
        p.push(`${f(Math.cos(a) * d)} ${f(Math.sin(a) * d)}`);
      }
      return `M${p.join('L')}Z`;
    };

    /* ---------- ingredientes (desenhados na origem) ---------- */
    const P = {
      calabresa: r => {
        const R = 8 + r() * 1.6;
        let s = `<circle r="${f(R)}" fill="#8a2a1d"/><circle r="${f(R - 1.3)}" fill="#b4412a"/>`;
        for (let i = 0; i < 5; i++) {
          const a = r() * TAU, d = r() * (R - 2.6);
          s += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(.6 + r() * .8)}" fill="#eba98a"/>`;
        }
        return s + `<path d="M${f(-R * .62)} ${f(-R * .3)}A${f(R * .7)} ${f(R * .7)} 0 0 1 ${f(R * .1)} ${f(-R * .66)}" stroke="#fff" stroke-opacity=".28" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
      },
      cebola: () => {
        const x = f(6 * Math.cos(rad(250))), y = f(6 * Math.sin(rad(250)));
        const x2 = f(4.4 * Math.cos(rad(230))), y2 = f(4.4 * Math.sin(rad(230)));
        return `<path d="M6 0A6 6 0 1 1 ${x} ${y}" fill="none" stroke="#f1e4f2" stroke-width="1.7" stroke-linecap="round"/><path d="M4.4 0A4.4 4.4 0 1 1 ${x2} ${y2}" fill="none" stroke="#c9a0c8" stroke-width=".8" stroke-linecap="round"/>`;
      },
      azeitona: () => `<ellipse rx="4.4" ry="3.5" fill="#6b7b22" stroke="#4b5713" stroke-width=".6"/><ellipse rx="1.7" ry="1.25" fill="#c9b46c"/><ellipse cx="-1.9" cy="-1.6" rx="1.1" ry=".55" fill="#fff" opacity=".35"/>`,
      baconCubo: () => `<rect x="-3.2" y="-2.9" width="6.4" height="5.8" rx="1.3" fill="#b84d31"/><rect x="-3.2" y="-.5" width="6.4" height="1.5" fill="#f1c3a3"/><rect x="-3.2" y="-2.9" width="6.4" height="5.8" rx="1.3" fill="none" stroke="#7d2f1c" stroke-width=".5"/>`,
      baconTira: () => `<path d="M-9 -2.4Q-4.5 -4.6 0 -2.4T9 -2.4L9 2.4Q4.5 .2 0 2.4T-9 2.4Z" fill="#ad4329"/><path d="M-9 0Q-4.5 -2.2 0 0T9 0" stroke="#f3c7a8" stroke-width="1.3" fill="none"/><path d="M-9 -1.6Q-4.5 -3.8 0 -1.6T9 -1.6" stroke="#7a2814" stroke-width=".6" fill="none" opacity=".6"/>`,
      milho: () => `<ellipse rx="2.3" ry="2.8" fill="#f5c12b" stroke="#d6930f" stroke-width=".45"/><ellipse cx="-.6" cy="-.8" rx=".9" ry="1.1" fill="#fde68e"/>`,
      ervilha: () => `<circle r="2.7" fill="#5c9a33" stroke="#3f7420" stroke-width=".4"/><circle cx="-.8" cy="-.9" r=".9" fill="#b2dc84"/>`,
      frango: r => {
        let s = '';
        for (let i = 0; i < 3; i++) {
          const l = 3 + r() * 3;
          s += `<path d="M${f(-l)} 0Q0 ${f((r() - .5) * 3)} ${f(l)} 0" transform="translate(${f((r() - .5) * 5)} ${f((r() - .5) * 4)}) rotate(${f(r() * 180)})" stroke="${i ? '#efcf9c' : '#d4a466'}" stroke-width="${f(1.6 + r())}" stroke-linecap="round" fill="none"/>`;
        }
        return s;
      },
      brocolis: r => {
        let s = `<path d="M0 1.5L${f((r() - .5) * 2)} 7" stroke="#9cc46a" stroke-width="2.8" stroke-linecap="round"/>`;
        const cs = ['#2c6522', '#3a7e2c', '#4b9238'];
        for (let i = 0; i < 7; i++) {
          const a = r() * TAU, d = r() * 3.6;
          s += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d - 1)}" r="${f(2.3 + r() * 1.3)}" fill="${cs[i % 3]}"/>`;
        }
        return s + `<circle cx="-1.5" cy="-2.6" r="1" fill="#86c463" opacity=".7"/>`;
      },
      bolinha: () => `<circle cx=".9" cy="1.1" r="6" fill="#cdbb93" opacity=".75"/><circle r="5.8" fill="#fdf8ee"/><circle cx="-1.9" cy="-1.9" r="1.8" fill="#fff"/>`,
      doritos: r => {
        let s = `<path d="M0 -6.6L6.2 4.6Q0 5.8 -6.2 4.6Z" fill="#ef8a1e" stroke="#c9600c" stroke-width=".6" stroke-linejoin="round"/>`;
        for (let i = 0; i < 6; i++) s += `<circle cx="${f((r() - .5) * 6)}" cy="${f(r() * 5 - 1.5)}" r=".45" fill="#b8390c" opacity=".8"/>`;
        return s;
      },
      cheddar: r => `<path d="${blob(r, 10 + r() * 3, .4, 10)}" fill="#f2911a" opacity=".93"/><path d="${blob(r, 4, .5, 8)}" transform="translate(-2 -2)" fill="#ffc062" opacity=".7"/>`,
      provolone: r => `<path d="${blob(r, 9.5 + r() * 2, .35, 10)}" fill="#f4d58a" stroke="#ddb054" stroke-width=".8"/><circle cx="${f((r() - .5) * 6)}" cy="${f((r() - .5) * 6)}" r="1.7" fill="#d9993a" opacity=".55"/>`,
      file: r => `<path d="${poli(r, 6, 4, 6.2)}" fill="#6b3820" stroke="#4a2414" stroke-width=".6" stroke-linejoin="round"/><path d="M-2 -1.5L1.5 -2.5" stroke="#a5643c" stroke-width="1.2" stroke-linecap="round"/>`,
      mostarda: r => `<path d="${blob(r, 8 + r() * 3, .45, 9)}" fill="#d9a21b" opacity=".85"/>`,
      batata: r => {
        const l = 2.5 + r() * 2.5;
        return `<path d="M${f(-l)} 0L${f(l)} 0" stroke="${r() < .5 ? '#f3c44f' : '#e6a92c'}" stroke-width="1.15" stroke-linecap="round"/>`;
      },
      lombo: () => `<rect x="-7" y="-5" width="14" height="10" rx="4" fill="#e39886" stroke="#b65c48" stroke-width="1"/><path d="M-4.5 -1.5Q0 -3 4.5 -1.5" stroke="#f7d7cc" stroke-width="1.1" fill="none" stroke-linecap="round"/>`,
      tomate: () => {
        let s = `<circle r="8.6" fill="#cf3324"/><circle r="7" fill="#e5513b"/>`;
        for (let i = 0; i < 4; i++) {
          const a = i / 4 * TAU + .4, x = f(Math.cos(a) * 3.8), y = f(Math.sin(a) * 3.8);
          s += `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="1.4" transform="rotate(${f(a * 57.3)} ${x} ${y})" fill="#f6a07c"/>`;
        }
        return s + `<circle r="1.6" fill="#f07a5e"/>`;
      },
      manjericao: () => `<path d="M-6.5 0Q0 -5 6.5 0Q0 5 -6.5 0Z" fill="#2d7a30"/><path d="M-5.5 0L5.5 0" stroke="#68b05a" stroke-width=".6"/><path d="M-6.5 0Q0 -5 6.5 0" stroke="#1d5a21" stroke-width=".5" fill="none"/>`,
      bufala: r => {
        const R = 8 + r() * 2.5;
        return `<circle r="${f(R + .9)}" fill="#e2d6bc" opacity=".8"/><path d="${blob(r, R, .14, 10)}" fill="#fffaf0"/><circle cx="${f(-R * .3)}" cy="${f(-R * .3)}" r="${f(R * .28)}" fill="#fff"/>`;
      },
      mandioca: () => `<rect x="-5.8" y="-3.8" width="11.6" height="7.6" rx="3" fill="#efcd7c" stroke="#cf963a" stroke-width="1"/><path d="M-3.5 -1.2L3.5 -1.6" stroke="#fae6b0" stroke-width="1" stroke-linecap="round"/>`,
      pimentao: r => `<path d="M-6 2Q0 -5.5 6 2" stroke="${r() < .7 ? '#3a8a2c' : '#d23a24'}" stroke-width="2.3" fill="none" stroke-linecap="round"/>`,
      ovo: () => `<ellipse rx="8.2" ry="6.4" fill="#fbf6e7" stroke="#e8dfc5" stroke-width=".6"/><circle cx=".8" r="3.6" fill="#f2ad12"/><circle cx="-.2" cy="-1" r="1.1" fill="#ffd56a"/>`,
      palmito: () => `<circle r="5.2" fill="#f2eacf" stroke="#d3c493" stroke-width="1"/><circle r="2.8" fill="none" stroke="#e0d3a6" stroke-width=".8"/>`,
      champignon: () => `<path d="M-6.5 .5Q-6.5 -6.5 0 -6.5Q6.5 -6.5 6.5 .5Q4 1.4 2.2 .8L2.4 5.6Q0 6.8 -2.4 5.6L-2.2 .8Q-4 1.4 -6.5 .5Z" fill="#dcc5a0" stroke="#9c7f58" stroke-width=".8" stroke-linejoin="round"/><path d="M-4 -1.5Q0 -4 4 -1.5" stroke="#b79c74" stroke-width=".6" fill="none"/>`,
      presunto: () => `<path d="M-6.5 -4.5Q0 -6 6.5 -4.5L6 4.5Q0 6 -6 4.5Z" fill="#f0a09c" stroke="#d47a76" stroke-width=".8"/><path d="M-4 -1.5Q0 -2.6 4 -1.5M-4 1.5Q0 .4 4 1.5" stroke="#f9cbc6" stroke-width=".9" fill="none"/>`,
      parmesao: r => `<rect x="-.9" y="-.5" width="1.8" height="1" rx=".3" fill="${r() < .5 ? '#fff6dc' : '#f1dea8'}"/>`,
      tomateCereja: () => `<circle r="4.6" fill="#cf2c25"/><circle r="3.4" fill="#ec6249"/><circle cx="-1.2" cy="-.6" r=".55" fill="#f9d07a"/><circle cx="1.2" cy=".6" r=".55" fill="#f9d07a"/><circle cx="-1.6" cy="-2.2" r=".8" fill="#fff" opacity=".35"/>`,
      figo: r => {
        let s = `<circle r="6.2" fill="#5a1d3a"/><circle r="5" fill="#c94860"/><circle r="2.6" fill="#ef9aa3"/>`;
        for (let i = 0; i < 8; i++) {
          const a = r() * TAU, d = 1 + r() * 3.4;
          s += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r=".4" fill="#f6e6b8"/>`;
        }
        return s;
      },
      parma: () => `<path d="M-10 -2Q-5 -6 0 -2.5T10 -2L10 2.6Q5 -1.4 0 2.4T-10 2.8Z" fill="#c24c56" stroke="#9c3440" stroke-width=".6"/><path d="M-9 0Q-4.5 -3.4 0 -.2T9 .2" stroke="#f2cdc6" stroke-width="1" fill="none"/>`,
      amendoim: r => `<path d="${poli(r, 5, 1.2, 2.5)}" fill="${r() < .5 ? '#c98c4a' : '#dca867'}" stroke="#9a6430" stroke-width=".35" stroke-linejoin="round"/>`,
      morango: r => {
        let s = `<path d="M0 7.4C-7.6 3.4 -7.4 -5.4 0 -6.4C7.4 -5.4 7.6 3.4 0 7.4Z" fill="#d31f34"/><path d="M0 5.2C-4.4 2.4 -4.4 -3.4 0 -4.2C4.4 -3.4 4.4 2.4 0 5.2Z" fill="#f2737c"/><path d="M0 -4L0 4.6" stroke="#fbd3d3" stroke-width=".9" stroke-linecap="round"/>`;
        for (let i = 0; i < 7; i++) {
          const a = r() * TAU, d = 4.6 + r();
          s += `<ellipse cx="${f(Math.cos(a) * d * .85)}" cy="${f(Math.sin(a) * d)}" rx=".35" ry=".55" fill="#f9e27a"/>`;
        }
        return s + `<path d="M-3.4 -6.4Q0 -8.6 3.4 -6.4" stroke="#3f8a30" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
      },
      coco: () => `<path d="M-1.4 0L1.4 0" stroke="#fffaf0" stroke-width=".9" stroke-linecap="round"/>`,
      prestigio: () => `<rect x="-6" y="-3.6" width="12" height="7.2" rx="2" fill="#3a1f14"/><rect x="-4.2" y="-1.8" width="8.4" height="3.6" rx="1" fill="#f6efe0"/><path d="M-5 -3.6L5 -3.6" stroke="#5a3424" stroke-width=".7"/>`,
      banana: r => {
        let s = `<circle r="6.8" fill="#f6e3a0" stroke="#e1c26e" stroke-width=".8"/><circle r="4.4" fill="#fbefc4"/>`;
        for (let i = 0; i < 3; i++) {
          const a = i / 3 * TAU + r();
          s += `<circle cx="${f(Math.cos(a) * 1.3)}" cy="${f(Math.sin(a) * 1.3)}" r=".45" fill="#9a7a3a"/>`;
        }
        return s;
      },
      abacaxi: () => `<path d="M-5.5 -4.2L5.5 -4.2L4 4.6L-4 4.6Z" fill="#f6c443" stroke="#d99f22" stroke-width=".8" stroke-linejoin="round"/><path d="M-3 -2.2L-2.4 3M0 -2.4L0 3.2M3 -2.2L2.4 3" stroke="#e7ab2a" stroke-width=".55"/>`,
      canela: r => `<circle r="${f(.35 + r() * .45)}" fill="#8a5527" opacity=".75"/>`,
      cereja: () => `<path d="M0 -3.6Q1.6 -8 4.6 -9" stroke="#5a7a2a" stroke-width=".9" fill="none" stroke-linecap="round"/><circle r="4" fill="#b3121d"/><circle cx="-1.3" cy="-1.4" r="1.2" fill="#ff8f8f" opacity=".8"/>`,
      pessego: () => `<path d="M-8 2.5Q0 -8.5 8 2.5Q0 -2.4 -8 2.5Z" fill="#f39a4f"/><path d="M-5.5 1Q0 -5.6 5.5 1" stroke="#fbc58a" stroke-width="1.1" fill="none" stroke-linecap="round"/>`,
      kinder: () => `<rect x="-8.5" y="-3.6" width="17" height="7.2" rx="3.4" fill="#d6a066"/><path d="M-5.5 -3.4L-7 3.4M-1.5 -3.6L-3 3.6M2.5 -3.6L1 3.6M6.5 -3.4L5 3.4" stroke="#5e3720" stroke-width="1.1"/><rect x="-8.5" y="-3.6" width="17" height="7.2" rx="3.4" fill="none" stroke="#a9733e" stroke-width=".6"/>`,
      oreo: r => (r() < .35
        ? `<path d="M-7 0A7 7 0 0 1 7 0Z" fill="#1e1917"/><path d="M-6 .6A6 6 0 0 0 6 .6Z" fill="#f8f3e8"/>`
        : `<circle r="7.2" fill="#15110f" stroke="#5a4d47" stroke-width=".9"/><circle r="5.6" fill="none" stroke="#4a3f3a" stroke-width=".8" stroke-dasharray="1.4 1.1"/><circle r="2.6" fill="none" stroke="#4a3f3a" stroke-width=".7"/><path d="M-4.6 -3.6A6 6 0 0 1 1.8 -5.6" stroke="#fff" stroke-opacity=".22" stroke-width="1" fill="none" stroke-linecap="round"/>`),
      migalha: r => `<path d="${poli(r, 4, .8, 1.9)}" fill="#231d1a"/>`,
      kitkat: () => `<rect x="-8.5" y="-2.9" width="17" height="5.8" rx="1" fill="#a05a2a"/><path d="M-4.2 -2.9V2.9M0 -2.9V2.9M4.2 -2.9V2.9" stroke="#6f3a18" stroke-width=".8"/><path d="M-8 -2.2H8" stroke="#c98250" stroke-width=".7"/>`,
      lemon: r => `<circle r="${f(.35 + r() * .35)}" fill="${r() < .6 ? '#2b2a20' : '#e8d44a'}"/>`
    };
    // raio máximo, distância mínima, escala mín/máx
    const DEF = {
      calabresa: [70, 19, 1.25, 1.4], cebola: [74, 11, 1.1, 1.5], azeitona: [74, 13, 1.15, 1.35],
      baconCubo: [76, 9, 1.3, 1.6], baconTira: [68, 17, 1.2, 1.45], milho: [78, 5.5, 1.1, 1.3],
      ervilha: [78, 5.5, 1.1, 1.3], frango: [76, 9, 1.2, 1.5], brocolis: [72, 16, 1.25, 1.5],
      bolinha: [70, 18, 1.1, 1.4], doritos: [70, 15, 1.2, 1.5], cheddar: [66, 20, 1, 1.3],
      provolone: [66, 20, 1, 1.3], file: [72, 12, 1.25, 1.5], mostarda: [66, 17, 1, 1.3],
      batata: [80, 1.8, 1, 1.4], lombo: [70, 18, 1.2, 1.4], tomate: [68, 20, 1.15, 1.3],
      manjericao: [72, 12, 1.1, 1.4], bufala: [66, 22, 1.1, 1.35], mandioca: [72, 14, 1.2, 1.45],
      pimentao: [74, 11, 1.1, 1.4], ovo: [66, 20, 1.15, 1.3], palmito: [74, 13, 1.15, 1.4],
      champignon: [72, 14, 1.2, 1.45], presunto: [70, 16, 1.2, 1.45], parmesao: [80, 1.6, 1, 1.5],
      tomateCereja: [72, 12, 1.2, 1.4], figo: [70, 16, 1.2, 1.4], parma: [66, 19, 1.2, 1.4],
      amendoim: [78, 4, 1, 1.5], morango: [70, 17, 1.25, 1.5], coco: [80, 1.3, 1, 1.5],
      prestigio: [70, 16, 1.25, 1.5], banana: [70, 16, 1.25, 1.45], abacaxi: [72, 14, 1.25, 1.5],
      canela: [80, 1, 1, 1], cereja: [72, 11, 1.2, 1.4], pessego: [70, 16, 1.2, 1.45],
      kinder: [66, 20, 1.25, 1.45], oreo: [70, 17, 1.25, 1.5], migalha: [78, 3.4, 1, 1.5],
      kitkat: [66, 20, 1.25, 1.45], lemon: [80, 1.4, 1, 1]
    };
    // camadas que cobrem a pizza toda
    function fios(r, cor, luz, w) {
      let s = '';
      const fase = r() * 6;
      for (let k = -63; k <= 63; k += 14) {
        const L = Math.sqrt(Math.max(0, 74 * 74 - k * k));
        if (L < 10) continue;
        const passos = Math.ceil(L / 2.5);
        let d = '';
        for (let i = 0; i <= passos * 2; i++) {
          const x = -L + i * L / passos, y = k + Math.sin(x * .16 + fase + k) * 3.2;
          d += (i ? 'L' : 'M') + f(x) + ' ' + f(y);
        }
        s += `<path d="${d}" stroke="${cor}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" transform="translate(-.4 -.5)" stroke="${luz}" stroke-width="${f(w * .35)}" fill="none" stroke-linecap="round" opacity=".7"/>`;
      }
      return `<g transform="rotate(${f(20 + r() * 50)})">${s}</g>`;
    }
    const CAMADAS = {
      espiral: r => {
        const n = 170, a0 = r() * TAU, f1 = 9 + r() * 6, f2 = 23 + r() * 9;
        let d = '';
        for (let i = 0; i <= n; i++) {
          const t = i / n, a = a0 + t * 2.6 * TAU, rr = 7 + t * 67 + Math.sin(t * f1) * 2.2 + Math.sin(t * f2) * 1.1;
          d += (i ? 'L' : 'M') + f(Math.cos(a) * rr) + ' ' + f(Math.sin(a) * rr);
        }
        return `<path d="${d}" transform="translate(.8 1.1)" stroke="#bda97e" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/><path d="${d}" stroke="#fdf8ec" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" transform="translate(-.6 -.7)" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" opacity=".8"/>`;
      },
      caramelo: r => fios(r, '#c07d24', '#f3bd62', 2.4),
      fioBranco: r => fios(r, '#f6efe0', '#ffffff', 1.9),
      ninho: r => pontos(r, 13, 70, 16).map(([x, y]) => `<path d="${blob(r, 4 + r() * 4, .5, 8)}" transform="translate(${f(x)} ${f(y)})" fill="#fffaf0" opacity=".9"/>`).join('') +
        pontos(r, 90, 80, 2).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.4 + r() * .6)}" fill="#fffaf0" opacity=".85"/>`).join(''),
      strogonoff: r => pontos(r, 9, 62, 22).map(([x, y]) => `<path d="${blob(r, 13 + r() * 6, .4, 10)}" transform="translate(${f(x)} ${f(y)})" fill="#d18d57" opacity=".82"/>`).join(''),
      brilho: () => `<path d="M-50 -44Q-10 -72 36 -56" stroke="#fff" stroke-opacity=".16" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-62 -18Q-60 -34 -50 -44" stroke="#fff" stroke-opacity=".12" stroke-width="3" fill="none" stroke-linecap="round"/>`
    };

    const RECEITAS = {
      'bacon': { base: 's', itens: [['baconTira', 11], ['baconCubo', 24], ['azeitona', 9]] },
      'bacon-com-milho': { base: 's', itens: [['baconCubo', 16], ['baconTira', 5], ['milho', 70], ['@espiral']] },
      'brasileira': { base: 's', itens: [['frango', 34], ['milho', 40], ['ervilha', 30], ['baconCubo', 10], ['@espiral']] },
      'calabresa': { base: 's', itens: [['calabresa', 17], ['cebola', 12], ['azeitona', 9]] },
      'brocolis': { base: 's', itens: [['brocolis', 19], ['bolinha', 9]] },
      'doritos': { base: 's', itens: [['provolone', 7], ['cheddar', 7], ['doritos', 15], ['lemon', 80]] },
      'file-mostarda': { base: 's', itens: [['mostarda', 10], ['file', 18], ['batata', 110]] },
      'lombo': { base: 's', itens: [['lombo', 12], ['bolinha', 7], ['cebola', 10], ['azeitona', 8]] },
      'margherita': { base: 's', itens: [['tomate', 10], ['bufala', 7], ['manjericao', 13]] },
      'mandioca-bacon': { base: 's', itens: [['mandioca', 15], ['baconCubo', 15], ['cebola', 9], ['@espiral']] },
      'portuguesa': { base: 's', itens: [['tomate', 6], ['ovo', 7], ['pimentao', 11], ['cebola', 10], ['milho', 30], ['azeitona', 9]] },
      'strogonoff': { base: 's', itens: [['@strogonoff'], ['frango', 26], ['bolinha', 7], ['batata', 90]] },
      'vegetariana': { base: 's', itens: [['tomate', 5], ['palmito', 8], ['champignon', 8], ['brocolis', 7], ['milho', 26], ['ervilha', 20], ['@espiral']] },
      'frango-catupiry': { base: 's', itens: [['frango', 48], ['@espiral'], ['azeitona', 9]] },
      'americana': { base: 's', itens: [['presunto', 11], ['champignon', 9], ['baconCubo', 12], ['azeitona', 8], ['@espiral']] },
      'brocolis-bacon': { base: 's', itens: [['bufala', 6], ['brocolis', 13], ['baconCubo', 15], ['bolinha', 6]] },
      'cinco-queijos': { base: 's', itens: [['provolone', 7], ['cheddar', 6], ['bufala', 6], ['bolinha', 7], ['parmesao', 90]] },
      'cinco-queijos-bacon': { base: 's', itens: [['provolone', 6], ['cheddar', 6], ['bufala', 5], ['bolinha', 6], ['baconCubo', 18], ['parmesao', 80]] },
      'toscana': { base: 's', itens: [['calabresa', 12], ['ovo', 5], ['tomateCereja', 10], ['manjericao', 10], ['azeitona', 7], ['@espiral']] },
      'parma': { base: 's', itens: [['bufala', 6], ['parma', 9], ['figo', 7], ['tomateCereja', 9], ['azeitona', 7]] },
      'abacaxi': { base: 'branco', itens: [['abacaxi', 18], ['canela', 150]] },
      'banana': { base: 'branco', itens: [['banana', 16], ['canela', 150]] },
      'charge': { base: 'preto', itens: [['@caramelo'], ['amendoim', 110]] },
      'morango': { base: 'preto', itens: [['@fioBranco'], ['morango', 14]] },
      'prestigio': { base: 'preto', itens: [['coco', 200], ['prestigio', 15]] },
      'california': { base: 'branco', itens: [['banana', 6], ['abacaxi', 7], ['pessego', 6], ['figo', 4], ['morango', 6], ['cereja', 8]] },
      'kinder': { base: 'preto', itens: [['@ninho'], ['kinder', 11]] },
      'oreo': { base: 'preto', itens: [['@fioBranco'], ['migalha', 70], ['oreo', 12]] },
      'kitkat': { base: 'kitkat', itens: [['kitkat', 13], ['morango', 9]] },
      'nutella': { base: 'nutella', itens: [['@brilho'], ['morango', 14]] }
    };
    const receita = id => RECEITAS[id] || { base: tipoDe(id) === 'doce' ? 'preto' : 's', itens: [] };

    function massa(r, uid) {
      const defs = `<radialGradient id="${uid}m"><stop offset=".84" stop-color="#f0c47a"/><stop offset=".92" stop-color="#dc9c4f"/><stop offset=".975" stop-color="#b8763a"/><stop offset="1" stop-color="#8a5022"/></radialGradient>`;
      let c = `<circle r="100" fill="url(#${uid}m)"/>`;
      for (let i = 0; i < 34; i++) {
        const a = r() * TAU, d = 89 + r() * 8.5, x = f(Math.cos(a) * d), y = f(Math.sin(a) * d), q = r() < .45;
        c += `<ellipse cx="${x}" cy="${y}" rx="${f(1.6 + r() * 3.4)}" ry="${f(.9 + r() * 1.4)}" transform="rotate(${f(a * 57.2958 + 90)} ${x} ${y})" fill="${q ? '#7d4216' : '#f8dca0'}" opacity="${f(q ? .22 + r() * .3 : .35 + r() * .35)}"/>`;
      }
      return { defs, corpo: c };
    }
    function cobertura(base, r, uid) {
      if (base === 's') {
        const defs = `<radialGradient id="${uid}q" cx="42%" cy="38%" r="65%"><stop offset="0" stop-color="#fde3a2"/><stop offset=".65" stop-color="#f4c463"/><stop offset="1" stop-color="#e09c3c"/></radialGradient>`;
        let c = `<circle r="87.5" fill="#a9361b"/><path d="${blob(r, 84.5, .07, 22)}" fill="url(#${uid}q)"/>`;
        for (const [x, y] of pontos(r, 16, 74, 12)) c += `<path d="${blob(r, 2 + r() * 3.5, .5, 7)}" transform="translate(${f(x)} ${f(y)})" fill="#d58c33" opacity="${f(.25 + r() * .3)}"/>`;
        for (const [x, y] of pontos(r, 12, 74, 14)) c += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.5 + r() * 2.5)}" fill="#fff3c9" opacity=".35"/>`;
        return { defs, corpo: c };
      }
      const cores = { preto: ['#4b2a1b', '#2c170e'], branco: ['#fbf3e1', '#e4cfa3'], nutella: ['#5c311b', '#3a1d0f'], kitkat: ['#a66a3c', '#7a4825'] }[base] || ['#4b2a1b', '#2c170e'];
      const luz = base === 'branco' ? .55 : .14;
      const defs = `<radialGradient id="${uid}c" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="${cores[0]}"/><stop offset="1" stop-color="${cores[1]}"/></radialGradient>`;
      const c = `<path d="${blob(r, 85, .06, 22)}" fill="url(#${uid}c)"/><path d="M-52 -46Q-14 -76 34 -60" stroke="#fff" stroke-opacity="${luz}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-60 -24Q-56 -40 -46 -50" stroke="#fff" stroke-opacity="${f(luz * .8)}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      return { defs, corpo: c };
    }
    function recheio(id, r, animar) {
      const rec = receita(id);
      let s = '', k = 0;
      const env = m => (animar ? `<g class="tp" style="--d:${Math.min(k++ * 8, 650)}ms">${m}</g>` : m);
      for (const [t, n] of rec.itens) {
        if (t[0] === '@') { s += env(CAMADAS[t.slice(1)](r)); continue; }
        const [rMax, minD, e0, e1] = DEF[t];
        for (const [x, y] of pontos(r, n, rMax, minD)) {
          const e = Math.round((e0 + r() * (e1 - e0)) * 100) / 100;
          s += env(`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r() * 360)})${e !== 1 ? ` scale(${e})` : ''}">${P[t](r)}</g>`);
        }
      }
      if (rec.base === 's') {
        for (const [x, y] of pontos(r, 70, 82, 1.2)) s += `<rect x="${f(x)}" y="${f(y)}" width="1.5" height=".75" rx=".3" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="${r() < .5 ? '#3c5a1f' : '#58702c'}"/>`;
      }
      return s;
    }
    const COR_BORDA = {
      'cheddar': ['#f39a1e', '#b8620a'], 'catupiry': ['#fdf6e6', '#c9b68e'],
      'chocolate preto': ['#3b2216', '#1a0c06'], 'chocolate branco': ['#f6ecd6', '#cdb98d']
    };
    function bordaSvg(nome) {
      const [cor, sombra] = COR_BORDA[normal(nome)] || ['#f39a1e', '#b8620a'];
      // recheio aparecendo entre os "travesseiros" de massa da borda
      return `<circle r="93.2" fill="none" stroke="${sombra}" stroke-width="9.4"/><circle r="93.2" fill="none" stroke="${cor}" stroke-width="8"/><circle r="93.2" fill="none" stroke="#e7ad62" stroke-width="5" stroke-dasharray="9 6" stroke-linecap="round"/><circle r="93.2" fill="none" stroke="#f8d99c" stroke-width="1.6" stroke-dasharray="9 6" stroke-opacity=".7" transform="rotate(-.6)"/>`;
    }
    function setor(a0, a1, R) {
      const n = Math.max(2, Math.ceil((a1 - a0) / 6));
      let d = 'M0 0';
      for (let k = 0; k <= n; k++) {
        const a = rad(a0 + (a1 - a0) * k / n);
        d += `L${f(Math.cos(a) * R)} ${f(Math.sin(a) * R)}`;
      }
      return d + 'Z';
    }
    function cortes(n) {
      let s = '';
      for (let i = 0; i < n; i++) {
        const a = rad(-90 + i * 360 / n);
        s += `<line x1="0" y1="0" x2="${f(Math.cos(a) * 99)}" y2="${f(Math.sin(a) * 99)}"/>`;
      }
      return `<g stroke="#3a1c0a" stroke-opacity=".4" stroke-width=".8" stroke-linecap="round">${s}</g>`;
    }

    // pizza com 1 a 4 sabores (cada um num setor), borda e fatias
    function composta(sabores, o = {}) {
      const uid = o.uid || 'v', n = sabores.length;
      const m = massa(rngDe(7), uid);
      let defs = m.defs, corpo = m.corpo;
      if (o.borda) corpo += bordaSvg(o.borda);
      if (!n) {
        const cb = cobertura(o.tipo === 'doce' ? 'preto' : 's', rngDe(3), uid + 'z');
        defs += cb.defs;
        corpo += `<g opacity=".5">${cb.corpo}</g><circle r="80" fill="none" stroke="#f6ead6" stroke-opacity=".35" stroke-width=".8" stroke-dasharray="3 4"/>`;
      }
      sabores.forEach((id, i) => {
        const a0 = -90 + i * 360 / n, a1 = a0 + 360 / n, cid = `${uid}s${i}`;
        if (n > 1) defs += `<clipPath id="${cid}"><path d="${setor(a0, a1, 104)}"/></clipPath>`;
        const r = rngDe(hash(id)), cb = cobertura(receita(id).base, r, `${uid}${i}`);
        defs += cb.defs;
        corpo += `<g${n > 1 ? ` clip-path="url(#${cid})"` : ''}>${cb.corpo}${recheio(id, r, o.animar === id)}</g>`;
      });
      if (o.fatias) corpo += cortes(o.fatias);
      if (n > 1) {
        for (let i = 0; i < n; i++) {
          const a = rad(-90 + i * 360 / n);
          corpo += `<line x1="0" y1="0" x2="${f(Math.cos(a) * 88)}" y2="${f(Math.sin(a) * 88)}" stroke="#fff8ea" stroke-opacity=".6" stroke-width="1.2" stroke-dasharray="2.6 2.4" stroke-linecap="round"/>`;
        }
      }
      return { defs, corpo };
    }
    function pizzaSvg(id) {
      const r = rngDe(hash(id)), m = massa(rngDe(hash(id) ^ 99), 'a'), cb = cobertura(receita(id).base, r, 'b');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-104 -104 208 208"><defs>${m.defs}${cb.defs}</defs>${m.corpo}${cb.corpo}${recheio(id, r, false)}</svg>`;
    }
    const cache = new Map();
    const dataUrl = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    function url(id) {
      if (!cache.has(id)) cache.set(id, dataUrl(pizzaSvg(id)));
      return cache.get(id);
    }
    function urlComposta(sabores, borda) {
      if (sabores.length === 1 && !borda) return url(sabores[0]);
      const k = sabores.join('+') + '|' + (borda || '');
      if (!cache.has(k)) {
        const { defs, corpo } = composta(sabores, { borda, uid: 'k' });
        cache.set(k, dataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-104 -104 208 208"><defs>${defs}</defs>${corpo}</svg>`));
      }
      return cache.get(k);
    }
    return { url, urlComposta, composta, pizzaSvg };
  })();
  window.RafasIlustra = Ilustra; // útil para conferir as ilustrações

  /* =======================================================================
     LINKS, TEXTOS FIXOS
     ======================================================================= */
  const linkWhats = txt => `https://wa.me/${C.whatsapp}${txt ? `?text=${encodeURIComponent(txt)}` : ''}`;
  $$('[data-link-whats]').forEach(a => { a.href = linkWhats(`Oi! Vim pelo site da ${C.nome}.`); });
  $$('[data-whats-exibicao]').forEach(e => { e.textContent = C.whatsappExibicao; });
  $$('[data-link-insta]').forEach(a => { a.href = C.instagram; });
  $$('[data-insta-user]').forEach(e => { e.textContent = C.instagramUsuario; });
  $$('[data-ano]').forEach(e => { e.textContent = new Date().getFullYear(); });
  $$('[data-aviso-imagens]').forEach(e => { e.hidden = !C.imagensIlustrativas; });
  // preços das legendas da seção de tamanhos vêm do config
  (() => {
    const cs = $$('.leg [data-contador]');
    const vals = [C.precos.tradicional.P, C.precos.tradicional.G, C.saborExtra, C.borda.preco];
    cs.forEach((el, i) => { if (vals[i] != null) { el.dataset.contador = vals[i]; el.textContent = vals[i]; } });
  })();
  // textos que dependem do config: quantos sabores cabem, formas de pagamento
  const ouLista = a => (a.length > 1 ? `${a.slice(0, -1).join(', ')} ou ${a[a.length - 1]}` : a[0] || '');
  (() => {
    const m = C.maxSabores || { P: 2, G: 2 };
    const qtos = `até ${m.G} sabores na ${C.tamanhos.G.nome.toLowerCase()} e ${m.P} na ${C.tamanhos.P.nome.toLowerCase()}`;
    $$('[data-leg-sabores]').forEach(el => { el.textContent = `${qtos.charAt(0).toUpperCase() + qtos.slice(1)}.`; });
    $$('[data-faq-sabores]').forEach(el => { el.textContent = `Dá: ${qtos}. Cada sabor a mais custa ${reais(C.saborExtra)}.`; });
    const pags = (C.pagamentos || []).map((p, i) => (i && !/^pix$/i.test(p) ? minusc1(p) : p));
    const dinheiro = (C.pagamentos || []).some(p => normal(p).includes('dinheiro'));
    $$('[data-faq-pagamento]').forEach(el => { el.textContent = `${ouLista(pags)}.${dinheiro ? ' Se for em dinheiro, diga no pedido se precisa de troco.' : ''}`; });
  })();

  /* ---------- aviso (toast) ---------- */
  const avisoEl = $('[data-aviso]');
  let avisoT;
  function avisar(msg) {
    avisoEl.textContent = msg;
    avisoEl.classList.add('is-visivel');
    clearTimeout(avisoT);
    avisoT = setTimeout(() => avisoEl.classList.remove('is-visivel'), 2800);
  }

  /* ---------- scroll suave ---------- */
  let lenis = null;
  if (G && window.Lenis) {
    lenis = new Lenis({ lerp: .11 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const alturaTopo = () => ($('.nav__barra') ? $('.nav__barra').offsetHeight + 8 : 80);
  function rolarPara(alvo) {
    if (!alvo) return;
    const off = alvo.id === 'topo' ? 0 : -alturaTopo();
    if (lenis) lenis.scrollTo(alvo, { offset: off, duration: 1.3 });
    else window.scrollTo({ top: alvo.getBoundingClientRect().top + window.scrollY + off, behavior: reduz ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const alvo = document.getElementById(id.slice(1));
    if (!alvo || alvo.hidden) return;
    e.preventDefault();
    if (a.closest('[data-sacola]')) fecharSacola(true);
    rolarPara(alvo);
  });

  let travas = 0;
  function travar(sim) {
    travas = Math.max(0, travas + (sim ? 1 : -1));
    const t = travas > 0;
    html.classList.toggle('trava', t);
    if (lenis) { if (t) lenis.stop(); else lenis.start(); }
  }
  function prenderFoco(e, cont) {
    if (e.key !== 'Tab') return;
    const fs = $$('a[href],button:not([disabled]),input,select,textarea', cont).filter(el => el.offsetParent !== null && !el.closest('[hidden]'));
    if (!fs.length) return;
    const pri = fs[0], ult = fs[fs.length - 1];
    if (e.shiftKey && document.activeElement === pri) { e.preventDefault(); ult.focus(); }
    else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); pri.focus(); }
  }

  /* =======================================================================
     FORNO ABERTO / FECHADO (horário de Brasília)
     ======================================================================= */
  const paraMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + (m || 0); };
  const ABRE = paraMin(C.horario.abre), FECHA = paraMin(C.horario.fecha);
  const NOME_DIA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const CURTO_DIA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const hora = m => { const h = Math.floor(m / 60), mm = m % 60; return mm ? `${h}h${String(mm).padStart(2, '0')}` : `${h}h`; };
  const duracao = m => (m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`);

  function agora() {
    let partes;
    try {
      partes = new Intl.DateTimeFormat('en-US', { timeZone: C.horario.fuso, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    } catch (e) {
      const d = new Date();
      return { dia: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
    }
    const p = {};
    partes.forEach(x => { p[x.type] = x.value; });
    const dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { dia: dias[p.weekday], min: (+p.hour % 24) * 60 + +p.minute };
  }
  function status() {
    const { dia, min } = agora();
    const abreHoje = C.horario.dias.includes(dia);
    const aberto = abreHoje && min >= ABRE && min < FECHA;
    let quando = null;
    if (!aberto) {
      if (abreHoje && min < ABRE) quando = 'hoje';
      else {
        for (let i = 1; i <= 7; i++) {
          const d = (dia + i) % 7;
          if (C.horario.dias.includes(d)) { quando = i === 1 ? 'amanhã' : NOME_DIA[d]; break; }
        }
      }
    }
    return { dia, min, abreHoje, aberto, quando, fechando: aberto && FECHA - min <= 30 };
  }
  let relogioVisto = false;
  function atualizarStatus() {
    const s = status();
    const hh = `${String(Math.floor(s.min / 60)).padStart(2, '0')}:${String(s.min % 60).padStart(2, '0')}`;
    const proxima = `${s.quando} às ${hora(ABRE)}`;
    $$('[data-status]').forEach(el => {
      el.classList.toggle('is-aberto', s.aberto && !s.fechando);
      el.classList.toggle('is-fechando', s.fechando);
    });
    $$('[data-status-curto]').forEach(el => {
      el.textContent = s.aberto ? (s.fechando ? `Fecha em ${FECHA - s.min} min` : `Aberto até ${hora(FECHA)}`) : `Fechado · abre ${proxima}`;
    });
    $$('[data-status-longo]').forEach(el => {
      el.textContent = s.aberto
        ? (s.fechando ? `Últimos pedidos: fecha em ${FECHA - s.min} min` : `Forno aceso · pedidos até as ${hora(FECHA)}`)
        : (!s.abreHoje ? `Folga hoje · volta ${proxima}` : `Forno apagado · acende ${proxima}`);
    });
    // relógio
    const txt = $('[data-relogio-txt]');
    if (txt) {
      if (s.aberto) txt.innerHTML = `Agora são <b>${hh}</b>. Forno aceso, faltam <b>${duracao(FECHA - s.min)}</b> pra fechar.`;
      else if (s.quando === 'hoje') txt.innerHTML = `Agora são <b>${hh}</b>. O forno acende em <b>${duracao(ABRE - s.min)}</b>.`;
      else if (!s.abreHoje) txt.innerHTML = `Hoje é a folga do forno. Volta <b>${proxima}</b>.`;
      else txt.innerHTML = `Agora são <b>${hh}</b>. Por hoje deu: volta <b>${proxima}</b>.`;
    }
    const p = s.aberto ? (s.min - ABRE) / (FECHA - ABRE) : (s.abreHoje && s.min >= FECHA ? 1 : 0);
    const arco = $('[data-relogio-arco]'), ponteiro = $('[data-relogio-ponteiro]');
    if (arco && ponteiro) {
      const v = relogioVisto ? p : 0;
      arco.setAttribute('stroke-dashoffset', f(100 - v * 100));
      ponteiro.style.transform = `rotate(${f(-90 + 180 * v)}deg)`;
    }
    // semana
    const sem = $('[data-semana]');
    if (sem) {
      sem.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => {
        const abre = C.horario.dias.includes(d);
        return `<li class="${abre ? '' : 'is-fechado'}${d === s.dia ? ' is-hoje' : ''}" aria-label="${NOME_DIA[d]}: ${abre ? `${hora(ABRE)} às ${hora(FECHA)}` : 'fechado'}">${CURTO_DIA[d]}</li>`;
      }).join('');
    }
    // frase final
    const fr = $('[data-final-frase]');
    if (fr) fr.textContent = s.aberto ? 'O forno tá aceso.' : `${s.quando.charAt(0).toUpperCase() + s.quando.slice(1)}, ${hora(ABRE)}, forno aceso.`;
    // aviso na sacola
    const av = $('[data-aviso-fechado]');
    if (av) {
      av.hidden = s.aberto;
      av.textContent = s.aberto ? '' : `O forno está apagado agora (abre ${proxima}). Pode mandar o pedido mesmo assim: a Rafa's responde assim que abrir.`;
    }
  }
  // horários escritos na página saem do config
  $$('[data-hora-abre]').forEach(el => { el.textContent = hora(ABRE); });
  $$('[data-hora-fecha]').forEach(el => { el.textContent = hora(FECHA); });
  $$('[data-hora-meio]').forEach(el => { el.textContent = hora(Math.round((ABRE + FECHA) / 2)); });
  atualizarStatus();
  setInterval(atualizarStatus, 30000);
  (() => {
    const rel = $('[data-relogio]');
    if (!rel) return;
    if (!('IntersectionObserver' in window) || reduz) { relogioVisto = true; atualizarStatus(); return; }
    const io = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { relogioVisto = true; setTimeout(atualizarStatus, 150); io.disconnect(); }
    }, { threshold: .4 });
    io.observe(rel);
  })();

  /* =======================================================================
     SACOLA
     ======================================================================= */
  const CHAVE = 'rafas-sacola-v1', CHAVE_CLIENTE = 'rafas-cliente-v1';
  const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* modo privado */ } };
  const itemValido = it => it && it.qtd > 0 && (it.tipo === 'promo'
    ? typeof it.preco === 'number'
    : C.tamanhos[it.tam] && Array.isArray(it.sabores) && it.sabores.length > 0 && it.sabores.every(id => porId[id]));
  let sacola = (ler(CHAVE) || []).filter(itemValido);

  function precoPizza(tam, sabores, borda) {
    if (!sabores.length) return 0;
    const base = Math.max(...sabores.map(id => C.precos[porId[id].categoria][tam]));
    return base + (sabores.length - 1) * C.saborExtra + (borda ? C.borda.preco : 0);
  }
  const precoItem = it => (it.tipo === 'promo' ? it.preco : precoPizza(it.tam, it.sabores, it.borda));
  const nomeSabores = ss => (ss.length === 1 ? porId[ss[0]].nome : ss.map(id => `${FRACAO[ss.length] || ''} ${porId[id].nome}`.trim()).join(' + '));
  const tituloItem = it => (it.tipo === 'promo' ? `Promoção: ${it.nome}` : `Pizza ${C.tamanhos[it.tam].nome.toLowerCase()} · ${C.tamanhos[it.tam].cm} cm`);
  function detalhesItem(it) {
    if (it.tipo === 'promo') return it.texto ? [it.texto] : [];
    const d = [nomeSabores(it.sabores)];
    if (it.borda) d.push(`Borda de ${it.borda.toLowerCase()}`);
    if (it.obs) d.push(`Obs.: ${it.obs}`);
    return d;
  }
  const chaveItem = it => (it.tipo === 'promo' ? `promo:${it.nome}` : [it.tam, [...it.sabores].sort().join('+'), it.borda || '', normal(it.obs || '')].join('|'));
  const subtotal = () => sacola.reduce((s, it) => s + precoItem(it) * it.qtd, 0);

  function adicionar(item) {
    const k = chaveItem(item), ja = sacola.find(it => chaveItem(it) === k);
    if (ja) ja.qtd = Math.min(30, ja.qtd + (item.qtd || 1));
    else sacola.push(Object.assign({}, item, { qtd: item.qtd || 1 }));
    gravar(CHAVE, sacola);
    renderSacola();
    $$('[data-qtd]').forEach(el => { el.classList.remove('pulou'); void el.offsetWidth; el.classList.add('pulou'); });
  }

  const sacEl = $('[data-sacola]'), form = $('[data-form]');
  let sacolaAberta = false, voltaSacola = null, modo = 'entrega', pagamento = null;
  const temBairros = () => Array.isArray(C.entrega.bairros) && C.entrega.bairros.length > 0;
  function taxaAtual() {
    if (modo === 'retirada') return 0;
    if (temBairros()) {
      const b = C.entrega.bairros.find(x => x.nome === form.elements.bairro.value);
      return b ? b.taxa : null;
    }
    return typeof C.entrega.taxa === 'number' ? C.entrega.taxa : null;
  }

  function renderSacola() {
    const lista = $('[data-itens]');
    lista.innerHTML = sacola.map((it, i) => `
      <li class="s-item">
        <img class="s-item__img" src="${it.tipo === 'promo' ? arq('assets/img/logo-rafas.webp') : Ilustra.urlComposta(it.sabores, it.borda)}" alt="" width="58" height="58">
        <div>
          <p class="s-item__titulo">${esc(tituloItem(it))}</p>
          <p class="s-item__det">${detalhesItem(it).map(esc).join('<br>')}</p>
          <div class="qtd" data-i="${i}">
            <button type="button" data-q="-1" aria-label="Diminuir quantidade"><svg><use href="#i-menos"/></svg></button>
            <span aria-live="polite">${it.qtd}</span>
            <button type="button" data-q="1" aria-label="Aumentar quantidade"><svg><use href="#i-mais"/></svg></button>
          </div>
        </div>
        <div class="s-item__lado">
          <b class="s-item__preco">${brl(precoItem(it) * it.qtd)}</b>
          <button type="button" class="s-item__remover" data-remover="${i}">Remover</button>
        </div>
      </li>`).join('');
    const vazia = !sacola.length;
    $('[data-vazia]').hidden = !vazia;
    $('[data-totais]').hidden = vazia;
    form.hidden = vazia;
    const sub = subtotal(), taxa = taxaAtual(), qtd = sacola.reduce((s, it) => s + it.qtd, 0);
    $('[data-subtotal]').textContent = brl(sub);
    $('[data-entrega]').textContent = modo === 'retirada' ? 'retirada' : taxa == null ? 'a confirmar' : taxa === 0 ? 'grátis' : brl(taxa);
    $('[data-total]').textContent = taxa == null ? `${brl(sub)} + entrega` : brl(sub + taxa);
    $$('[data-qtd]').forEach(el => { el.textContent = qtd; });
    $$('[data-total-curto]').forEach(el => { el.textContent = reais(sub); });
    // barra do celular: com itens, a sacola vira o botão principal
    const bm = $('[data-barra-movel]');
    if (bm) bm.classList.toggle('tem-itens', qtd > 0);
  }

  $('[data-itens]').addEventListener('click', e => {
    const q = e.target.closest('[data-q]'), rem = e.target.closest('[data-remover]');
    if (q) {
      const i = +q.closest('.qtd').dataset.i, it = sacola[i];
      if (!it) return;
      it.qtd = Math.max(0, Math.min(30, it.qtd + +q.dataset.q));
      if (!it.qtd) sacola.splice(i, 1);
      gravar(CHAVE, sacola);
      renderSacola();
      const mesmo = $(`.qtd[data-i="${i}"] [data-q="${q.dataset.q}"]`);
      if (mesmo) mesmo.focus();
    } else if (rem) {
      sacola.splice(+rem.dataset.remover, 1);
      gravar(CHAVE, sacola);
      renderSacola();
      $('[data-fechar-sacola].icone-btn').focus();
    }
  });

  function abrirSacola() {
    if (sacolaAberta) return;
    sacolaAberta = true;
    voltaSacola = document.activeElement;
    renderSacola();
    sacEl.classList.add('is-aberta');
    sacEl.setAttribute('aria-hidden', 'false');
    travar(true);
    $('[data-barra-movel]').classList.remove('is-visivel');
    setTimeout(() => $('.sacola__topo .icone-btn').focus({ preventScroll: true }), 80);
  }
  function fecharSacola(semFoco) {
    if (!sacolaAberta) return;
    sacolaAberta = false;
    sacEl.classList.remove('is-aberta');
    sacEl.setAttribute('aria-hidden', 'true');
    travar(false);
    if (!semFoco && voltaSacola && voltaSacola.focus) voltaSacola.focus({ preventScroll: true });
    aoRolar();
  }
  $$('[data-abrir-sacola]').forEach(b => b.addEventListener('click', abrirSacola));
  $$('[data-fechar-sacola]').forEach(b => b.addEventListener('click', e => { if (b.tagName !== 'A') { e.preventDefault(); fecharSacola(); } }));
  $('.sacola__painel').addEventListener('keydown', e => prenderFoco(e, e.currentTarget));

  /* ---------- formulário do pedido ---------- */
  (() => {
    const E = C.entrega;
    $('[data-pagamentos]').innerHTML = C.pagamentos.map(p => `<button type="button" class="chip chip--simples" data-pag="${esc(p)}" aria-pressed="false">${esc(p)}</button>`).join('');
    if (temBairros()) {
      const sel = $('[data-bairro-select]');
      sel.innerHTML = '<option value="">Escolha o bairro</option>' + E.bairros.map(b => `<option value="${esc(b.nome)}">${esc(b.nome)} · ${b.taxa ? brl(b.taxa) : 'grátis'}</option>`).join('');
      $('[data-bairro-campo]').hidden = false;
      sel.addEventListener('change', renderSacola);
    }
    if (E.retirada) {
      $('[data-modo]').hidden = false;
      $('[data-modo]').addEventListener('click', e => {
        const b = e.target.closest('button[data-valor]');
        if (!b) return;
        modo = b.dataset.valor;
        $$('[data-modo] button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $('[data-bloco-entrega]').hidden = modo === 'retirada';
        const info = $('[data-retirada-info]');
        info.hidden = modo !== 'retirada';
        info.textContent = `Retirada no balcão${E.enderecoRetirada ? `: ${E.enderecoRetirada}` : ''}.`;
        renderSacola();
      });
    }
    $('[data-pagamentos]').addEventListener('click', e => {
      const b = e.target.closest('[data-pag]');
      if (!b) return;
      pagamento = b.dataset.pag;
      $$('[data-pag]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      $('[data-troco]').hidden = !normal(pagamento).includes('dinheiro');
      b.closest('.campo').classList.remove('is-erro');
    });
    // lembra os dados da última vez
    const cli = ler(CHAVE_CLIENTE);
    if (cli) {
      ['nome', 'endereco', 'referencia'].forEach(k => { if (cli[k] && form.elements[k]) form.elements[k].value = cli[k]; });
      if (cli.bairro && temBairros()) form.elements.bairro.value = cli.bairro;
      if (cli.pagamento) { const b = $(`[data-pag="${CSS.escape(cli.pagamento)}"]`); if (b) b.click(); }
    }
    form.addEventListener('input', e => { const c = e.target.closest('.campo'); if (c) c.classList.remove('is-erro'); });
  })();

  function montarMensagem(d) {
    const L = [`*Pedido · ${C.nome}* 🍕`, ''];
    sacola.forEach(it => {
      const u = precoItem(it);
      L.push(`*${it.qtd}x ${tituloItem(it)}*`);
      detalhesItem(it).forEach((x, j) => L.push(it.tipo !== 'promo' && j === 0 ? `${it.sabores.length > 1 ? 'Sabores' : 'Sabor'}: ${x}` : x));
      L.push(it.qtd > 1 ? `${brl(u * it.qtd)} (${it.qtd} × ${brl(u)})` : brl(u), '');
    });
    const sub = subtotal(), taxa = taxaAtual();
    L.push(`Subtotal: ${brl(sub)}`);
    L.push(modo === 'retirada' ? 'Retirada no local' : `Entrega: ${taxa == null ? 'a confirmar' : taxa === 0 ? 'grátis' : brl(taxa)}`);
    L.push(taxa == null ? `*Total: ${brl(sub)} + entrega*` : `*Total: ${brl(sub + taxa)}*`, '');
    L.push(`*Nome:* ${d.nome}`);
    if (modo === 'retirada') L.push(`*Retirada:* ${C.entrega.enderecoRetirada || 'no balcão'}`);
    else {
      L.push(`*Endereço:* ${d.endereco}${d.bairro ? ` · ${d.bairro}` : ''}`);
      if (d.referencia) L.push(`*Referência:* ${d.referencia}`);
    }
    let pag = d.pagamento;
    if (d.troco) {
      const v = parseFloat(d.troco.replace(/[^\d,.]/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));
      pag += ` (troco para ${v ? brl(v) : d.troco})`;
    }
    L.push(`*Pagamento:* ${pag}`);
    if (d.obs) L.push(`*Obs.:* ${d.obs}`);
    L.push('', '_Pedido montado no site._');
    return L.join('\n');
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!sacola.length) return;
    const el = form.elements, erros = [];
    const checa = (input, ok, msg) => {
      input.closest('.campo').classList.toggle('is-erro', !ok);
      if (!ok) erros.push([input, msg]);
    };
    checa(el.nome, el.nome.value.trim().length >= 2, 'Falta o seu nome');
    if (modo === 'entrega') {
      if (temBairros()) checa(el.bairro, !!el.bairro.value, 'Escolha o bairro');
      checa(el.endereco, el.endereco.value.trim().length >= 4, 'Falta o endereço de entrega');
    }
    const pagBox = $('[data-pagamentos]').closest('.campo');
    pagBox.classList.toggle('is-erro', !pagamento);
    if (!pagamento) erros.push([$('[data-pag]'), 'Escolha a forma de pagamento']);
    if (erros.length) {
      erros[0][0].focus();
      avisar(`${erros[0][1]}.`);
      return;
    }
    const d = {
      nome: el.nome.value.trim(), endereco: el.endereco.value.trim(), referencia: el.referencia.value.trim(),
      bairro: temBairros() ? el.bairro.value : '', pagamento, troco: $('[data-troco]').hidden ? '' : el.troco.value.trim(), obs: el.obs.value.trim()
    };
    gravar(CHAVE_CLIENTE, { nome: d.nome, endereco: d.endereco, referencia: d.referencia, bairro: d.bairro, pagamento: d.pagamento });
    const url = linkWhats(montarMensagem(d));
    const w = window.open(url, '_blank');
    if (w) w.opener = null; else location.href = url;
    avisar('Pedido pronto no WhatsApp. É só tocar em enviar!');
  });

  /* =======================================================================
     ADICIONAR RÁPIDO (modal)
     ======================================================================= */
  const rapEl = $('[data-rapido]');
  const rap = { id: null, tam: 'G', borda: null, qtd: 1, volta: null };
  function precoRapido() { return precoPizza(rap.tam, [rap.id], rap.borda) * rap.qtd; }
  function atualizarRapido() {
    $$('[data-rtam]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.rtam === rap.tam)));
    $$('[data-rborda]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.rborda || null) === rap.borda)));
    $('[data-rapido-qtd] span').textContent = rap.qtd;
    $('[data-rapido-add]').textContent = `Adicionar · ${brl(precoRapido())}`;
  }
  function abrirRapido(id) {
    const s = porId[id];
    if (!s) return;
    Object.assign(rap, { id, tam: 'G', borda: null, qtd: 1, volta: document.activeElement });
    const foto = fotoDe(id), pc = C.precos[s.categoria], tipo = tipoDe(id);
    $('[data-rapido-img]').innerHTML = `<img src="${foto ? arq(foto + '.webp') : Ilustra.url(id)}" alt="" width="320" height="320">`;
    $('[data-rapido-cat]').textContent = C.categorias[s.categoria].nome;
    $('[data-rapido-nome]').textContent = s.nome;
    $('[data-rapido-ingr]').textContent = ingredientesCompletos(s);
    $('[data-rapido-obs]').value = '';
    $('[data-rapido-tam]').innerHTML = Object.entries(C.tamanhos).map(([k, t]) => `<button type="button" class="tam" data-rtam="${k}" aria-pressed="false"><span class="tam__letra">${k}</span><span class="tam__info">${t.nome}</span><span class="tam__preco">${t.cm} cm · ${brl(pc[k])}</span></button>`).join('');
    $('[data-rapido-borda]').innerHTML = [null, ...C.borda[tipo]].map(b => `<button type="button" class="chip chip--simples" data-rborda="${esc(b || '')}" aria-pressed="false">${b ? esc(b) : 'Sem borda'}</button>`).join('');
    atualizarRapido();
    rapEl.classList.add('is-aberto');
    rapEl.setAttribute('aria-hidden', 'false');
    travar(true);
    setTimeout(() => { const b = $('[data-rtam][aria-pressed="true"]'); if (b) b.focus({ preventScroll: true }); }, 80);
  }
  function fecharRapido(semFoco) {
    if (!rapEl.classList.contains('is-aberto')) return;
    rapEl.classList.remove('is-aberto');
    rapEl.setAttribute('aria-hidden', 'true');
    travar(false);
    if (!semFoco && rap.volta && rap.volta.focus) rap.volta.focus({ preventScroll: true });
  }
  rapEl.addEventListener('click', e => {
    const t = e.target;
    const tam = t.closest('[data-rtam]'), bo = t.closest('[data-rborda]'), q = t.closest('[data-q]');
    if (t.closest('[data-fechar-rapido]')) { fecharRapido(); return; }
    if (tam) { rap.tam = tam.dataset.rtam; atualizarRapido(); }
    if (bo) { rap.borda = bo.dataset.rborda || null; atualizarRapido(); }
    if (q) { rap.qtd = Math.max(1, Math.min(20, rap.qtd + +q.dataset.q)); atualizarRapido(); }
    if (t.closest('[data-rapido-add]')) {
      adicionar({ tam: rap.tam, sabores: [rap.id], borda: rap.borda, obs: $('[data-rapido-obs]').value.trim(), qtd: rap.qtd });
      fecharRapido();
      avisar(`${rap.qtd > 1 ? rap.qtd + 'x ' : ''}${porId[rap.id].nome} (${C.tamanhos[rap.tam].nome.toLowerCase()}) na sacola.`);
    }
    if (t.closest('[data-rapido-meio]')) { fecharRapido(true); meioAMeioCom(rap.id); }
  });
  rapEl.querySelector('.rapido__painel').addEventListener('keydown', e => prenderFoco(e, e.currentTarget));
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (rapEl.classList.contains('is-aberto')) fecharRapido();
    else if (sacolaAberta) fecharSacola();
  });
  document.addEventListener('click', e => {
    const ab = e.target.closest('[data-abrir]');
    if (ab) { abrirRapido(ab.dataset.abrir); return; }
    const ad = e.target.closest('[data-add-direto]');
    if (ad) {
      const id = ad.dataset.addDireto, tam = ad.dataset.tam;
      adicionar({ tam, sabores: [id], borda: null, obs: '', qtd: 1 });
      avisar(`${porId[id].nome} (${C.tamanhos[tam].nome.toLowerCase()}) na sacola.`);
      return;
    }
    const li = e.target.closest('.item');
    if (li && !e.target.closest('button')) abrirRapido(li.dataset.id);
  });

  /* =======================================================================
     CLÁSSICOS (com foto)
     ======================================================================= */
  (() => {
    const box = $('[data-classicos]');
    const ids = Object.keys(C.fotos || {}).filter(id => porId[id]);
    if (!box || !ids.length) { const s = $('#classicos'); if (s) s.hidden = true; return; }
    box.innerHTML = ids.map(id => {
      const s = porId[id], pc = C.precos[s.categoria];
      return `<article class="classico">
        <div class="classico__foto"><img src="${arq(fotoDe(id) + '-m.webp')}" alt="Pizza de ${esc(s.nome)}" width="560" height="560" loading="lazy"></div>
        <h3 class="classico__nome">${esc(s.nome)}</h3>
        <p class="classico__ingr">${esc(ingredientesCompletos(s))}</p>
        <div class="classico__tams">
          ${Object.entries(C.tamanhos).map(([k, t]) => `<button type="button" class="classico__tam" data-add-direto="${id}" data-tam="${k}" aria-label="Adicionar ${esc(s.nome)} ${t.nome.toLowerCase()} por ${brl(pc[k])}"><small>${k} · ${t.cm} cm</small><b>${brl(pc[k])}</b></button>`).join('')}
        </div>
        <button type="button" class="link-btn classico__mais" data-abrir="${id}">Personalizar <svg><use href="#i-seta"/></svg></button>
      </article>`;
    }).join('');
  })();

  /* =======================================================================
     CARDÁPIO
     ======================================================================= */
  let aba = Object.keys(C.categorias)[0], busca = '';
  const abasEl = $('[data-abas]'), listaEl = $('[data-lista]');
  function renderAbas() {
    const abas = [...Object.entries(C.categorias).map(([k, c]) => [k, c.curto, C.cardapio.filter(s => s.categoria === k).length]), ['todos', 'Todos', C.cardapio.length]];
    abasEl.innerHTML = abas.map(([k, nome, n]) => `<button class="aba" role="tab" type="button" data-aba="${k}" aria-selected="${!busca && k === aba}" tabindex="${k === aba ? 0 : -1}">${esc(nome)} <small>${n}</small></button>`).join('');
  }
  function renderInfoCardapio(n) {
    const nota = $('[data-nota-base]'), preco = $('[data-preco-categoria]');
    if (busca) {
      nota.innerHTML = n ? `<b>${n}</b> ${n === 1 ? 'sabor encontrado' : 'sabores encontrados'} para “${esc(busca)}”` : '';
      preco.innerHTML = '';
      return;
    }
    const cat = C.categorias[aba];
    if (!cat || cat.tipo === 'salgada') nota.innerHTML = `Todas as salgadas levam <b>${esc(C.baseSalgada)}</b>.`;
    else nota.innerHTML = `Peça com borda de <b>${C.borda.doce.map(b => b.toLowerCase()).join(' ou ')}</b> (+ ${brl(C.borda.preco)}).`;
    if (cat) { const p = C.precos[aba]; preco.innerHTML = `${C.tamanhos.P.nome} <b>${brl(p.P)}</b> · ${C.tamanhos.G.nome} <b>${brl(p.G)}</b>`; }
    else { const m = precosMin(); preco.innerHTML = `A partir de <b>${brl(m.P)}</b> a pequena e <b>${brl(m.G)}</b> a grande`; }
  }
  function renderLista(animar) {
    const q = normal(busca.trim());
    const itens = C.cardapio.filter(s => (q
      ? normal(`${s.nome} ${s.ingredientes} ${C.categorias[s.categoria].nome}`).includes(q)
      : (aba === 'todos' || s.categoria === aba)));
    listaEl.innerHTML = itens.map((s, i) => {
      const pc = C.precos[s.categoria], esp = /especial/i.test(s.categoria), foto = fotoDe(s.id);
      return `<li class="item" data-id="${s.id}">
        <span class="item__num">${String(i + 1).padStart(2, '0')}</span>
        <img class="item__thumb" src="${foto ? arq(foto + '-m.webp') : Ilustra.url(s.id)}" alt="" width="76" height="76" loading="lazy">
        <div class="item__txt">
          <h3 class="item__nome">${esc(s.nome)}${esp ? '<span class="item__selo">Especial</span>' : ''}</h3>
          <p class="item__ingr">${esc(s.ingredientes)}</p>
        </div>
        <p class="item__preco"><span>P <b>${reais(pc.P)}</b></span><span>G <b>${reais(pc.G)}</b></span></p>
        <button class="item__add" type="button" data-abrir="${s.id}" aria-label="Escolher tamanho e adicionar ${esc(s.nome)}"><svg><use href="#i-mais"/></svg></button>
      </li>`;
    }).join('');
    $('[data-lista-vazia]').hidden = itens.length > 0;
    renderInfoCardapio(itens.length);
    if (G && animar) gsap.from($$('.item', listaEl).slice(0, 10), { y: 22, autoAlpha: 0, duration: .5, stagger: .035, ease: 'power3.out', clearProps: 'all' });
    if (G) refrescar();
  }
  abasEl.addEventListener('click', e => {
    const b = e.target.closest('[data-aba]');
    if (!b) return;
    aba = b.dataset.aba;
    busca = '';
    $('[data-busca]').value = '';
    $('[data-busca-caixa]').classList.remove('tem-texto');
    renderAbas();
    renderLista(true);
  });
  abasEl.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const bs = $$('[data-aba]', abasEl), i = bs.indexOf(document.activeElement);
    if (i < 0) return;
    const n = bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length];
    n.focus();
    n.click();
    $(`[data-aba="${n.dataset.aba}"]`, abasEl).focus();
  });
  let buscaT;
  $('[data-busca]').addEventListener('input', e => {
    clearTimeout(buscaT);
    // no celular a busca vira um ícone; com texto ela fica aberta
    $('[data-busca-caixa]').classList.toggle('tem-texto', !!e.target.value);
    buscaT = setTimeout(() => { busca = e.target.value; renderAbas(); renderLista(false); }, 120);
  });
  let refT;
  function refrescar() { clearTimeout(refT); refT = setTimeout(() => ScrollTrigger.refresh(), 250); }

  // prévia grande seguindo o mouse
  if (G && fino) {
    const prev = $('[data-previa]'), img = $('img', prev);
    gsap.set(prev, { xPercent: -50, yPercent: -50, scale: .6, autoAlpha: 0 });
    const xTo = gsap.quickTo(prev, 'x', { duration: .6, ease: 'power3' });
    const yTo = gsap.quickTo(prev, 'y', { duration: .6, ease: 'power3' });
    let atual = null;
    listaEl.addEventListener('pointermove', e => {
      xTo(Math.min(e.clientX + 190, innerWidth - 150));
      yTo(e.clientY);
      const li = e.target.closest('.item');
      if (li && li.dataset.id !== atual) {
        atual = li.dataset.id;
        const foto = fotoDe(atual);
        img.src = foto ? arq(foto + '-m.webp') : Ilustra.url(atual);
        gsap.fromTo(prev, { rotation: -35, scale: .75 }, { rotation: 0, scale: 1, autoAlpha: 1, duration: .7, ease: 'expo.out', overwrite: 'auto' });
      }
    });
    listaEl.addEventListener('pointerleave', () => { atual = null; gsap.to(prev, { autoAlpha: 0, scale: .6, duration: .3, overwrite: 'auto' }); });
  }

  /* =======================================================================
     MONTE A SUA
     ======================================================================= */
  const monte = { tipo: 'salgada', tam: 'G', sabores: [], borda: null, ultimo: null };
  const maxSab = () => (C.maxSabores && C.maxSabores[monte.tam]) || 2;
  const catsDoTipo = t => Object.entries(C.categorias).filter(([, c]) => c.tipo === t).map(([k]) => k);
  const vizSvg = $('[data-viz-svg]');
  vizSvg.innerHTML = '<defs></defs><g class="viz-escala"></g>';
  const vizDefs = $('defs', vizSvg), vizG = $('.viz-escala', vizSvg);

  function renderTamanhos() {
    const cats = catsDoTipo(monte.tipo);
    $('[data-tamanhos]').innerHTML = Object.entries(C.tamanhos).map(([k, t]) => {
      const min = Math.min(...cats.map(c => C.precos[c][k]));
      return `<button type="button" class="tam" data-mtam="${k}" aria-pressed="${k === monte.tam}"><span class="tam__letra">${k}</span><span class="tam__info">${t.nome} · ${t.cm} cm</span><span class="tam__preco">${t.fatias} fatias · a partir de ${brl(min)}</span></button>`;
    }).join('');
  }
  function renderSabores() {
    $('[data-sabores]').innerHTML = catsDoTipo(monte.tipo).map(k => {
      const c = C.categorias[k], pc = C.precos[k];
      return `<div class="sabores__grupo"><p class="sabores__titulo">${esc(c.nome)} <b>P ${reais(pc.P)} · G ${reais(pc.G)}</b></p><div class="chips">${
        C.cardapio.filter(s => s.categoria === k).map(s => `<button type="button" class="chip" data-sabor="${s.id}" aria-pressed="false"><img src="${Ilustra.url(s.id)}" alt="" width="30" height="30" loading="lazy">${esc(s.nome)}<span class="chip__n" hidden></span></button>`).join('')
      }</div></div>`;
    }).join('');
  }
  function renderBordas() {
    $('[data-bordas]').innerHTML = [null, ...C.borda[monte.tipo]].map(b => `<button type="button" class="chip chip--simples" data-mborda="${esc(b || '')}" aria-pressed="false">${b ? esc(b) : 'Sem borda'}</button>`).join('');
  }
  function atualizarMonte() {
    const n = monte.sabores.length, t = C.tamanhos[monte.tam];
    $$('[data-tipo] [data-valor]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.valor === monte.tipo)));
    $$('[data-mtam]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mtam === monte.tam)));
    $$('[data-sabor]').forEach(b => {
      const i = monte.sabores.indexOf(b.dataset.sabor), badge = $('.chip__n', b);
      b.setAttribute('aria-pressed', String(i >= 0));
      badge.hidden = !(i >= 0 && n > 1);
      badge.textContent = i + 1;
    });
    $$('[data-mborda]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.mborda || null) === monte.borda)));
    $('[data-limite]').textContent = `até ${maxSab()} · + ${brl(C.saborExtra)} cada sabor a mais`;

    // desenho
    const escala = 2.75 * (t.cm / C.tamanhos.G.cm);
    const { defs, corpo } = Ilustra.composta(monte.sabores, { fatias: t.fatias, borda: monte.borda, uid: 'viz', animar: monte.ultimo, tipo: monte.tipo });
    vizDefs.innerHTML = defs;
    vizG.innerHTML = corpo;
    vizG.style.transform = `translate(300px, 300px) scale(${escala})`;
    monte.ultimo = null;
    const k = escala / 3;
    const regua = $('[data-regua]');
    regua.style.width = `${f(k * 100)}%`;
    regua.style.maxWidth = `${Math.round(k * 560)}px`;
    $('[data-regua-txt]').innerHTML = `${esc(t.nome)} · ${t.cm} cm<i> · ${t.fatias} fatias</i>`;
    $('[data-viz-legenda]').innerHTML = n
      ? monte.sabores.map(id => `<b>${esc(`${n > 1 ? FRACAO[n] + ' ' : ''}${porId[id].nome}`)}</b>`).join(' + ') + (monte.borda ? ` · borda de ${esc(monte.borda.toLowerCase())}` : '')
      : `Escolha até ${maxSab()} sabores. A pizza se monta aqui.`;

    // resumo e preço
    const linhas = $('[data-resumo-linhas]'), btn = $('[data-adicionar]'), txt = $('[data-adicionar-txt]'), mini = $('[data-resumo-mini]');
    const vizPreco = $('[data-viz-preco]');
    if (!n) {
      const min = Math.min(...catsDoTipo(monte.tipo).map(c => C.precos[c][monte.tam]));
      linhas.innerHTML = `<p><span>${t.nome} · ${t.cm} cm · ${t.fatias} fatias</span><b>a partir de ${brl(min)}</b></p>`;
      txt.textContent = 'Escolha pelo menos um sabor';
      btn.disabled = true;
      mini.innerHTML = `${t.nome} ${t.cm} cm, a partir de <b>${brl(min)}</b>`;
      vizPreco.innerHTML = `<small>a partir de</small>${reais(min)}`;
      return;
    }
    const catTopo = monte.sabores.map(id => porId[id].categoria).reduce((a, c) => (C.precos[c][monte.tam] > C.precos[a][monte.tam] ? c : a));
    const total = precoPizza(monte.tam, monte.sabores, monte.borda);
    let h = `<p><span>${t.nome} ${t.cm} cm · ${SINGULAR[catTopo] || C.categorias[catTopo].curto.toLowerCase()}</span><b>${brl(C.precos[catTopo][monte.tam])}</b></p>`;
    if (n > 1) h += `<p><span>+ ${n - 1} ${n > 2 ? 'sabores' : 'sabor'}</span><b>${brl((n - 1) * C.saborExtra)}</b></p>`;
    if (monte.borda) h += `<p><span>Borda de ${esc(monte.borda.toLowerCase())}</span><b>${brl(C.borda.preco)}</b></p>`;
    h += `<p class="resumo__total"><span>Total da pizza</span><b>${brl(total)}</b></p>`;
    linhas.innerHTML = h;
    mini.innerHTML = [`${t.nome} <b>${reais(C.precos[catTopo][monte.tam])}</b>`, n > 1 ? `${n - 1} ${n > 2 ? 'sabores' : 'sabor'} a mais <b>${reais((n - 1) * C.saborExtra)}</b>` : '', monte.borda ? `borda <b>${reais(C.borda.preco)}</b>` : ''].filter(Boolean).join(' + ');
    txt.textContent = `Colocar na sacola · ${brl(total)}`;
    btn.disabled = false;
    vizPreco.innerHTML = `<small>total da pizza</small>${brl(total)}`;
  }
  function trocarTipo(t) {
    if (t === monte.tipo) return;
    monte.tipo = t;
    monte.sabores = [];
    monte.borda = null;
    renderTamanhos();
    renderSabores();
    renderBordas();
    atualizarMonte();
  }
  $('[data-tipo]').addEventListener('click', e => { const b = e.target.closest('[data-valor]'); if (b) trocarTipo(b.dataset.valor); });
  $('[data-tamanhos]').addEventListener('click', e => {
    const b = e.target.closest('[data-mtam]');
    if (!b) return;
    monte.tam = b.dataset.mtam;
    if (monte.sabores.length > maxSab()) {
      monte.sabores = monte.sabores.slice(0, maxSab());
      avisar(`A ${C.tamanhos[monte.tam].nome.toLowerCase()} leva até ${maxSab()} sabores. Ficou: ${nomeSabores(monte.sabores)}.`);
    }
    atualizarMonte();
  });
  $('[data-sabores]').addEventListener('click', e => {
    const b = e.target.closest('[data-sabor]');
    if (!b) return;
    const id = b.dataset.sabor, i = monte.sabores.indexOf(id);
    if (i >= 0) monte.sabores.splice(i, 1);
    else {
      if (monte.sabores.length >= maxSab()) {
        avisar(`Na ${C.tamanhos[monte.tam].nome.toLowerCase()} cabem até ${maxSab()} sabores. Tire um para trocar.`);
        return;
      }
      monte.sabores.push(id);
      monte.ultimo = id;
    }
    atualizarMonte();
  });
  $('[data-bordas]').addEventListener('click', e => {
    const b = e.target.closest('[data-mborda]');
    if (!b) return;
    monte.borda = b.dataset.mborda || null;
    atualizarMonte();
  });
  $('[data-adicionar]').addEventListener('click', () => {
    if (!monte.sabores.length) return;
    const obs = $('[data-obs-pizza]');
    adicionar({ tam: monte.tam, sabores: monte.sabores.slice(), borda: monte.borda, obs: obs.value.trim(), qtd: 1 });
    avisar(`Pizza ${C.tamanhos[monte.tam].nome.toLowerCase()} (${nomeSabores(monte.sabores)}) na sacola.`);
    monte.sabores = [];
    monte.borda = null;
    obs.value = '';
    atualizarMonte();
  });
  function meioAMeioCom(id) {
    trocarTipo(tipoDe(id));
    if (!monte.sabores.includes(id)) {
      if (monte.sabores.length >= maxSab()) monte.sabores.pop();
      monte.sabores.push(id);
      monte.ultimo = id;
    }
    atualizarMonte();
    rolarPara($('#monte'));
    avisar(`${porId[id].nome} escolhido. Agora toque no outro sabor.`);
  }
  renderTamanhos();
  renderSabores();
  renderBordas();
  atualizarMonte();

  /* =======================================================================
     PROMOÇÕES, BAIRROS, DEPOIMENTOS
     ======================================================================= */
  (() => {
    const ps = Array.isArray(C.promocoes) ? C.promocoes.filter(p => p && p.titulo) : [];
    if (ps.length) {
      $('[data-promos]').innerHTML = ps.map((p, i) => `<article class="promo"><h3>${esc(p.titulo)}</h3><p>${esc(p.texto || '')}</p>${typeof p.preco === 'number' ? `<p class="promo__preco">${brl(p.preco)}</p>` : ''}<button type="button" class="btn" data-promo="${i}">Quero essa <svg><use href="#i-seta"/></svg></button></article>`).join('');
      $('[data-promos-secao]').hidden = false;
      $('[data-nav-promo]').hidden = false;
      $('[data-promos]').addEventListener('click', e => {
        const b = e.target.closest('[data-promo]');
        if (!b) return;
        const p = ps[+b.dataset.promo];
        if (typeof p.preco === 'number') {
          adicionar({ tipo: 'promo', nome: p.titulo, texto: p.texto || '', preco: p.preco, qtd: 1 });
          avisar(`${p.titulo} na sacola.`);
        } else window.open(linkWhats(`Oi! Quero a promoção "${p.titulo}".`), '_blank');
      });
    }
    const E = C.entrega, partes = [];
    if (temBairros()) partes.push('Taxa de entrega por bairro:');
    else if (typeof E.taxa === 'number') partes.push(E.taxa === 0 ? `Entrega grátis em ${E.cidade}.` : `Taxa de entrega: ${brl(E.taxa)}.`);
    else partes.push("A taxa de entrega a Rafa's confirma no WhatsApp, junto com o pedido.");
    if (E.tempo) partes.push(`Tempo médio: ${E.tempo}.`);
    if (E.retirada) partes.push('Também dá pra retirar no balcão.');
    $$('[data-entrega-texto]').forEach(el => { el.textContent = partes.join(' '); });
    if (temBairros()) {
      const ul = $('[data-bairros]');
      ul.innerHTML = E.bairros.map(b => `<li><span>${esc(b.nome)}</span><b>${b.taxa ? brl(b.taxa) : 'grátis'}</b></li>`).join('');
      ul.hidden = false;
    }
    const deps = Array.isArray(C.depoimentos) ? C.depoimentos.filter(d => d && d.texto) : [];
    if (deps.length) {
      const box = $('[data-depoimentos]');
      box.innerHTML = deps.map(d => `<figure class="depoimento"><p>“${esc(d.texto)}”</p><cite>${esc(d.nome || '')}</cite></figure>`).join('');
      box.hidden = false;
    }
  })();

  /* =======================================================================
     CABEÇALHO E BARRA DO CELULAR
     ======================================================================= */
  const nav = $('#nav'), barraMovel = $('[data-barra-movel]');
  let pedidoRolar = false;
  function aoRolar() {
    const y = window.scrollY;
    nav.classList.toggle('is-rolado', y > 30);
    barraMovel.classList.toggle('is-visivel', y > innerHeight * .7 && !sacolaAberta);
    pedidoRolar = false;
  }
  addEventListener('scroll', () => { if (!pedidoRolar) { pedidoRolar = true; requestAnimationFrame(aoRolar); } }, { passive: true });
  aoRolar();
  // no montador o resumo já tem o botão: a barra do celular sai da frente
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => { barraMovel.classList.toggle('is-oculta', es[0].isIntersecting); }, { threshold: 0 }).observe($('.monte__painel'));
  }

  renderAbas();
  renderLista(false);
  renderSacola();

  /* =======================================================================
     BRASAS (canvas)
     ======================================================================= */
  function brasas(cv) {
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0, ps = [], raf = 0, rodando = false;
    // as cores das brasas vêm do CSS (--particula-a, --particula-b), junto com a paleta
    const css = getComputedStyle(html);
    const corA = css.getPropertyValue('--particula-a').trim() || '255,214,140';
    const corB = css.getPropertyValue('--particula-b').trim() || '255,122,46';
    const modoMistura = css.getPropertyValue('--particula-modo').trim() || 'lighter';
    const nova = espalhar => ({
      x: Math.random() * w, y: espalhar ? Math.random() * h : h + 8,
      vy: .25 + Math.random() * .85, vx: (Math.random() - .5) * .25, r: .5 + Math.random() * 1.9,
      fase: Math.random() * 100, vida: 0, max: 260 + Math.random() * 420, cor: Math.random() < .22 ? corA : corB
    });
    function medir() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(24, Math.min(110, Math.round(w * h / 11000)));
      while (ps.length < n) ps.push(nova(true));
      ps.length = n;
    }
    function quadro() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = modoMistura;
      for (const p of ps) {
        p.vida++;
        p.y -= p.vy;
        p.x += p.vx + Math.sin((p.vida + p.fase) * .025) * .28;
        const t = p.vida / p.max;
        if (p.y < -10 || t >= 1) { Object.assign(p, nova(false)); continue; }
        const a = Math.max(0, Math.min(1, t * 5, (1 - t) * 1.8)) * (.35 + .65 * (p.y / h));
        ctx.fillStyle = `rgba(${p.cor},${a * .16})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4.2, 0, 6.2832); ctx.fill();
        ctx.fillStyle = `rgba(${p.cor},${a})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
      raf = requestAnimationFrame(quadro);
    }
    medir();
    addEventListener('resize', () => { clearTimeout(cv._t); cv._t = setTimeout(medir, 150); });
    new IntersectionObserver(es => {
      const vis = es[0].isIntersecting;
      if (vis && !rodando) { rodando = true; raf = requestAnimationFrame(quadro); }
      else if (!vis && rodando) { rodando = false; cancelAnimationFrame(raf); }
    }).observe(cv);
  }

  /* =======================================================================
     A PIZZA QUE SE ABRE (assinatura)
     ======================================================================= */
  function explode() {
    const sec = $('#tamanhos'), pin = $('[data-explode]'), palco = $('[data-palco]');
    if (!sec || !palco) return;
    const A = arq('assets/img/sabores/calabresa.webp'), B = arq('assets/img/sabores/brocolis.webp');
    const aura = $('.explode__aura', palco), borda = $('[data-ex-borda]', palco);
    const g8 = $('[data-grupo="8"]', palco), g12 = $('[data-grupo="12"]', palco), cortesEl = $('[data-cortes]', palco);
    const pizza = document.createElement('div');
    pizza.className = 'explode__pizza';
    const inteira = new Image();
    inteira.className = 'ex-inteira';
    inteira.src = A;
    inteira.alt = '';
    inteira.decoding = 'async';
    pizza.append(aura, inteira, g8, g12, borda, cortesEl);
    palco.prepend(pizza);
    const fatiar = (grupo, n, comB) => {
      for (let i = 0; i < n; i++) {
        const a0 = -90 + i * 360 / n, a1 = a0 + 360 / n, am = rad((a0 + a1) / 2);
        const pts = ['50% 50%'];
        for (let k = 0; k <= 4; k++) {
          const a = rad(a0 + (a1 - a0) * k / 4);
          pts.push(`${f(50 + Math.cos(a) * 76)}% ${f(50 + Math.sin(a) * 76)}%`);
        }
        const el = document.createElement('div');
        el.className = 'ex-fatia';
        el.style.clipPath = el.style.webkitClipPath = `polygon(${pts.join(',')})`;
        el.style.setProperty('--dx', Math.cos(am).toFixed(3));
        el.style.setProperty('--dy', Math.sin(am).toFixed(3));
        el.innerHTML = `<img class="ex-a" src="${A}" alt="" decoding="async">${comB && i >= n / 2 ? `<img class="ex-b" src="${B}" alt="" decoding="async">` : ''}`;
        grupo.appendChild(el);
      }
    };
    fatiar(g8, 8, false);
    fatiar(g12, 12, true);
    const linhas = (n, nome) => {
      let s = `<g data-c="${nome}">`;
      for (let i = 0; i < n; i++) {
        const a = rad(-90 + i * 360 / n);
        s += `<line x1="50" y1="50" x2="${f(50 + Math.cos(a) * 49.4)}" y2="${f(50 + Math.sin(a) * 49.4)}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
      }
      return s + '</g>';
    };
    cortesEl.innerHTML = linhas(8, 'c8') + linhas(12, 'c12');
    const c8 = $('[data-c="c8"]', cortesEl), c12 = $('[data-c="c12"]', cortesEl);
    const l8 = $$('line', c8), l12 = $$('line', c12), exB = $$('.ex-b', g12);
    const legs = $$('.leg', pin), barra = $('[data-ex-barra]'), medida = $('[data-medida]'), medTxt = $('[data-medida-txt]');
    const kP = C.tamanhos.P.cm / C.tamanhos.G.cm;

    if (!G) {
      sec.classList.add('explode--estatico');
      inteira.style.opacity = 0;
      g12.style.opacity = 1;
      exB.forEach(i => { i.style.opacity = 1; });
      l12.forEach(l => l.setAttribute('stroke-dashoffset', 0));
      c8.style.opacity = 0;
      borda.style.opacity = 1;
      medTxt.textContent = `${C.tamanhos.G.cm} cm`;
      return;
    }
    const lados = s => { const v = `${f((1 - s) / 2 * 100)}%`; return { left: v, right: v }; };
    medTxt.textContent = `${C.tamanhos.P.cm} cm`;
    gsap.set(pizza, { scale: kP });
    gsap.set(medida, lados(kP));
    gsap.set([g8, g12], { autoAlpha: 0, '--d': '0%' });
    gsap.set(legs.slice(1), { autoAlpha: 0 });
    gsap.set(borda, { opacity: 0 });
    gsap.set(aura, { opacity: .55 });

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        // no celular a rolagem da pizza é um pouco mais curta: o polegar chega antes no cardápio
        trigger: pin, start: 'top top', end: () => `+=${Math.round(innerHeight * (celular() ? 3 : 3.6))}`,
        pin: true, scrub: .8, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: st => gsap.set(barra, { scaleX: st.progress })
      }
    });
    const cm = { v: C.tamanhos.P.cm };
    tl.to(pizza, { rotation: 32, duration: 4 }, 0)
      // 1) pequena: corta em 8 e abre
      .to(l8, { attr: { 'stroke-dashoffset': 0 }, duration: .22, stagger: .02 }, .06)
      .set(inteira, { autoAlpha: 0 }, .44).set(g8, { autoAlpha: 1 }, .44)
      .to(g8, { '--d': '7%', duration: .3, ease: 'power2.out' }, .44)
      .to(c8, { opacity: 0, duration: .06 }, .44)
      // 2) grande: fecha, cresce, corta em 12 e abre
      .to(g8, { '--d': '0%', duration: .2, ease: 'power2.in' }, 1)
      .to(c8, { opacity: 1, duration: .05 }, 1.15)
      .set(g8, { autoAlpha: 0 }, 1.2).set(inteira, { autoAlpha: 1 }, 1.2)
      .to(c8, { opacity: 0, duration: .1 }, 1.2)
      .to(pizza, { scale: 1, duration: .32, ease: 'power2.inOut' }, 1.2)
      .to(medida, Object.assign(lados(1), { duration: .32, ease: 'power2.inOut' }), 1.2)
      .to(cm, { v: C.tamanhos.G.cm, duration: .32, ease: 'power2.inOut', onUpdate: () => { medTxt.textContent = `${Math.round(cm.v)} cm`; } }, 1.2)
      .to(l12, { attr: { 'stroke-dashoffset': 0 }, duration: .2, stagger: .012 }, 1.52)
      .set(inteira, { autoAlpha: 0 }, 1.8).set(g12, { autoAlpha: 1 }, 1.8)
      .to(g12, { '--d': '6%', duration: .26, ease: 'power2.out' }, 1.8)
      .to(c12, { opacity: 0, duration: .06 }, 1.8)
      // 3) meio a meio: metade das fatias vira brócolis e a pizza fecha
      .to(exB, { opacity: 1, duration: .14, stagger: .035 }, 2.08)
      .to(g12, { '--d': '0%', duration: .24, ease: 'power2.inOut' }, 2.5)
      .to(c12, { opacity: 1, duration: .08 }, 2.68)
      // 4) borda recheada
      .to(borda, { opacity: 1, duration: .28 }, 3.06)
      .to(aura, { scale: 1.12, opacity: 1, duration: .3 }, 3.06)
      .to(pizza, { scale: 1.04, duration: .3, ease: 'power1.inOut' }, 3.06)
      .to({}, { duration: .5 }, 3.5);
    legs.forEach((leg, i) => {
      if (!i) return;
      tl.to(legs[i - 1], { autoAlpha: 0, y: -26, duration: .1 }, i - .08)
        .fromTo(leg, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .12 }, i + .02);
      const el = $('[data-contador]', leg);
      if (el) {
        const alvo = +el.dataset.contador, o = { v: i === 1 ? C.precos.tradicional.P : 0 };
        el.textContent = Math.round(o.v);
        tl.to(o, { v: alvo, duration: .3, ease: 'power1.out', onUpdate: () => { el.textContent = Math.round(o.v); } }, i + .02);
      }
    });
  }

  /* =======================================================================
     ANIMAÇÕES
     ======================================================================= */
  $$('[data-brasas]').forEach(cv => { if (!reduz) brasas(cv); });
  explode();

  if (G) {
    html.classList.add('pronto');
    // hero
    const heroImg = $('[data-hero-pizza] img');
    const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
    // no celular a pizza nasce de baixo, como um sol; no computador ela chega girando pela direita
    intro.from(heroImg, celular() ? { yPercent: 45, scale: .7, rotation: -90, autoAlpha: 0, duration: 2.2 } : { scale: .5, rotation: -110, autoAlpha: 0, duration: 2 }, 0)
      .from('.hero__sombra', { scale: .5, autoAlpha: 0, duration: 1.8 }, 0)
      .from('.hero__titulo .linha > span', { yPercent: 115, duration: 1.2, stagger: .1 }, .2)
      .from(['.hero__olho', '.hero__sub', '.hero__ctas'], { y: 24, autoAlpha: 0, duration: 1, stagger: .08, ease: 'power3.out' }, .5)
      .from('[data-gigante]', { yPercent: 16, autoAlpha: 0, duration: 1.8, ease: 'power3.out' }, .1)
      .add(() => { gsap.to(heroImg, { rotation: '+=360', duration: 150, repeat: -1, ease: 'none' }); });
    const sobreHero = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('[data-hero-pizza]', { yPercent: 20, rotation: 70, scale: .9, ease: 'none', scrollTrigger: sobreHero });
    gsap.to('[data-gigante]', { xPercent: -14, ease: 'none', scrollTrigger: Object.assign({}, sobreHero) });

    // títulos em linhas
    $$('[data-split]').forEach(t => {
      if (t.closest('.hero')) return;
      gsap.from($$('.linha > span', t), { yPercent: 112, duration: 1.1, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: t, start: 'top 86%' } });
    });

    // entradas suaves
    const sobe = sel => {
      const els = $$(sel);
      if (!els.length) return;
      // só opacidade: o elemento continua clicável e alcançável pelo teclado
      gsap.set(els, { y: 34, opacity: 0 });
      ScrollTrigger.batch(els, { start: 'top 94%', once: true, onEnter: b => gsap.to(b, { y: 0, opacity: 1, duration: .9, ease: 'power3.out', stagger: .08, overwrite: true }) });
    };
    ['.secao-topo .rotulo', '.classicos__rotulo', '.classico', '.cardapio__info', '.lista', '.monte__painel > .passo', '.relogio', '.ritual__info', '.prova__cartao', '.depoimento', '.faq details', '.rodape > *'].forEach(sobe);

    // final
    gsap.fromTo('[data-final-pizza]', { rotation: -80, yPercent: 30 }, { rotation: 0, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    // botões magnéticos
    if (fino) {
      $$('[data-magnetico]').forEach(b => {
        const xTo = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' }), yTo = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' });
        b.addEventListener('pointermove', e => {
          const r = b.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * .3);
          yTo((e.clientY - r.top - r.height / 2) * .4);
        });
        b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
      });
    }

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
    addEventListener('load', () => ScrollTrigger.refresh());
  } else {
    html.classList.add('pronto');
  }
})();
