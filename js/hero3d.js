/* ==========================================================================
   TESOURA DE OURO — a tesoura 3D no hero
   Carrega depois do conteúdo. Até ficar pronta (ou se o aparelho não tiver
   WebGL), quem aparece é a imagem estática da mesma tesoura, na mesma pose.
   ========================================================================== */
import { createScissors } from './scissors.js';

const hero = document.querySelector('.hero'), canvas = document.getElementById('tesoura3d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mq = matchMedia('(max-width: 760px)');

export const POSES = {
  desktop: { open: 0.50, roll: Math.PI + 0.05, yaw: -0.42, pitch: 0.12, scale: 0.95, x: 0, y: 0, sweep: 0 },
  mobile:  { open: 0.72, roll: Math.PI + 0.10, yaw: -0.36, pitch: 0.10, scale: 0.715, x: 0, y: 0, sweep: 0 }
};

function webgl() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }

if (hero && canvas && webgl()) {
  let api;
  try { api = createScissors(canvas, { idle: !reduce, maxDpr: mq.matches ? 1.75 : 2 }); } catch (e) { api = null; }
  if (api) {
    let base = Object.assign({}, mq.matches ? POSES.mobile : POSES.desktop), p = 0, mx = 0, my = 0, visible = true, snipping = false;
    const lerp = (a, b, t) => a + (b - a) * t;
    function pose() {
      const k = Math.min(1, p * 1.5);
      /* celular: o hero fica preso; a tesoura gira no lugar, fecha e cresce, sem sair do quadro */
      if (mq.matches) return {
        open: snipping ? 0.10 : lerp(base.open, 0.02, Math.min(1, p * 1.25)),
        yaw: lerp(base.yaw, -0.24, p) + Math.sin(p * Math.PI) * 0.8,   // balança e volta para o ângulo em que a luz pega no metal
        pitch: base.pitch * (1 - p),
        roll: lerp(base.roll, Math.PI, p),
        y: base.y, x: base.x, scale: base.scale * (1 + p * 0.34),
        sweep: Math.sin(p * Math.PI) * 1.5
      };
      return {
        open: snipping ? 0.10 : lerp(base.open, 0.03, k),       // fecha as lâminas ao rolar: o "corte"
        yaw: base.yaw + p * 1.5 + mx * 0.16,
        pitch: base.pitch + my * 0.08,
        roll: base.roll - p * 0.35,
        y: base.y + p * 1.1, x: base.x, scale: base.scale,
        sweep: p * 2.6 + mx * 0.3                                // o reflexo percorre o metal
      };
    }
    api.setPose(pose(), true); api.renderOnce(0);
    requestAnimationFrame(() => {
      hero.classList.add('is-3d');
      if (reduce) return;
      api.start();
      /* movimento de assinatura: um corte seco logo depois da abertura */
      setTimeout(() => { snipping = true; api.setPose(pose()); setTimeout(() => { snipping = false; api.setPose(pose()); }, 380); }, 1500);
    });

    if (!reduce) {
      let tick = 0;
      const onScroll = () => { if (tick) return; tick = requestAnimationFrame(() => { tick = 0; p = Math.max(0, Math.min(1, window.scrollY / (window.__tdoRange ? window.__tdoRange() : (hero.offsetHeight || 1)))); if (visible) api.setPose(pose()); }); };
      window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
      if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
        hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; api.setPose(pose()); });
        hero.addEventListener('pointerleave', () => { mx = 0; my = 0; api.setPose(pose()); });
      }
      if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; visible && !document.hidden ? api.start() : api.stop(); }).observe(hero);
      document.addEventListener('visibilitychange', () => { document.hidden || !visible ? api.stop() : api.start(); });
    }
    const onMq = () => { base = Object.assign({}, mq.matches ? POSES.mobile : POSES.desktop); api.setPose(pose(), true); };
    mq.addEventListener ? mq.addEventListener('change', onMq) : mq.addListener(onMq);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); hero.classList.remove('is-3d'); api.stop(); });
  }
}
