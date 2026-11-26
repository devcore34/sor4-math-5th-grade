// Чёткие векторные SVG-чертежи для всех 5 заданий СОР-4 (5 класс)
// Лёгкие, мгновенные на электронных досках и смартфонах, автоматически подстраиваются под светлую/тёмную тему

export function renderTask1SVG(task) {
  const { ad, ab } = task.params;
  // Вертикальный прямоугольник ABCD (как в СОР-4): D вверху слева, C вверху справа, A внизу слева, B внизу справа
  // На стороне AD отмечены P и Q: AP = PQ = QD (3 равных отрезка с засечками)
  // Отрезки PB, QB, DB делят треугольник ABD на S1 (PAB), S2 (QPB), S3 (DQB)
  const xL = 78;
  const xR = 236;
  const yTop = 34;
  const yBot = 286;
  const seg = (yBot - yTop) / 3;
  const yQ = yTop + seg;
  const yP = yTop + 2 * seg;

  return `
    <svg class="geo-svg" viewBox="0 0 320 326" role="img" aria-label="Чертёж к заданию 1: прямоугольник ABCD">
      <defs>
        <pattern id="diagHatch1" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="var(--svg-accent-soft)" stroke-width="2" />
        </pattern>
      </defs>

      <!-- Лёгкая подсветка трёх треугольников -->
      <polygon points="${xL},${yBot} ${xL},${yP} ${xR},${yBot}" fill="var(--svg-tint-1)" />
      <polygon points="${xL},${yP} ${xL},${yQ} ${xR},${yBot}" fill="var(--svg-tint-2)" />
      <polygon points="${xL},${yQ} ${xL},${yTop} ${xR},${yBot}" fill="var(--svg-tint-3)" />

      <!-- Прямоугольник ABCD -->
      <rect x="${xL}" y="${yTop}" width="${xR - xL}" height="${yBot - yTop}" fill="none" stroke="var(--svg-stroke)" stroke-width="2.6" />

      <!-- Знак прямого угла у A -->
      <polyline points="${xL},${yBot - 14} ${xL + 14},${yBot - 14} ${xL + 14},${yBot}" fill="none" stroke="var(--svg-muted)" stroke-width="1.6" />

      <!-- Отрезки PB, QB, DB -->
      <line x1="${xL}" y1="${yP}" x2="${xR}" y2="${yBot}" stroke="var(--svg-stroke)" stroke-width="2.2" />
      <line x1="${xL}" y1="${yQ}" x2="${xR}" y2="${yBot}" stroke="var(--svg-stroke)" stroke-width="2.2" />
      <line x1="${xL}" y1="${yTop}" x2="${xR}" y2="${yBot}" stroke="var(--svg-stroke)" stroke-width="2.2" />

      <!-- Засечки равенства AP = PQ = QD -->
      <line x1="${xL - 7}" y1="${yTop + seg * 0.5}" x2="${xL + 7}" y2="${yTop + seg * 0.5}" stroke="var(--svg-accent)" stroke-width="2.4" />
      <line x1="${xL - 7}" y1="${yQ + seg * 0.5}" x2="${xL + 7}" y2="${yQ + seg * 0.5}" stroke="var(--svg-accent)" stroke-width="2.4" />
      <line x1="${xL - 7}" y1="${yP + seg * 0.5}" x2="${xL + 7}" y2="${yP + seg * 0.5}" stroke="var(--svg-accent)" stroke-width="2.4" />

      <!-- Точки P и Q -->
      <circle cx="${xL}" cy="${yQ}" r="4" fill="var(--svg-accent)" />
      <circle cx="${xL}" cy="${yP}" r="4" fill="var(--svg-accent)" />

      <!-- Подписи вершин -->
      <text x="${xL - 18}" y="${yTop + 4}" class="svg-vertex">D</text>
      <text x="${xR + 10}" y="${yTop + 4}" class="svg-vertex">C</text>
      <text x="${xL - 18}" y="${yBot + 14}" class="svg-vertex">A</text>
      <text x="${xR + 10}" y="${yBot + 14}" class="svg-vertex">B</text>
      <text x="${xL - 22}" y="${yQ + 6}" class="svg-vertex">Q</text>
      <text x="${xL - 22}" y="${yP + 6}" class="svg-vertex">P</text>

      <!-- Подписи площадей S1, S2, S3 (строго внутри своих треугольников, без пересечений) -->
      <text x="${xL + 36}" y="${yBot - 22}" text-anchor="middle" class="svg-area-label">S₁</text>
      <text x="${xL + 30}" y="${yP - 14}" text-anchor="middle" class="svg-area-label">S₂</text>
      <text x="${xL + 22}" y="${yQ - 6}" text-anchor="middle" class="svg-area-label">S₃</text>

      <!-- Размеры сторон -->
      <text x="${(xL + xR) / 2}" y="${yBot + 28}" text-anchor="middle" class="svg-dim">${ab} см</text>
      <text x="${xR + 16}" y="${(yTop + yBot) / 2 + 5}" class="svg-dim">${ad} см</text>
    </svg>
  `;
}

