// Lógica pura: generación de rutinas y cálculos de nutrición/composición corporal.
(function (root) {
  const EX = typeof module !== 'undefined' && module.exports ? require('./exercises.js') : root.EXERCISES;

  const COMPOUND = ['sentadilla', 'bisagra', 'empuje_h', 'empuje_v', 'tiron_h', 'tiron_v', 'zancada'];
  const FALLBACK = { empuje_v: 'empuje_h', tiron_v: 'tiron_h', zancada: 'sentadilla', femoral: 'bisagra', hombro_post: 'tiron_h', tiron_h: 'hombro_post', triceps: 'empuje_h', biceps: 'tiron_h', empuje_h: 'triceps' };
  const LEVEL_NUM = { principiante: 1, intermedio: 2, avanzado: 3 };

  const LABELS = {
    objetivo: { grasa: 'Perder grasa', musculo: 'Ganar músculo', fuerza: 'Ganar fuerza', salud: 'Salud y condición física' },
    nivel: { principiante: 'Principiante', intermedio: 'Intermedio', avanzado: 'Avanzado' },
    lugar: { gym: 'Gimnasio', mancuernas: 'Casa con mancuernas', corporal: 'Sin equipo' },
  };

  // Plantillas de días. "patron+N" = usar la variante N del patrón (para dar variedad).
  const T = {
    FB_A: { name: 'Cuerpo completo A', type: 'full', slots: ['sentadilla', 'empuje_h', 'tiron_h', 'bisagra+1', 'hombro_lat', 'core', 'triceps'] },
    FB_B: { name: 'Cuerpo completo B', type: 'full', slots: ['bisagra', 'empuje_v', 'tiron_v', 'zancada', 'hombro_post', 'core+1', 'biceps'] },
    FB_C: { name: 'Cuerpo completo C', type: 'full', slots: ['sentadilla+1', 'empuje_h+1', 'tiron_v+1', 'femoral', 'tiron_h+1', 'core+3', 'gemelos'] },
    UP_A: { name: 'Tren superior A', type: 'upper', slots: ['empuje_h', 'tiron_h', 'empuje_v', 'tiron_v', 'hombro_lat', 'biceps', 'triceps'] },
    LO_A: { name: 'Tren inferior A', type: 'lower', slots: ['sentadilla', 'bisagra+1', 'zancada', 'femoral', 'gemelos', 'core'] },
    UP_B: { name: 'Tren superior B', type: 'upper', slots: ['empuje_h+1', 'tiron_v+1', 'empuje_v+1', 'tiron_h+1', 'hombro_post', 'biceps+1', 'triceps+1'] },
    LO_B: { name: 'Tren inferior B', type: 'lower', slots: ['bisagra', 'sentadilla+1', 'zancada+1', 'femoral+1', 'gemelos', 'core+1'] },
    PUSH_A: { name: 'Empuje: pecho, hombro y tríceps', type: 'upper', slots: ['empuje_h', 'empuje_v', 'empuje_h+2', 'hombro_lat', 'triceps', 'triceps+1'] },
    PULL_A: { name: 'Tirón: espalda y bíceps', type: 'upper', slots: ['tiron_v', 'tiron_h', 'tiron_h+1', 'hombro_post', 'biceps', 'biceps+1', 'core'] },
    LEGS_A: { name: 'Piernas y glúteos', type: 'lower', slots: ['sentadilla', 'bisagra', 'zancada', 'femoral', 'gemelos', 'core+1'] },
    PUSH_B: { name: 'Empuje B: hombro y pecho', type: 'upper', slots: ['empuje_v+1', 'empuje_h+1', 'empuje_h+3', 'hombro_lat+1', 'triceps+2', 'core+2'] },
    PULL_B: { name: 'Tirón B: espalda', type: 'upper', slots: ['tiron_h+2', 'tiron_v+1', 'tiron_v+2', 'hombro_post+1', 'biceps+2', 'core+3'] },
    LEGS_B: { name: 'Piernas B: glúteo y femoral', type: 'lower', slots: ['bisagra+1', 'sentadilla+1', 'zancada+1', 'femoral+1', 'gemelos+1', 'core+4'] },
  };

  const SPLITS = {
    2: { days: ['FB_A', 'FB_B'], week: ['Lunes', 'Jueves'], name: 'Cuerpo completo (2 días)',
      why: 'Con 2 días, entrenar todo el cuerpo en cada sesión es lo más eficiente: cada músculo recibe estímulo 2 veces por semana, que es lo que la evidencia muestra que funciona mejor que 1 vez.' },
    3: { days: ['FB_A', 'FB_B', 'FB_C'], week: ['Lunes', 'Miércoles', 'Viernes'], name: 'Cuerpo completo (3 días)',
      why: 'Tres sesiones de cuerpo completo con un día de descanso entre ellas: cada músculo se trabaja 3 veces por semana con buena recuperación. Es la estructura más recomendada para principiantes y muy eficaz para cualquier nivel.' },
    4: { days: ['UP_A', 'LO_A', 'UP_B', 'LO_B'], week: ['Lunes', 'Martes', 'Jueves', 'Viernes'], name: 'Torso / Pierna (4 días)',
      why: 'Dividir en tren superior e inferior permite más volumen por sesión manteniendo una frecuencia de 2 veces por semana por músculo, con descanso suficiente entre sesiones similares.' },
    5: { days: ['UP_A', 'LO_A', 'PUSH_A', 'PULL_A', 'LEGS_A'], week: ['Lunes', 'Martes', 'Jueves', 'Viernes', 'Sábado'], name: 'Torso / Pierna + Empuje / Tirón / Pierna (5 días)',
      why: 'Combina un bloque torso/pierna con uno empuje/tirón/pierna: cada grupo muscular se entrena unas 2 veces por semana y el miércoles descansas para recuperar.' },
    6: { days: ['PUSH_A', 'PULL_A', 'LEGS_A', 'PUSH_B', 'PULL_B', 'LEGS_B'], week: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], name: 'Empuje / Tirón / Pierna x2 (6 días)',
      why: 'La clásica división empuje/tirón/pierna repetida dos veces: alto volumen y frecuencia 2 por músculo. Exige buen descanso y alimentación; por eso es más adecuada para niveles intermedio/avanzado.' },
  };

  // Esquemas de series/repeticiones por objetivo
  const SCHEMES = {
    fuerza: { comp: { sets: 4, reps: '4–6', rest: '2–3 min', restSec: 150 }, acc: { sets: 3, reps: '8–10', rest: '90 s', restSec: 90 } },
    musculo: { comp: { sets: 4, reps: '6–10', rest: '2 min', restSec: 120 }, acc: { sets: 3, reps: '10–15', rest: '60–90 s', restSec: 75 } },
    grasa: { comp: { sets: 3, reps: '8–12', rest: '90 s', restSec: 90 }, acc: { sets: 3, reps: '12–15', rest: '60 s', restSec: 60 } },
    salud: { comp: { sets: 3, reps: '10–12', rest: '60–90 s', restSec: 75 }, acc: { sets: 2, reps: '12–15', rest: '60 s', restSec: 60 } },
  };

  function slotsForDuration(min, level) {
    const n = min <= 30 ? 4 : min <= 45 ? 5 : min <= 60 ? 6 : 7;
    return level === 'principiante' ? Math.min(n, 5) : n;
  }

  function allowedEquipment(p) {
    const eq = p.lugar === 'gym' ? ['gym', 'mancuernas', 'corporal', 'barra'] : p.lugar === 'mancuernas' ? ['mancuernas', 'corporal'] : ['corporal'];
    if (p.barra && !eq.includes('barra')) eq.push('barra');
    return eq;
  }

  function avoidTags(p) {
    const tags = [...(p.lesiones || [])];
    const bmi = p.peso / Math.pow(p.altura / 100, 2);
    if (bmi >= 32 || tags.includes('rodilla') || p.edad >= 65) tags.push('impacto');
    return tags;
  }

  function candidates(pattern, p) {
    const eq = allowedEquipment(p);
    const avoid = avoidTags(p);
    const lvl = LEVEL_NUM[p.nivel] || 1;
    const base = (EX[pattern] || []).filter((e) => eq.includes(e.eq) && !e.avoid.some((a) => avoid.includes(a)));
    const byLevel = base.filter((e) => e.lvl <= lvl);
    return byLevel.length ? byLevel : base; // si no hay de tu nivel, usa la más accesible disponible
  }

  function scheme(p, pattern, ex) {
    const s = SCHEMES[p.objetivo] || SCHEMES.salud;
    const rir = p.nivel === 'principiante' ? 3 : p.nivel === 'intermedio' ? 2 : 1;
    if (pattern === 'metabolico') {
      return { sets: p.nivel === 'principiante' ? 5 : 8, unit: 'rondas', reps: '30 s trabajo / 30 s descanso', rest: '30 s', restSec: 30, rir: null };
    }
    if (pattern === 'core') {
      const reps = ex.time ? (p.nivel === 'principiante' ? '20–30 s' : '30–45 s') : (p.nivel === 'principiante' ? '8 por lado' : '10–12 por lado');
      if (ex.id === 'elevacion_piernas' || ex.id === 'rueda') return { sets: 3, unit: 'series', reps: '8–12', rest: '60 s', restSec: 60, rir };
      return { sets: 3, unit: 'series', reps, rest: '45 s', restSec: 45, rir: null };
    }
    const isComp = COMPOUND.includes(pattern);
    const b = { ...(isComp ? s.comp : s.acc) };
    if (p.nivel === 'principiante') {
      b.sets = Math.max(2, b.sets - 1);
      if (p.objetivo === 'fuerza' && isComp) b.reps = '6–8';
    }
    if (p.nivel === 'avanzado' && isComp && (p.objetivo === 'fuerza' || p.objetivo === 'musculo')) b.sets = Math.min(5, b.sets + 1);
    if (pattern === 'zancada' || ['zancada_caminando', 'bulgara', 'zancada_inversa', 'step_up', 'pmr_una_pierna', 'puente_una_pierna'].includes(ex.id)) b.reps += ' por pierna';
    return { ...b, unit: 'series', rir };
  }

  function parseSlot(s) {
    const [pat, v] = s.split('+');
    return { pattern: pat, variant: Number(v || 0) };
  }

  // swaps: { "dia-slot": offset } para el botón "Cambiar ejercicio"
  function generatePlan(p, swaps = {}) {
    const split = SPLITS[p.dias] || SPLITS[3];
    const maxSlots = slotsForDuration(p.duracion, p.nivel);
    const days = split.days.map((key, di) => {
      const tpl = T[key];
      const used = new Set();
      const slots = tpl.slots.slice(0, maxSlots);
      if (p.objetivo === 'grasa' && p.duracion >= 45) slots.push('metabolico');
      const exercises = [];
      slots.forEach((slotStr, si) => {
        const parsed = parseSlot(slotStr);
        const variant = parsed.variant;
        const offset = swaps[`${di}-${si}`] || 0;
        let pattern = parsed.pattern, list = [], chosen = null;
        // Prueba el patrón original y, si no hay ejercicios disponibles o ya se usaron todos, su alternativa
        for (const pat of [parsed.pattern, FALLBACK[parsed.pattern]]) {
          if (!pat) continue;
          const l = candidates(pat, p);
          for (let k = 0; k < l.length; k++) {
            const cand = l[(variant + offset + k) % l.length];
            if (!used.has(cand.id)) { chosen = cand; break; }
          }
          if (chosen) { pattern = pat; list = l; break; }
        }
        if (!chosen) return;
        used.add(chosen.id);
        exercises.push({ slot: si, pattern, ex: chosen, alternatives: list.length, ...scheme(p, pattern, chosen) });
      });
      return { key, name: tpl.name, type: tpl.type, weekday: split.week[di], exercises };
    });
    return { split, days, warmup: warmup(p), cardio: cardio(p), progression: progression(p), notes: notes(p) };
  }

  function warmup(p) {
    const general = '5–8 min de cardio suave (bici, caminar rápido, elíptica) hasta empezar a sudar un poco.';
    return {
      general,
      upper: ['Círculos de brazos y rotaciones de hombro (20 s cada dirección)', 'Retracciones de escápula en pared o en el suelo (10)', 'Flexiones inclinadas suaves (8–10)', '1–2 series de aproximación del primer ejercicio con poco peso'],
      lower: ['Sentadillas sin peso lentas (10)', 'Balanceos de pierna adelante/atrás y lateral (10 por lado)', 'Puente de glúteo (10)', 'Movilidad de tobillo: rodilla a la pared (8 por lado)', '1–2 series de aproximación del primer ejercicio con poco peso'],
      full: ['Sentadillas sin peso (10)', 'Círculos de brazos (20 s)', 'Puente de glúteo (10)', 'Gato-vaca para la columna (8)', '1–2 series de aproximación del primer ejercicio con poco peso'],
    };
  }

  function cardio(p) {
    const lowImpact = avoidTags(p).includes('impacto');
    const modes = lowImpact
      ? 'Bajo impacto: bicicleta estática, elíptica, natación, caminar en cinta con inclinación.'
      : 'Caminar rápido, trotar, bicicleta, elíptica, remo, natación o saltar la cuerda.';
    const out = { modes, lowImpact, items: [] };
    if (p.objetivo === 'grasa') {
      out.items.push('3–4 sesiones por semana de 25–40 min en "zona 2" (puedes hablar pero no cantar). Puede ser después de pesas o en días sin pesas.');
      if (!lowImpact && p.nivel !== 'principiante') out.items.push('Opcional: 1 sesión de intervalos (HIIT) de 10–15 min, p. ej. 30 s fuerte / 90 s suave.');
      out.items.push('Meta de pasos diarios: 8.000–10.000. Es la forma más fácil de quemar calorías sin afectar tu recuperación.');
    } else if (p.objetivo === 'musculo') {
      out.items.push('2 sesiones por semana de 20–30 min en zona 2 para tu salud cardiovascular. Con intensidad moderada no frena la ganancia de músculo.');
      out.items.push('Meta de pasos diarios: 7.000–9.000.');
    } else if (p.objetivo === 'fuerza') {
      out.items.push('2 sesiones de 20–30 min suaves, idealmente en días sin pierna o separadas de las pesas.');
      out.items.push('Meta de pasos diarios: 7.000–9.000.');
    } else {
      out.items.push('La OMS recomienda 150–300 min por semana de actividad moderada: por ejemplo, 30–45 min, 4–5 días.');
      out.items.push('Meta de pasos diarios: 8.000 o más.');
    }
    return out;
  }

  function progression(p) {
    const items = [
      'Doble progresión: empieza con un peso que te deje hacer el mínimo del rango de repeticiones. Cuando completes el máximo del rango en todas las series con buena técnica, sube el peso y vuelve al mínimo.',
      'Incrementos: 1–2,5 kg en ejercicios de tren superior, 2,5–5 kg en tren inferior. Con mancuernas, sube al siguiente par disponible.',
      'RIR = repeticiones en reserva. RIR 2 significa terminar la serie cuando sientas que podrías hacer 2 más con buena técnica. No hace falta llegar al fallo.',
      'En ejercicios sin peso: aumenta repeticiones, haz la bajada más lenta (3–4 s), añade pausas o pasa a una variante más difícil (usa "Cambiar ejercicio").',
    ];
    if (p.nivel !== 'principiante') items.push('Cada 6–8 semanas haz una semana de descarga: mismos ejercicios con la mitad de series y algo menos de peso. Te ayuda a recuperarte y seguir progresando.');
    else items.push('Las primeras 2–3 semanas prioriza aprender la técnica. Progresarás rápido; la descarga no suele hacer falta hasta pasados unos meses.');
    items.push('Registra el peso que usas en cada ejercicio (lo guardamos por ti) para saber cuándo subir.');
    return items;
  }

  function notes(p) {
    const n = [];
    const bmi = p.peso / Math.pow(p.altura / 100, 2);
    if ((p.lesiones || []).includes('rodilla')) n.push('Rodilla: hemos quitado saltos, zancadas y la sentadilla con barra. Trabaja siempre en un rango sin dolor; una molestia leve (2–3 de 10) que no empeora al día siguiente suele ser aceptable.');
    if ((p.lesiones || []).includes('espalda')) n.push('Espalda baja: hemos quitado pesos muertos, remo con barra y otros ejercicios con mucha carga lumbar. Prioriza mantener la espalda neutra y el abdomen firme.');
    if ((p.lesiones || []).includes('hombro')) n.push('Hombro: hemos quitado press por encima de la cabeza y fondos. Usa agarres neutros (palmas mirándose) y evita el dolor.');
    if (bmi >= 32) n.push('Hemos elegido cardio y ejercicios de bajo impacto para cuidar tus articulaciones mientras mejoras tu condición.');
    if (p.edad < 16) n.push('Por tu edad, entrena con supervisión de un adulto o entrenador y prioriza la técnica antes que el peso.');
    if (p.edad >= 60) n.push('A partir de los 60 la fuerza y el equilibrio son claves: progresa con calma y considera añadir ejercicios de equilibrio (estar sobre un pie) a diario.');
    if (p.dias >= 6 && p.nivel === 'principiante') n.push('6 días es mucho para empezar. Considera 3–4 días: progresarás igual o mejor y te recuperarás mejor.');
    if (p.lesiones && p.lesiones.length) n.push('Si tienes una lesión diagnosticada o dolor persistente, consulta con un fisioterapeuta antes de empezar.');
    return n;
  }

  // ---------- Nutrición y composición corporal ----------
  function bmiCategory(bmi) {
    if (bmi < 18.5) return { label: 'Bajo peso', cls: 'warn' };
    if (bmi < 25) return { label: 'Peso normal', cls: 'ok' };
    if (bmi < 30) return { label: 'Sobrepeso', cls: 'warn' };
    if (bmi < 35) return { label: 'Obesidad grado I', cls: 'bad' };
    if (bmi < 40) return { label: 'Obesidad grado II', cls: 'bad' };
    return { label: 'Obesidad grado III', cls: 'bad' };
  }

  function bodyFat(p) {
    const { sexo, altura, cintura, cuello, cadera } = p;
    if (!cintura || !cuello) return null;
    let bf;
    if (sexo === 'hombre') {
      if (cintura - cuello <= 0) return null;
      bf = 495 / (1.0324 - 0.19077 * Math.log10(cintura - cuello) + 0.15456 * Math.log10(altura)) - 450;
    } else {
      if (!cadera || cintura + cadera - cuello <= 0) return null;
      bf = 495 / (1.29579 - 0.35004 * Math.log10(cintura + cadera - cuello) + 0.221 * Math.log10(altura)) - 450;
    }
    if (!isFinite(bf) || bf < 2 || bf > 70) return null;
    const c = sexo === 'hombre'
      ? bf < 6 ? 'Grasa esencial' : bf < 14 ? 'Atlético' : bf < 18 ? 'Fitness' : bf < 25 ? 'Aceptable' : 'Elevado'
      : bf < 14 ? 'Grasa esencial' : bf < 21 ? 'Atlético' : bf < 25 ? 'Fitness' : bf < 32 ? 'Aceptable' : 'Elevado';
    return { value: bf, label: c };
  }

  function nutrition(p) {
    const h = p.altura / 100;
    const bmi = p.peso / (h * h);
    const cat = bmiCategory(bmi);
    const healthyMin = 18.5 * h * h;
    const healthyMax = 24.9 * h * h;
    // Mifflin-St Jeor
    const bmr = 10 * p.peso + 6.25 * p.altura - 5 * p.edad + (p.sexo === 'hombre' ? 5 : -161);
    const base = { sedentaria: 1.2, ligera: 1.3, activa: 1.45 }[p.actividad] || 1.2;
    const factor = base + p.dias * 0.05;
    const tdee = bmr * factor;
    const warnings = [];
    let adj = { grasa: -0.2, musculo: 0.1, fuerza: 0.05, salud: 0 }[p.objetivo] || 0;
    if (p.objetivo === 'grasa' && bmi < 18.5) { adj = 0.05; warnings.push('Tu IMC indica bajo peso: no te recomendamos un déficit calórico. Te proponemos un ligero superávit para ganar fuerza y músculo.'); }
    if (p.objetivo === 'grasa' && bmi < 21) warnings.push('Ya estás en un peso bajo-normal: en lugar de bajar de peso, considera una "recomposición" (comer en mantenimiento y entrenar fuerza).');
    if (p.objetivo === 'musculo' && bmi >= 27) { adj = 0; warnings.push('Con tu IMC actual puedes ganar músculo comiendo en mantenimiento o con un leve déficit ("recomposición"), sin necesidad de superávit.'); }
    const floor = p.sexo === 'hombre' ? 1500 : 1200;
    const target = Math.max(tdee * (1 + adj), Math.min(bmr, tdee), floor);
    // Para proteína en personas con IMC alto se usa el peso que correspondería a IMC 25
    const refWeight = bmi > 30 ? 25 * h * h : p.peso;
    const protPerKg = { grasa: 2.0, musculo: 1.8, fuerza: 1.8, salud: 1.4 }[p.objetivo] || 1.6;
    const protein = refWeight * protPerKg;
    const fat = (target * 0.27) / 9;
    const carbs = Math.max(0, (target - protein * 4 - fat * 9) / 4);
    const water = p.peso * 35 + 500;
    const bf = bodyFat(p);
    const whtr = p.cintura ? p.cintura / p.altura : null;
    const weeklyChange = p.objetivo === 'grasa' && adj < 0 ? `${(p.peso * 0.005).toFixed(1)}–${(p.peso * 0.01).toFixed(1)} kg de pérdida por semana`
      : p.objetivo === 'musculo' && adj > 0 ? `${(p.peso * 0.0025).toFixed(2)}–${(p.peso * 0.005).toFixed(2)} kg de ganancia por semana` : 'mantener tu peso estable';
    const weeklyText = weeklyChange.replace(/(\d)\.(\d)/g, '$1,$2');
    return { bmi, cat, healthyMin, healthyMax, bmr, tdee, factor, target, protein, protPerKg, refWeight, fat, carbs, water, bf, whtr, warnings, weeklyChange: weeklyText, adj };
  }

  const API = { generatePlan, nutrition, LABELS, SPLITS, candidates };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.GymLogic = API;
})(typeof window !== 'undefined' ? window : globalThis);
