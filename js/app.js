(function () {
  const { generatePlan, nutrition, LABELS } = window.GymLogic;
  const KEY = 'mirutina_v1';
  const APP_VERSION = '__VERSION__'; // build.py pone aquí la fecha y hora de publicación

  // ---------- Estado ----------
  const defaults = () => ({ profile: null, swaps: {}, loads: {}, done: {}, history: [], weights: [], tab: 'perfil', day: 0 });
  let state;
  try { state = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { state = defaults(); }
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  // Migración: ciclos de 4 semanas (versiones antiguas no tenían)
  if (state.profile && !state.cycle) {
    state.cycle = { startTs: Date.now(), shift: 0 };
    state.swaps = Object.fromEntries(Object.entries(state.swaps || {}).filter(([k]) => k.includes(':')));
  }

  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n, d = 0) => Number(n).toLocaleString('es', { maximumFractionDigits: d, minimumFractionDigits: d });
  const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const fmtDate = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });

  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2200);
  }

  // ---------- Navegación ----------
  function setTab(tab) {
    state.tab = tab; save();
    document.querySelectorAll('.tab').forEach((s) => s.classList.toggle('active', s.id === 'tab-' + tab));
    document.querySelectorAll('.bottomnav button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    render();
    window.scrollTo(0, 0);
  }

  function render() {
    const titles = { perfil: 'Tu perfil', rutina: 'Tu rutina', nutricion: 'Nutrición y cuerpo', progreso: 'Tu progreso' };
    $('#title').textContent = titles[state.tab];
    ({ perfil: renderPerfil, rutina: renderRutina, nutricion: renderNutricion, progreso: renderProgreso })[state.tab]();
  }

  const needProfile = () => `<div class="card"><h3>Primero completa tu perfil</h3><p class="muted">Necesitamos tus datos para calcular tu plan.</p><button class="btn" data-goto="perfil">Ir al perfil</button></div>`;

  // ---------- Perfil ----------
  function seg(name, options, value) {
    return `<div class="seg">${options.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}" ${String(value) === String(v) ? 'checked' : ''} required>${l}</label>`).join('')}</div>`;
  }

  function renderPerfil() {
    const p = state.profile || { sexo: '', nivel: 'principiante', objetivo: '', dias: 3, duracion: 60, lugar: 'gym', actividad: 'sedentaria', lesiones: [] };
    const les = p.lesiones || [];
    $('#tab-perfil').innerHTML = `
      ${state.profile ? '' : `<div class="card hero"><h3>¡Bienvenido! 💪</h3><p class="muted">Responde estas preguntas y te armamos una rutina, un plan de calorías y macros a tu medida. Todo es gratis y tus datos se guardan solo en tu teléfono.</p></div>`}
      <form id="profile-form" class="card" novalidate>
        <div class="field"><label for="nombre">Nombre (opcional)</label><input id="nombre" name="nombre" type="text" value="${esc(p.nombre)}" autocomplete="given-name"></div>
        <div class="field"><span class="label">Sexo</span>${seg('sexo', [['hombre', 'Hombre'], ['mujer', 'Mujer']], p.sexo)}</div>
        <div class="row3">
          <div class="field"><label for="edad">Edad</label><input id="edad" name="edad" type="number" inputmode="numeric" min="12" max="100" value="${p.edad ?? ''}" required></div>
          <div class="field"><label for="altura">Altura (cm)</label><input id="altura" name="altura" type="number" inputmode="decimal" min="120" max="230" value="${p.altura ?? ''}" required></div>
          <div class="field"><label for="peso">Peso (kg)</label><input id="peso" name="peso" type="number" inputmode="decimal" step="0.1" min="30" max="300" value="${p.peso ?? ''}" required></div>
        </div>
        <details class="opt" ${p.cintura ? 'open' : ''}>
          <summary>+ Medidas para estimar tu % de grasa (opcional)</summary>
          <p class="muted small">Mide con cinta métrica, sin apretar. Cintura: a la altura del ombligo. Cuello: justo debajo de la nuez. Cadera (solo mujeres): en la parte más ancha de los glúteos.</p>
          <div class="row3">
            <div class="field"><label for="cintura">Cintura (cm)</label><input id="cintura" name="cintura" type="number" inputmode="decimal" step="0.1" value="${p.cintura ?? ''}"></div>
            <div class="field"><label for="cuello">Cuello (cm)</label><input id="cuello" name="cuello" type="number" inputmode="decimal" step="0.1" value="${p.cuello ?? ''}"></div>
            <div class="field"><label for="cadera">Cadera (cm)</label><input id="cadera" name="cadera" type="number" inputmode="decimal" step="0.1" value="${p.cadera ?? ''}"></div>
          </div>
        </details>
        <div class="field"><span class="label">Objetivo principal</span>${seg('objetivo', [['grasa', 'Perder grasa'], ['musculo', 'Ganar músculo'], ['fuerza', 'Ganar fuerza'], ['salud', 'Salud general']], p.objetivo)}</div>
        <div class="field"><span class="label">Experiencia entrenando</span>${seg('nivel', [['principiante', 'Menos de 6 meses'], ['intermedio', '6 meses – 2 años'], ['avanzado', 'Más de 2 años']], p.nivel)}</div>
        <div class="field"><span class="label">Días por semana</span>${seg('dias', [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], p.dias)}</div>
        <div class="field"><span class="label">Tiempo por sesión</span>${seg('duracion', [[30, '30 min'], [45, '45 min'], [60, '60 min'], [75, '75+ min']], p.duracion)}</div>
        <div class="field"><span class="label">¿Dónde entrenas?</span>${seg('lugar', [['gym', 'Gimnasio'], ['mancuernas', 'Casa con mancuernas'], ['corporal', 'Sin equipo']], p.lugar)}</div>
        <div class="field seg"><label><input type="checkbox" name="barra" ${p.barra ? 'checked' : ''}>Tengo barra de dominadas</label></div>
        <div class="field"><span class="label">Actividad fuera del gym</span>${seg('actividad', [['sedentaria', 'Sedentaria (oficina)'], ['ligera', 'Ligera (de pie, caminas)'], ['activa', 'Activa (trabajo físico)']], p.actividad)}</div>
        <div class="field"><span class="label">¿Molestias o lesiones? (marca las que apliquen)</span>
          <div class="seg">
            <label><input type="checkbox" name="lesiones" value="rodilla" ${les.includes('rodilla') ? 'checked' : ''}>Rodilla</label>
            <label><input type="checkbox" name="lesiones" value="espalda" ${les.includes('espalda') ? 'checked' : ''}>Espalda baja</label>
            <label><input type="checkbox" name="lesiones" value="hombro" ${les.includes('hombro') ? 'checked' : ''}>Hombro</label>
          </div>
        </div>
        <p id="form-error" class="err hidden"></p>
        <button class="btn" type="submit">${state.profile ? 'Actualizar mi plan' : 'Crear mi plan'}</button>
      </form>
      <p class="disclaimer">Esta app da recomendaciones generales y no sustituye a un médico, nutricionista o entrenador. Si tienes una condición médica, consulta antes de empezar.<br><br>Versión ${APP_VERSION}</p>`;
  }

  function readProfile(form) {
    const fd = new FormData(form);
    const num = (k) => { const v = parseFloat(String(fd.get(k) || '').replace(',', '.')); return isFinite(v) ? v : null; };
    return {
      nombre: (fd.get('nombre') || '').trim(),
      sexo: fd.get('sexo'), edad: num('edad'), altura: num('altura'), peso: num('peso'),
      cintura: num('cintura'), cuello: num('cuello'), cadera: num('cadera'),
      objetivo: fd.get('objetivo'), nivel: fd.get('nivel'),
      dias: Number(fd.get('dias')), duracion: Number(fd.get('duracion')),
      lugar: fd.get('lugar'), barra: fd.get('barra') === 'on',
      actividad: fd.get('actividad'), lesiones: fd.getAll('lesiones'),
    };
  }

  function validate(p) {
    if (!p.sexo) return 'Selecciona tu sexo (se usa para calcular tu metabolismo).';
    if (!p.edad || p.edad < 12 || p.edad > 100) return 'Introduce una edad entre 12 y 100 años.';
    if (!p.altura || p.altura < 120 || p.altura > 230) return 'Introduce tu altura en centímetros (por ejemplo 172).';
    if (!p.peso || p.peso < 30 || p.peso > 300) return 'Introduce tu peso en kilogramos (por ejemplo 75).';
    if (!p.objetivo) return 'Elige tu objetivo principal.';
    if (!p.nivel || !p.dias || !p.duracion || !p.lugar || !p.actividad) return 'Completa todas las opciones.';
    return null;
  }

  function onProfileSubmit(e) {
    e.preventDefault();
    const p = readProfile(e.target);
    const error = validate(p);
    const errEl = $('#form-error');
    if (error) { errEl.textContent = error; errEl.classList.remove('hidden'); errEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const old = state.profile;
    const planChanged = !old || ['objetivo', 'nivel', 'dias', 'duracion', 'lugar', 'barra'].some((k) => old[k] !== p[k]) || String(old.lesiones) !== String(p.lesiones);
    if (planChanged) { state.swaps = {}; state.done = {}; state.day = 0; state.cycle = { startTs: Date.now(), shift: 0 }; }
    state.profile = p;
    logWeight(p.peso, false);
    save();
    toast(old ? 'Plan actualizado' : '¡Tu plan está listo!');
    setTab('rutina');
  }

  // ---------- Ciclo de 4 semanas ----------
  // La semana avanza al completar tantas sesiones como días entrenas (así unas vacaciones no te hacen saltar semanas).
  function getCycle() {
    const c = state.cycle || (state.cycle = { startTs: Date.now(), shift: 0 });
    const perWeek = state.profile.dias;
    const sessions = state.history.filter((h) => h.ts && h.ts >= c.startTs).length;
    const idx = Math.floor(sessions / perWeek) + c.shift;
    return { idx, week: (idx % 4) + 1, block: Math.floor(idx / 4), doneThisWeek: sessions % perWeek, perWeek };
  }
  function jumpToWeek(idx) { state.cycle = { startTs: Date.now(), shift: idx }; state.done = {}; state.day = 0; save(); render(); }

  // ---------- Rutina ----------
  function renderRutina() {
    const p = state.profile;
    if (!p) { $('#tab-rutina').innerHTML = needProfile(); return; }
    const cycle = getCycle();
    const plan = generatePlan(p, state.swaps, cycle);
    const ph = plan.phase;
    const sessionsLeftBlock = (4 - cycle.week) * cycle.perWeek + (cycle.perWeek - cycle.doneThisWeek);
    if (state.day >= plan.days.length) state.day = 0;
    const day = plan.days[state.day];
    const done = state.done[state.day] || [];
    const wu = plan.warmup;

    $('#tab-rutina').innerHTML = `
      <div class="card hero">
        <h3>${p.nombre ? esc(p.nombre) + ', este' : 'Este'} es tu plan</h3>
        <p class="muted">${plan.split.name}</p>
        <div class="chips">
          <span class="chip">${plan.style.name}</span>
          <span class="chip">${LABELS.nivel[p.nivel]}</span>
          <span class="chip">${LABELS.lugar[p.lugar]}</span>
          <span class="chip">${p.duracion >= 75 ? '75+' : p.duracion} min</span>
        </div>
      </div>

      <div class="card cycle ${ph.deload ? 'deload' : ''}">
        <div class="cycle-top">
          <span class="muted small">Ciclo ${cycle.block + 1} · Semana ${cycle.week} de 4</span>
          <span class="tag ${ph.deload ? 'warn' : 'ok'}">${ph.name}</span>
        </div>
        <div class="weeks">${[1, 2, 3, 4].map((w) => `<span class="${w < cycle.week ? 'past' : w === cycle.week ? 'now' : ''}">S${w}</span>`).join('')}</div>
        <p class="small" style="margin-top:10px">${ph.desc}</p>
        <p class="muted small">Sesiones esta semana: <b>${cycle.doneThisWeek}/${cycle.perWeek}</b> · Ejercicios nuevos en <b>${sessionsLeftBlock}</b> ${sessionsLeftBlock === 1 ? 'sesión' : 'sesiones'}.</p>
        <div class="ex-actions">
          <button data-action="next-week">⏭ Pasar a semana ${cycle.week === 4 ? '1 (ciclo nuevo)' : cycle.week + 1}</button>
          <button data-action="next-block">🔀 Cambiar ejercicios ya</button>
        </div>
      </div>

      <div class="daytabs" role="tablist">
        ${plan.days.map((d, i) => `<button role="tab" data-day="${i}" class="${i === state.day ? 'active' : ''}" aria-selected="${i === state.day}">Día ${i + 1}<small>${d.weekday}</small></button>`).join('')}
      </div>

      <h2>${esc(day.name)} <span class="muted">· ${day.weekday}</span></h2>

      <div class="card">
        <details>
          <summary><strong>🔥 Calentamiento (8–10 min)</strong></summary>
          <p class="muted small" style="margin-top:8px">${wu.general}</p>
          <div class="wu-list">${wu[day.type].map(warmupItem).join('')}</div>
        </details>
      </div>

      ${day.exercises.map((e, i) => exerciseCard(e, i, done.includes(e.slot))).join('')}

      <button class="btn" data-action="complete">✅ Terminar sesión (${done.length}/${day.exercises.length} hechos)</button>

      ${plan.notes.length ? `<h2>Ajustes según tu perfil</h2><div class="card note"><ul>${plan.notes.map((n) => `<li>${n}</li>`).join('')}</ul></div>` : ''}

      <h2>Cardio</h2>
      <div class="card"><ul>${plan.cardio.items.map((x) => `<li>${x}</li>`).join('')}</ul><p class="muted small" style="margin-top:8px">${plan.cardio.modes}</p></div>

      <h2>Cómo progresar</h2>
      <div class="card"><ul>${plan.progression.map((x) => `<li>${x}</li>`).join('')}</ul></div>

      <h2>¿Por qué esta rutina?</h2>
      <div class="card">
        <p><b>${plan.style.name}.</b> ${plan.style.why}</p>
        <p>${plan.split.why}</p>
        <p class="muted small">Semana tipo: ${plan.days.map((d) => `<b>${d.weekday}</b> ${esc(d.name)}`).join(' · ')}. Los demás días son de descanso o cardio suave. Puedes mover los días, pero intenta no entrenar el mismo grupo muscular dos días seguidos.</p>
      </div>
      <p class="disclaimer">Fotos de ejercicios: <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noopener">free-exercise-db</a> (dominio público).</p>`;
  }

  // ---------- Imágenes de ejercicios ----------
  const PATTERN_ICON = { empuje_h: '🏋️', pecho_aisl: '🏋️', empuje_v: '🙌', tiron_h: '🚣', tiron_v: '🧗', sentadilla: '🦵', cuad_aisl: '🦵', femoral: '🦵', bisagra: '🍑', zancada: '🚶', gemelos: '🦶', hombro_lat: '💪', hombro_post: '💪', biceps: '💪', triceps: '💪', core: '🧘', metabolico: '🔥', acarreo: '🧳' };
  function exerciseMedia(x, pattern) {
    if (x.img) {
      return `<div class="ex-media" data-action="media" role="img" aria-label="${esc(x.n)}: posición inicial y final. Toca para pausar.">
          <img src="img/ex/${x.id}-0.webp" alt="" loading="lazy" decoding="async" width="560" height="374">
          <img class="b" src="img/ex/${x.id}-1.webp" alt="" loading="lazy" decoding="async" width="560" height="374">
          <span class="media-tag"><i class="d0"></i>Inicio<i class="d1"></i>Final</span>
        </div>`;
    }
    if (window.FIGURES && FIGURES.has(x.id)) {
      return `<div class="ex-media fig" data-action="media" role="img" aria-label="${esc(x.n)}: ${esc(FIGURES.label(x.id))}. Toca para pausar.">
          ${FIGURES.render(x.id)}
          <span class="media-tag">${esc(FIGURES.label(x.id))}</span>
        </div>`;
    }
    return `<div class="ex-media ph"><span class="ph-ic" aria-hidden="true">${PATTERN_ICON[pattern] || '🏋️'}</span><span class="media-tag">Toca ▶ Video para ver la técnica</span></div>`;
  }
  // Calentamiento: cada movimiento con su foto o animación
  const EX_BY_ID = {};
  Object.values(window.EXERCISES || {}).flat().forEach((e) => { EX_BY_ID[e.id] = e; });
  function warmupItem(w) {
    const x = w.id && (EX_BY_ID[w.id] || (window.FIGURES && FIGURES.has(w.id) ? { id: w.id, n: w.n } : null));
    const media = x ? exerciseMedia(x, '') : `<div class="ex-media ph"><span class="ph-ic" aria-hidden="true">🏋️</span></div>`;
    return `<div class="wu-item">${media}
        <div class="wu-text"><strong>${esc(w.n)}</strong><span class="muted small">${esc(w.d)}</span>
          ${x ? `<a class="wu-video" href="${videoUrl({ n: w.n })}" target="_blank" rel="noopener">▶ Video</a>` : ''}</div>
      </div>`;
  }
  const videoUrl = (x) => `https://www.youtube.com/results?search_query=${encodeURIComponent(x.n + ' técnica correcta')}`;

  function exerciseCard(e, i, isDone) {
    const x = e.ex;
    const load = state.loads[x.id] ?? '';
    const showLoad = !['corporal'].includes(x.eq) && e.pattern !== 'metabolico';
    return `
      <div class="ex ${isDone ? 'done' : ''} ${e.group && e.group.endsWith('1') ? 'ss-first' : ''} ${e.group && e.group.endsWith('2') ? 'ss-second' : ''}">
        <div class="ex-head">
          <div class="ex-num">${i + 1}</div>
          <div>
            ${e.role === 'principal' ? '<span class="badge star">⭐ Ejercicio principal</span>' : ''}${e.group ? `<span class="badge ss">Superserie ${e.group}</span>` : ''}
            <div class="ex-name">${esc(x.n)}</div>
            <div class="mchips">${x.m.split(', ').map((m) => `<span class="mchip">${esc(m.charAt(0).toUpperCase() + m.slice(1))}</span>`).join('')}</div>
          </div>
          <label class="check" aria-label="Marcar como hecho"><input type="checkbox" data-action="done" data-slot="${e.slot}" ${isDone ? 'checked' : ''}></label>
        </div>
        ${exerciseMedia(x, e.pattern)}
        <div class="scheme">
          <span><b>${e.sets}</b> ${e.unit}</span>
          <span>${x.time || e.pattern === 'metabolico' ? `<b>${e.reps}</b>` : e.reps.endsWith(' por lado') ? `<b>${e.reps.replace(' por lado', '')}</b> reps por lado` : `<b>${e.reps}</b> reps`}</span>
          ${e.rest === '—' ? '' : e.rest.startsWith('sin descanso') ? `<span><b>Sin descanso</b> → pasa a ${e.group.replace('1', '2')}</span>` : `<span>Descanso <b>${e.rest}</b></span>`}
          ${e.rir != null ? `<span>RIR <b>${e.rir}</b></span>` : ''}
        </div>
        ${showLoad ? `<div class="load"><label for="load-${x.id}">Peso usado (kg)</label><input id="load-${x.id}" type="number" inputmode="decimal" step="0.5" min="0" data-action="load" data-id="${x.id}" value="${esc(load)}" placeholder="—"></div>` : ''}
        <details>
          <summary>Cómo hacerlo</summary>
          <ol>${x.how.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
          <p class="err">⚠️ <b>Error común:</b> ${esc(x.err)}</p>
        </details>
        <div class="ex-actions">
          <button data-action="swap" data-slot="${e.slot}" ${e.alternatives < 2 ? 'disabled' : ''}>🔄 Cambiar</button>
          <a class="btn-link" href="${videoUrl(x)}" target="_blank" rel="noopener">▶ Video</a>
          <button data-action="timer" data-sec="${e.restSec}">⏱ Descanso</button>
        </div>
      </div>`;
  }

  // ---------- Temporizador de descanso ----------
  let timerEnd = 0, timerInt = null;
  function startTimer(sec) {
    timerEnd = Date.now() + sec * 1000;
    $('#timer').classList.remove('hidden', 'finished');
    $('#timer-label').textContent = 'Descanso';
    clearInterval(timerInt);
    tick();
    timerInt = setInterval(tick, 250);
  }
  function tick() {
    const left = Math.max(0, Math.round((timerEnd - Date.now()) / 1000));
    $('#timer-time').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    if (left <= 0) {
      clearInterval(timerInt);
      $('#timer-label').textContent = '¡Siguiente serie!';
      $('#timer').classList.add('finished');
      if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
      beep();
      setTimeout(() => { if (Date.now() >= timerEnd) $('#timer').classList.add('hidden'); }, 4000);
    }
  }
  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.25].forEach((t) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.2, ctx.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.2);
        o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.2);
      });
    } catch { /* sin audio */ }
  }

  // ---------- Nutrición ----------
  function renderNutricion() {
    const p = state.profile;
    if (!p) { $('#tab-nutricion').innerHTML = needProfile(); return; }
    const n = nutrition(p);
    const pinPos = Math.min(100, Math.max(0, ((n.bmi - 15) / (40 - 15)) * 100));
    const pct = (g, kcal) => Math.round((g * kcal / n.target) * 100);
    const adjText = n.adj < 0 ? `un déficit del ${Math.round(-n.adj * 100)}%` : n.adj > 0 ? `un superávit del ${Math.round(n.adj * 100)}%` : 'mantenimiento';

    $('#tab-nutricion').innerHTML = `
      ${n.warnings.length ? `<div class="card note"><ul>${n.warnings.map((w) => `<li>${w}</li>`).join('')}</ul></div>` : ''}

      <div class="stats">
        <div class="stat big">
          <div class="k">Calorías diarias objetivo</div>
          <div class="v">${fmt(Math.round(n.target / 10) * 10)} <small>kcal</small></div>
          <p class="muted small" style="margin:4px 0 0">Tu gasto estimado es ${fmt(Math.round(n.tdee / 10) * 10)} kcal; aplicamos ${adjText} para ${LABELS.objetivo[p.objetivo].toLowerCase()}. Ritmo esperado: ${n.weeklyChange}.</p>
        </div>
      </div>

      <div class="card">
        <h3>Macronutrientes al día</h3>
        <div class="macros">
          <div class="macro p"><div class="v">${fmt(n.protein)} g</div><div class="k">Proteína · ${pct(n.protein, 4)}%</div></div>
          <div class="macro c"><div class="v">${fmt(n.carbs)} g</div><div class="k">Carbohidratos · ${pct(n.carbs, 4)}%</div></div>
          <div class="macro f"><div class="v">${fmt(n.fat)} g</div><div class="k">Grasas · ${pct(n.fat, 9)}%</div></div>
        </div>
        <p class="muted small" style="margin-top:12px">Proteína: ${n.protPerKg} g por kg${n.refWeight !== p.peso ? ` de tu peso de referencia (${fmt(n.refWeight, 1)} kg, el correspondiente a un IMC de 25)` : ' de peso corporal'}. Repártela en 3–5 comidas de 25–40 g.</p>
        <details class="opt" style="margin:8px 0 0">
          <summary>Ejemplos de alimentos</summary>
          <ul class="small">
            <li><b>Proteína:</b> pollo, pavo, huevos, atún, pescado, carne magra, yogur griego, queso fresco, lentejas, frijoles, tofu, proteína en polvo.</li>
            <li><b>Carbohidratos:</b> arroz, avena, papa, camote/batata, pasta, pan integral, arepa, tortilla, frutas, legumbres.</li>
            <li><b>Grasas:</b> aguacate, aceite de oliva, frutos secos, mantequilla de maní, semillas, yema de huevo.</li>
            <li><b>Siempre:</b> verduras en 2 comidas al día como mínimo (fibra y saciedad).</li>
          </ul>
        </details>
      </div>

      <div class="stats">
        <div class="stat"><div class="k">Agua al día</div><div class="v">${fmt(n.water / 1000, 1)} <small>L</small></div><div class="k">Más si hace calor o sudas mucho</div></div>
        <div class="stat"><div class="k">Metabolismo basal</div><div class="v">${fmt(Math.round(n.bmr))} <small>kcal</small></div><div class="k">Lo que gastas en reposo</div></div>
      </div>

      <div class="card">
        <h3>Índice de masa corporal (IMC)</h3>
        <div class="v" style="font-size:28px;font-weight:800">${fmt(n.bmi, 1)} <span class="tag ${n.cat.cls}">${n.cat.label}</span></div>
        <div class="bmi-bar"><div class="pin" style="left:${pinPos}%"></div></div>
        <div class="bmi-scale"><span>15</span><span>18,5</span><span>25</span><span>30</span><span>35</span><span>40</span></div>
        <p class="muted small" style="margin-top:10px">Para tu altura (${fmt(p.altura)} cm), el rango de peso "normal" según el IMC es <b>${fmt(n.healthyMin, 1)} – ${fmt(n.healthyMax, 1)} kg</b>. Ojo: el IMC no distingue músculo de grasa; si entrenas fuerza desde hace tiempo, puede darte "sobrepeso" estando en forma. Por eso conviene mirar también la cintura.</p>
      </div>

      ${n.bf || n.whtr ? `<div class="stats">
        ${n.bf ? `<div class="stat"><div class="k">Grasa corporal estimada</div><div class="v">${fmt(n.bf.value, 1)} <small>%</small></div><span class="tag ${n.bf.label === 'Elevado' ? 'bad' : 'ok'}">${n.bf.label}</span></div>` : ''}
        ${n.whtr ? `<div class="stat"><div class="k">Cintura / altura</div><div class="v">${fmt(n.whtr, 2)}</div><span class="tag ${n.whtr < 0.5 ? 'ok' : n.whtr < 0.6 ? 'warn' : 'bad'}">${n.whtr < 0.5 ? 'Saludable' : n.whtr < 0.6 ? 'Riesgo aumentado' : 'Riesgo alto'}</span></div>` : ''}
      </div>
      <p class="muted small">La grasa corporal se estima con el método de la Marina de EE. UU. (margen de error de ±3–4%). Un índice cintura/altura por debajo de 0,5 se asocia a menor riesgo cardiovascular.</p>`
      : `<div class="card"><p class="muted small">💡 Añade tu cintura y cuello en el perfil para estimar tu % de grasa corporal y tu índice cintura/altura, que son mejores indicadores que el IMC.</p><button class="btn secondary" data-goto="perfil">Añadir medidas</button></div>`}

      <div class="card">
        <h3>Cómo se calcula</h3>
        <ul class="small muted">
          <li>Metabolismo basal con la fórmula de Mifflin-St Jeor, la más precisa para la población general.</li>
          <li>Gasto total = basal × ${fmt(n.factor, 2)} (según tu actividad diaria y ${p.dias} días de entrenamiento).</li>
          <li>Son estimaciones: pésate 2–3 veces por semana en ayunas. Si en 2–3 semanas tu peso no va en la dirección esperada, ajusta ±150–200 kcal.</li>
        </ul>
      </div>
      <p class="disclaimer">Si tienes diabetes, enfermedad renal, estás embarazada o tienes antecedentes de trastornos alimentarios, consulta con un profesional antes de seguir un plan de calorías.</p>`;
  }

  // ---------- Progreso ----------
  function logWeight(kg, notify = true) {
    if (!kg) return;
    const d = today();
    const existing = state.weights.find((w) => w.date === d);
    if (existing) existing.kg = kg; else state.weights.push({ date: d, kg });
    state.weights.sort((a, b) => a.date.localeCompare(b.date));
    if (state.profile) state.profile.peso = kg;
    save();
    if (notify) toast('Peso registrado. Tus calorías se han recalculado.');
  }

  function renderProgreso() {
    const w = state.weights;
    const first = w[0], last = w[w.length - 1];
    const diff = first && last ? last.kg - first.kg : 0;
    const since = (days) => state.history.filter((h) => (Date.now() - new Date(h.date + 'T12:00:00')) / 86400000 <= days).length;
    const perWeek = state.profile ? state.profile.dias : 0;

    $('#tab-progreso').innerHTML = `
      <div class="card">
        <h3>Registrar peso de hoy</h3>
        <form id="weight-form" class="inline">
          <input type="number" inputmode="decimal" step="0.1" min="30" max="300" name="kg" placeholder="kg" value="${last ? last.kg : ''}" required aria-label="Peso en kg">
          <button class="btn" type="submit">Guardar</button>
        </form>
        <p class="muted small" style="margin-top:8px">Pésate en ayunas, después de ir al baño. Fíjate en la tendencia de varias semanas, no en un día suelto: el peso varía 1–2 kg por agua y comida.</p>
      </div>

      <div class="stats">
        <div class="stat"><div class="k">Sesiones (7 días)</div><div class="v">${since(7)}<small> / ${perWeek}</small></div></div>
        <div class="stat"><div class="k">Sesiones (30 días)</div><div class="v">${since(30)}</div></div>
        <div class="stat"><div class="k">Peso actual</div><div class="v">${last ? fmt(last.kg, 1) : '—'} <small>kg</small></div></div>
        <div class="stat"><div class="k">Cambio total</div><div class="v ${diff > 0 ? 'up' : diff < 0 ? 'down' : ''}">${w.length > 1 ? (diff > 0 ? '+' : '') + fmt(diff, 1) : '—'} <small>kg</small></div></div>
      </div>

      <h2>Historial de peso</h2>
      <div class="card">${w.length ? `<ul class="list">${[...w].reverse().slice(0, 20).map((x, i, arr) => {
        const prev = arr[i + 1]; const d = prev ? x.kg - prev.kg : null;
        return `<li><span>${fmtDate(x.date)}</span><span>${fmt(x.kg, 1)} kg ${d != null && d !== 0 ? `<small class="${d > 0 ? 'up' : 'down'}">(${d > 0 ? '+' : ''}${fmt(d, 1)})</small>` : ''}</span></li>`;
      }).join('')}</ul>` : '<p class="muted">Aún no hay registros.</p>'}</div>

      <h2>Sesiones completadas</h2>
      <div class="card">${state.history.length ? `<ul class="list">${[...state.history].reverse().slice(0, 15).map((h) => `<li><span>${fmtDate(h.date)}</span><span class="muted">${esc(h.name)} · ${h.done}/${h.total}${h.week ? ` · C${h.block + 1}S${h.week}` : ''}</span></li>`).join('')}</ul>` : '<p class="muted">Cuando termines tu primera sesión aparecerá aquí.</p>'}</div>

      <h2>Tus datos</h2>
      <div class="card">
        <p class="muted small">Todo se guarda solo en este teléfono. Haz una copia de seguridad de vez en cuando.</p>
        <button class="btn secondary" data-action="export">⬇️ Exportar copia de seguridad</button>
        <label class="btn secondary" style="text-align:center">⬆️ Importar copia<input type="file" accept="application/json" data-action="import" hidden></label>
        <button class="btn danger" data-action="reset">Borrar todos mis datos</button>
      </div>`;
  }

  // ---------- Eventos ----------
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab],[data-goto],[data-day],[data-action]');
    if (!t) return;
    if (t.dataset.tab) return setTab(t.dataset.tab);
    if (t.dataset.goto) return setTab(t.dataset.goto);
    if (t.dataset.day != null) { state.day = Number(t.dataset.day); save(); render(); return; }
    const a = t.dataset.action;
    if (a === 'swap') {
      const k = `${getCycle().block}:${state.day}-${t.dataset.slot}`;
      state.swaps[k] = (state.swaps[k] || 0) + 1; save(); render();
    } else if (a === 'media') t.classList.toggle('paused'); // fotos y animaciones se pausan con la clase
    else if (a === 'timer') startTimer(Number(t.dataset.sec));
    else if (a === 'timer-add') { timerEnd = Math.max(timerEnd, Date.now()) + 15000; $('#timer').classList.remove('finished'); clearInterval(timerInt); timerInt = setInterval(tick, 250); tick(); }
    else if (a === 'timer-stop') { clearInterval(timerInt); $('#timer').classList.add('hidden'); }
    else if (a === 'complete') {
      const before = getCycle();
      const plan = generatePlan(state.profile, state.swaps, before);
      const day = plan.days[state.day];
      const done = (state.done[state.day] || []).length;
      if (done === 0 && !confirm('No has marcado ningún ejercicio. ¿Registrar la sesión igualmente?')) return;
      state.history.push({ date: today(), ts: Date.now(), name: day.name, done, total: day.exercises.length, week: before.week, block: before.block });
      state.done[state.day] = [];
      state.day = (state.day + 1) % plan.days.length;
      save();
      const after = getCycle();
      if (after.block !== before.block) toast(`🎉 ¡Ciclo ${before.block + 1} completado! Tus ejercicios han cambiado.`);
      else if (after.week !== before.week) toast(`✅ ¡Semana ${before.week} completada! Empieza: ${generatePlan(state.profile, state.swaps, after).phase.name}`);
      else toast('¡Sesión registrada! Buen trabajo 💪');
      render(); window.scrollTo(0, 0);
    } else if (a === 'next-week') {
      const c = getCycle();
      if (confirm(c.week === 4 ? '¿Empezar un ciclo nuevo? Cambiarán los ejercicios.' : `¿Pasar a la semana ${c.week + 1} sin completar las sesiones de esta?`)) jumpToWeek(c.idx + 1);
    } else if (a === 'next-block') {
      const c = getCycle();
      if (confirm('¿Empezar un ciclo nuevo ahora? Cambiarán los ejercicios y volverás a la semana 1.')) { jumpToWeek((c.block + 1) * 4); toast('🔀 Ejercicios nuevos. ¡A por ello!'); }
    } else if (a === 'export') {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = Object.assign(document.createElement('a'), { href: url, download: `mi-rutina-${today()}.json` });
      link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else if (a === 'reset') {
      if (confirm('¿Seguro? Se borrará tu perfil, historial y pesos. No se puede deshacer.')) {
        localStorage.removeItem(KEY); state = defaults(); setTab('perfil');
      }
    }
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.action === 'done') {
      const slot = Number(t.dataset.slot);
      const arr = new Set(state.done[state.day] || []);
      t.checked ? arr.add(slot) : arr.delete(slot);
      state.done[state.day] = [...arr]; save(); render();
    } else if (t.dataset.action === 'load') {
      const v = parseFloat(t.value);
      if (isFinite(v) && v >= 0) state.loads[t.dataset.id] = v; else delete state.loads[t.dataset.id];
      save();
    } else if (t.dataset.action === 'import' && t.files[0]) {
      t.files[0].text().then((txt) => {
        const data = JSON.parse(txt);
        if (!data || typeof data !== 'object' || !('profile' in data)) throw new Error();
        state = Object.assign(defaults(), data); save(); toast('Copia importada'); setTab('rutina');
      }).catch(() => toast('El archivo no es una copia válida'));
    }
  });

  document.addEventListener('submit', (e) => {
    if (e.target.id === 'profile-form') onProfileSubmit(e);
    else if (e.target.id === 'weight-form') {
      e.preventDefault();
      const kg = parseFloat(String(new FormData(e.target).get('kg')).replace(',', '.'));
      if (!(kg >= 30 && kg <= 300)) return toast('Introduce un peso válido');
      logWeight(kg); render();
    }
  });

  setTab(state.profile ? state.tab : 'perfil');
})();
