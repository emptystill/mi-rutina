// Animaciones propias (figura que se mueve) para los ejercicios que no tienen foto.
// Cada pose define articulaciones en un lienzo de 200×134 (suelo en y=120):
//   head, neck, hip, e1/h1 (codo/mano cercanos), e2/h2 (lejanos), k1/f1 (rodilla/pie cercanos), k2/f2 (lejanos).
// Si faltan e2/h2/k2/f2 se usan los cercanos (vista de perfil, extremidades superpuestas).
(function (root) {
  const P = (o) => o; // ayuda de legibilidad

  const FIG = {
    flexiones_pica: {
      label: 'Cadera arriba en "V"; baja la cabeza hacia el suelo delante de las manos',
      props: [{ t: 'floor' }],
      poses: [
        P({ head: [128, 96], neck: [121, 89], hip: [92, 50], e1: [126, 104], h1: [131, 119], k1: [76, 84], f1: [60, 119] }),
        P({ head: [134, 111], neck: [125, 103], hip: [94, 56], e1: [114, 107], h1: [131, 119], k1: [77, 87], f1: [60, 119] }),
      ],
    },
    remo_toalla: {
      label: 'Inclinado hacia atrás con la toalla sujeta a la puerta; tira acercando el pecho',
      props: [{ t: 'floor' }, { t: 'door', x: 176 }, { t: 'strap', from: [176, 66], to: 'h1' }],
      poses: [
        P({ head: [74, 46], neck: [84, 55], hip: [118, 88], e1: [112, 60], h1: [140, 66], k1: [134, 104], f1: [150, 119] }),
        P({ head: [100, 38], neck: [108, 48], hip: [126, 86], e1: [104, 66], h1: [134, 60], k1: [138, 103], f1: [150, 119] }),
      ],
    },
    ytw: {
      label: 'Boca abajo, despega los brazos del suelo apretando las escápulas',
      props: [{ t: 'floor' }],
      poses: [
        P({ head: [150, 106], neck: [138, 110], hip: [86, 112], e1: [160, 114], h1: [182, 116], k1: [56, 115], f1: [26, 116] }),
        P({ head: [151, 104], neck: [138, 109], hip: [86, 112], e1: [158, 99], h1: [180, 90], k1: [56, 115], f1: [26, 116] }),
      ],
    },
    puente_pies_elevados: {
      label: 'Talones sobre una silla; sube la cadera hasta alinear hombros, cadera y rodillas',
      props: [{ t: 'floor' }, { t: 'box', x: 146, y: 96, w: 40, h: 24 }],
      poses: [
        P({ head: [26, 111], neck: [40, 114], hip: [94, 114], e1: [60, 117], h1: [80, 118], k1: [126, 90], f1: [152, 94] }),
        P({ head: [26, 110], neck: [40, 112], hip: [100, 86], e1: [60, 117], h1: [80, 118], k1: [130, 80], f1: [152, 94] }),
      ],
    },
    curl_mochila: {
      label: 'Codos pegados al cuerpo; sube la mochila flexionando solo el codo',
      props: [{ t: 'floor' }, { t: 'bag', at: 'h1' }],
      poses: [
        P({ head: [100, 16], neck: [100, 28], hip: [100, 72], e1: [102, 51], h1: [104, 74], k1: [101, 96], f1: [100, 119] }),
        P({ head: [100, 16], neck: [100, 28], hip: [100, 72], e1: [102, 51], h1: [120, 36], k1: [101, 96], f1: [100, 119] }),
      ],
    },
    bird_dog: {
      label: 'En cuadrupedia, estira el brazo y la pierna contraria sin mover la cadera',
      props: [{ t: 'floor' }],
      poses: [
        P({ head: [152, 76], neck: [140, 82], hip: [72, 84], e1: [140, 101], h1: [140, 119], e2: [140, 101], h2: [140, 119], k1: [72, 119], f1: [42, 119], k2: [72, 119], f2: [42, 119] }),
        P({ head: [152, 76], neck: [140, 82], hip: [72, 84], e1: [140, 101], h1: [140, 119], e2: [162, 78], h2: [184, 74], k1: [72, 119], f1: [42, 119], k2: [46, 82], f2: [20, 80] }),
      ],
    },
    sentadilla_pared: {
      label: 'Espalda apoyada en la pared; baja hasta ~90° de rodilla y aguanta',
      props: [{ t: 'floor' }, { t: 'wall', x: 44 }],
      poses: [
        P({ head: [53, 17], neck: [52, 29], hip: [52, 72], e1: [56, 50], h1: [60, 70], k1: [56, 96], f1: [58, 119] }),
        P({ head: [52, 39], neck: [51, 51], hip: [52, 92], e1: [60, 70], h1: [70, 84], k1: [90, 92], f1: [90, 119] }),
        P({ head: [52, 39], neck: [51, 51], hip: [52, 92], e1: [60, 70], h1: [70, 84], k1: [90, 92], f1: [90, 119] }),
      ],
    },
    paseo_maleta: {
      label: 'Peso en una sola mano; camina erguido sin inclinarte hacia el peso',
      props: [{ t: 'floor' }, { t: 'weight', at: 'h1' }],
      poses: [
        P({ head: [100, 16], neck: [100, 28], hip: [100, 72], e1: [100, 51], h1: [100, 74], e2: [106, 50], h2: [112, 68], k1: [110, 95], f1: [118, 119], k2: [94, 97], f2: [84, 119] }),
        P({ head: [100, 16], neck: [100, 28], hip: [100, 72], e1: [100, 51], h1: [100, 74], e2: [94, 50], h2: [88, 68], k1: [94, 97], f1: [84, 119], k2: [110, 95], f2: [118, 119] }),
      ],
    },
    saltos_tijera: {
      label: 'Salta abriendo piernas y subiendo los brazos; vuelve a cerrar',
      props: [{ t: 'floor' }],
      poses: [
        P({ head: [100, 18], neck: [100, 30], hip: [100, 73], e1: [91, 51], h1: [89, 72], e2: [109, 51], h2: [111, 72], k1: [97, 97], f1: [96, 119], k2: [103, 97], f2: [104, 119] }),
        P({ head: [100, 13], neck: [100, 25], hip: [100, 68], e1: [82, 14], h1: [84, 2], e2: [118, 14], h2: [116, 2], k1: [86, 92], f1: [74, 116], k2: [114, 92], f2: [126, 116] }),
      ],
    },
    burpees: {
      label: 'Agáchate, pies atrás a plancha, vuelve a agacharte y salta',
      props: [{ t: 'floor' }],
      poses: [
        P({ head: [100, 17], neck: [100, 29], hip: [100, 72], e1: [101, 51], h1: [102, 72], k1: [101, 96], f1: [100, 119] }),
        P({ head: [126, 64], neck: [118, 71], hip: [92, 95], e1: [124, 95], h1: [126, 119], k1: [116, 98], f1: [100, 119] }),
        P({ head: [148, 92], neck: [136, 96], hip: [96, 105], e1: [137, 108], h1: [138, 119], k1: [72, 112], f1: [48, 119] }),
        P({ head: [126, 64], neck: [118, 71], hip: [92, 95], e1: [124, 95], h1: [126, 119], k1: [116, 98], f1: [100, 119] }),
        P({ head: [100, 9], neck: [100, 21], hip: [100, 64], e1: [102, 6], h1: [104, -10], k1: [101, 88], f1: [100, 111] }),
      ],
    },
    marcha_rodillas: {
      label: 'Sube las rodillas a la altura de la cadera, alternando, sin saltar',
      props: [{ t: 'floor' }],
      poses: [
        P({ head: [100, 16], neck: [100, 28], hip: [100, 72], e1: [110, 46], h1: [120, 36], e2: [92, 50], h2: [86, 66], k1: [120, 72], f1: [118, 96], k2: [100, 96], f2: [100, 119] }),
        P({ head: [100, 16], neck: [100, 28], hip: [100, 72], e1: [92, 50], h1: [86, 66], e2: [110, 46], h2: [120, 36], k1: [100, 96], f1: [100, 119], k2: [120, 72], f2: [118, 96] }),
      ],
    },
  };

  // ---------- Dibujo ----------
  const LIMBS = [['neck', 'hip', 'torso'], ['hip', 'k2', 'far'], ['k2', 'f2', 'far'], ['neck', 'e2', 'far'], ['e2', 'h2', 'far'],
    ['hip', 'k1', 'near'], ['k1', 'f1', 'near'], ['neck', 'e1', 'near'], ['e1', 'h1', 'near']];

  function full(p) {
    return { ...p, e2: p.e2 || p.e1, h2: p.h2 || p.h1, k2: p.k2 || p.k1, f2: p.f2 || p.f1 };
  }

  function render(id) {
    const f = FIG[id];
    if (!f) return null;
    const poses = f.poses.map(full);
    const frames = [...poses, poses[0]]; // vuelve a la pose inicial
    const dur = (poses.length * 1.1).toFixed(1) + 's';
    const kt = frames.map((_, i) => (i / (frames.length - 1)).toFixed(3)).join(';');
    const spl = frames.slice(1).map(() => '.45 0 .55 1').join(';');
    const anim = (attr, vals) => `<animate attributeName="${attr}" values="${vals.join(';')}" keyTimes="${kt}" calcMode="spline" keySplines="${spl}" dur="${dur}" repeatCount="indefinite"/>`;
    const coord = (pt, i) => frames.map((fr) => fr[pt][i]);

    const props = f.props.map((pr) => {
      if (pr.t === 'floor') return '<line x1="4" y1="121.5" x2="196" y2="121.5" stroke="#3a4150" stroke-width="3" stroke-linecap="round"/>';
      if (pr.t === 'wall') return `<rect x="${pr.x - 8}" y="0" width="8" height="121" fill="#2b313c"/>`;
      if (pr.t === 'door') return `<rect x="${pr.x}" y="8" width="20" height="113" fill="#2b313c"/><circle cx="${pr.x + 3}" cy="66" r="3" fill="#6b7280"/>`;
      if (pr.t === 'box') return `<rect x="${pr.x}" y="${pr.y}" width="${pr.w}" height="${pr.h}" rx="3" fill="#2b313c"/>`;
      if (pr.t === 'strap') return `<line x1="${pr.from[0]}" y1="${pr.from[1]}" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round">${anim('x2', coord(pr.to, 0))}${anim('y2', coord(pr.to, 1))}</line>`;
      if (pr.t === 'bag') return `<rect width="16" height="18" rx="4" fill="#60a5fa">${anim('x', coord(pr.at, 0).map((v) => v - 8))}${anim('y', coord(pr.at, 1).map((v) => v - 2))}</rect>`;
      if (pr.t === 'weight') return `<rect width="10" height="18" rx="2" fill="#9ca3af">${anim('x', coord(pr.at, 0).map((v) => v - 5))}${anim('y', coord(pr.at, 1).map((v) => v - 4))}</rect>`;
      return '';
    }).join('');

    const style = { torso: ['#c6f432', 9], near: ['#c6f432', 7], far: ['#7c9a1e', 7] };
    const limbs = LIMBS.map(([a, b, k]) => `<line stroke="${style[k][0]}" stroke-width="${style[k][1]}" stroke-linecap="round">${anim('x1', coord(a, 0))}${anim('y1', coord(a, 1))}${anim('x2', coord(b, 0))}${anim('y2', coord(b, 1))}</line>`).join('');
    const head = `<circle r="8" fill="#c6f432">${anim('cx', coord('head', 0))}${anim('cy', coord('head', 1))}</circle>`;
    // Los props de mano (bolsa/pesa) van encima del brazo
    const back = props.replace(/<rect width="(16|10)"[\s\S]*?<\/rect>/g, '');
    const front = (props.match(/<rect width="(16|10)"[\s\S]*?<\/rect>/g) || []).join('');
    return `<svg viewBox="0 -14 200 148" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${back}${limbs}${head}${front}</svg>`;
  }

  const API = { render, label: (id) => FIG[id] && FIG[id].label, has: (id) => !!FIG[id], ids: Object.keys(FIG) };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.FIGURES = API;
})(typeof window !== 'undefined' ? window : globalThis);