export function renderTask2SVG(task) {
  const { pc, bc } = task.params;
  // Горизонтальный прямоугольник ABCD (как в СОР-4): D вверху слева, C вверху справа, A внизу слева, B внизу справа
  // Точка P на DC, подписаны PC = pc см и BC = bc см
  const xL = 38;
  const xR = 304;
  const yTop = 52;
  const yBot = 208;
  const xP = 216;

  return `
    <svg class="geo-svg" viewBox="0 0 370 248" role="img" aria-label="Чертёж к заданию 2: прямоугольник ABCD">
      <!-- Подсветка △DAP и △APB -->
      <polygon points="${xL},${yBot} ${xP},${yTop} ${xR},${yBot}" fill="var(--svg-tint-2)" />
      <polygon points="${xL},${yTop} ${xP},${yTop} ${xL},${yBot}" fill="var(--svg-tint-1)" />

      <!-- Прямоугольник -->
      <rect x="${xL}" y="${yTop}" width="${xR - xL}" height="${yBot - yTop}" fill="none" stroke="var(--svg-stroke)" stroke-width="2.6" />

      <!-- Отрезки AP и PB -->
      <line x1="${xL}" y1="${yBot}" x2="${xP}" y2="${yTop}" stroke="var(--svg-stroke)" stroke-width="2.4" />
      <line x1="${xR}" y1="${yBot}" x2="${xP}" y2="${yTop}" stroke="var(--svg-stroke)" stroke-width="2.4" />

      <!-- Точка P -->
      <circle cx="${xP}" cy="${yTop}" r="4.2" fill="var(--svg-accent)" />

      <!-- Вершины -->
      <text x="${xL - 18}" y="${yTop + 4}" class="svg-vertex">D</text>
      <text x="${xP - 5}" y="${yTop - 12}" class="svg-vertex">P</text>
      <text x="${xR + 10}" y="${yTop + 4}" class="svg-vertex">C</text>
      <text x="${xL - 16}" y="${yBot + 20}" class="svg-vertex">A</text>
      <text x="${xR + 8}" y="${yBot + 20}" class="svg-vertex">B</text>

      <!-- Подписи размеров -->
      <text x="${(xP + xR) / 2}" y="${yTop - 12}" text-anchor="middle" class="svg-dim">${pc} см</text>
      <text x="${xR + 12}" y="${(yTop + yBot) / 2 + 6}" class="svg-dim">${bc} см</text>

      <!-- Вопрос в △DAP -->
      <text x="${xL + 48}" y="${yTop + 56}" class="svg-area-label">?</text>
    </svg>
  `;
}

