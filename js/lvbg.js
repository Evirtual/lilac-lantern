// behind each kind's level screen, under the fireflies, a still picture of where that kind takes you: drawn once into a
// background, nothing in it moves. Its detail keeps to the edges and the bottom, so the middle stays dark under the words
(() => {
  const W = 412, H = 919, svg = b => 'url("data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${b}</svg>`) + '")';
  let s = 3; const r = (a, b) => { s = (s * 9301 + 49297) % 233280; return a + s / 233280 * (b - a); };
  // Rooms: outside the inn at night. A moon, rooftops along the bottom with a few lit windows, a street lamp at each side
  const roofs = (y, col, lit, n) => { let d = `M0 ${H}`, w = ''; let x = 0;
    while (x < W) { const bw = r(46, 84), top = y - r(0, 70), pk = r(0, 1) > .5; d += `L${x} ${top}` + (pk ? `L${x + bw / 2} ${top - r(18, 34)}` : '') + `L${x + bw} ${top}`;
      if (lit) for (let k = 0; k < 3; k++) if (r(0, 1) > .55) { const wx = x + 10 + k * (bw - 20) / 3, wy = top + r(16, 60); w += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="9" height="12" rx="1" fill="#ffcf7a" opacity="${r(.35, .7).toFixed(2)}"/>`; }
      x += bw; }
    return `<path d="${d}L${W} ${H}z" fill="${col}"/>` + w; };
  const lamp = x => `<rect x="${x - 2}" y="${H - 250}" width="4" height="250" fill="#120b1a"/><path d="M${x - 9} ${H - 262}h18l-3 14h-12z" fill="#120b1a"/><circle cx="${x}" cy="${H - 254}" r="34" fill="url(#halo)"/><rect x="${x - 5}" y="${H - 260}" width="10" height="10" fill="#ffd98a" opacity=".8"/>`;
  const rooms = `<defs><radialGradient id="halo"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".35"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient><radialGradient id="moonG"><stop offset=".55" stop-color="#e9e0ff" stop-opacity=".18"/><stop offset="1" stop-color="#e9e0ff" stop-opacity="0"/></radialGradient></defs>`
    + ``
    + [...Array(26)].map(() => `<circle cx="${r(0, W).toFixed(0)}" cy="${r(20, 420).toFixed(0)}" r="${r(.6, 1.4).toFixed(1)}" fill="#fff" opacity="${r(.15, .45).toFixed(2)}"/>`).join('')
    + roofs(H - 210, '#1d1430', false) + roofs(H - 120, '#150e22', true) + lamp(W / 4) + lamp(W * 3 / 4);   // a quarter in from each side: evenly spaced however many times the street repeats
  // one moon, on a layer of its own, so it does not repeat with the street
  const moon = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><defs><radialGradient id="m"><stop offset=".3" stop-color="#e9e0ff" stop-opacity=".18"/><stop offset="1" stop-color="#e9e0ff" stop-opacity="0"/></radialGradient></defs><circle cx="48" cy="48" r="48" fill="url(#m)"/><circle cx="48" cy="48" r="13" fill="#e9e0ff" opacity=".45"/><circle cx="54" cy="44" r="11" fill="#1b1132" opacity=".9"/></svg>`;
  // Puzzle boxes: a workshop. Panelled wall, a hanging lamp's pool of light, shelves of boxes at the sides, the bench edge along the bottom
  const panel = [...Array(6)].map((_, i) => `<rect x="${i * 70 + 4}" y="0" width="62" height="${H - 160}" rx="3" fill="none" stroke="#3a2533" stroke-opacity=".45" stroke-width="2"/>`).join('');
  const shelf = (x, y, dir) => `<rect x="${x}" y="${y}" width="70" height="5" fill="#2a1a20"/><path d="M${x + 14} ${y + 5}l8 12M${x + 56} ${y + 5}l-8 12" stroke="#2a1a20" stroke-width="3"/>` + [...Array(3)].map((_, k) => { const w = r(16, 24), h = r(14, 26), bx = x + 6 + k * 22; return `<rect x="${bx.toFixed(0)}" y="${(y - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="2" fill="#31202b"/><rect x="${bx.toFixed(0)}" y="${(y - h).toFixed(0)}" width="${w.toFixed(0)}" height="2" fill="#c49a5a" opacity=".22"/>`; }).join('');
  const boxes = `<defs><radialGradient id="pool" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#f5d48a" stop-opacity=".16"/><stop offset=".6" stop-color="#f5d48a" stop-opacity="0"/></radialGradient><linearGradient id="bench" x2="0" y2="1"><stop offset="0" stop-color="#2e1c16"/><stop offset=".5" stop-color="#1e1216"/><stop offset="1" stop-color="#120b1a"/></linearGradient></defs>`
    + panel + `<rect width="${W}" height="${H}" fill="url(#pool)"/><path d="M206 0v40" stroke="#2a1a20" stroke-width="2"/><path d="M190 40h32l8 18h-48z" fill="#2a1a20"/>`
    + [140, 300, 460, 620].map(y => shelf(-30, y) + shelf(W - 40, y + 80)).join('')
    + `<rect x="0" y="${H - 150}" width="${W}" height="150" fill="url(#bench)"/><rect x="0" y="${H - 150}" width="${W}" height="4" fill="#c49a5a" opacity=".14"/>`
    + [...Array(9)].map((_, i) => `<path d="M0 ${H - 140 + i * 15}q${W / 2} ${r(-6, 6).toFixed(0)} ${W} 0" stroke="#140c10" stroke-width="1.2" fill="none" opacity=".5"/>`).join('');
  // Lights out: a dark shop. Shelves of jars and lamps at the edges, barely there, a few green-gold glints, the counter along the bottom
  const jars = (x, y) => `<rect x="${x}" y="${y}" width="110" height="4" fill="#15101c"/>` + [...Array(4)].map((_, k) => { const jx = x + 8 + k * 26, h = r(18, 30); const bottle = k % 2; return (bottle ? `<path d="M${jx + 3} ${y}v-${(h - 10).toFixed(0)}q0-4 4-6v-6h4v6q4 2 4 6v${(h - 10).toFixed(0)}" fill="#120e18" stroke="#262033" stroke-width="1.4"/>` : `<rect x="${jx}" y="${(y - h).toFixed(0)}" width="18" height="${h.toFixed(0)}" rx="5" fill="#120e18" stroke="#262033" stroke-width="1.4"/><rect x="${jx - 1}" y="${(y - h - 4).toFixed(0)}" width="20" height="5" rx="1.5" fill="#262033"/>`) + (r(0, 1) > .6 ? `<circle cx="${jx + 6}" cy="${(y - h + 6).toFixed(0)}" r="1.6" fill="#d8ff9a" opacity=".5"/>` : ''); }).join('');
  const dark = [120, 260, 400, 540, 680].map(y => jars(-40, y) + jars(W - 70, y + 70)).join('')
    + `<rect x="0" y="${H - 130}" width="${W}" height="130" fill="#0d0a12"/><rect x="0" y="${H - 130}" width="${W}" height="3" fill="#2a2438"/>`
    + `<path d="M60 ${H - 130}v-40h40v40M300 ${H - 130}v-28h30v28" fill="none" stroke="#221c2e" stroke-width="2"/>`;
  const css = `#lvbg::before{content:"";position:absolute;inset:0;background-repeat:repeat-x;background-position:center bottom;background-size:auto max(100%, ${H}px)}   /* never larger than drawn: a wide screen sees the street run on, a short one its lower part */
#lvbg.rooms::before{background-image:url("data:image/svg+xml,${encodeURIComponent(moon)}"),${svg(rooms)};background-repeat:no-repeat,repeat-x;background-position:right 4% top 112px,center bottom;background-size:96px 96px,auto max(100%, ${H}px)}#lvbg.boxes::before{background-image:${svg(boxes)}}#lvbg.dark::before{background-image:${svg(dark)}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
})();
