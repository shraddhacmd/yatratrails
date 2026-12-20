'use strict';
/* =====================================================
   scenes.js – draws an illustrated SVG scene for each trip.
   Used as the picture when an online photo is not available.
   ===================================================== */

function palm(x, y, s, leaf) {
  const tx = x + 14 * s, ty = y - 110 * s;
  let fronds = '';
  [[-70, -10], [-55, -40], [-20, -55], [25, -45], [60, -15], [0, -30]].forEach(([dx, dy]) => {
    fronds += `<path d="M${tx} ${ty} Q${tx + dx * s * 0.5} ${ty + dy * s - 25 * s} ${tx + dx * s} ${ty + dy * s + 30 * s}" stroke="${leaf}" stroke-width="${5 * s}" fill="none" stroke-linecap="round"/>`;
  });
  return `<path d="M${x} ${y} Q${x + 12 * s} ${y - 60 * s} ${tx} ${ty}" stroke="#5a3d24" stroke-width="${7 * s}" fill="none" stroke-linecap="round"/>${fronds}`;
}

function pine(x, y, s) {
  return `<path d="M${x} ${y - 70 * s} l${-18 * s} ${40 * s} h${36 * s}z M${x} ${y - 45 * s} l${-24 * s} ${45 * s} h${48 * s}z" fill="#1f4d3a"/>` +
         `<rect x="${x - 2 * s}" y="${y}" width="${4 * s}" height="${8 * s}" fill="#4b3621"/>`;
}

