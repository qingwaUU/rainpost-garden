'use strict';
// Rainpost Garden — all the pictures, drawn as inline SVG.
// One terrace, nine raised beds, a keeper with a watering can, and three
// crops that look different at every stage: a sprout, a bushy plant, and a
// ripe crop you can spot from across the field.
const bedsXY = Array.from({ length: 9 }, (_, i) => [215 + (i % 3) * 215, 155 + Math.floor(i / 3) * 119]);
const stageColors = ['#b8d96e', '#6fbf8e', '#ffb14e'];

const ellipse = (x, y, rx, ry, fill, extra = '') => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" ' + extra + '/>';
const path = (d, fill, stroke = 'none', width = 1) => '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round"/>';

// One plant, drawn at the origin and growing upward. Age runs 0..need;
// a plant is a sprout below half its nights, bushy above it, and ripe with
// its fruit showing once age reaches need.
function specimen(kind, age, need) {
  const crop = crops[kind];
  const stage = age >= need ? 2 : age * 2 >= need ? 1 : 0;
  const scale = [0.42, 0.78, 1.14][stage];
  let drawing = '';
  if (stage === 0) {
    drawing += path('M0 0 Q-4 -12 2 -24 M0 -8 Q10 -14 15 -20', 'none', '#2c4636', 2.4);
    drawing += ellipse(-9, -18, 8, 4, '#8fbf6a', 'transform="rotate(32 -9 -18)"');
    drawing += ellipse(9, -20, 8, 4, '#a3cf7d', 'transform="rotate(-30 9 -20)"');
  } else {
    drawing += path('M0 0 Q-6 -20 4 -42 M0 -16 Q18 -26 26 -32 M0 -12 Q-18 -20 -25 -30', 'none', '#233e30', 2.8);
    drawing += ellipse(-16, -28, 14, 6, crop.leaf, 'transform="rotate(34 -16 -28)"');
    drawing += ellipse(16, -31, 14, 6, crop.leaf, 'transform="rotate(-33 16 -31)"');
    drawing += ellipse(3, -40, 7, 14, '#a8c97a', 'transform="rotate(16 3 -40)"');
    drawing += ellipse(-4, -22, 10, 5, crop.leaf, 'transform="rotate(12 -4 -22)"');
  }
  if (stage === 2) {
    if (kind === 0) {
      // Sunroot: a carrot nosing out of the soil.
      drawing += path('M-13 -28 Q0 -40 13 -28 Q11 -12 0 2 Q-11 -10 -13 -28Z', crop.color, '#9b542f', 2);
      drawing += path('M-8 -25 L-2 -24 M4 -19 L9 -21 M-5 -12 L0 -11', 'none', '#fff1ad', 2);
    } else if (kind === 1) {
      // Ribbon Pea: a fat pod with peas inside.
      drawing += path('M-24 -26 Q2 -38 24 -26 Q18 -8 -1 -8 Q-17 -9 -24 -26Z', crop.color, '#284e39', 2);
      for (let i = -13; i <= 13; i += 8) drawing += ellipse(i, -23 + Math.abs(i) * 0.16, 3.6, 3.9, '#6da25c');
    } else {
      // Moonbeet: a round purple beet.
      drawing += path('M-17 -20 C-16 -40 16 -39 18 -20 Q18 -10 0 2 Q-13 -2 -17 -20Z', crop.color, '#754768', 2);
      drawing += path('M-12 -24 Q-6 -29 0 -27 M-10 -18 Q-4 -20 0 -18', 'none', '#ffe5ed', 2);
    }
  }
  return '<g transform="scale(' + scale + ')">' + drawing + '</g>';
}

function cropIcon(kind) {
  return '<svg viewBox="-27 -53 54 58" aria-hidden="true">' + specimen(kind, crops[kind].days, crops[kind].days) + '</svg>';
}

