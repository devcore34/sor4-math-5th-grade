// Генератор заданий СОР-4 (Математика, 5 класс, 25 баллов)
// СТРОГАЯ ГАРАНТИЯ: ни в условии, ни в промежуточных шагах, ни в ответах нет дробей и десятичных чисел!

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}

function assertInt(val, label) {
  if (!Number.isInteger(val) || val <= 0) {
    throw new Error(`Non-integer or non-positive value in ${label}: ${val}`);
  }
  return val;
}

/**
 * Задание 1 (4 балла)
 * Прямоугольник ABCD, точки P и Q на стороне AD, AP = PQ = QD.
 * Площади треугольников PAB, QPB, DQB обозначены S1, S2, S3.
 * Часть А: сравнить площади и выбрать обоснование.
 * Часть Б (с изменёнными целыми числами): даны AD = 3*a и AB = h, найти S1 = S2 = S3.
 */
export function generateTask1(prevSig = '') {
  const aChoices = [4, 6, 8, 10, 12];
  const hChoices = [6, 8, 10, 12, 14, 16];

  let a, h, sig;
  for (let tries = 0; tries < 60; tries++) {
    a = pick(aChoices);
    h = pick(hChoices);
    // Гарантируем AD = 3a > AB = h (как на вертикальном чертеже) и всё делится нацело
    if (3 * a <= h) continue;
    sig = `${a}_${h}`;
    if (sig !== prevSig) break;
  }

  const ad = assertInt(3 * a, 't1.ad');
  const ab = assertInt(h, 't1.ab');
  // S1 = S2 = S3 = (a * h) / 2 — оба чётные, деление всегда нацело
  const eachArea = assertInt((a * h) / 2, 't1.eachArea');
  const totalHalf = assertInt((ad * ab) / 2, 't1.totalHalf');
  assertInt(totalHalf / 3, 't1.totalHalfDiv3');

  return {
    id: 1,
    points: 4,
    sig,
    title: 'Задание 1',
    params: { a, ad, ab },
    answer: {
      relation: 'eq', // S1 = S2 = S3
      reason: 'base_height', // равные основания AP = PQ = QD и общая высота AB
      eachArea,
    },
    meta: { totalHalf },
    compareOptions: [
      { id: 'eq', label: 'S₁ = S₂ = S₃' },
      { id: 'lt', label: 'S₁ < S₂ < S₃' },
      { id: 'gt', label: 'S₁ > S₂ > S₃' },
      { id: 'mid', label: 'S₁ = S₃ < S₂' },
    ],
    reasonOptions: [
      {
        id: 'base_height',
        label: 'У всех трёх треугольников равные основания (AP = PQ = QD) и общая высота AB',
      },
      {
        id: 'same_sides',
        label: 'У всех трёх треугольников равны все стороны (треугольники равны)',
      },
      {
        id: 'bigger_side',
        label: 'Чем длиннее наклонная сторона (PB, QB, DB), тем больше площадь',
      },
    ],
  };
}

export function checkTask1(task, userInput) {
  const relOk = userInput.relation === task.answer.relation;
  const reasonOk = userInput.reason === task.answer.reason;
  const numVal = parseInt(String(userInput.eachArea ?? '').trim(), 10);
  const numOk = Number.isInteger(numVal) && numVal === task.answer.eachArea;

  let earned = 0;
  if (relOk) earned += 1;
  if (reasonOk) earned += 1;
  if (numOk) earned += 2;

  return {
    earned,
    max: task.points,
    isFull: earned === task.points,
    details: { relOk, reasonOk, numOk },
  };
}

/**
 * Задание 2 (5 баллов)
 * Прямоугольник ABCD, точка P на стороне DC.
 * Даны PC = c см, BC = h см, площадь △APB в k раз больше площади △PBC.
 * Найти площадь △DAP.
 * Оригинал: PC=8, BC=10, k=3 (исключаем).
 * Все промежуточные величины: S(PBC) = c*h/2, S(APB) = k*S(PBC), DC = k*c, DP = DC - c, S(DAP) = (k-1)*S(PBC).
 */
