const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
  await p.setContent('<canvas id="c" width="1920" height="1080"></canvas>');
  const data = await p.evaluate(() => {
    const c = document.getElementById('c'), x = c.getContext('2d');
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    x.fillStyle = '#101317'; x.fillRect(0, 0, 1920, 1080);
    // bundel besi: susunan heksagonal, diameter bervariasi
    const bars = [];
    for (let row = -1, y = -20; y < 1120; row++) {
      const r0 = 44; const dy = r0 * 1.74;
      for (let col = -1, xx = (row % 2) * r0; xx < 1980; col++) {
        const r = r0 * (rnd() < .25 ? 0.62 : 0.86 + rnd() * 0.12);
        bars.push({ x: xx + (rnd() - .5) * 6, y: y + (rnd() - .5) * 6, r });
        xx += r0 * 2.02;
      }
      y += dy;
    }
    for (const bar of bars) {
      const { x: cx, y: cy, r } = bar;
      // bayangan celah
      x.beginPath(); x.arc(cx + 3, cy + 4, r + 2, 0, 7); x.fillStyle = 'rgba(0,0,0,.6)'; x.fill();
      // sirip ulir: tonjolan kecil di keliling
      x.save(); x.translate(cx, cy);
      for (let a = 0; a < 6.28; a += 0.5) { x.beginPath(); x.arc(Math.cos(a) * r, Math.sin(a) * r, r * 0.12, 0, 7); x.fillStyle = '#3b3530'; x.fill(); }
      x.restore();
      // permukaan potong: logam dengan cahaya dari kiri atas
      const tone = 95 + rnd() * 55;
      const g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      g.addColorStop(0, `rgb(${tone + 30},${tone + 30},${tone + 32})`);
      g.addColorStop(1, `rgb(${tone - 25},${tone - 25},${tone - 22})`);
      x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = g; x.fill();
      // karat
      const rust = rnd();
      if (rust > .55) {
        for (let i = 0; i < 18; i++) {
          const a = rnd() * 6.28, d = rnd() * r * .95;
          x.beginPath(); x.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * (.08 + rnd() * .22), 0, 7);
          x.fillStyle = `rgba(${140 + rnd() * 50},${60 + rnd() * 30},${25 + rnd() * 20},${.10 + rust * .18})`; x.fill();
        }
      }
      // bekas potong (garis gergaji)
      x.save(); x.beginPath(); x.arc(cx, cy, r * .96, 0, 7); x.clip();
      x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 1;
      const ang = rnd() * 3;
      for (let k = -r; k < r; k += 3) { x.beginPath(); x.moveTo(cx + Math.cos(ang) * -r + Math.sin(ang) * k, cy + Math.sin(ang) * -r - Math.cos(ang) * k); x.lineTo(cx + Math.cos(ang) * r + Math.sin(ang) * k, cy + Math.sin(ang) * r - Math.cos(ang) * k); x.stroke(); }
      x.restore();
      // pinggir
      x.beginPath(); x.arc(cx, cy, r - 2, 3.3, 5.2); x.strokeStyle = 'rgba(255,240,225,.35)'; x.lineWidth = 2.5; x.stroke();
      x.beginPath(); x.arc(cx, cy, r - 1, 0.2, 2.6); x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 3; x.stroke();
    }
    const tmp = document.createElement('canvas'); tmp.width = 1920; tmp.height = 1080;
    const t = tmp.getContext('2d'); t.filter = 'blur(5px)'; t.drawImage(c, 0, 0);
    const m = x.createLinearGradient(0, 0, 1100, 0); 
    x.save(); x.globalAlpha = 1; x.beginPath(); x.rect(0, 0, 900, 1080); x.clip(); x.drawImage(tmp, 0, 0); x.restore();
    x.save(); x.globalAlpha = .6; x.beginPath(); x.rect(900, 0, 250, 1080); x.clip(); x.drawImage(tmp, 0, 0); x.restore();
    // pencahayaan: kanan atas terang hangat, kiri gelap
    let lg = x.createRadialGradient(1500, 250, 50, 1400, 400, 1300);
    lg.addColorStop(0, 'rgba(255,190,140,.22)'); lg.addColorStop(1, 'rgba(0,0,0,.55)');
    x.fillStyle = lg; x.fillRect(0, 0, 1920, 1080);
    // noise
    const id = x.getImageData(0, 0, 1920, 1080), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const n = (rnd() - .5) * 18; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    x.putImageData(id, 0, 0);
    return c.toDataURL('image/jpeg', 0.8);
  });
  require('fs').writeFileSync('/tmp/bg/hero-besi.jpg', Buffer.from(data.split(',')[1], 'base64'));
  await b.close();
})();
