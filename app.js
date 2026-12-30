(() => {
  const STORAGE_KEY = 'bingo_2026_state_v1';
  const itemsById = new Map(window.BINGO_ITEMS.map((item) => [item.id, item]));
  const defaultOrder = window.BINGO_ITEMS.map((item) => item.id);
  const gridSize = Math.round(Math.sqrt(window.BINGO_ITEMS.length));
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  const els = {
    bunting: document.getElementById('bunting'),
    canvas: document.getElementById('fx-canvas'),
    board: document.getElementById('bingo-board'),
    miniRadar: document.getElementById('mini-radar'),
    statMarked: document.getElementById('stat-marked'),
    statTotal: document.getElementById('stat-total'),
    statLines: document.getElementById('stat-lines'),
    bingoBanner: document.getElementById('bingo-banner'),
    bingoBannerTitle: document.getElementById('bingo-banner-title'),
    bingoBannerSub: document.getElementById('bingo-banner-sub'),
    footerGridInfo: document.getElementById('footer-grid-info'),
    btnShuffle: document.getElementById('btn-shuffle'),
    btnShare: document.getElementById('btn-share'),
    btnShareText: document.getElementById('btn-share-text'),
    btnFireworks: document.getElementById('btn-fireworks'),
    btnReset: document.getElementById('btn-reset'),
    modal: document.getElementById('meme-modal'),
    modalTitle: document.getElementById('modal-title'),
    modalClose: document.getElementById('modal-close'),
    stageImage: document.getElementById('stage-image'),
    stageVideo: document.getElementById('stage-video'),
    stageCaption: document.getElementById('stage-caption'),
    stageLink: document.getElementById('stage-link'),
    stagePrev: document.getElementById('stage-prev'),
    stageNext: document.getElementById('stage-next'),
    modalThumbs: document.getElementById('modal-thumbs'),
    modalSlideCounter: document.getElementById('modal-slide-counter'),
    modalKeys: document.getElementById('modal-keys'),
    modalToggleMark: document.getElementById('modal-toggle-mark'),
    modalToggleLabel: document.getElementById('modal-toggle-label')
  };

  let state = loadState();
  let prevLinesCount = 0;
  let activeModal = { itemId: null, memeIdx: 0 };
  let touchStartX = null;

  /* --- Graphic Party Bunting Flags --- */
  function buildBunting() {
    const colors = ['#DB2B2B', '#117A54', '#FFBE2E', '#2A78B8'];
    const stageWidth = els.bunting.clientWidth || window.innerWidth;
    const count = Math.max(10, Math.min(32, Math.floor(stageWidth / 38)));
    els.bunting.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const flag = document.createElement('span');
      flag.className = 'flag';
      flag.style.setProperty('--flag-color', colors[i % colors.length]);
      els.bunting.appendChild(flag);
    }
  }

  /* --- Crisp Geometric Confetti & Fireworks Canvas --- */
  const fx = (() => {
    const ctx = els.canvas.getContext('2d');
    let width = 0;
    let height = 0;
    const particles = [];
    const palette = ['#DB2B2B', '#FFBE2E', '#117A54', '#2A78B8', '#FFFDF7', '#13221D'];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      els.canvas.width = Math.floor(width * dpr);
      els.canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function burst(x, y, count = 42, power = 8) {
      if (reducedMotionQuery.matches) return;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = (0.35 + Math.random() * 0.85) * power;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.4,
          size: 4 + Math.random() * 5,
          color: palette[Math.floor(Math.random() * palette.length)],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          life: 1,
          decay: 0.013 + Math.random() * 0.01,
          shape: i % 3 === 0 ? 'star' : i % 3 === 1 ? 'rect' : 'tri'
        });
      }
    }

    function celebrate() {
      if (reducedMotionQuery.matches) return;
      burst(width * 0.35, height * 0.26, 54, 8.8);
      setTimeout(() => burst(width * 0.78, height * 0.24, 54, 8.8), 140);
      setTimeout(() => burst(width * 0.56, height * 0.2, 68, 9.6), 280);
    }

    function drawStar(r) {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.38), Math.sin(a + Math.PI / 4) * (r * 0.38));
      }
      ctx.closePath();
      ctx.fill();
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18;
        p.vx *= 0.985;
        p.rot += p.vrot;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'star') {
          drawStar(p.size);
        } else if (p.shape === 'tri') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 0.7);
          ctx.lineTo(p.size * 0.7, p.size * 0.6);
          ctx.lineTo(-p.size * 0.7, p.size * 0.6);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        }
        ctx.restore();
      }

      requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener('resize', () => {
      resize();
      buildBunting();
    });
    requestAnimationFrame(tick);

    return { burst, celebrate };
  })();

  /* --- State --- */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const validOrder =
          Array.isArray(parsed.order) &&
          parsed.order.length === defaultOrder.length &&
          parsed.order.every((id) => itemsById.has(id))
            ? parsed.order
            : [...defaultOrder];
        const validMarked = Array.isArray(parsed.marked)
          ? parsed.marked.filter((id) => itemsById.has(id))
          : [];
        return { order: validOrder, marked: new Set(validMarked) };
      }
    } catch (_) {
      // ignore storage errors
    }
    return { order: [...defaultOrder], marked: new Set() };
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          order: state.order,
          marked: Array.from(state.marked)
        })
      );
    } catch (_) {
      // ignore storage errors
    }
  }

  function pluralize(n, one, few, many) {
    const abs = Math.abs(n) % 100;
    const mod10 = abs % 10;
    if (abs > 10 && abs < 20) return many;
    if (mod10 > 1 && mod10 < 5) return few;
    if (mod10 === 1) return one;
    return many;
  }

  function computeWinningLines() {
    const n = gridSize;
    const lines = [];

    for (let r = 0; r < n; r++) {
      const row = [];
      for (let c = 0; c < n; c++) row.push(r * n + c);
      lines.push(row);
    }
    for (let c = 0; c < n; c++) {
      const col = [];
      for (let r = 0; r < n; r++) col.push(r * n + c);
      lines.push(col);
    }

    const diag1 = [];
    const diag2 = [];
    for (let i = 0; i < n; i++) {
      diag1.push(i * n + i);
      diag2.push(i * n + (n - 1 - i));
    }
    lines.push(diag1, diag2);

    const completedLines = [];
    const bingoCellIndices = new Set();

    for (const line of lines) {
      const allMarked = line.every((idx) => state.marked.has(state.order[idx]));
      if (allMarked) {
        completedLines.push(line);
        line.forEach((idx) => bingoCellIndices.add(idx));
      }
    }

    return { count: completedLines.length, cellIndices: bingoCellIndices };
  }

  function renderBoard(allowCelebrate = false) {
    const total = state.order.length;
    const totalMemes = window.BINGO_ITEMS.reduce((acc, item) => acc + item.memes.length, 0);
    const { count: linesCount, cellIndices } = computeWinningLines();

    if (allowCelebrate && linesCount > prevLinesCount) {
      fx.celebrate();
    }
    prevLinesCount = linesCount;

    els.board.style.setProperty('--cols', String(gridSize));
    els.miniRadar.style.gridTemplateColumns = `repeat(${gridSize}, 12px)`;
    els.statMarked.textContent = String(state.marked.size);
    els.statTotal.textContent = `/${total}`;
    els.statLines.textContent = String(linesCount);
    els.statLines.classList.toggle('has-accent', linesCount > 0);
    els.footerGridInfo.textContent = `Табло ${gridSize}×${gridSize} · ${totalMemes} ${pluralize(totalMemes, 'мем', 'мема', 'мемов')} · квадратик отмечает сразу`;

    if (state.marked.size === total) {
      els.bingoBanner.hidden = false;
      els.bingoBannerTitle.textContent = 'Фулл-хаус!';
      els.bingoBannerSub.textContent = `Собраны все ${total} карточек (${linesCount} ${pluralize(linesCount, 'линия', 'линии', 'линий')})`;
    } else if (linesCount > 0) {
      els.bingoBanner.hidden = false;
      els.bingoBannerTitle.textContent = `Бинго — ${linesCount} ${pluralize(linesCount, 'линия', 'линии', 'линий')}!`;
      els.bingoBannerSub.textContent = 'Нажми сюда для праздничного салюта';
    } else {
      els.bingoBanner.hidden = true;
    }

    const boardFrag = document.createDocumentFragment();
    const radarFrag = document.createDocumentFragment();

    state.order.forEach((id, idx) => {
      const item = itemsById.get(id);
      const isMarked = state.marked.has(id);
      const isBingo = cellIndices.has(idx);
      const memeCount = item.memes.length;
      const firstMeme = item.memes[0];
      const isVideoOnly = memeCount > 0 && item.memes.every((m) => m.type === 'youtube');
      const thumbSrc = firstMeme
        ? (firstMeme.thumb ? firstMeme.thumb : encodeURI(firstMeme.src))
        : '';

      const row = Math.floor(idx / gridSize);
      const col = idx % gridSize;
      const tone = (row + col) % 4;

      // Mini radar dot
      const dot = document.createElement('span');
      dot.className = 'radar-dot';
      if (isBingo) dot.classList.add('is-bingo');
      else if (isMarked) dot.classList.add('is-marked');
      radarFrag.appendChild(dot);

      // Collectible Bingo Card
      const cell = document.createElement('div');
      cell.className = 'cell';
      if (isMarked) cell.classList.add('is-marked');
      if (isBingo) cell.classList.add('is-bingo');
      cell.setAttribute('role', 'gridcell');
      cell.setAttribute('tabindex', '0');
      cell.dataset.id = id;
      cell.dataset.index = String(idx);
      cell.dataset.tone = String(tone);

      const countText = memeCount === 0
        ? 'Без мема'
        : isVideoOnly
          ? 'Видео'
          : memeCount > 1
            ? `${memeCount} ${pluralize(memeCount, 'мем', 'мема', 'мемов')}`
            : '1 мем';

      cell.innerHTML = `
        <div class="cell-head">
          <div class="cell-preview-wrap">
            ${thumbSrc ? `<div class="cell-thumb">
              <img src="${thumbSrc}" alt="" loading="lazy">
              ${isVideoOnly ? '<span class="cell-thumb-play" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="7 5 19 12 7 19 7 5"></polygon></svg></span>' : ''}
            </div>` : ''}
            <span class="cell-count">${countText}</span>
          </div>
          <button
            type="button"
            class="cell-chip"
            aria-label="${isMarked ? 'Снять отметку' : 'Отметить пункт'}"
            aria-pressed="${isMarked ? 'true' : 'false'}"
            title="${isMarked ? 'Снять отметку' : 'Отметить «Было»'}"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </button>
        </div>
        <div class="cell-text"></div>
        <span class="cell-stamp" aria-hidden="true">${isBingo ? 'Бинго!' : 'Было!'}</span>
      `;

      cell.querySelector('.cell-text').textContent = item.text;

      const chipBtn = cell.querySelector('.cell-chip');
      chipBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        const rect = chipBtn.getBoundingClientRect();
        toggleMark(id, rect.left + rect.width / 2, rect.top + rect.height / 2);
      });

      cell.addEventListener('click', () => {
        openModal(id);
      });

      cell.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openModal(id);
        }
      });

      boardFrag.appendChild(cell);
    });

    els.board.innerHTML = '';
    els.board.appendChild(boardFrag);
    els.miniRadar.innerHTML = '';
    els.miniRadar.appendChild(radarFrag);
  }

  function toggleMark(id, originX, originY) {
    const adding = !state.marked.has(id);
    if (adding) {
      state.marked.add(id);
      if (typeof originX === 'number' && typeof originY === 'number') {
        fx.burst(originX, originY, 22, 5.5);
      }
    } else {
      state.marked.delete(id);
    }
    saveState();
    renderBoard(adding);
    if (activeModal.itemId === id) {
      updateModalMarkButton();
    }
  }

  function openModal(id) {
    const item = itemsById.get(id);
    if (!item || !item.memes || item.memes.length === 0) return;

    activeModal = { itemId: id, memeIdx: 0 };
    els.modalTitle.textContent = item.text;

    renderModalThumbs(item);
    renderModalSlide();
    updateModalMarkButton();

    els.modal.hidden = false;
    document.body.classList.add('modal-open');
    els.modalClose.focus();
  }

  function closeModal() {
    if (els.modal.hidden) return;
    const prevId = activeModal.itemId;
    els.stageVideo.src = '';
    els.stageVideo.hidden = true;
    els.modal.hidden = true;
    document.body.classList.remove('modal-open');
    activeModal = { itemId: null, memeIdx: 0 };

    if (prevId) {
      const cellEl = els.board.querySelector(`.cell[data-id="${prevId}"]`);
      if (cellEl) cellEl.focus();
    }
  }

  function renderModalThumbs(item) {
    if (item.memes.length <= 1) {
      els.modalThumbs.hidden = true;
      els.modalThumbs.innerHTML = '';
      return;
    }

    els.modalThumbs.hidden = false;
    els.modalThumbs.innerHTML = '';

    item.memes.forEach((meme, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'thumb-btn';
      btn.setAttribute('aria-label', `Мем ${idx + 1}: ${meme.caption || item.text}`);
      const img = document.createElement('img');
      img.src = meme.thumb ? meme.thumb : encodeURI(meme.src);
      img.alt = meme.caption || item.text;
      img.loading = 'lazy';
      btn.appendChild(img);
      btn.addEventListener('click', () => {
        activeModal.memeIdx = idx;
        renderModalSlide();
      });
      els.modalThumbs.appendChild(btn);
    });
  }

  function renderModalSlide() {
    const item = itemsById.get(activeModal.itemId);
    if (!item) return;

    const total = item.memes.length;
    const idx = ((activeModal.memeIdx % total) + total) % total;
    activeModal.memeIdx = idx;

    const meme = item.memes[idx];
    if (meme.type === 'youtube') {
      els.stageImage.hidden = true;
      els.stageImage.removeAttribute('src');
      els.stageVideo.hidden = false;
      els.stageVideo.classList.toggle('is-short', Boolean(meme.isShort));
      els.stageVideo.src = `https://www.youtube.com/embed/${meme.youtubeId}?rel=0&playsinline=1`;
      els.stageLink.href = meme.url || `https://www.youtube.com/watch?v=${meme.youtubeId}`;
      els.stageLink.hidden = false;
    } else {
      els.stageVideo.src = '';
      els.stageVideo.hidden = true;
      els.stageLink.hidden = true;
      els.stageImage.hidden = false;
      els.stageImage.src = encodeURI(meme.src);
      els.stageImage.alt = meme.caption || item.text;
    }

    els.stageCaption.textContent = meme.caption || '';
    els.stageCaption.hidden = !meme.caption;

    const hasMultiple = total > 1;
    els.stagePrev.hidden = !hasMultiple;
    els.stageNext.hidden = !hasMultiple;
    els.modalSlideCounter.textContent = `${idx + 1} / ${total}`;
    els.modalKeys.textContent = hasMultiple
      ? '← → листать · Esc закрыть'
      : 'Esc закрыть';

    if (hasMultiple) {
      const thumbs = els.modalThumbs.querySelectorAll('.thumb-btn');
      thumbs.forEach((btn, i) => btn.classList.toggle('is-active', i === idx));
    }
  }

  function updateModalMarkButton() {
    const isMarked = state.marked.has(activeModal.itemId);
    els.modalToggleMark.classList.toggle('is-marked', isMarked);
    els.modalToggleLabel.textContent = isMarked ? 'Отмечено «Было»' : 'Отметить «Было»';
    const icon = els.modalToggleMark.querySelector('.btn-mark-icon');
    icon.innerHTML = isMarked
      ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>'
      : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="3"></rect></svg>';
  }

  function stepSlide(delta) {
    const item = itemsById.get(activeModal.itemId);
    if (!item || item.memes.length <= 1) return;
    activeModal.memeIdx = (activeModal.memeIdx + delta + item.memes.length) % item.memes.length;
    renderModalSlide();
  }

  function shuffleBoard() {
    const arr = [...state.order];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    state.order = arr;
    saveState();
    renderBoard(false);
  }

  function resetMarks() {
    if (state.marked.size === 0) return;
    state.marked.clear();
    prevLinesCount = 0;
    saveState();
    renderBoard(false);
  }

  async function shareResult() {
    const n = gridSize;
    const { count: linesCount, cellIndices } = computeWinningLines();
    const rows = [];
    for (let r = 0; r < n; r++) {
      let line = '';
      for (let c = 0; c < n; c++) {
        const idx = r * n + c;
        const id = state.order[idx];
        if (cellIndices.has(idx)) {
          line += '🟨';
        } else if (state.marked.has(id)) {
          line += '🟥';
        } else {
          line += '🎄';
        }
      }
      rows.push(line);
    }

    const summary = [
      `🎄 Новогоднее Бинго 2026 — ${state.marked.size}/${state.order.length}` +
        (linesCount > 0 ? ` (${linesCount} ${pluralize(linesCount, 'линия', 'линии', 'линий')}!)` : ''),
      ...rows
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      els.btnShare.classList.add('is-copied');
      els.btnShareText.textContent = 'Скопировано!';
      setTimeout(() => {
        els.btnShare.classList.remove('is-copied');
        els.btnShareText.textContent = 'Поделиться сеткой';
      }, 1800);
    } catch (_) {
      window.prompt('Скопируйте результат:', summary);
    }
  }

  // Event listeners
  els.btnShuffle.addEventListener('click', shuffleBoard);
  els.btnReset.addEventListener('click', resetMarks);
  els.btnShare.addEventListener('click', shareResult);
  els.btnFireworks.addEventListener('click', () => fx.celebrate());
  els.bingoBanner.addEventListener('click', () => fx.celebrate());

  els.modalClose.addEventListener('click', closeModal);
  els.stagePrev.addEventListener('click', () => stepSlide(-1));
  els.stageNext.addEventListener('click', () => stepSlide(1));
  els.modalToggleMark.addEventListener('click', () => {
    if (activeModal.itemId) {
      const rect = els.modalToggleMark.getBoundingClientRect();
      toggleMark(activeModal.itemId, rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
  });

  els.modal.addEventListener('click', (event) => {
    if (event.target === els.modal) closeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (els.modal.hidden) return;
    if (event.key === 'Escape') {
      closeModal();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepSlide(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepSlide(1);
    }
  });

  els.modal.addEventListener('touchstart', (event) => {
    if (event.touches.length === 1) {
      touchStartX = event.touches[0].clientX;
    }
  }, { passive: true });

  els.modal.addEventListener('touchend', (event) => {
    if (touchStartX === null || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 45) {
      stepSlide(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  buildBunting();
  renderBoard(false);
})();