export function generateTask2(prevSig = '') {
  const cChoices = [4, 6, 8, 10, 12];
  const hChoices = [6, 8, 10, 12]; // самые удобные для устного счёта в 5 классе!
  const kChoices = [3, 4, 5]; // k >= 3 -> DP > PC, точно соответствует чертежу

  let c, h, k, sig;
  for (let tries = 0; tries < 60; tries++) {
    c = pick(cChoices);
    h = pick(hChoices);
    k = pick(kChoices);
    if (c === 8 && h === 10 && k === 3) continue; // не повторяем точный оригинал
    sig = `${c}_${h}_${k}`;
    if (sig !== prevSig) break;
  }

  const sPbc = assertInt((c * h) / 2, 't2.sPbc');
  const sApb = assertInt(k * sPbc, 't2.sApb');
  const sRect = assertInt(2 * sApb, 't2.sRect');
  const dc = assertInt(sRect / h, 't2.dc');
  const dp = assertInt(dc - c, 't2.dp');
  const sDap = assertInt((dp * h) / 2, 't2.sDap');
  assertInt(sApb - sPbc, 't2.sDapCheck');

  return {
    id: 2,
    points: 5,
    sig,
    title: 'Задание 2',
    params: { pc: c, bc: h, k },
    answer: sDap,
    meta: { sPbc, sApb, sRect, dc, dp },
  };
}

export function checkTask2(task, userInput) {
  const val = parseInt(String(userInput ?? '').trim(), 10);
  const ok = Number.isInteger(val) && val === task.answer;
  return {
    earned: ok ? task.points : 0,
    max: task.points,
    isFull: ok,
  };
}

/**
 * Задание 3 (6 баллов)
 * Два квадрата со сторонами a см (большой нижний RQCD) и b см (малый верхний ABQP, выровнен по правой стороне BC).
 * Найти площадь закрашенного треугольника BDP.
 * Оригинал: a=30, b=24 (исключаем).
 *
 * ИДЕАЛЬНЫЕ ПАРЫ (a, b):
 * - Способ 1 (вычитание из прямоугольника / двух квадратов): все промежуточные площади строго целые!
 * - Способ 2 (через трапецию PQCD): (a+b)*a/2 и b^2/2 строго целые!
 * - Способ 3 (разбиение по линии PQ на △PBM и △PDM, где M = BD ∩ PQ):
 *     MQ = a*b / (a+b), PM = b^2 / (a+b), S(△PBM) = PM*b/2, S(△PDM) = PM*a/2 — ВСЁ СТРОГО ЦЕЛОЕ!
 */
const PERFECT_TASK3_PAIRS = [
  [12, 6],
  [24, 8],
  [24, 12],
  [30, 6],
  [30, 20],
  [36, 12],
  [36, 18],
  [40, 10],
  [40, 24],
  [48, 16],
  [48, 24],
  [60, 20],
  [60, 30],
  [60, 40],
];

export function generateTask3(prevSig = '') {
  let a, b, sig;
  for (let tries = 0; tries < 40; tries++) {
    [a, b] = pick(PERFECT_TASK3_PAIRS);
    sig = `${a}_${b}`;
    if (sig !== prevSig) break;
  }

  // Проверка ВСЕХ 3 способов решения на строгую целочисленность:
  const sRect = assertInt(a * (a + b), 't3.sRect');
  const sBcd = assertInt((a * (a + b)) / 2, 't3.sBcd');
  const sDrp = assertInt(((a - b) * a) / 2, 't3.sDrp');
  const sPab = assertInt((b * b) / 2, 't3.sPab');
  const sEmpty = assertInt((a - b) * b, 't3.sEmpty');
  const sTrap = assertInt(((a + b) * a) / 2, 't3.sTrap');
  const mq = assertInt((a * b) / (a + b), 't3.mq');
  const pm = assertInt(b - mq, 't3.pm');
  const sPbm = assertInt((pm * b) / 2, 't3.sPbm');
  const sPdm = assertInt((pm * a) / 2, 't3.sPdm');
  const sBdp = assertInt(sRect - sBcd - sDrp - sPab - sEmpty, 't3.sBdp');
  if (sBdp !== sPbm + sPdm) {
    throw new Error(`Task3 mismatch: ${sBdp} vs ${sPbm + sPdm}`);
  }

  return {
    id: 3,
    points: 6,
    sig,
    title: 'Задание 3',
    params: { a, b },
    answer: sBdp,
    meta: { sRect, sBcd, sDrp, sPab, sEmpty, sTrap, mq, pm, sPbm, sPdm },
  };
}

