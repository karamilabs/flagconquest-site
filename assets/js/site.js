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