// The keeper stands at the foot of the terrace, can in hand.
function keeper() {
  return '<g transform="translate(97 352)">'
    + ellipse(0, 69, 47, 13, '#253d33', 'opacity=".45"')
    + path('M-20 25 L-23 65 L-7 68 L0 42 L10 68 L26 66 L21 23Z', '#2e4b51', '#192e2e', 3)
    + path('M-25 65 L-8 65 L-8 73 L-32 73Z M9 66 L27 64 L32 73 L10 73Z', '#432d25')
    + path('M-24 -12 Q0 -22 19 -7 L27 33 Q1 43 -24 32Z', '#d88b52', '#52412e', 3)
    + path('M-12 -12 L-10 14 L16 12 L15 -11 L22 1 L25 32 Q7 39 -17 33 L-18 4Z', '#578480')
    + path('M-24 -6 Q-39 13 -21 26 M20 -4 L34 13 L52 10', 'none', '#e4a575', 12)
    + ellipse(0, -23, 20, 21, '#f1bb81', 'stroke="#6b4833" stroke-width="2"')
    + path('M-18 -20 Q-25 -31 -13 -40 L16 -39 Q23 -33 20 -23 Q6 -36 -12 -28 L-13 -18Z', '#49362d')
    + ellipse(8, -24, 2, 2, '#473428') + ellipse(15, -23, 2, 2, '#473428')
    + path('M9 -15 Q14 -12 17 -15', 'none', '#965b48', 1.5)
    + path('M-17 -38 Q-15 -63 6 -58 Q21 -55 24 -38Z', '#d6a35e', '#664a31', 2)
    + ellipse(1, -37, 34, 8, '#edc27c', 'stroke="#664a31" stroke-width="2"')
    + path('M-17 -44 Q2 -39 21 -44', 'none', '#a87044', 4)
    // The watering can, held out toward the beds.
    + path('M48 24 Q40 0 59 0 Q79 1 77 22 M45 27 Q24 31 36 47 L47 44', 'none', '#b5ddd2', 5)
    + path('M73 41 L94 23 L99 27 L82 49Z', '#94c8ba', '#284d47', 2)
    + path('M91 20 L103 23 L102 31 L91 27Z', '#d9ebd3', '#284d47', 2)
    + path('M45 20 L77 20 L82 49 Q62 60 43 48Z', '#70b1a5', '#244e46', 3)
    + ellipse(61, 21, 16, 4, '#c8e7d5')
    + path('M53 30 L53 46', 'none', '#b9e8ce', 3)
    + ellipse(50, 10, 7, 5, '#f3bf8b')
    + '</g>';
}

function landscape(garden) {
  const palettes = [
    ['#a9d5bf', '#789578', '#b8c17b', '#889f67', '#487056', '#d5b48a'],
    ['#afdccc', '#668574', '#b4bc72', '#84945c', '#446b56', '#dbb98a'],
    ['#efd2a1', '#a38069', '#c6a473', '#a28760', '#685e47', '#e2bc8f'],
  ];
  const [sky, hill, grass, shade, tree, sand] = palettes[currentSeason(garden)];
  let svg = '<defs><linearGradient id="land" x2="0" y2="1"><stop stop-color="' + grass + '"/><stop offset="1" stop-color="' + shade + '"/></linearGradient>'
    + '<linearGradient id="soil" x2="0" y2="1"><stop stop-color="#8c5844"/><stop offset="1" stop-color="#573a33"/></linearGradient></defs>';
  svg += '<rect width="920" height="540" fill="' + sky + '"/>' + ellipse(743, 47, 36, 36, '#ffe7a7');
  svg += path('M0 104 Q95 16 214 79 T461 67 T686 91 Q812 32 920 89 V165 H0Z', hill);
  svg += path('M0 116 Q134 74 246 112 Q348 84 457 112 Q588 75 690 109 Q840 67 920 115 V540 H0Z', 'url(#land)');
  svg += path('M0 227 Q102 228 184 344 Q228 404 192 540 H0Z', sand);
  for (let i = 0; i < 14; i++) {
    const x = 18 + i * 65;
    const y = 106 + ((i * 13) % 27);
    svg += path('M' + x + ' ' + y + ' l20 -50 l20 50Z', tree);
    svg += path('M' + (x + 20) + ' ' + (y - 48) + ' v52', 'none', '#344f43', 1.5);
  }
  for (let i = 0; i < 155; i++) {
    const x = (i * 137 + 35) % 912;
    const y = 130 + (i * 101) % 405;
    svg += ellipse(x, y, 2 + (i % 4), 1, i % 4 === 0 ? '#fff0aa' : tree, 'opacity=".43"');
  }
  svg += path('M24 274 L125 274 M28 260 V297 M66 258 V290 M105 263 V288', 'none', '#84694e', 6);
  svg += ellipse(76, 197, 46, 16, '#506c5a')
    + path('M34 190 L42 222 Q75 239 108 222 L118 190Z', '#567d75', '#344e44', 3)
    + ellipse(76, 190, 42, 14, '#a4d3ba', 'stroke="#d8d8a1" stroke-width="4"')
    + path('M55 190 Q72 183 93 191', 'none', '#e5f1c7', 2);
  return svg;
}