export function checkTask3(task, userInput) {
  const val = parseInt(String(userInput ?? '').trim(), 10);
  const ok = Number.isInteger(val) && val === task.answer;
  return {
    earned: ok ? task.points : 0,
    max: task.points,
    isFull: ok,
  };
}

/**
 * Задание 4 (6 баллов)
 * Прямоугольник ABCD, известна площадь S(ABCD) и сторона AD = h.
 * Точка E на DC, точка F на BC, причём FC = CE = DE = k.
 * Найти площадь треугольника AEF.
 * Оригинал: S=320, AD=16 (k=10) — исключаем.
 * Выбираем чётное k и чётное h > k (h = k + 2m) -> DC = 2k, BF = h - k > 0 (чётное),
 * все деления на 2 и площадь S(AEF) строго целые!
 */
export function generateTask4(prevSig = '') {
  // Только геометрически точные пары (k, h): чётные, k < h < 2k (DC = 2k > AD = h > FC = k)
  // Оригинал (k=10, h=16 -> S=320) исключён!
  const validPairs = [
    [6, 8], [6, 10],
    [8, 10], [8, 12], [8, 14],
    [10, 12], [10, 14], [10, 18],
    [12, 14], [12, 16], [12, 18], [12, 20], [12, 22],
    [14, 16], [14, 18], [14, 20], [14, 22], [14, 24],
  ];

  let k, h, sig;
  for (let tries = 0; tries < 40; tries++) {
    [k, h] = pick(validPairs);
    sig = `${k}_${h}`;
    if (sig !== prevSig) break;
  }

  const dc = assertInt(2 * k, 't4.dc');
  const areaTotal = assertInt(h * dc, 't4.areaTotal');
  assertInt(areaTotal / h, 't4.dcFromArea');
  const bf = assertInt(h - k, 't4.bf');
  const sAde = assertInt((h * k) / 2, 't4.sAde');
  const sEcf = assertInt((k * k) / 2, 't4.sEcf');
  const sAbf = assertInt((dc * bf) / 2, 't4.sAbf');
  const sAef = assertInt(areaTotal - sAde - sEcf - sAbf, 't4.sAef');

  return {
    id: 4,
    points: 6,
    sig,
    title: 'Задание 4',
    params: { areaTotal, ad: h },
    answer: sAef,
    meta: { dc, k, bf, sAde, sEcf, sAbf },
  };
}

export function checkTask4(task, userInput) {
  const val = parseInt(String(userInput ?? '').trim(), 10);
  const ok = Number.isInteger(val) && val === task.answer;
  return {
    earned: ok ? task.points : 0,
    max: task.points,
    isFull: ok,
  };
}

/**
 * Задание 5 (4 балла)
 * Пространственная фигура из единичных кубиков (вписывается в 4x4x4).
 * Нарисовать на квадратной сетке 5x5: вид сверху, вид спереди, вид сбоку.
 *
 * Система координат кубиков (x, y, z):
 *  x ∈ [0..3] — вправо-вниз (ось ширины, вдоль вида спереди слева-направо)
 *  y ∈ [0..3] — вверх (высота, 0 = пол)
 *  z ∈ [0..3] — влево-вниз (ось глубины, z=0 сзади, z=max спереди)
 *
 * Направления взгляда (совпадают со школьным учебником и стрелками на рисунке):
 *  - Вид спереди (смотрим вдоль оси -z, со стороны +z, стрелка ↗):
 *      col = x (0..3 слева направо), row = maxY - y (сверху вниз, пол внизу)
 *  - Вид сбоку (смотрим справа, вдоль оси -x, со стороны +x, стрелка ↖):
 *      col = maxZ - z (ближе к переднему краю слева -> глубже справа), row = maxY - y
 *  - Вид сверху (смотрим сверху вниз, вдоль -y, стрелка ⬇, передний край внизу):
 *      col = x (слева направо), row = z (0=сзади вверху, max=спереди внизу)
 */
