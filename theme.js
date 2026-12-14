// Apply the saved theme before the first paint, so a dark report does not flash
// light. An extension page cannot use an inline script: Chrome blocks it with
// the page Content Security Policy (script-src 'self').
(function () {
  var saved = localStorage.getItem('uad-theme');
  var dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  if (dark) document.documentElement.dataset.theme = 'dark';
})();
