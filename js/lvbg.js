// behind each kind's level screen, under the fireflies, a still picture of where that kind takes you: drawn once into a
// background, nothing in it moves. Its detail keeps to the edges and the bottom, so the middle stays dark under the words
(() => {
  const W = 412, H = 919, svg = b => 'url("data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${b}</svg>`) + '")';
  let s = 3; const r = (a, b) => { s = (s * 9301 + 49297) % 233280; return a + s / 233280 * (b - a); };
  // Rooms: outside the inn at night. A moon, rooftops along the bottom with a few lit windows, a street lamp at each side
  const roofs = (y, col, lit, n) => { let d = `M0 ${H}`, w = ''; let x = 0;
    while (x < W) { const bw = r(46, 84), top = y - r(0, 70), pk = r(0, 1) > .5; d += `L${x} ${top}` + (pk ? `L${x + bw / 2} ${top - r(18, 34)}` : '') + `L${x + bw} ${top}`;
      if (lit) for (let k = 0; k < 3; k++) if (r(0, 1) > .55) { const wx = x + 10 + k * (bw - 20) / 3, wy = top + r(16, 60); w += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="9" height="12" rx="1" fill="#ffcf7a" opacity="${r(.22, .45).toFixed(2)}"/>`; }
      x += bw; }
    return `<path d="${d}L${W} ${H}z" fill="${col}"/>` + w; };
  const lamp = x => `<rect x="${x - 2}" y="${H - 250}" width="4" height="250" fill="#120b1a"/><path d="M${x - 9} ${H - 262}h18l-3 14h-12z" fill="#120b1a"/><circle cx="${x}" cy="${H - 254}" r="34" fill="url(#halo)"/><rect x="${x - 5}" y="${H - 260}" width="10" height="10" fill="#ffd98a" opacity=".55"/>`;
  const rooms = `<defs><radialGradient id="halo"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".24"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient><radialGradient id="moonG"><stop offset=".55" stop-color="#e9e0ff" stop-opacity=".18"/><stop offset="1" stop-color="#e9e0ff" stop-opacity="0"/></radialGradient></defs>`
    + ``
    + [...Array(26)].map(() => `<circle cx="${r(0, W).toFixed(0)}" cy="${r(20, 420).toFixed(0)}" r="${r(.6, 1.4).toFixed(1)}" fill="#fff" opacity="${r(.15, .45).toFixed(2)}"/>`).join('')
    + roofs(H - 210, '#1d1430', false) + roofs(H - 120, '#150e22', true) + lamp(W / 4) + lamp(W * 3 / 4);   // a quarter in from each side: evenly spaced however many times the street repeats
  // one moon, on a layer of its own, so it does not repeat with the street
  const moon = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><defs><radialGradient id="m"><stop offset=".3" stop-color="#e9e0ff" stop-opacity=".18"/><stop offset="1" stop-color="#e9e0ff" stop-opacity="0"/></radialGradient></defs><circle cx="48" cy="48" r="48" fill="url(#m)"/><circle cx="48" cy="48" r="13" fill="#e9e0ff" opacity=".45"/><circle cx="54" cy="44" r="11" fill="#1b1132" opacity=".9"/></svg>`;
  // Puzzle boxes: a workshop at night. Plain warm dark above; two hanging lamps out at the sides, each with a soft
  // pool of light; a long workbench along the bottom with boxes of different sizes standing on it, brass catches catching the light
  const hang = x => `<path d="M${x} 0v${H - 420}" stroke="#1e1218" stroke-width="2"/><path d="M${x - 16} ${H - 420}h32l10 20h-52z" fill="#1e1218"/><ellipse cx="${x}" cy="${H - 398}" rx="12" ry="3" fill="#f5d48a" opacity=".5"/><path d="M${x - 26} ${H - 400}L${x - 110} ${H - 190}H${x + 110}L${x + 26} ${H - 400}z" fill="url(#cone)"/>`;
  const box = (x, w, h, lid) => { const y = H - 190 - h; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#2a1820"/>` + (lid ? `<rect x="${x - 2}" y="${y - 6}" width="${w + 4}" height="7" rx="2" fill="#331e28"/>` : '') + `<rect x="${x + w / 2 - 3}" y="${y + 6}" width="6" height="5" rx="1" fill="#c49a5a" opacity=".4"/>`; };
  const boxes = `<defs><linearGradient id="cone" x2="0" y2="1"><stop offset="0" stop-color="#f5d48a" stop-opacity=".07"/><stop offset="1" stop-color="#f5d48a" stop-opacity="0"/></linearGradient><linearGradient id="bench" x2="0" y2="1"><stop offset="0" stop-color="#2a1a16"/><stop offset=".45" stop-color="#1c1216"/><stop offset="1" stop-color="#120b1a"/></linearGradient></defs>`
    + hang(50) + hang(W - 50)   // out at the sides, beside the levels' words, not behind them
    + box(22, 44, 34, true) + box(74, 26, 20, false) + box(150, 58, 46, true) + box(240, 30, 26, true) + box(300, 50, 38, false) + box(362, 34, 22, true)
    + `<rect x="0" y="${H - 190}" width="${W}" height="190" fill="url(#bench)"/><rect x="0" y="${H - 190}" width="${W}" height="3" fill="#c49a5a" opacity=".16"/>`
    + [...Array(5)].map((_, i) => `<path d="M0 ${H - 176 + i * 16}q${W / 2} ${r(-5, 5).toFixed(0)} ${W} 0" stroke="#140c10" stroke-width="1.2" fill="none" opacity=".5"/>`).join('');
  // Lights out: a shop after closing. Darkness above; one long shelf low on the wall with jars and bottles in silhouette, a few
  // green-gold glints where the glass catches a light; the counter along the bottom
  const jar = (x, k) => { const y = H - 146, h = 22 + (k * 7) % 16; return (k % 2 ? `<path d="M${x + 3} ${y}v-${h - 10}q0-4 4-6v-6h4v6q4 2 4 6v${h - 10}z" fill="#120e18" stroke="#241e30" stroke-width="1.4"/>` : `<rect x="${x}" y="${y - h}" width="18" height="${h}" rx="5" fill="#120e18" stroke="#241e30" stroke-width="1.4"/><rect x="${x - 1}" y="${y - h - 4}" width="20" height="5" rx="1.5" fill="#241e30"/>`) + (k % 3 === 1 ? `<circle cx="${x + 6}" cy="${y - h + 8}" r="1.6" fill="#d8ff9a" opacity=".5"/>` : ''); };
  const dark = `<rect x="0" y="${H - 146}" width="${W}" height="5" fill="#15101c"/>` + [...Array(13)].map((_, k) => 8 + k * 31 < 90 || 8 + k * 31 > 300 ? jar(8 + k * 31, k) : '').join('')   // low, just over the counter; the jars stand at the ends, clear of the words
    + `<rect x="0" y="${H - 110}" width="${W}" height="110" fill="#0d0a12"/><rect x="0" y="${H - 110}" width="${W}" height="3" fill="#2a2438"/>`
    + [...Array(4)].map((_, k) => `<rect x="${k * 103 + 14}" y="${H - 96}" width="75" height="80" rx="3" fill="none" stroke="#1a1524" stroke-width="2"/>`).join('');
  const css = `#lvbg::before{content:"";position:absolute;inset:0;background-repeat:repeat-x;background-position:center bottom;background-size:auto max(100%, ${H}px)}   /* never larger than drawn: a wide screen sees the street run on, a short one its lower part */
#lvbg.rooms::before{background-image:url("data:image/svg+xml,${encodeURIComponent(moon)}"),${svg(rooms)};background-repeat:no-repeat,repeat-x;background-position:right 4% top 112px,center bottom;background-size:96px 96px,auto max(100%, ${H}px)}#lvbg.boxes::before{background-image:${svg(boxes)}}#lvbg.dark::before{background-image:${svg(dark)}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
})();
