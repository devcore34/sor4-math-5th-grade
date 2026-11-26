import {
  generateFullVariant,
  generateTaskById,
  checkTaskById,
} from './data/sor4Generator.js';
import { renderTaskSVG, getTaskStatementHTML } from './ui/diagrams.js';
import { NotebookCanvas } from './ui/teacherBoard.js';

// =====================================================
// Состояние приложения
// =====================================================
const state = {
  activeTab: 'exam', // 'exam' | 'trainer' | 'board'
  theme: localStorage.getItem('sor4-theme') || 'light',

  // Вариант СОР-4
  variant: generateFullVariant(),
  examInputs: {},
  examResults: {},

  // Тренажёр по номерам
  trainerTaskId: 1,
  trainerTask: null,
  trainerInput: null,
  trainerResult: null,
  trainerStreak: 0,
  trainerSolved: 0,

  // Доска учителя
  boardTaskId: 1,
  diagramDrawEnabled: false,
  showT5Template: true,
  lastActiveCanvas: 'notebook', // 'notebook' | 'diagram' — чтобы Undo отменял там, где только что рисовали
};

state.trainerTask = generateTaskById(1);
initExamInputs();
resetTrainerInput();

function createEmptyInput(taskId) {
  if (taskId === 1) {
    return { relation: '', reason: '', eachArea: '' };
  }
  if (taskId === 5) {
    return {
      top: new Set(),
      front: new Set(),
      side: new Set(),
      mobileView: 'all',
    };
  }
  return '';
}

function initExamInputs() {
  state.examInputs = {};
  state.examResults = {};
  for (const t of state.variant.tasks) {
    state.examInputs[t.id] = createEmptyInput(t.id);
  }
}

function resetTrainerInput() {
  state.trainerInput = createEmptyInput(state.trainerTaskId);
  state.trainerResult = null;
}

// =====================================================
// Тема (светлая / тёмная)
// =====================================================
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
}
applyTheme();

document.getElementById('themeToggle').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('sor4-theme', state.theme);
  applyTheme();
});

// =====================================================
// Переключение вкладок
// =====================================================
const tabButtons = document.querySelectorAll('.tab-btn');
function switchTab(tabName) {
  state.activeTab = tabName;
  tabButtons.forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `view-${tabName}`);
  });

  if (tabName === 'board') {
    renderBoardSidebar();
    requestAnimationFrame(() => {
      notebookBoard?.resize();
      diagramOverlay?.resize();
    });
  }
}

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

function openTaskOnBoard(taskId, customTask = null) {
  if (customTask) {
    const idx = state.variant.tasks.findIndex((t) => t.id === taskId);
    if (idx !== -1) {
      state.variant.tasks[idx] = customTask;
      state.examInputs[taskId] = createEmptyInput(taskId);
      delete state.examResults[taskId];
      renderExam();
    }
  }
  state.boardTaskId = taskId;
  switchTab('board');
}

// =====================================================
// Универсальный рендер карточки задачи (для СОР-4 и Тренажёра)
// БЕЗ показа готового решения (только автопроверка!)
// =====================================================
function buildTaskCardHTML(task, input, result, mode) {
  const cardStatus = result
    ? result.isFull
      ? 'status-ok'
      : 'status-err'
    : '';

  const pointsText = `${task.points} ${task.points === 4 ? 'балла' : 'баллов'}`;
  const isT5 = task.id === 5;

  return `
    <article class="task-card ${cardStatus}" data-card-mode="${mode}" data-task-id="${task.id}">
      <div class="task-head">
        <div class="task-head-left">
          <span class="task-num-badge">Задание ${task.id}</span>
          <span class="task-points">${pointsText}</span>
        </div>
        <div class="task-head-right">
          <button class="btn btn-board-link" data-action="to-board" data-task-id="${task.id}" data-mode="${mode}">
            🧑‍🏫 На доску
          </button>
          ${
            mode === 'trainer'
              ? `<button class="btn btn-xs btn-secondary" data-action="trainer-next">🎲 Новая задача</button>`
              : ''
          }
        </div>
      </div>

      <div class="task-body ${isT5 ? 'task-body-stack' : ''}">
        <div class="task-statement">
          ${getTaskStatementHTML(task)}
        </div>
        <div class="task-diagram">
          ${renderTaskSVG(task)}
        </div>
      </div>

      <div class="answer-box">
        ${renderAnswerControlsHTML(task, input, result, mode)}
        <div class="answer-row">
          <button class="btn btn-primary btn-xs" data-action="check-one" data-task-id="${task.id}" data-mode="${mode}">
            ✅ Проверить
          </button>
          ${renderFeedbackHTML(result)}
        </div>
      </div>
    </article>
  `;
}

