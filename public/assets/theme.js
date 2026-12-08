// Light or dark. Follows the device until the visitor picks one; the choice is kept on this device.
// The same rule runs inline in the page head before first paint.
(function () {
  var KEY = 'psitransfer-theme';
  var root = document.documentElement;
  var system = window.matchMedia('(prefers-color-scheme: dark)');

  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function apply(theme) {
    root.dataset.theme = theme;
    // The browser or phone bar takes the background colour.
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#000000' : '#ffffff');
  }

  // The new colour grows as a circle from the button, unless the browser cannot do it
  // or the visitor asked for less motion.
  function switchTheme(theme, x, y) {
    try { localStorage.setItem(KEY, theme); } catch (e) { /* private mode: holds until reload */ }
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || calm) return apply(theme);
    var r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.classList.add('theme-switching');
    var t = document.startViewTransition(function () { apply(theme); });
    t.ready.then(function () {
      root.animate(
        { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 620, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(function () {});
    t.finished.finally(function () { root.classList.remove('theme-switching'); });
  }

  var button = document.getElementById('themeToggle');
  if (button) {
    button.addEventListener('click', function () {
      var b = button.getBoundingClientRect();
      switchTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', b.left + b.width / 2, b.top + b.height / 2);
    });
  }
  system.addEventListener('change', function () {
    var s = stored();
    if (s !== 'light' && s !== 'dark') apply(system.matches ? 'dark' : 'light');
  });
})();