const PRESET_FIGURES = [
  {
    name: 'Ступенчатый уголок',
    cubes: [
      // основание 3x3 L-образное + ступеньки
      [0, 0, 0], [1, 0, 0], [2, 0, 0],
      [0, 0, 1], [1, 0, 1],
      [0, 0, 2], [1, 0, 2],
      // 2-й этаж
      [0, 1, 0], [1, 1, 0],
      [0, 1, 1],
      // 3-й этаж
      [0, 2, 0],
    ],
  },
  {
    name: 'Лесенка с башней',
    cubes: [
      [0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0],
      [0, 0, 1], [1, 0, 1],
      [0, 0, 2],
      [0, 1, 0], [1, 1, 0], [2, 1, 0],
      [0, 1, 1],
      [0, 2, 0], [1, 2, 0],
      [0, 3, 0],
    ],
  },
  {
    name: 'Двойная ступень',
    cubes: [
      [0, 0, 0], [1, 0, 0], [2, 0, 0],
      [0, 0, 1], [1, 0, 1], [2, 0, 1],
      [1, 0, 2], [2, 0, 2],
      [0, 1, 0], [1, 1, 0],
      [0, 1, 1],
      [0, 2, 0],
    ],
  },
  {
    name: 'Крест с вершиной',
    cubes: [
      [1, 0, 0],
      [0, 0, 1], [1, 0, 1], [2, 0, 1],
      [1, 0, 2], [1, 0, 3],
      [1, 1, 0], [1, 1, 1], [2, 1, 1],
      [1, 2, 1],
    ],
  },
  {
    name: 'Арка-терраса',
    cubes: [
      [0, 0, 0], [1, 0, 0], [2, 0, 0],
      [0, 0, 1], [2, 0, 1],
      [0, 0, 2], [1, 0, 2], [2, 0, 2],
      [0, 1, 0], [1, 1, 0], [2, 1, 0],
      [0, 1, 1],
      [0, 2, 0],
    ],
  },
  {
    name: 'Угловая пирамида',
    cubes: [
      [0, 0, 0], [1, 0, 0], [2, 0, 0],
      [0, 0, 1], [1, 0, 1], [2, 0, 1],
      [0, 0, 2], [1, 0, 2],
      [0, 0, 3],
      [0, 1, 0], [1, 1, 0],
      [0, 1, 1], [1, 1, 1],
      [0, 1, 2],
      [0, 2, 0], [0, 2, 1],
      [0, 3, 0],
    ],
  },
  {
    name: 'Ступени со смещением',
    cubes: [
      [0, 0, 0], [1, 0, 0], [2, 0, 0],
      [1, 0, 1], [2, 0, 1], [3, 0, 1],
      [1, 0, 2],
      [0, 1, 0], [1, 1, 0],
      [1, 1, 1], [2, 1, 1],
      [1, 2, 0],
    ],
  },
  {
    name: 'Башня у края',
    cubes: [
      [0, 0, 0], [1, 0, 0], [2, 0, 0],
      [0, 0, 1], [1, 0, 1],
      [0, 0, 2], [1, 0, 2], [2, 0, 2],
      [0, 1, 0], [0, 1, 1], [0, 1, 2],
      [0, 2, 0], [0, 2, 1],
    ],
  },
];

function generateRandomConnectedFigure() {
  // Генерируем связную фигуру без висящих кубиков в коробке 4x3x4 (высота до 3..4)
  const w = randInt(3, 4);
  const d = randInt(3, 4);
  const maxH = 3;
  // Высотная карта (0..maxH) — автоматически гарантирует отсутствие висящих кубиков!
  const heights = Array.from({ length: w }, () => Array(d).fill(0));
  // Стартовая башня в заднем-левом углу для отличной читаемости в изометрии
  heights[0][0] = randInt(2, maxH);
  const cells = [[0, 0]];
  const targetCols = randInt(5, 8);

  const dirs = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ];

  let guard = 0;
  while (cells.length < targetCols && guard < 100) {
    guard++;
    const [cx, cz] = pick(cells);
    const [dx, dz] = pick(dirs);
    const nx = cx + dx;
    const nz = cz + dz;
    if (nx < 0 || nx >= w || nz < 0 || nz >= d) continue;
    if (heights[nx][nz] > 0) continue;
    // Плавный спуск к переднему/правому краю, чтобы задние кубики не перекрывались полностью
    const maxAllowed = Math.max(1, heights[cx][cz]);
    heights[nx][nz] = randInt(1, Math.min(maxAllowed, nx === 0 && nz === 0 ? maxH : 2));
    cells.push([nx, nz]);
  }

  const cubes = [];
  for (let x = 0; x < w; x++) {
    for (let z = 0; z < d; z++) {
      for (let y = 0; y < heights[x][z]; y++) {
        cubes.push([x, y, z]);
      }
    }
  }
  return { name: 'Пространственная фигура', cubes };
}