function renderFeedbackHTML(result) {
  if (!result) return '';
  if (result.isFull) {
    return `<span class="feedback-pill feedback-ok">✅ Верно! (+${result.earned} из ${result.max} б.)</span>`;
  }
  if (result.earned > 0) {
    return `<span class="feedback-pill feedback-part">⚠️ Частично верно: ${result.earned} из ${result.max} б. Проверь ещё раз!</span>`;
  }
  return `<span class="feedback-pill feedback-err">❌ Неверно (0 из ${result.max} б.). Попробуй ещё раз!</span>`;
}

function renderAnswerControlsHTML(task, input, result, mode) {
  if (task.id === 1) {
    return `
      <div>
        <div class="answer-label" style="margin-bottom:6px">1) Сравните площади S₁, S₂ и S₃:</div>
        <div class="choice-group">
          ${task.compareOptions
            .map(
              (opt) => `
            <button type="button" class="choice-btn ${input.relation === opt.id ? 'selected' : ''}"
              data-action="t1-rel" data-val="${opt.id}" data-mode="${mode}">
              ${opt.label}
            </button>`
            )
            .join('')}
        </div>
      </div>

      <div>
        <div class="answer-label" style="margin-bottom:6px">2) Выберите верное обоснование:</div>
        <div class="reason-group">
          ${task.reasonOptions
            .map(
              (opt) => `
            <button type="button" class="choice-btn ${input.reason === opt.id ? 'selected' : ''}"
              data-action="t1-reason" data-val="${opt.id}" data-mode="${mode}">
              ${opt.label}
            </button>`
            )
            .join('')}
        </div>
      </div>

      <div class="answer-row">
        <label class="answer-label" for="inp-${mode}-1">3) Площадь каждого треугольника (S₁ = S₂ = S₃):</label>
        <input id="inp-${mode}-1" class="num-input" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off"
          placeholder="число" value="${escapeAttr(input.eachArea)}"
          data-action="num-input" data-task-id="1" data-mode="${mode}" />
        <span class="unit-label">см²</span>
      </div>
    `;
  }

  if (task.id === 2 || task.id === 3 || task.id === 4) {
    const labelMap = {
      2: 'Ответ: S(△DAP) =',
      3: 'Ответ: S(△BDP) =',
      4: 'Ответ: S(△AEF) =',
    };
    return `
      <div class="answer-row">
        <label class="answer-label" for="inp-${mode}-${task.id}">${labelMap[task.id]}</label>
        <input id="inp-${mode}-${task.id}" class="num-input" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off"
          placeholder="число" value="${escapeAttr(input)}"
          data-action="num-input" data-task-id="${task.id}" data-mode="${mode}" />
        <span class="unit-label">см²</span>
      </div>
    `;
  }

  if (task.id === 5) {
    const mv = input.mobileView || 'all';
    const viewsMeta = [
      { key: 'top', title: '⬇ Вид сверху' },
      { key: 'front', title: '↗ Вид спереди' },
      { key: 'side', title: '↖ Вид сбоку' },
    ];
    const modeClass = mv === 'all' ? '' : `mobile-single-${mv}`;

    return `
      <div class="t5-layout">
        <div class="t5-mobile-tabs">
          <button type="button" class="t5-mtab ${mv === 'all' ? 'active' : ''}" data-action="t5-mview" data-val="all" data-mode="${mode}">Все 3</button>
          <button type="button" class="t5-mtab ${mv === 'top' ? 'active' : ''}" data-action="t5-mview" data-val="top" data-mode="${mode}">Сверху</button>
          <button type="button" class="t5-mtab ${mv === 'front' ? 'active' : ''}" data-action="t5-mview" data-val="front" data-mode="${mode}">Спереди</button>
          <button type="button" class="t5-mtab ${mv === 'side' ? 'active' : ''}" data-action="t5-mview" data-val="side" data-mode="${mode}">Сбоку</button>
        </div>

        <div class="views-grids-row ${modeClass}">
          ${viewsMeta
            .map((v) => {
              const vOk = result?.details ? result.details[`${v.key}Ok`] : null;
              const vClass = vOk === true ? 'view-ok' : vOk === false ? 'view-err' : '';
              const set = input[v.key];
              let cellsHTML = '';
              for (let r = 0; r < 5; r++) {
                for (let c = 0; c < 5; c++) {
                  const key = `${r},${c}`;
                  const filled = set.has(key) ? 'filled' : '';
                  cellsHTML += `<div class="paint-cell ${filled}" data-cell="${key}" data-view="${v.key}" data-mode="${mode}"></div>`;
                }
              }
              return `
                <div class="view-grid-card ${vClass}" data-view="${v.key}">
                  <div class="view-grid-head">
                    <span>${v.title}</span>
                    <button type="button" class="clear-grid-btn" data-action="clear-grid" data-view="${v.key}" data-mode="${mode}">Очистить</button>
                  </div>
                  <div class="paint-grid" data-paint-grid="${v.key}" data-mode="${mode}">
                    ${cellsHTML}
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  return '';
}

function escapeAttr(val) {
  return String(val ?? '').replace(/"/g, '&quot;');
}

// =====================================================
// Рендер режима СОР-4
// =====================================================
function renderExam() {
  document.getElementById('variantBadge').textContent = `Вариант №${state.variant.variantNumber}`;
  const container = document.getElementById('examTasksContainer');
  container.innerHTML = state.variant.tasks
    .map((task) =>
      buildTaskCardHTML(task, state.examInputs[task.id], state.examResults[task.id], 'exam')
    )
    .join('');
  updateExamScoreBanner();
}

function updateExamScoreBanner() {
  const banner = document.getElementById('examScoreBanner');
  const checkedCount = Object.keys(state.examResults).length;
  if (checkedCount === 0) {
    banner.classList.add('hidden');
    return;
  }

  let totalEarned = 0;
  for (const t of state.variant.tasks) {
    if (state.examResults[t.id]) {
      totalEarned += state.examResults[t.id].earned;
    }
  }
  const pct = Math.round((totalEarned / 25) * 100);
  let grade = 2;
  let cls = 'score-low';
  if (pct >= 85) { grade = 5; cls = 'score-high'; }
  else if (pct >= 65) { grade = 4; cls = 'score-high'; }
  else if (pct >= 40) { grade = 3; cls = 'score-mid'; }

  banner.className = `score-banner ${cls}`;
  banner.innerHTML = `
    <div>
      <div class="score-main">Результат: ${totalEarned} из 25 баллов (${pct}%)</div>
      <div class="score-sub">Проверено заданий: ${checkedCount} из 5 · Ориентировочная оценка: <b>${grade}</b></div>
    </div>
    <button class="btn btn-secondary btn-xs" id="btnRetryBanner">🎲 Новый вариант</button>
  `;
  document.getElementById('btnRetryBanner')?.addEventListener('click', generateNewExamVariant);
}

function generateNewExamVariant() {
  state.variant = generateFullVariant(state.variant);
  initExamInputs();
  renderExam();
  if (state.activeTab === 'board') {
    renderBoardSidebar();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function checkAllExam() {
  for (const t of state.variant.tasks) {
    state.examResults[t.id] = checkTaskById(t, state.examInputs[t.id]);
  }
  renderExam();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.getElementById('btnNewVariant').addEventListener('click', generateNewExamVariant);
document.getElementById('btnNewVariantBottom').addEventListener('click', generateNewExamVariant);
document.getElementById('btnCheckAll').addEventListener('click', checkAllExam);
document.getElementById('btnCheckAllBottom').addEventListener('click', checkAllExam);

// =====================================================
// Рендер режима Тренажёра
// =====================================================
function renderTrainer() {
  document.getElementById('trainerStreak').textContent = `🔥 Серия: ${state.trainerStreak}`;
  document.getElementById('trainerSolved').textContent = `Решено: ${state.trainerSolved}`;
  document.querySelectorAll('#trainerSelector .num-pill').forEach((p) => {
    p.classList.toggle('active', Number(p.dataset.taskId) === state.trainerTaskId);
  });

  const wrap = document.getElementById('trainerCardContainer');
  wrap.innerHTML = buildTaskCardHTML(
    state.trainerTask,
    state.trainerInput,
    state.trainerResult,
    'trainer'
  );
}

document.getElementById('trainerSelector').addEventListener('click', (e) => {
  const btn = e.target.closest('.num-pill');
  if (!btn) return;
  state.trainerTaskId = Number(btn.dataset.taskId);
  state.trainerTask = generateTaskById(state.trainerTaskId);
  resetTrainerInput();
  renderTrainer();
});

// =====================================================
// Делегирование событий для карточек (СОР-4 и Тренажёр)
// =====================================================
function getTargetInput(mode, taskId) {
  return mode === 'exam' ? state.examInputs[taskId] : state.trainerInput;
}

function handleCardClick(e) {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  const mode = btn.dataset.mode;

  if (action === 'to-board') {
    const taskId = Number(btn.dataset.taskId);
    openTaskOnBoard(taskId, mode === 'trainer' ? state.trainerTask : null);
    return;
  }

  if (action === 'trainer-next') {
    state.trainerTask = generateTaskById(state.trainerTaskId, state.trainerTask.sig);
    resetTrainerInput();
    renderTrainer();
    return;
  }

  if (action === 't1-rel') {
    const inp = getTargetInput(mode, 1);
    inp.relation = btn.dataset.val;
    if (mode === 'exam') renderExam();
    else renderTrainer();
    return;
  }

  if (action === 't1-reason') {
    const inp = getTargetInput(mode, 1);
    inp.reason = btn.dataset.val;
    if (mode === 'exam') renderExam();
    else renderTrainer();
    return;
  }

  if (action === 't5-mview') {
    const inp = getTargetInput(mode, 5);
    inp.mobileView = btn.dataset.val;
    if (mode === 'exam') renderExam();
    else renderTrainer();
    return;
  }

  if (action === 'clear-grid') {
    const inp = getTargetInput(mode, 5);
    inp[btn.dataset.view].clear();
    if (mode === 'exam') {
      delete state.examResults[5];
      renderExam();
    } else {
      state.trainerResult = null;
      renderTrainer();
    }
    return;
  }

  if (action === 'check-one') {
    const taskId = Number(btn.dataset.taskId);
    if (mode === 'exam') {
      const task = state.variant.tasks.find((t) => t.id === taskId);
      state.examResults[taskId] = checkTaskById(task, state.examInputs[taskId]);
      renderExam();
    } else {
      const res = checkTaskById(state.trainerTask, state.trainerInput);
      const wasSolved = state.trainerResult?.isFull;
      state.trainerResult = res;
      if (res.isFull && !wasSolved) {
        state.trainerStreak++;
        state.trainerSolved++;
      } else if (!res.isFull) {
        state.trainerStreak = 0;
      }
      renderTrainer();
    }
  }
}

function handleCardInput(e) {
  const inputEl = e.target.closest('[data-action="num-input"]');
  if (!inputEl) return;
  // Разрешаем только цифры (строго целые числа!)
  const cleaned = inputEl.value.replace(/[^\d]/g, '');
  if (inputEl.value !== cleaned) inputEl.value = cleaned;

  const mode = inputEl.dataset.mode;
  const taskId = Number(inputEl.dataset.taskId);
  if (mode === 'exam') {
    if (taskId === 1) state.examInputs[1].eachArea = cleaned;
    else state.examInputs[taskId] = cleaned;
  } else {
    if (taskId === 1) state.trainerInput.eachArea = cleaned;
    else state.trainerInput = cleaned;
  }
}

function handleCardKeydown(e) {
  if (e.key !== 'Enter') return;
  const inputEl = e.target.closest('[data-action="num-input"]');
  if (!inputEl) return;
  const mode = inputEl.dataset.mode;
  const taskId = Number(inputEl.dataset.taskId);
  const checkBtn = document.querySelector(
    `[data-action="check-one"][data-mode="${mode}"][data-task-id="${taskId}"]`
  );
  checkBtn?.click();
}

// Свайп-закрашивание сеток 5x5 в Задании 5
let paintDrag = null;

function handleGridPointerDown(e) {
  const cell = e.target.closest('.paint-cell');
  if (!cell) return;
  e.preventDefault();
  const mode = cell.dataset.mode;
  const view = cell.dataset.view;
  const key = cell.dataset.cell;
  const inp = getTargetInput(mode, 5);
  const set = inp[view];
  const willFill = !set.has(key);

  paintDrag = { mode, view, willFill, pointerId: e.pointerId };
  toggleCell(cell, set, key, willFill);
}

function handleGridPointerMove(e) {
  if (!paintDrag || e.pointerId !== paintDrag.pointerId) return;
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const cell = el?.closest?.('.paint-cell');
  if (!cell) return;
  if (cell.dataset.mode !== paintDrag.mode || cell.dataset.view !== paintDrag.view) return;
  const inp = getTargetInput(paintDrag.mode, 5);
  toggleCell(cell, inp[paintDrag.view], cell.dataset.cell, paintDrag.willFill);
}

function handleGridPointerUp() {
  paintDrag = null;
}

function toggleCell(cellEl, set, key, willFill) {
  if (willFill) {
    set.add(key);
    cellEl.classList.add('filled');
  } else {
    set.delete(key);
    cellEl.classList.remove('filled');
  }
}

document.getElementById('app').addEventListener('click', handleCardClick);
document.getElementById('app').addEventListener('input', handleCardInput);
document.getElementById('app').addEventListener('keydown', handleCardKeydown);
document.getElementById('app').addEventListener('pointerdown', handleGridPointerDown);
window.addEventListener('pointermove', handleGridPointerMove);
window.addEventListener('pointerup', handleGridPointerUp);
window.addEventListener('pointercancel', handleGridPointerUp);

// =====================================================
// ДОСКА УЧИТЕЛЯ (Тетрадный лист + чертёж сбоку)
// =====================================================
const notebookCanvasEl = document.getElementById('notebookCanvas');
const diagramOverlayEl = document.getElementById('diagramOverlayCanvas');

const notebookBoard = new NotebookCanvas(notebookCanvasEl, {
  defaultColor: '#1d4ed8',
  defaultWidth: 3.8,
  onDrawActivity: () => { state.lastActiveCanvas = 'notebook'; },
});
const diagramOverlay = new NotebookCanvas(diagramOverlayEl, {
  defaultColor: '#dc2626',
  defaultWidth: 3,
  onDrawActivity: () => { state.lastActiveCanvas = 'diagram'; },
});

function updateT5TemplateUI() {
  const isT5 = state.boardTaskId === 5;
  const btn = document.getElementById('btnBoardGrid5x5');
  const tpl = document.getElementById('notebookT5Template');
  if (btn) {
    btn.classList.toggle('hidden', !isT5);
    btn.classList.toggle('active', isT5 && state.showT5Template);
  }
  if (tpl) {
    tpl.classList.toggle('hidden', !(isT5 && state.showT5Template));
  }
}

function renderBoardSidebar() {
  const task = state.variant.tasks.find((t) => t.id === state.boardTaskId) || state.variant.tasks[0];

  document.querySelectorAll('#boardTaskTabs .btab').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.btask) === task.id);
  });

  document.getElementById('boardStatement').innerHTML = getTaskStatementHTML(task);
  document.getElementById('boardDiagramSvg').innerHTML = renderTaskSVG(task);
  document.getElementById('notebookStamp').textContent =
    `Классная работа · СОР-4 (Вариант №${state.variant.variantNumber}) · Задание №${task.id}`;

  const key = `v${state.variant.variantNumber}-t${task.id}`;
  notebookBoard.setKey(key);
  diagramOverlay.setKey(key);
  updateT5TemplateUI();
}

document.getElementById('boardTaskTabs').addEventListener('click', (e) => {
  const btn = e.target.closest('.btab');
  if (!btn) return;
  state.boardTaskId = Number(btn.dataset.btask);
  renderBoardSidebar();
});

document.getElementById('btnBoardNewNums').addEventListener('click', () => {
  const idx = state.variant.tasks.findIndex((t) => t.id === state.boardTaskId);
  if (idx !== -1) {
    const oldTask = state.variant.tasks[idx];
    state.variant.tasks[idx] = generateTaskById(oldTask.id, oldTask.sig);
    state.examInputs[oldTask.id] = createEmptyInput(oldTask.id);
    delete state.examResults[oldTask.id];
    renderExam();
    renderBoardSidebar();
    notebookBoard.clearCurrent();
    diagramOverlay.clearCurrent();
  }
});

// Инструменты рисования на доске
document.querySelectorAll('.board-toolbar [data-tool]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tool = btn.dataset.tool;
    notebookBoard.setTool(tool);
    diagramOverlay.setTool(tool);
    document.querySelectorAll('.board-toolbar [data-tool]').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
  });
});

