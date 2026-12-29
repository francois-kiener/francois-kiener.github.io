// Bouton jour / nuit
document.querySelector('.theme').addEventListener('click', function () {
  var t = document.documentElement.dataset.theme === 'nuit' ? 'jour' : 'nuit';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('theme', t); } catch (e) {}
});

// Monorail : pendule inversé redressé par le pivotement d'une roue gyroscopique
(function () {
  var caisse = document.getElementById('caisse');
  if (!caisse) return;
  var volant = document.getElementById('volant');
  var boutonGyro = document.getElementById('gyro');
  var angle = 0, vitesse = 0, pivot = 0, actif = true, sens = 1, avant = 0, enCours = false;
  var BUTEE = 0.62;

  function dessiner() {
    caisse.setAttribute('transform', 'rotate(' + (angle * 180 / Math.PI).toFixed(2) + ' 200 300)');
    volant.setAttribute('rx', (7 + 29 * Math.abs(Math.sin(pivot))).toFixed(1));
  }

  function pas(dt) {
    var chute = 7 * Math.sin(angle);
    var dPivot = actif ? 30 * angle + 5 * vitesse : 0;   // vitesse de pivotement commandée
    vitesse += (chute - dPivot) * dt;                    // couple gyroscopique opposé à la chute
    angle += vitesse * dt;
    pivot += (dPivot * 0.8 - 1.2 * pivot) * dt;
    pivot = Math.max(-1.4, Math.min(1.4, pivot));
    if (Math.abs(angle) > BUTEE) { angle = BUTEE * Math.sign(angle); vitesse *= -0.25; }
  }

  function image(t) {
    var dt = Math.min((t - avant) / 1000, 0.04);
    avant = t;
    for (var i = 0; i < 4; i++) pas(dt / 4);
    dessiner();
    var repos = Math.abs(vitesse) < 0.002 && Math.abs(pivot) < 0.01 &&
      (Math.abs(angle) < 0.001 || (!actif && Math.abs(angle) >= BUTEE - 0.01));
    if (repos) { enCours = false; return; }
    requestAnimationFrame(image);
  }

  function lancer() {
    if (enCours) return;
    enCours = true;
    avant = performance.now();
    requestAnimationFrame(image);
  }

  function pousser() {
    if (!actif && Math.abs(angle) > 0.3) return;
    vitesse += 1.7 * sens;
    sens = -sens;
    lancer();
  }

  document.getElementById('pousser').addEventListener('click', pousser);
  boutonGyro.addEventListener('click', function () {
    actif = !actif;
    boutonGyro.setAttribute('aria-pressed', actif);
    boutonGyro.textContent = 'Gyroscope : ' + (actif ? 'en marche' : 'coupé');
    if (!actif && Math.abs(angle) < 0.02) vitesse += 0.15 * sens;
    lancer();
  });

  // Une première poussée quand le dessin apparaît, sauf si les animations sont réduites
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var vu = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { vu.disconnect(); setTimeout(pousser, 400); }
    }, { threshold: 0.6 });
    vu.observe(document.querySelector('.monorail'));
  }
})();