export function renderTask3SVG(task) {
  const { a, b } = task.params;
  // Два квадрата: нижний большой RQCD со стороной a, верхний малый ABQP со стороной b (выровнены по правой вертикали B-Q-C)
  // Закрашен треугольник BDP
  const ratio = b / a; // < 1
  const sizeA = 148;
  const sizeB = Math.max(76, Math.round(sizeA * ratio));

  const xC = 258;
  const yC = 304;
  const xD = xC - sizeA;
  const yQ = yC - sizeA; // = yR = yP
  const xP = xC - sizeB; // = xA
  const yB = yQ - sizeB; // = yA

  return `
    <svg class="geo-svg" viewBox="0 0 330 340" role="img" aria-label="Чертёж к заданию 3: два квадрата и треугольник BDP">
      <!-- Закрашенный треугольник BDP -->
      <polygon points="${xC},${yB} ${xD},${yC} ${xP},${yQ}" fill="var(--svg-shaded)" stroke="var(--svg-stroke)" stroke-width="2.4" />

      <!-- Большой квадрат RQCD -->
      <rect x="${xD}" y="${yQ}" width="${sizeA}" height="${sizeA}" fill="none" stroke="var(--svg-stroke)" stroke-width="2.6" />

      <!-- Малый квадрат ABQP -->
      <rect x="${xP}" y="${yB}" width="${sizeB}" height="${sizeB}" fill="none" stroke="var(--svg-stroke)" stroke-width="2.6" />

      <!-- Повторная обводка сторон △BDP поверх -->
      <polygon points="${xC},${yB} ${xD},${yC} ${xP},${yQ}" fill="none" stroke="var(--svg-accent)" stroke-width="2.6" />

      <!-- Вершины -->
      <text x="${xP - 18}" y="${yB + 4}" class="svg-vertex">A</text>
      <text x="${xC + 10}" y="${yB + 4}" class="svg-vertex">B</text>
      <text x="${xD - 20}" y="${yQ + 6}" class="svg-vertex">R</text>
      <text x="${xP - 16}" y="${yQ - 8}" class="svg-vertex">P</text>
      <text x="${xC + 10}" y="${yQ + 6}" class="svg-vertex">Q</text>
      <text x="${xD - 18}" y="${yC + 14}" class="svg-vertex">D</text>
      <text x="${xC + 10}" y="${yC + 14}" class="svg-vertex">C</text>

      <!-- Размеры сторон квадратов -->
      <text x="${(xD + xC) / 2}" y="${yC + 26}" text-anchor="middle" class="svg-dim">${a} см</text>
      <text x="${xC + 14}" y="${(yB + yQ) / 2 + 5}" class="svg-dim">${b} см</text>
    </svg>
  `;
}

export function renderTask4SVG(task) {
  const { ad } = task.params;
  // Прямоугольник ABCD: A вверху слева, B вверху справа, D внизу слева, C внизу справа
  // E — середина DC (DE = CE), F на BC так, что FC = CE = DE (все три с одинаковыми засечками)
  // Проведён треугольник AEF
  const xL = 64;
  const xR = 324;
  const yTop = 34;
  const yBot = 216;
  const xE = (xL + xR) / 2;
  const yF = yBot - (xR - xE) * 0.85; // визуально FC ≈ CE

  return `
    <svg class="geo-svg" viewBox="0 0 368 258" role="img" aria-label="Чертёж к заданию 4: прямоугольник ABCD и треугольник AEF">
      <!-- Подсветка △AEF -->
      <polygon points="${xL},${yTop} ${xE},${yBot} ${xR},${yF}" fill="var(--svg-shaded)" />

      <!-- Прямоугольник ABCD -->
      <rect x="${xL}" y="${yTop}" width="${xR - xL}" height="${yBot - yTop}" fill="none" stroke="var(--svg-stroke)" stroke-width="2.6" />

      <!-- Треугольник AEF -->
      <polygon points="${xL},${yTop} ${xE},${yBot} ${xR},${yF}" fill="none" stroke="var(--svg-accent)" stroke-width="2.6" />

      <!-- Засечки равенства DE = CE = FC -->
      <line x1="${(xL + xE) / 2}" y1="${yBot - 7}" x2="${(xL + xE) / 2}" y2="${yBot + 7}" stroke="var(--svg-accent)" stroke-width="2.4" />
      <line x1="${(xE + xR) / 2}" y1="${yBot - 7}" x2="${(xE + xR) / 2}" y2="${yBot + 7}" stroke="var(--svg-accent)" stroke-width="2.4" />
      <line x1="${xR - 7}" y1="${(yF + yBot) / 2}" x2="${xR + 7}" y2="${(yF + yBot) / 2}" stroke="var(--svg-accent)" stroke-width="2.4" />

      <!-- Точки E и F -->
      <circle cx="${xE}" cy="${yBot}" r="4" fill="var(--svg-accent)" />
      <circle cx="${xR}" cy="${yF}" r="4" fill="var(--svg-accent)" />

      <!-- Вершины -->
      <text x="${xL - 18}" y="${yTop + 4}" class="svg-vertex">A</text>
      <text x="${xR + 10}" y="${yTop + 4}" class="svg-vertex">B</text>
      <text x="${xL - 18}" y="${yBot + 16}" class="svg-vertex">D</text>
      <text x="${xE - 5}" y="${yBot + 22}" class="svg-vertex">E</text>
      <text x="${xR + 10}" y="${yBot + 16}" class="svg-vertex">C</text>
      <text x="${xR + 10}" y="${yF + 6}" class="svg-vertex">F</text>

      <!-- Размер AD -->
      <text x="${xL - 12}" y="${(yTop + yBot) / 2 + 5}" text-anchor="end" class="svg-dim">${ad} см</text>
      <text x="${xL + 104}" y="${yTop + 90}" class="svg-area-label">?</text>
    </svg>
  `;
}