document.querySelectorAll('.board-toolbar [data-color]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const color = btn.dataset.color;
    notebookBoard.setColor(color);
    diagramOverlay.setColor(color);
    document.querySelectorAll('.board-toolbar [data-color]').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
    if (notebookBoard.tool === 'pen') {
      document.querySelectorAll('.board-toolbar [data-tool]').forEach((b) => {
        b.classList.toggle('active', b.dataset.tool === 'pen');
      });
    }
  });
});

document.querySelectorAll('.board-toolbar [data-width]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const w = parseFloat(btn.dataset.width);
    notebookBoard.setWidth(w);
    diagramOverlay.setWidth(Math.max(2, w * 0.85));
    document.querySelectorAll('.board-toolbar [data-width]').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
  });
});

document.getElementById('btnBoardGrid5x5').addEventListener('click', () => {
  state.showT5Template = !state.showT5Template;
  updateT5TemplateUI();
});

document.getElementById('btnBoardUndo').addEventListener('click', () => {
  if (state.lastActiveCanvas === 'diagram') {
    if (!diagramOverlay.undo()) {
      notebookBoard.undo();
    }
  } else {
    if (!notebookBoard.undo()) {
      diagramOverlay.undo();
    }
  }
});

document.getElementById('btnBoardClear').addEventListener('click', () => {
  notebookBoard.clearCurrent();
});