export function computeViews(cubes) {
  const topSet = new Set();
  const frontSet = new Set();
  const sideSet = new Set();

  let maxY = 0;
  let maxZ = 0;
  for (const [x, y, z] of cubes) {
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }

  for (const [x, y, z] of cubes) {
    // Вид сверху: (row = z, col = x)
    topSet.add(`${z},${x}`);
    // Вид спереди (смотрим на плоскость XY со стороны +z): row = maxY - y, col = x
    frontSet.add(`${maxY - y},${x}`);
    // Вид сбоку (смотрим справа со стороны +x): row = maxY - y, col = maxZ - z
    sideSet.add(`${maxY - y},${maxZ - z}`);
  }

  return {
    top: normalizeCellSet(topSet),
    front: normalizeCellSet(frontSet),
    side: normalizeCellSet(sideSet),
  };
}

export function normalizeCellSet(cellSet) {
  if (!cellSet || cellSet.size === 0) return '';
  const coords = [];
  let minR = Infinity;
  let minC = Infinity;
  for (const key of cellSet) {
    const [r, c] = key.split(',').map(Number);
    if (r < minR) minR = r;
    if (c < minC) minC = c;
    coords.push([r, c]);
  }
  return coords
    .map(([r, c]) => `${r - minR},${c - minC}`)
    .sort()
    .join('|');
}

export function generateTask5(prevSig = '', usePresetFirst = false) {
  let fig;
  let sig;
  if (usePresetFirst) {
    fig = PRESET_FIGURES[0];
    sig = fig.name;
  } else {
    for (let tries = 0; tries < 20; tries++) {
      fig = Math.random() < 0.65 ? pick(PRESET_FIGURES) : generateRandomConnectedFigure();
      sig = fig.cubes.map((c) => c.join('.')).join(';');
      if (sig !== prevSig) break;
    }
  }

  const views = computeViews(fig.cubes);
  return {
    id: 5,
    points: 4,
    sig,
    title: 'Задание 5',
    params: {
      name: fig.name,
      cubes: fig.cubes,
      cubeCount: fig.cubes.length,
    },
    answer: views,
  };
}

export function checkTask5(task, userGrids) {
  // userGrids = { top: Set<string>, front: Set<string>, side: Set<string> }
  const topOk = normalizeCellSet(userGrids.top) === task.answer.top;
  const frontOk = normalizeCellSet(userGrids.front) === task.answer.front;
  const sideOk = normalizeCellSet(userGrids.side) === task.answer.side;

  const correctCount = (topOk ? 1 : 0) + (frontOk ? 1 : 0) + (sideOk ? 1 : 0);
  // 4 балла: 0->0, 1->1, 2->2, 3->4
  const earned = correctCount === 3 ? 4 : correctCount;

  return {
    earned,
    max: task.points,
    isFull: correctCount === 3,
    details: { topOk, frontOk, sideOk },
  };
}

export function generateFullVariant(prevVariant = null) {
  return {
    variantNumber: prevVariant ? prevVariant.variantNumber + 1 : 1,
    tasks: [
      generateTask1(prevVariant?.tasks?.[0]?.sig || ''),
      generateTask2(prevVariant?.tasks?.[1]?.sig || ''),
      generateTask3(prevVariant?.tasks?.[2]?.sig || ''),
      generateTask4(prevVariant?.tasks?.[3]?.sig || ''),
      generateTask5(prevVariant?.tasks?.[4]?.sig || '', !prevVariant),
    ],
  };
}

export function generateTaskById(id, prevSig = '') {
  switch (id) {
    case 1: return generateTask1(prevSig);
    case 2: return generateTask2(prevSig);
    case 3: return generateTask3(prevSig);
    case 4: return generateTask4(prevSig);
    case 5: return generateTask5(prevSig, false);
    default: return generateTask1(prevSig);
  }
}

export function checkTaskById(task, userInput) {
  switch (task.id) {
    case 1: return checkTask1(task, userInput);
    case 2: return checkTask2(task, userInput);
    case 3: return checkTask3(task, userInput);
    case 4: return checkTask4(task, userInput);
    case 5: return checkTask5(task, userInput);
    default: return { earned: 0, max: 0, isFull: false };
  }
}