/**
 * Изометрический векторный 3D-рендерер для задания 5 (0% нагрузки на GPU, идеально чётко на доске и телефоне!)
 * Координаты (x, y, z):
 *   x -> вправо-вниз (+dx, +dy)
 *   z -> влево-вниз (-dx, +dy)
 *   y -> вертикально вверх (0, -h)
 */
export function renderTask5SVG(task) {
  const cubes = task.params.cubes;
  const dx = 28;
  const dy = 16;
  const h = 32;

  const project = (x, y, z) => ({
    px: (x - z) * dx,
    py: (x + z) * dy - y * h,
  });

  // Сортировка художника: дальние (меньше x + z) и нижние (меньше y) рисуются первыми
  const sorted = [...cubes].sort((a, b) => {
    const depthA = a[0] + a[2];
    const depthB = b[0] + b[2];
    if (depthA !== depthB) return depthA - depthB;
    if (a[1] !== b[1]) return a[1] - b[1];
    return a[0] - b[0];
  });

  // Находим границы проекции для идеального центрирования
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y, z] of sorted) {
    const corners = [
      project(x, y, z),
      project(x + 1, y, z),
      project(x, y, z + 1),
      project(x + 1, y, z + 1),
      project(x, y + 1, z),
      project(x + 1, y + 1, z),
      project(x, y + 1, z + 1),
      project(x + 1, y + 1, z + 1),
    ];
    for (const p of corners) {
      if (p.px < minX) minX = p.px;
      if (p.px > maxX) maxX = p.px;
      if (p.py < minY) minY = p.py;
      if (p.py > maxY) maxY = p.py;
    }
  }

  const padX = 76;
  const padTop = 52;
  const padBot = 58;
  const vbX = minX - padX;
  const vbY = minY - padTop;
  const vbW = maxX - minX + padX * 2;
  const vbH = maxY - minY + padTop + padBot;
  const midX = (minX + maxX) / 2;

  const cubePolys = sorted
    .map(([x, y, z]) => {
      // 8 вершин куба
      const t0 = project(x, y + 1, z);         // верх-зад
      const t1 = project(x + 1, y + 1, z);     // верх-право
      const t2 = project(x + 1, y + 1, z + 1); // верх-перед
      const t3 = project(x, y + 1, z + 1);     // верх-лево

      const b1 = project(x + 1, y, z);         // низ-право
      const b2 = project(x + 1, y, z + 1);     // низ-перед
      const b3 = project(x, y, z + 1);         // низ-лево

      const pts = (arr) => arr.map((p) => `${p.px.toFixed(1)},${p.py.toFixed(1)}`).join(' ');

      return `
        <g class="iso-cube">
          <!-- Левая (передняя) грань -->
          <polygon points="${pts([t3, t2, b2, b3])}" fill="var(--cube-front)" stroke="var(--cube-stroke)" stroke-width="1.6" stroke-linejoin="round" />
          <!-- Правая (боковая) грань -->
          <polygon points="${pts([t2, t1, b1, b2])}" fill="var(--cube-side)" stroke="var(--cube-stroke)" stroke-width="1.6" stroke-linejoin="round" />
          <!-- Верхняя грань -->
          <polygon points="${pts([t0, t1, t2, t3])}" fill="var(--cube-top)" stroke="var(--cube-stroke)" stroke-width="1.6" stroke-linejoin="round" />
        </g>
      `;
    })
    .join('');

  // Хелпер для стрелки с геометрическим наконечником (не зависит от SVG <marker id>, работает на всех вкладках)
  const drawArrow = (x1, y1, x2, y2) => {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const headLen = 9;
    const headHalf = 4.5;
    const bx = x2 - headLen * Math.cos(angle);
    const by = y2 - headLen * Math.sin(angle);
    const lx = bx - headHalf * Math.sin(angle);
    const ly = by + headHalf * Math.cos(angle);
    const rx = bx + headHalf * Math.sin(angle);
    const ry = by - headHalf * Math.cos(angle);
    return `
      <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="var(--svg-accent)" stroke-width="2.6" stroke-linecap="round" />
      <polygon points="${x2.toFixed(1)},${y2.toFixed(1)} ${lx.toFixed(1)},${ly.toFixed(1)} ${rx.toFixed(1)},${ry.toFixed(1)}" fill="var(--svg-accent)" />
    `;
  };

  return `
    <svg class="geo-svg geo-svg-iso" viewBox="${vbX.toFixed(1)} ${vbY.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}" role="img" aria-label="Пространственная фигура из кубиков">
      ${cubePolys}

      <!-- Стрелка: Вид сверху -->
      ${drawArrow(midX, minY - 30, midX, minY - 6)}
      <text x="${midX}" y="${minY - 36}" text-anchor="middle" class="svg-view-lbl">Вид сверху</text>

      <!-- Стрелка: Вид спереди (слева-снизу, смотрит ↗) -->
      ${drawArrow(minX - 24, maxY + 20, minX + 9, maxY + 1)}
      <text x="${minX - 18}" y="${maxY + 40}" text-anchor="middle" class="svg-view-lbl">Вид спереди</text>

      <!-- Стрелка: Вид сбоку (справа-снизу, смотрит ↖) -->
      ${drawArrow(maxX + 24, maxY + 20, maxX - 9, maxY + 1)}
      <text x="${maxX + 18}" y="${maxY + 40}" text-anchor="middle" class="svg-view-lbl">Вид сбоку</text>
    </svg>
  `;
}

