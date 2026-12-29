// Jour ou nuit : le choix du visiteur, sinon le réglage de son appareil.
(function () {
  var choix = null;
  try { choix = localStorage.getItem('theme'); } catch (e) {}
  var nuit = choix ? choix === 'nuit' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = nuit ? 'nuit' : 'jour';
})();
