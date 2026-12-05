// The only script on the site. Plays the muted home clip once it scrolls into view,
// unless the visitor asked for reduced motion or data saving. Without JS the clip
// simply waits for a tap on play.
(function () {
  var v = document.querySelector('video[data-autoplay]');
  if (!v || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var c = navigator.connection;
  if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (!v.paused) v.pause();
    });
  }, { threshold: 0.4 });
  io.observe(v);
})();

// Winter (Dec 1 to Jan 5 by the visitor's own clock, no setting, no cookie): falling snow, the winter picture, one line.
// Click to play: nothing of the game loads until the click. On a wide screen the game opens in the frame, on a phone the button opens /play/.
(function () {
  var d = new Date(), m = d.getMonth(), winter = m === 11 || (m === 0 && d.getDate() <= 5);
  var de = document.documentElement;
  if (winter) de.classList.add('winter');
  var pic = document.getElementById('playposter');
  if (pic) {
    var targetSrc = winter ? pic.getAttribute('data-winter') : pic.getAttribute('data-plain');
    var targetAlt = winter ? pic.getAttribute('data-alt-winter') : pic.getAttribute('data-alt-plain');
    if (targetSrc && pic.getAttribute('src') !== targetSrc) pic.src = targetSrc;
    if (targetAlt) pic.alt = targetAlt;
  }
  var btn = document.getElementById('playbtn'), box = document.getElementById('playbox'), fs = document.getElementById('fsbtn');
  if (btn && box && window.matchMedia) {
    btn.addEventListener('click', function (e) {
      if (!window.matchMedia('(min-width: 800px)').matches) return;
      e.preventDefault();
      var f = document.createElement('iframe');
      f.src = btn.getAttribute('href') + 'game/?holiday=early';
      f.title = 'Flag Conquest demo';
      f.setAttribute('allow', 'fullscreen; autoplay; gamepad');
      box.textContent = '';
      box.appendChild(f);
      f.focus();
      if (fs) {
        fs.hidden = false;
        fs.addEventListener('click', function () {
          var r = f.requestFullscreen || f.webkitRequestFullscreen;
          if (r) r.call(f); else window.open(btn.getAttribute('href'), '_self');
        });
      }
    });
  }
  if (!winter) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cv = document.createElement('canvas');
  cv.className = 'snow'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  var cx = cv.getContext('2d'), W = 0, H = 0, flakes = [], raf = 0, last = 0;
  function size() {
    W = cv.width = window.innerWidth; H = cv.height = window.innerHeight;
    var n = W < 700 ? 40 : 100;
    while (flakes.length < n) flakes.push({ x: Math.random() * W, y: Math.random() * H, s: Math.random() < .3 ? 4 : 3, v: 18 + Math.random() * 28, p: Math.random() * 6.28 });
    flakes.length = n;
  }
  function frame(t) {
    var dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    cx.clearRect(0, 0, W, H);
    cx.fillStyle = 'rgba(240,244,255,.85)';
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt; f.p += dt;
      var x = f.x + Math.sin(f.p) * 10;
      if (f.y > H) { f.y = -4; f.x = Math.random() * W; }
      cx.fillRect(Math.round(x), Math.round(f.y), f.s, f.s);
    }
    raf = requestAnimationFrame(frame);
  }
  function go() { if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  size(); window.addEventListener('resize', size);
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : go(); });
  go();
})();
