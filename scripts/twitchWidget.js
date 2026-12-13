const widget = document.getElementById('twitchWidget');

if (widget) {
  const launcher = document.getElementById('twitchLauncher');
  const panel = document.getElementById('twitchPanel');
  const header = panel.querySelector('.twitch-panel-header');
  const minimize = document.getElementById('twitchMinimize');
  const player = document.getElementById('twitchPlayer');
  const POSITION_KEY = 'mim-quiz-twitch-position-v1';
  const mobileLayout = window.matchMedia('(max-width: 760px)');
  const handleViewportMode = event => {
    if (!event.matches) return;
    if (player.hasAttribute('src')) player.removeAttribute('src');
    panel.hidden = true;
    launcher.hidden = false;
    launcher.setAttribute('aria-expanded', 'false');
  };
  mobileLayout.addEventListener?.('change', handleViewportMode);
  if (mobileLayout.matches) handleViewportMode(mobileLayout);

  let suppressLauncherClick = false;
  let dragState = null;

  const readSavedPosition = () => {
    try {
      const value = JSON.parse(localStorage.getItem(POSITION_KEY) || 'null');
      return value && Number.isFinite(value.x) && Number.isFinite(value.y) ? value : null;
    } catch {
      return null;
    }
  };

  const panelScale = () => {
    if (window.matchMedia('(max-width: 390px)').matches) return 0.74;
    if (window.matchMedia('(max-width: 600px)').matches) return 0.82;
    return 1;
  };

  const clampPosition = (x, y) => {
    const scale = panelScale();
    // Use the true layout size while open (offset dimensions ignore CSS transforms).
    const width = panel.hidden ? 434 * scale : panel.offsetWidth;
    const height = panel.hidden ? 388 * scale : panel.offsetHeight;
    const margin = 10;
    return {
      x: Math.max(margin, Math.min(x, window.innerWidth - width - margin)),
      y: Math.max(margin, Math.min(y, window.innerHeight - height - margin))
    };
  };

  const applyPosition = (x, y, persist = true) => {
    const point = clampPosition(x, y);
    widget.classList.add('is-positioned');
    widget.style.left = point.x + 'px';
    widget.style.top = point.y + 'px';
    widget.style.right = 'auto';
    widget.style.bottom = 'auto';

    if (persist) {
      try {
        localStorage.setItem(POSITION_KEY, JSON.stringify(point));
      } catch { /* Position persistence is optional. */ }
    }
    return point;
  };

  const ensurePosition = () => {
    const saved = readSavedPosition();
    if (saved) {
      applyPosition(saved.x, saved.y, false);
      return;
    }

    // Capture the default bottom-right placement before switching to free positioning.
    const rect = panel.hidden ? launcher.getBoundingClientRect() : panel.getBoundingClientRect();
    applyPosition(rect.left, rect.top);
  };

  const openPlayer = () => {
    if (suppressLauncherClick) {
      suppressLauncherClick = false;
      return;
    }

    panel.hidden = false;
    launcher.hidden = true;
    launcher.setAttribute('aria-expanded', 'true');
    ensurePosition();

    // Load Twitch only after the visitor opens the widget.
    if (!player.src) player.src = player.dataset.src;
  };

  const minimizePlayer = () => {
    panel.hidden = true;
    launcher.hidden = false;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
    // Keep the iframe alive so audio/video can continue while minimized.
  };

  const startDrag = (event, handle, mode) => {
    if (event.button !== undefined && event.button !== 0) return;
    const interactive = event.target.closest('a, button');
    if (interactive && !(mode === 'launcher' && interactive === launcher)) return;

    const surface = mode === 'panel' ? panel : launcher;
    const rect = surface.getBoundingClientRect();
    dragState = {
      pointerId: event.pointerId,
      handle,
      mode,
      startX: event.clientX,
      startY: event.clientY,
      originX: rect.left,
      originY: rect.top,
      moved: false
    };
    handle.setPointerCapture?.(event.pointerId);
    handle.classList.add('is-dragging');
    event.preventDefault();
  };

  const moveDrag = event => {
    if (!dragState || event.pointerId !== dragState.pointerId) return;

    const dx = event.clientX - dragState.startX;
    const dy = event.clientY - dragState.startY;
    if (!dragState.moved && Math.hypot(dx, dy) < 5) return;

    dragState.moved = true;
    applyPosition(dragState.originX + dx, dragState.originY + dy);
    event.preventDefault();
  };

  const stopDrag = event => {
    if (!dragState || (event.pointerId !== undefined && event.pointerId !== dragState.pointerId)) return;

    const finished = dragState;
    dragState = null;
    finished.handle.classList.remove('is-dragging');

    if (finished.mode === 'launcher' && finished.moved) {
      suppressLauncherClick = true;
      window.setTimeout(() => { suppressLauncherClick = false; }, 250);
    }
  };

  const bindDragHandle = (handle, mode) => {
    handle.addEventListener('pointerdown', event => startDrag(event, handle, mode));
    handle.addEventListener('pointermove', moveDrag);
    handle.addEventListener('pointerup', stopDrag);
    handle.addEventListener('pointercancel', stopDrag);
    handle.addEventListener('lostpointercapture', stopDrag);
  };

  bindDragHandle(header, 'panel');
  bindDragHandle(launcher, 'launcher');

  header.tabIndex = 0;
  header.setAttribute('aria-label', 'Перетаскивайте плеер мышью или пальцем. Для перемещения с клавиатуры используйте стрелки.');
  header.addEventListener('keydown', event => {
    const deltas = {
      ArrowLeft: [-16, 0],
      ArrowRight: [16, 0],
      ArrowUp: [0, -16],
      ArrowDown: [0, 16]
    };
    const delta = deltas[event.key];
    if (!delta || event.target.closest('a, button')) return;
    event.preventDefault();
    const rect = panel.getBoundingClientRect();
    const step = event.shiftKey ? 40 : 16;
    applyPosition(rect.left + delta[0] / 16 * step, rect.top + delta[1] / 16 * step);
  });

  window.addEventListener('resize', () => {
    const saved = readSavedPosition();
    if (saved) applyPosition(saved.x, saved.y);
  });

  launcher.addEventListener('click', openPlayer);
  minimize.addEventListener('click', minimizePlayer);

  const savedPosition = readSavedPosition();
  if (savedPosition) applyPosition(savedPosition.x, savedPosition.y, false);
}
