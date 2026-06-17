/* ============================================================
   STATE
   ============================================================ */
const state = {
  index: 0,                // exercise currently shown
  placements: {},          // itemId -> category name | null (null = in tray)
  selectedId: null,        // chip currently selected via click/keyboard
  submitted: false,        // has the current exercise been checked?
  tally: []                // { correct, total } per finished exercise
};

const cardEl   = document.getElementById('quizCard');
const dotsEl   = document.getElementById('dots');
const counterEl = document.getElementById('counter');

/* ============================================================
   HELPERS
   ============================================================ */
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function currentExercise() {
  return quizData[state.index];
}

function startExercise(index) {
  state.index = index;
  state.submitted = false;
  state.selectedId = null;
  state.placements = {};
  currentExercise().items.forEach(it => { state.placements[it.id] = null; });
  state.order = shuffle(currentExercise().items.map(it => it.id));
  render();
}

/* ============================================================
   RENDER — progress dots + footer counter
   ============================================================ */
function renderDots() {
  dotsEl.innerHTML = quizData.map((_, i) => {
    let cls = 'dot';
    if (i === state.index) cls += ' is-active';
    else if (i < state.index) cls += ' is-done';
    return `<span class="${cls}"></span>`;
  }).join('');
}

function renderCounter() {
  counterEl.textContent = quizData.length > 1
    ? `Soal ${state.index + 1} dari ${quizData.length}`
    : 'Kuis Klasifikasi';
}

/* ============================================================
   RENDER — main exercise screen
   ============================================================ */
function render() {
  renderDots();
  renderCounter();

  const ex = currentExercise();
  const unplacedIds = state.order.filter(id => !state.placements[id]);

  const trayHtml = unplacedIds.length
    ? unplacedIds.map(id => chipHtml(ex.items.find(i => i.id === id))).join('')
    : `<span class="tray-empty">Semua akun sudah ditempatkan. Klik tombol di bawah untuk memeriksa.</span>`;

  const bucketsHtml = ex.categories.map(cat => {
    const placedIds = ex.items.filter(it => state.placements[it.id] === cat).map(it => it.id);
    const itemsHtml = placedIds.map(id => chipHtml(ex.items.find(i => i.id === id))).join('');
    const clickable = state.selectedId && !state.submitted ? ' is-clickable' : '';
    return `
      <div class="bucket${clickable}" data-zone="${escapeAttr(cat)}" tabindex="0" role="button" aria-label="Tempatkan di kategori ${escapeAttr(cat)}">
        <div class="bucket-head">${cat}</div>
        <div class="bucket-items">${itemsHtml}</div>
      </div>`;
  }).join('');

  const allPlaced = unplacedIds.length === 0;
  const isLast = state.index === quizData.length - 1;

  let actionsHtml;
  if (!state.submitted) {
    actionsHtml = `
      <div class="actions">
        <span></span>
        <button class="btn btn-primary" id="submitBtn" ${allPlaced ? '' : 'disabled'}>
          Periksa Jawaban
        </button>
      </div>`;
  } else {
    const result = state.tally[state.tally.length - 1];
    const good = result.correct === result.total;
    actionsHtml = `
      <div class="actions">
        <span class="score-pill ${good ? 'is-good' : 'is-mixed'}">${result.correct} / ${result.total} benar</span>
        <button class="btn btn-primary" id="nextBtn">
          ${isLast ? 'Lihat Hasil Akhir' : 'Lanjut ke Soal Berikutnya'}
        </button>
      </div>`;
  }

  cardEl.innerHTML = `
    <p class="q-label">${ex.title}</p>
    <h1 class="q-headline">${ex.prompt}</h1>
    <p class="q-hint">Klik sebuah akun lalu klik kategori tujuannya — atau seret langsung akunnya ke kotak yang sesuai.</p>

    <p class="tray-label">Belum ditempatkan</p>
    <div class="tray" data-zone="__tray__">${trayHtml}</div>

    <div class="buckets">${bucketsHtml}</div>

    ${actionsHtml}
  `;
}

function chipHtml(item) {
  let cls = 'chip';
  if (item.id === state.selectedId) cls += ' is-selected';
  if (state.submitted) {
    cls += (state.placements[item.id] === item.category) ? ' is-correct' : ' is-wrong';
    cls += ' is-locked';
  }
  const draggable = state.submitted ? 'false' : 'true';
  return `
    <span class="${cls}" data-id="${item.id}" draggable="${draggable}" tabindex="0" role="button" aria-label="${escapeAttr(item.label)}">
      <span class="chip-dot"></span>${item.label}
    </span>`;
}

