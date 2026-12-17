/* Film clips in the fitting room. The clips sit exactly over the model's photo, on the same background.
   const l = Live.make(doll.el, onmove);   l.play('walk')   wait, walk, run, sit, stand   l.off()
   Clips: assets/video/live/<outfit>/ walk-in, walk, run, wait, sit-in, sit, stand (.mp4, 720 x 1280, no sound) */
window.Live = (function () {
  'use strict';
  const MOVES = [['wait', 'Wait'], ['walk', 'Walk'], ['run', 'Run'], ['sit', 'Sit'], ['stand', 'Stand up']];
  function make(doll, onmove) {
    const box = document.createElement('div'); box.className = 'live'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = '<i></i>' + '<video muted playsinline preload="auto" disablepictureinpicture></video>'.repeat(2); doll.firstElementChild.append(box);
    const vs = [...box.querySelectorAll('video')]; vs.forEach(v => v.muted = true);
    let name = '', move = 'stand', top = 0, run = 0;
    const load = (v, clip, loop) => { v.loop = loop; v.src = `assets/video/live/${name}/${clip}.mp4`; v.load(); };
    /* start a loaded clip on the hidden player; show it once its first picture is there */
    const show = (v, my) => new Promise(done => { const on = () => { v.removeEventListener('playing', on); if (my !== run) return; vs.forEach(x => x.classList.toggle('on', x === v)); box.classList.add('on'); const old = vs[1 - vs.indexOf(v)]; setTimeout(() => { if (my === run) old.pause(); done(); }, 260); }; v.addEventListener('playing', on); const p = v.play(); if (p) p.catch(() => { if (my === run) off(); }); });
    function off() { run++; move = 'stand'; box.classList.remove('on'); setTimeout(() => { if (move === 'stand') vs.forEach(v => v.pause()); }, 350); onmove(move); }
    async function play(m) {
      if (!name || m === move) return; const was = move;
      if (m === 'stand' && was !== 'sit') return off();
      const my = ++run, list = { wait: ['wait'], walk: was === 'run' ? ['walk'] : ['walk-in', 'walk'], run: ['run'], sit: ['sit-in', 'sit'], stand: ['stand'] }[m]; move = m; onmove(m);
      const a = vs[top = 1 - top], b = vs[1 - top]; load(a, list[0], !list[1] && m !== 'stand'); await show(a, my); if (my !== run) return;
      a.onended = null; if (list[1]) { load(b, list[1], true); const go = () => { if (my === run) { top = vs.indexOf(b); box.classList.add('cut'); show(b, my).then(() => box.classList.remove('cut')); } }; a.ended ? go() : a.onended = () => { a.onended = null; go(); }; }
      else if (m === 'stand') { const end = () => { if (my === run) off(); }; a.ended ? end() : a.onended = () => { a.onended = null; end(); }; }
    }
    vs.forEach(v => v.addEventListener('error', () => { if (v.getAttribute('src') && move !== 'stand') off(); }));
    return { play, off, move: () => move, /* the outfit on stage, and how wide the body is drawn */ use(n, kx) { box.style.setProperty('--kx', kx || 1); if (n === name) return false; off(); name = n; return true; } };
  }
  return { make, MOVES };
})();
