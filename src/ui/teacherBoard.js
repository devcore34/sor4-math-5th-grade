// Высокопроизводительная доска учителя для электронных интерактивных досок и планшетов
// Оптимизации против лагов:
// 1) Двухслойный рендеринг (кэш завершённых штрихов committedCanvas + инкрементальная отрисовка активного штриха O(1))
// 2) Поддержка getCoalescedEvents() для идеально плавного почерка стилусом/пальцем
// 3) Ограничение DPR на 4K-досках (<= 1.5 на больших экранах) для 0% лагов на встроенных браузерах панелей
// 4) ResizeObserver для точного совпадения кончика стилуса и линии без смещения координат

export class NotebookCanvas {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { desynchronized: true }) || canvas.getContext('2d');

    // Внеэкранный буфер завершённых штрихов — позволяет рисовать за O(1) без перерисовки истории!
    this.committedCanvas = document.createElement('canvas');
    this.committedCtx = this.committedCanvas.getContext('2d');

    this.strokesByKey = new Map();
    this.currentKey = 'v1-t1';
    this.onDrawActivity = options.onDrawActivity || null;

    this.tool = 'pen'; // 'pen' | 'line' | 'eraser'
    this.color = options.defaultColor || '#1d4ed8';
    this.width = options.defaultWidth || 3.8;

    this.isDrawing = false;
    this.activePointerId = null;
    this.currentStroke = null;
    this.lastRenderedIdx = 0;
    this.rafId = null;
    this.pendingLineRedraw = false;

    this.cssWidth = 800;
    this.cssHeight = 600;
    this.dpr = 1;

    this._bindEvents();
    this._observeResize();
    this.resize();
  }

  getStrokes(key = this.currentKey) {
    if (!this.strokesByKey.has(key)) {
      this.strokesByKey.set(key, []);
    }
    return this.strokesByKey.get(key);
  }

  setKey(key) {
    if (this.currentKey === key) return;
    this.currentKey = key;
    this.isDrawing = false;
    this.activePointerId = null;
    this.currentStroke = null;
    this.rebuildCommitted();
  }

  setTool(tool) {
    this.tool = tool;
  }

  setColor(color) {
    this.color = color;
    if (this.tool === 'eraser') {
      this.tool = 'pen';
    }
  }

  setWidth(width) {
    this.width = width;
  }

  undo() {
    const strokes = this.getStrokes();
    if (strokes.length > 0) {
      strokes.pop();
      this.rebuildCommitted();
      return true;
    }
    return false;
  }

  clearCurrent() {
    this.strokesByKey.set(this.currentKey, []);
    this.currentStroke = null;
    this.rebuildCommitted();
  }

  _observeResize() {
    if (typeof ResizeObserver === 'undefined') return;
    let timer = null;
    this._ro = new ResizeObserver(() => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => this.resize(), 40);
    });
    this._ro.observe(this.canvas);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    // На больших 4K интерактивных досках DPR > 1.5 перегружает GPU встроенного браузера без визуальной пользы
    const maxDpr = rect.width > 1100 ? 1.5 : 2;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);

    if (
      this.canvas.width === targetW &&
      this.canvas.height === targetH &&
      Math.abs(this.cssWidth - rect.width) < 1 &&
      Math.abs(this.cssHeight - rect.height) < 1
    ) {
      return;
    }

    this.cssWidth = rect.width;
    this.cssHeight = rect.height;
    this.dpr = dpr;

    this.canvas.width = targetW;
    this.canvas.height = targetH;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.committedCanvas.width = targetW;
    this.committedCanvas.height = targetH;
    this.committedCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.rebuildCommitted();
  }

  _getNormalizedPoint(e, rect) {
    const x = (e.clientX - rect.left) / Math.max(1, rect.width);
    const y = (e.clientY - rect.top) / Math.max(1, rect.height);
    return {
      x: Math.max(0, Math.min(1, x)),
      y: Math.max(0, Math.min(1, y)),
    };
  }

  _bindEvents() {
    this.canvas.addEventListener('pointerdown', (e) => {
      // Игнорируем правую кнопку мыши и второе одновременное касание (защита от ладони на доске)
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (this.isDrawing && this.activePointerId !== null) return;
      e.preventDefault();

      // Точная синхронизация размеров перед первым штрихом
      const rect = this.canvas.getBoundingClientRect();
      if (Math.abs(rect.width - this.cssWidth) > 2 || Math.abs(rect.height - this.cssHeight) > 2) {
        this.resize();
      }

      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch (_) {}

      this.isDrawing = true;
      this.activePointerId = e.pointerId;
      this.onDrawActivity?.();

      const pt = this._getNormalizedPoint(e, rect);
      this.currentStroke = {
        tool: this.tool,
        color: this.color,
        width: this.tool === 'eraser' ? Math.max(22, this.width * 5.2) : this.width,
        points: [pt],
      };
      this.lastRenderedIdx = 0;

      // Рисуем начальную точку сразу (O(1))
      if (this.tool !== 'line') {
        this._drawDot(this.ctx, pt, this.currentStroke);
      } else {
        this._scheduleLinePreview();
      }
    }, { passive: false });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isDrawing || e.pointerId !== this.activePointerId || !this.currentStroke) return;
      e.preventDefault();

      const rect = this.canvas.getBoundingClientRect();
      const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
      const list = events && events.length > 0 ? events : [e];

      if (this.currentStroke.tool === 'line') {
        const lastEv = list[list.length - 1];
        const pt = this._getNormalizedPoint(lastEv, rect);
        if (this.currentStroke.points.length === 1) {
          this.currentStroke.points.push(pt);
        } else {
          this.currentStroke.points[1] = pt;
        }
        this._scheduleLinePreview();
        return;
      }

      // Инкрементальное добавление точек и отрисовка ТОЛЬКО новых сегментов (O(1)!)
      const pts = this.currentStroke.points;
      let added = false;
      for (const ev of list) {
        const pt = this._getNormalizedPoint(ev, rect);
        const prev = pts[pts.length - 1];
        const dx = (pt.x - prev.x) * this.cssWidth;
        const dy = (pt.y - prev.y) * this.cssHeight;
        if (dx * dx + dy * dy >= 3.2) {
          pts.push(pt);
          added = true;
        }
      }
      if (added) {
        this._renderIncrementalSegments();
      }
    }, { passive: false });

    const finishStroke = (e) => {
      if (!this.isDrawing || e.pointerId !== this.activePointerId) return;
      this.isDrawing = false;
      this.activePointerId = null;

      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
        this.pendingLineRedraw = false;
      }

      if (this.currentStroke && this.currentStroke.points.length > 0) {
        const stroke = this.currentStroke;
        this.getStrokes().push(stroke);
        // Переносим завершённый штрих в кэш committedCanvas (O(1) — без перерисовки старых!)
        this._drawFullStroke(this.committedCtx, stroke);
        this._blitCommittedToVisible();
      }
      this.currentStroke = null;
      this.lastRenderedIdx = 0;
    };

    this.canvas.addEventListener('pointerup', finishStroke);
    this.canvas.addEventListener('pointercancel', finishStroke);
  }

  _scheduleLinePreview() {
    if (this.pendingLineRedraw) return;
    this.pendingLineRedraw = true;
    this.rafId = requestAnimationFrame(() => {
      this.pendingLineRedraw = false;
      this.rafId = null;
      this._blitCommittedToVisible();
      if (this.currentStroke) {
        this._drawFullStroke(this.ctx, this.currentStroke);
      }
    });
  }

  _configureCtx(ctx, stroke) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = stroke.width;
    if (stroke.tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.fillStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = stroke.color;
      ctx.fillStyle = stroke.color;
    }
  }

  _drawDot(ctx, pt, stroke) {
    ctx.save();
    this._configureCtx(ctx, stroke);
    ctx.beginPath();
    ctx.arc(pt.x * this.cssWidth, pt.y * this.cssHeight, stroke.width / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _renderIncrementalSegments() {
    const stroke = this.currentStroke;
    const pts = stroke.points;
    if (pts.length < 2) return;

    const ctx = this.ctx;
    const w = this.cssWidth;
    const h = this.cssHeight;

    ctx.save();
    this._configureCtx(ctx, stroke);
    ctx.beginPath();

    // Плавные квадратичные кривые Безье между средними точками
    const startIdx = Math.max(1, this.lastRenderedIdx);
    for (let i = startIdx; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      if (i === 1) {
        ctx.moveTo(p0.x * w, p0.y * h);
        const midX = ((p0.x + p1.x) * 0.5) * w;
        const midY = ((p0.y + p1.y) * 0.5) * h;
        ctx.lineTo(midX, midY);
      } else {
        const pPrev = pts[i - 2];
        const prevMidX = ((pPrev.x + p0.x) * 0.5) * w;
        const prevMidY = ((pPrev.y + p0.y) * 0.5) * h;
        const curMidX = ((p0.x + p1.x) * 0.5) * w;
        const curMidY = ((p0.y + p1.y) * 0.5) * h;
        ctx.moveTo(prevMidX, prevMidY);
        ctx.quadraticCurveTo(p0.x * w, p0.y * h, curMidX, curMidY);
      }
    }
    ctx.stroke();
    ctx.restore();

    this.lastRenderedIdx = pts.length;
  }

  _drawFullStroke(ctx, stroke) {
    const pts = stroke.points;
    if (!pts || pts.length === 0) return;
    const w = this.cssWidth;
    const h = this.cssHeight;

    ctx.save();
    this._configureCtx(ctx, stroke);

    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0].x * w, pts[0].y * h, stroke.width / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (stroke.tool === 'line') {
      ctx.beginPath();
      ctx.moveTo(pts[0].x * w, pts[0].y * h);
      ctx.lineTo(pts[pts.length - 1].x * w, pts[pts.length - 1].y * h);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(pts[0].x * w, pts[0].y * h);
      for (let i = 1; i < pts.length - 1; i++) {
        const midX = ((pts[i].x + pts[i + 1].x) * 0.5) * w;
        const midY = ((pts[i].y + pts[i + 1].y) * 0.5) * h;
        ctx.quadraticCurveTo(pts[i].x * w, pts[i].y * h, midX, midY);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x * w, last.y * h);
      ctx.stroke();
    }

    ctx.restore();
  }

  _blitCommittedToVisible() {
    if (!this.canvas.width || !this.committedCanvas.width) return;
    this.ctx.save();
    this.ctx.globalCompositeOperation = 'source-over';
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.drawImage(this.committedCanvas, 0, 0);
    this.ctx.restore();
  }

  rebuildCommitted() {
    this.committedCtx.save();
    this.committedCtx.setTransform(1, 0, 0, 1, 0, 0);
    this.committedCtx.clearRect(0, 0, this.committedCanvas.width, this.committedCanvas.height);
    this.committedCtx.restore();

    const strokes = this.getStrokes();
    for (const s of strokes) {
      this._drawFullStroke(this.committedCtx, s);
    }
    this._blitCommittedToVisible();
  }
}