function escapeAttr(str) {
  return String(str).replace(/"/g, '&quot;');
}

/* ============================================================
   ACTIONS
   ============================================================ */
function placeItem(itemId, category) {
  if (state.submitted) return;
  state.placements[itemId] = category;
  state.selectedId = null;
  render();
}

function unplaceItem(itemId) {
  if (state.submitted) return;
  state.placements[itemId] = null;
  state.selectedId = null;
  render();
}

function toggleSelect(itemId) {
  if (state.submitted) return;
  state.selectedId = (state.selectedId === itemId) ? null : itemId;
  render();
}

function submitExercise() {
  const ex = currentExercise();
  let correct = 0;
  ex.items.forEach(it => { if (state.placements[it.id] === it.category) correct++; });
  state.tally.push({ correct, total: ex.items.length });
  state.submitted = true;
  state.selectedId = null;
  render();
}

function goNext() {
  if (state.index < quizData.length - 1) {
    startExercise(state.index + 1);
  } else {
    renderResults();
  }
}

function restartQuiz() {
  state.tally = [];
  startExercise(0);
}

function renderResults() {
  dotsEl.innerHTML = '';
  counterEl.textContent = 'Hasil Akhir';

  const totalCorrect = state.tally.reduce((s, t) => s + t.correct, 0);
  const totalItems   = state.tally.reduce((s, t) => s + t.total, 0);
  const pct = Math.round((totalCorrect / totalItems) * 100);

  let note;
  if (pct === 100) note = 'Semua akun masuk kategori yang tepat. Mantap!';
  else if (pct >= 70) note = 'Sudah cukup kuat — coba periksa lagi akun yang masih meleset.';
  else note = 'Masih ada beberapa akun yang salah kategori. Yuk coba lagi.';

  cardEl.innerHTML = `
    <div class="results">
      <p class="q-label">Hasil</p>
      <p class="results-figure">${totalCorrect}<span>/${totalItems}</span></p>
      <p class="results-note">${note}</p>
      <div class="actions">
        <button class="btn btn-ghost" id="restartBtn">Coba Lagi</button>
      </div>
    </div>
  `;
}

/* ============================================================
   EVENT DELEGATION (attached once — survives re-renders)
   ============================================================ */
cardEl.addEventListener('click', (e) => {
  const submitBtn = e.target.closest('#submitBtn');
  if (submitBtn) return submitExercise();

  const nextBtn = e.target.closest('#nextBtn');
  if (nextBtn) return goNext();

  const restartBtn = e.target.closest('#restartBtn');
  if (restartBtn) return restartQuiz();

  const chip = e.target.closest('.chip');
  if (chip && !state.submitted) {
    const id = chip.dataset.id;
    const isPlaced = !!state.placements[id];
    if (isPlaced) return unplaceItem(id);
    return toggleSelect(id);
  }

  const zone = e.target.closest('[data-zone]');
  if (zone && state.selectedId && !state.submitted) {
    const target = zone.dataset.zone;
    if (target === '__tray__') return unplaceItem(state.selectedId);
    return placeItem(state.selectedId, target);
  }
});

cardEl.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const target = e.target.closest('.chip, [data-zone]');
  if (!target) return;
  e.preventDefault();
  target.click();
});

cardEl.addEventListener('dragstart', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip || state.submitted) return;
  e.dataTransfer.setData('text/plain', chip.dataset.id);
  chip.classList.add('is-dragging');
});

cardEl.addEventListener('dragend', (e) => {
  const chip = e.target.closest('.chip');
  if (chip) chip.classList.remove('is-dragging');
});

cardEl.addEventListener('dragover', (e) => {
  const zone = e.target.closest('[data-zone]');
  if (!zone) return;
  e.preventDefault();
  zone.classList.add('is-dragover');
});

cardEl.addEventListener('dragleave', (e) => {
  const zone = e.target.closest('[data-zone]');
  if (zone) zone.classList.remove('is-dragover');
});

cardEl.addEventListener('drop', (e) => {
  const zone = e.target.closest('[data-zone]');
  if (!zone || state.submitted) return;
  e.preventDefault();
  zone.classList.remove('is-dragover');
  const id = e.dataTransfer.getData('text/plain');
  if (!id) return;
  const target = zone.dataset.zone;
  if (target === '__tray__') unplaceItem(id);
  else placeItem(id, target);
});

/* ============================================================
   INIT
   ============================================================ */
startExercise(0);