document.getElementById('btnToggleDiagramDraw').addEventListener('click', (e) => {
  state.diagramDrawEnabled = !state.diagramDrawEnabled;
  e.currentTarget.classList.toggle('active', state.diagramDrawEnabled);
  diagramOverlayEl.classList.toggle('drawing-enabled', state.diagramDrawEnabled);
  if (state.diagramDrawEnabled && diagramOverlay.tool === 'eraser') {
    diagramOverlay.setTool('pen');
    notebookBoard.setTool('pen');
    document.querySelectorAll('.board-toolbar [data-tool]').forEach((b) => {
      b.classList.toggle('active', b.dataset.tool === 'pen');
    });
  }
  diagramOverlay.resize();
});

document.getElementById('btnClearDiagramDraw').addEventListener('click', () => {
  diagramOverlay.clearCurrent();
});

document.getElementById('btnToggleMobileTask')?.addEventListener('click', (e) => {
  const box = document.getElementById('boardTaskCollapsible');
  if (!box) return;
  const isCollapsed = box.classList.toggle('collapsed');
  e.currentTarget.textContent = isCollapsed ? '📐 Чертёж' : '📐 Скрыть';
  requestAnimationFrame(() => {
    notebookBoard.resize();
    if (!isCollapsed) diagramOverlay.resize();
  });
});

