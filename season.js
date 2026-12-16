/* Holiday themes + birthday greeting now live in gx-theme.js (one engine for every dashboard: short English greeting,
   colour strip, particles and one animated mascot per holiday; birthday chip + dancing cake).
   This file is kept so pages that still include season.js keep working — it only loads gx-theme.js once. */
(function () {
  if (window.__gxTheme || window.__gxSeason) return; window.__gxSeason = 1;
  const me = document.currentScript && document.currentScript.src;
  const s = document.createElement('script'); s.src = me ? new URL('gx-theme.js', me).href : '/gx-theme.js'; s.defer = true; document.head.appendChild(s);
})();