/* variant i (0,1,2) moves the sun so each gallery picture differs */
function scene(t, i = 0) {
  const [c1, c2, c3, c4, c5] = t.palette;
  const sx = [610, 170, 400][i % 3], sy = [125, 150, 100][i % 3];
  const gid = 'g' + Math.random().toString(36).slice(2, 8);
  const sun = `<circle cx="${sx}" cy="${sy}" r="90" fill="#fff" opacity=".16"/><circle cx="${sx}" cy="${sy}" r="46" fill="#fff" opacity=".88"/>`;
  let b = '';

  if (t.scene === 'beach') {
    b = `<path d="M0 305 L110 262 L230 292 L330 272 L420 305Z" fill="${c4}" opacity=".75"/>
      <rect y="302" width="800" height="120" fill="${c3}"/>
      <rect x="${sx - 28}" y="302" width="56" height="95" fill="#fff" opacity=".22"/>
      <path d="M0 332 Q100 320 200 332 T400 332 T600 332 T800 332" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none"/>
      <path d="M0 366 Q100 354 200 366 T400 366 T600 366 T800 366" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none"/>
      <path d="M0 402 Q220 372 460 406 T800 396 V500 H0Z" fill="${c5}"/>
      ${palm(90, 478, 1.5, '#166534')}${palm(700, 485, 1.25, '#15803d')}`;
  } else if (t.scene === 'mountain') {
    const snowCaps = t.snow
      ? `<path d="M270 190 L246 226 L262 218 L270 234 L282 218 L298 226Z M690 200 L668 232 L682 226 L690 240 L702 226 L714 232Z M90 240 L74 266 L86 260 L92 272 L102 260 L108 266Z" fill="#fff" opacity=".92"/>` : '';
    let trees = '';
    if (t.pines) [55, 105, 150, 640, 690, 745].forEach((x, k) => { trees += pine(x, 452 + (k % 2) * 14, 1.1 + (k % 3) * 0.15); });
    b = `<path d="M0 330 L90 240 L170 300 L270 190 L380 310 L480 220 L580 300 L690 200 L800 300 V500 H0Z" fill="${c4}"/>${snowCaps}
      <path d="M0 405 L110 325 L230 392 L340 340 L470 412 L600 332 L720 396 L800 352 V500 H0Z" fill="${c5}"/>
      <path d="M0 470 Q200 440 420 468 T800 455 V500 H0Z" fill="#f8fafc" opacity="${t.snow ? '.9' : '0'}"/>${trees}`;
  } else if (t.scene === 'heritage') {
    const ground = t.lake
      ? `<rect y="395" width="800" height="105" fill="${c3}"/><path d="M0 425 H800 M0 455 H800" stroke="#fff" stroke-opacity=".4" stroke-width="3"/><rect x="180" y="400" width="440" height="60" fill="${c4}" opacity=".35"/>`
      : `<rect y="395" width="800" height="105" fill="${c5}"/>`;
    let arches = '';
    for (let k = 0; k < 7; k++) arches += `<path d="M${215 + k * 58} 385 v-30 a14 14 0 0 1 28 0 v30Z" fill="#000" opacity=".32"/>`;
    b = `${ground}
      <rect x="140" y="378" width="520" height="20" fill="${c5}"/>
      <rect x="180" y="270" width="440" height="110" fill="${c4}"/>
      <rect x="360" y="238" width="80" height="34" fill="${c4}"/>
      <path d="M352 240 Q400 140 448 240Z" fill="${c4}"/><path d="M400 150 V118" stroke="${c5}" stroke-width="4"/><circle cx="400" cy="114" r="5" fill="${c5}"/>
      <path d="M196 272 Q232 214 268 272Z M532 272 Q568 214 604 272Z" fill="${c4}"/>
      <rect x="158" y="236" width="18" height="144" fill="${c4}"/><path d="M155 236 Q167 206 179 236Z" fill="${c5}"/>
      <rect x="624" y="236" width="18" height="144" fill="${c4}"/><path d="M621 236 Q633 206 645 236Z" fill="${c5}"/>
      ${arches}`;
  } else if (t.scene === 'backwater') {
    b = `<path d="M0 305 Q100 270 200 300 T400 296 T600 298 T800 290 V320 H0Z" fill="${c4}"/>
      ${palm(60, 312, 0.7, '#14532d')}${palm(250, 310, 0.6, '#14532d')}${palm(560, 312, 0.65, '#14532d')}${palm(740, 312, 0.7, '#14532d')}
      <rect y="312" width="800" height="188" fill="${c3}"/>
      <path d="M0 345 Q100 335 200 345 T400 345 T600 345 T800 345 M0 420 Q100 410 200 420 T400 420 T600 420 T800 420" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none"/>
      <path d="M255 385 L545 385 L515 424 L290 424Z" fill="#7c4a1e"/>
      <path d="M305 385 V345 Q400 318 495 345 V385Z" fill="#e8d6a8"/>
      <path d="M285 352 Q400 290 515 352 L500 366 Q400 318 300 366Z" fill="#c9a24e"/>
      <path d="M290 440 H520 M310 455 H500" stroke="#fff" stroke-opacity=".3" stroke-width="4"/>
      ${palm(30, 500, 1.6, '#166534')}${palm(780, 500, 1.5, '#15803d')}`;
  } else if (t.scene === 'river') {
    b = `<path d="M0 320 L120 230 L230 300 L350 210 L470 300 L590 235 L700 300 L800 250 V500 H0Z" fill="${c4}"/>
      <path d="M0 390 Q150 330 300 380 T600 370 T800 360 V500 H0Z" fill="${c5}"/>
      <path d="M300 500 Q390 430 335 390 Q290 350 420 310 L470 310 Q385 350 435 392 Q490 435 525 500Z" fill="${c3}"/>
      <path d="M340 480 Q380 440 360 410" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none"/>
      <rect x="560" y="300" width="8" height="75" fill="#334155"/><rect x="732" y="300" width="8" height="75" fill="#334155"/>
      <path d="M564 304 Q650 372 736 304" stroke="#334155" stroke-width="3" fill="none"/><path d="M564 374 H736" stroke="#334155" stroke-width="5"/>
      <path d="M90 445 l45 -55 l45 55z" fill="#f97316"/><path d="M175 462 l40 -48 l40 48z" fill="#facc15"/><path d="M40 470 l35 -42 l35 42z" fill="#ef4444"/>`;
  }

  return `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
    <rect width="800" height="500" fill="url(#${gid})"/>${sun}${b}</svg>`;
}