document.getElementById('btnBoardFullscreen').addEventListener('click', () => {
  const ws = document.getElementById('boardWorkspace');
  const isSmallScreen = window.innerWidth <= 720;
  // На iPhone/мобильных браузерах Fullscreen API часто недоступен — используем CSS-полноэкранный режим!
  if (isSmallScreen || !ws.requestFullscreen) {
    const expanded = ws.classList.toggle('mobile-expanded');
    document.body.style.overflow = expanded ? 'hidden' : '';
    const box = document.getElementById('boardTaskCollapsible');
    const toggleBtn = document.getElementById('btnToggleMobileTask');
    if (expanded && box && !box.classList.contains('collapsed')) {
      box.classList.add('collapsed');
      if (toggleBtn) toggleBtn.textContent = '📐 Чертёж';
    }
    requestAnimationFrame(() => {
      notebookBoard.resize();
      diagramOverlay.resize();
    });
    return;
  }

  if (!document.fullscreenElement) {
    ws.requestFullscreen().catch(() => {
      ws.classList.toggle('mobile-expanded');
      requestAnimationFrame(() => notebookBoard.resize());
    });
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
});

window.addEventListener('resize', () => {
  if (state.activeTab === 'board') {
    notebookBoard.resize();
    diagramOverlay.resize();
  }
});

document.addEventListener('fullscreenchange', () => {
  requestAnimationFrame(() => {
    notebookBoard.resize();
    diagramOverlay.resize();
  });
});

// Первичный рендер
renderExam();
renderTrainer();
renderBoardSidebar();
