// The picture of the game: the night, the lamps and the moth. The rules of the game stand in game.js.
function makePicture(canvas) {
  const c = canvas.getContext("2d"), W = canvas.width, H = canvas.height, Z = 2, lit = new Set(); let cam = null, face = 1;
  const chance = n => { const s = Math.sin(n * 127.1 + 3) * 43758.5; return s - Math.floor(s); };
  const glow = (x, y, r, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,205,105,${a})`); g.addColorStop(1, "rgba(255,190,90,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
  function houses(far, colour, base, seed) {
    const w = 130, from = Math.floor(cam.x * far / w) - 1;
    for (let i = from; i < from + W / w + 3; i++) {
      const x = i * w - cam.x * far, h = base + chance(i * 3 + seed) * 110, top = H - h; c.fillStyle = colour; c.fillRect(x, top, w + 1, h);
      const k = chance(i + seed * 7); c.beginPath();
      if (k < .6) { c.moveTo(x - 4, top + 1); c.lineTo(x + w / 2, top - 46); c.lineTo(x + w + 4, top + 1); } else { c.rect(x + 24, top - 34, 18, 36); c.rect(x + 80, top - 20, 14, 22); } c.fill();
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (chance(i * 31 + a * 7 + b * 13 + seed) > .86) { c.fillStyle = "rgba(255,206,120,.4)"; c.fillRect(x + 22 + a * 34, top + 22 + b * 42, 13, 19); }
    }
  }
  function lamp(l, i, X, Y, t) {
    const x = X(l.x), y = Y(l.y), w = l.width * Z, m = x + w / 2, on = lit.has(i); if (x > W + 200 || x + w < -200) return;
    if (on) glow(m, y + 24, w * .75 + 70, .42 + .04 * Math.sin(t * 2 + i));
    const warm = on ? "#ffd675" : "#8d7a55", iron = "#05070f";
    if (l.kind === "street") { c.fillStyle = iron; c.fillRect(m - 4, y + 34, 8, H); c.fillRect(m - 13, y + 34, 26, 7); c.fillStyle = warm; c.beginPath(); c.moveTo(x + 14, y + 8); c.lineTo(x + w - 14, y + 8); c.lineTo(m + 20, y + 36); c.lineTo(m - 20, y + 36); c.fill(); c.fillStyle = iron; c.beginPath(); c.roundRect(x, y, w, 9, 4); c.fill(); }
    else if (l.kind === "lantern") { c.strokeStyle = "#3a426a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 90, y - 34); c.quadraticCurveTo(m, y + 26, x + w + 90, y - 34); c.stroke(); c.fillStyle = on ? "#ff9d5c" : "#87593f"; c.beginPath(); c.ellipse(m, y + 32, w * .46, 28, 0, 0, 7); c.fill(); c.strokeStyle = "rgba(60,20,10,.35)"; for (const d of [-.25, 0, .25]) { c.beginPath(); c.ellipse(m, y + 32, w * Math.abs(d), 28, 0, 0, 7); c.stroke(); } c.fillStyle = iron; c.beginPath(); c.roundRect(x, y, w, 7, 3); c.fill(); c.fillRect(m - 12, y + 58, 24, 5); }
    else if (l.kind === "window") { c.fillStyle = "#10152b"; c.fillRect(x + 6, y + 6, w - 12, H); c.fillStyle = warm; for (const d of [.13, .55]) c.fillRect(x + w * d, y + 22, w * .32, 58); c.fillStyle = "#10152b"; for (const d of [.13, .55]) { c.fillRect(x + w * (d + .15), y + 22, 4, 58); c.fillRect(x + w * d, y + 48, w * .32, 4); } c.fillStyle = iron; c.beginPath(); c.roundRect(x, y, w, 10, 3); c.fill(); }
    else { c.fillStyle = iron; c.fillRect(x + 22, y + 40, 7, H); c.fillRect(x + w - 29, y + 40, 7, H); c.fillStyle = "#1b2347"; c.beginPath(); c.roundRect(x, y, w, 46, 8); c.fill(); c.strokeStyle = warm; c.lineWidth = 3; c.beginPath(); c.roundRect(x + 7, y + 9, w - 14, 30, 6); c.stroke(); c.fillStyle = warm; const n = Math.max(1, Math.floor((w - 40) / 26)); for (let k = 0; k < n; k++) { c.beginPath(); c.arc(m + (k - (n - 1) / 2) * 26, y + 24, 5, 0, 7); c.fill(); } c.fillStyle = iron; c.fillRect(x, y, w, 5); }
  }
  function mothAt(x, y, m, t) {
    if (Math.abs(m.speedX) > .1) face = Math.sign(m.speedX); const air = m.lamp < 0, beat = air ? Math.sin(t * 34) : -.15 + .1 * Math.sin(t * 2.4);
    glow(x, y - 14, 46, .22); c.save(); c.translate(x, y - 13); c.scale(face, 1); c.rotate(air ? Math.max(-.4, Math.min(.5, m.speedY * .09)) : 0);
    const wing = (shade, k, s) => { c.save(); c.rotate(-.35 - beat * k); c.fillStyle = shade; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-6 * s, -30 * s, -34 * s, -34 * s, -30 * s, -12 * s); c.bezierCurveTo(-28 * s, -2 * s, -10 * s, 4 * s, 0, 0); c.fill(); c.fillStyle = "#a9793f"; c.beginPath(); c.arc(-21 * s, -17 * s, 3.4 * s, 0, 7); c.fill(); c.restore(); };
    wing("#cdb68e", .75, 1.2); c.save(); c.rotate(-.7); wing("#dcc8a2", .5, .8); c.restore();
    c.fillStyle = "#8a6a45"; c.beginPath(); c.ellipse(-3, 3, 11, 6, -.1, 0, 7); c.fill(); c.fillStyle = "#f3e7cf"; c.beginPath(); c.arc(5, -1, 6.5, 0, 7); c.fill(); c.beginPath(); c.arc(11, -4, 5.4, 0, 7); c.fill(); c.fillStyle = "#1a1420"; c.beginPath(); c.arc(13, -5, 1.7, 0, 7); c.fill();
    c.strokeStyle = "#f3e7cf"; c.lineWidth = 1.7; c.beginPath(); c.moveTo(12, -8); c.quadraticCurveTo(15, -17, 22, -18); c.moveTo(10, -9); c.quadraticCurveTo(10, -19, 15, -23); c.stroke(); wing("#efe0bf", 1, 1.3);
    c.strokeStyle = "#6b5236"; c.lineWidth = 1.5; if (!air) { c.beginPath(); c.moveTo(-5, 7); c.lineTo(-6, 13); c.moveTo(1, 7); c.lineTo(2, 13); c.stroke(); } c.restore();
  }
  return {
    lit, reset() { lit.clear(); cam = null; },
    draw(moth, lamps, t) {
      if (moth.lamp >= 0) lit.add(moth.lamp);
      const mid = lamps.reduce((a, l) => a + l.y, 0) / lamps.length, to = { x: moth.x * Z - W * .36, y: (Math.min(moth.y, mid + 70) * .5 + mid * .5) * Z - H * .56 };
      if (!cam) cam = { ...to }; cam.x += (to.x - cam.x) * .1; cam.y += (to.y - cam.y) * .07;
      const X = x => x * Z - cam.x, Y = y => y * Z - cam.y, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0b1030"); g.addColorStop(.6, "#26305f"); g.addColorStop(1, "#4a4a78"); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${.25 + .5 * Math.abs(Math.sin(t * .6 + i))})`; c.fillRect((chance(i) * (W + 60) - cam.x * .03 % (W + 60) + 2 * W) % (W + 60), chance(i + 200) * H * .6, 2, 2); }
      c.fillStyle = "rgba(240,235,210,.13)"; c.beginPath(); c.arc(W - 150, 92, 58, 0, 7); c.fill(); c.fillStyle = "#f3ecd2"; c.beginPath(); c.arc(W - 150, 92, 38, 0, 7); c.fill(); c.fillStyle = "rgba(180,170,140,.35)"; for (const [a, b, r] of [[-12, -8, 8], [12, 10, 6], [2, 20, 4]]) { c.beginPath(); c.arc(W - 150 + a, 92 + b, r, 0, 7); c.fill(); }
      houses(.2, "#1d2550", 150, 5); houses(.45, "#141a3c", 70, 40);
      lamps.forEach((l, i) => lamp(l, i, X, Y, t)); mothAt(X(moth.x), Y(moth.y), moth, t);
    }
  };
}
