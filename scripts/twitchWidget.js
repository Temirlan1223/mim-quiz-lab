const widget = document.getElementById('twitchWidget');

if (widget) {
  const launcher = document.getElementById('twitchLauncher');
  const panel = document.getElementById('twitchPanel');
  const minimize = document.getElementById('twitchMinimize');
  const player = document.getElementById('twitchPlayer');

  const openPlayer = () => {
    panel.hidden = false;
    launcher.hidden = true;
    launcher.setAttribute('aria-expanded', 'true');

    // Load Twitch only after the visitor opens the widget.
    if (!player.src) {
      player.src = player.dataset.src;
    }
  };

  const minimizePlayer = () => {
    panel.hidden = true;
    launcher.hidden = false;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
    // Keep the iframe alive so audio/video can continue while minimized.
  };

  launcher.addEventListener('click', openPlayer);
  minimize.addEventListener('click', minimizePlayer);
}
