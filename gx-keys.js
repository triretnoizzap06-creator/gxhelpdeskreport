/* Keyboard shortcuts for every text field on the dashboard pages.
   - Ctrl/⌘+B in a plain <textarea> (or <input data-bold>) wraps the selection in **bold** (WhatsApp fields marked data-wa use *bold*);
     press again to remove it. It edits through the browser's own text command, so Ctrl/⌘+Z / Ctrl/⌘+Shift+Z undo & redo it like typing.
     Rich fields (rte.js) handle Ctrl+B themselves; fields marked data-nobold (codes, ticket lists…) are left alone.
   - Ctrl/⌘+C / X / V / Z / Y / A are never intercepted inside text fields, so copy, cut, paste, undo and redo always work.
   GXB(text) → escaped HTML with **bold** shown bold (for displaying what was typed). */
(function () {
  if (window.__gxkeys) return; window.__gxkeys = 1;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.GXB = s => esc(s).replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<b>$1</b>');
  const put = (el, a, b, text) => {   // replace [a,b) keeping the undo history
    el.focus(); el.setSelectionRange(a, b);
    let ok = false; try { ok = document.execCommand('insertText', false, text); } catch (e) {}
    if (!ok || el.value.slice(a, a + text.length) !== text) { el.setRangeText(text, a, b, 'end'); el.dispatchEvent(new Event('input', { bubbles: true })); }
  };
  document.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || String(e.key).toLowerCase() !== 'b') return;
    const el = e.target; if (!el || !(el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && el.hasAttribute('data-bold')))) return;
    if (el.readOnly || el.disabled || el.hasAttribute('data-nobold')) return;
    e.preventDefault(); e.stopPropagation();
    const a = el.selectionStart, b = el.selectionEnd, v = el.value, sel = v.slice(a, b);
    const M = el.hasAttribute('data-wa') ? '*' : '**', L = M.length;
    if (sel.length >= 2 * L && sel.startsWith(M) && sel.endsWith(M)) { const t = sel.slice(L, -L); put(el, a, b, t); el.setSelectionRange(a, a + t.length); return; }
    if (a >= L && v.slice(a - L, a) === M && v.slice(b, b + L) === M) { put(el, a - L, b + L, sel); el.setSelectionRange(a - L, a - L + sel.length); return; }
    const lead = sel.match(/^\s*/)[0], core = sel.trim(), tail = sel.slice(lead.length + core.length);   // spaces stay outside the stars
    put(el, a, b, lead + M + core + M + tail); el.setSelectionRange(a + lead.length + L, a + lead.length + L + core.length);
  }, true);
})();