export function renderTaskSVG(task) {
  switch (task.id) {
    case 1: return renderTask1SVG(task);
    case 2: return renderTask2SVG(task);
    case 3: return renderTask3SVG(task);
    case 4: return renderTask4SVG(task);
    case 5: return renderTask5SVG(task);
    default: return '';
  }
}

export function getTaskStatementHTML(task) {
  switch (task.id) {
    case 1:
      return `
        <p>На рисунке изображён прямоугольник <b>ABCD</b> со сторонами <b>AB = ${task.params.ab} см</b> и <b>AD = ${task.params.ad} см</b>. На стороне <b>AD</b> отмечены точки <b>P</b> и <b>Q</b> так, что выполняется равенство <b>AP = PQ = QD</b>.</p>
        <p>Площади треугольников <b>PAB</b>, <b>QPB</b> и <b>DQB</b> обозначены соответственно <b>S₁</b>, <b>S₂</b> и <b>S₃</b>. Сравните площади этих треугольников, выберите обоснование и найдите площадь каждого из них.</p>
      `;
    case 2:
      return `
        <p>На рисунке изображён прямоугольник <b>ABCD</b>. На его стороне <b>DC</b> отмечена точка <b>P</b>. Известно, что <b>PC = ${task.params.pc} см</b>, <b>BC = ${task.params.bc} см</b>, а площадь треугольника <b>APB</b> в <b>${task.params.k}</b> ${pluralRaz(task.params.k)} больше площади треугольника <b>PBC</b>.</p>
        <p>Найдите площадь треугольника <b>DAP</b>.</p>
      `;
    case 3:
      return `
        <p>Два квадрата со сторонами <b>${task.params.a} см</b> и <b>${task.params.b} см</b> расположены так, как показано на рисунке.</p>
        <p>Найдите площадь закрашенного треугольника <b>BDP</b>.</p>
      `;
    case 4:
      return `
        <p>Для фигуры, изображённой на рисунке, известно следующее:</p>
        <ul class="task-bullets">
          <li><b>ABCD</b> — прямоугольник, площадь которого равна <b>${task.params.areaTotal} см²</b>;</li>
          <li><b>FC = CE = DE</b>;</li>
          <li><b>AD = ${task.params.ad} см</b>.</li>
        </ul>
        <p>Найдите площадь треугольника <b>AEF</b>.</p>
      `;
    case 5:
      return `
        <p>Изобразите на квадратной сетке <b>вид сверху</b>, <b>вид спереди</b> и <b>вид сбоку</b> данной пространственной фигуры (состоит из ${task.params.cubeCount} единичных кубиков).</p>
      `;
    default:
      return '';
  }
}

function pluralRaz(k) {
  if (k === 2 || k === 3 || k === 4) return 'раза';
  return 'раз';
}