function bedLabel(bed) {
  if (bed.kind === null) return 'Fallow · Soil ' + bed.soil;
  if (ripe(bed)) return 'Ripe · Soil ' + bed.soil;
  const stage = bed.age * 2 >= bed.need ? 'Growing' : 'Seedling';
  return stage + ' ' + bed.age + '/' + bed.need + ' · Soil ' + bed.soil;
}

function raisedBed(bed, index) {
  const [x, y] = bedsXY[index];
  const stage = bed.kind === null ? 'Fallow' : ripe(bed) ? 'Ripe' : bed.age * 2 >= bed.need ? 'Growing' : 'Seedling';
  let svg = '<g transform="translate(' + x + ' ' + y + ')">';
  svg += ellipse(94, 43, 104, 36, '#344b36', 'opacity=".36"');
  svg += path('M3 7 Q12 -7 25 -9 H167 Q182 -7 188 7 L194 58 Q194 72 178 73 H12 Q-3 73 -3 57Z', '#976548', '#563e30', 3);
  svg += path('M4 5 Q9 -5 23 -5 H170 Q183 -5 187 6 L192 46 Q193 57 180 57 H12 Q-2 56 0 45Z', '#e1ab74', '#694632', 2.6);
  svg += path('M12 9 Q17 2 25 2 H167 Q177 2 180 10 L185 45 Q184 50 177 50 H14 Q7 50 7 44Z', bed.wet ? '#4c4742' : 'url(#soil)');
  for (let i = 0; i < 18; i++) svg += ellipse(16 + (i * 37) % 160, 8 + (i * 17) % 37, 2 + (i % 3), 1, i % 2 ? '#dca379' : '#352b2a', 'opacity=".52"');
  if (bed.kind !== null) {
    if (ripe(bed)) svg += ellipse(94, 22, 82, 26, '#ffdf8a', 'opacity=".28"');
    for (let i = 0; i < 3; i++) {
      const ox = 43 + i * 54, oy = 32 + (i % 2) * 10;
      svg += ellipse(ox, oy - 1, 15, 4, '#352a29', 'opacity=".6"');
      svg += '<g transform="translate(' + ox + ' ' + oy + ')">' + specimen(bed.kind, bed.age, bed.need) + '</g>';
    }
  } else {
    svg += path('M32 12 L30 36 M63 12 L62 36 M94 12 L94 36 M126 12 L128 36 M157 12 L160 36', 'none', '#a77559', 2);
  }
  const marker = stage === 'Ripe' ? stageColors[2] : stage === 'Growing' ? stageColors[1] : stage === 'Seedling' ? stageColors[0] : '#d3ad8b';
  svg += '<rect x="16" y="53" width="160" height="24" rx="6" fill="#273b31" stroke="#e8c38a"/>';
  svg += ellipse(29, 65, 4, 4, marker);
  svg += '<text x="39" y="69" fill="#fff2d0" font-family="system-ui" font-size="12" font-weight="700">' + bedLabel(bed) + '</text>';
  for (let i = 0; i < bed.wet; i++) svg += path('M' + (14 + 11 * i) + ' 8 q-7 10 0 10 q7 0 0 -10Z', '#9cdbcc');
  if (ripe(bed)) svg += path('M158 -5 v10 M153 0 h10 M176 14 v8 M172 18 h8', 'none', '#ffdd95', 2);
  return svg + '</g>';
}

function renderTerrace(garden) {
  return landscape(garden) + garden.beds.map(raisedBed).join('') + keeper();
}
