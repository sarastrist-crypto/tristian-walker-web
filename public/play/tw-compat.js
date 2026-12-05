/* Tristian Walker edition: a gentle note for older phones (December 5, 2026).
   The drawn phones need container units (Safari 16, Chrome 105) and the colours
   need color-mix (Safari 16.2, Chrome 111). On a browser missing either, show one
   calm line at the top pointing to the update help. Nothing else changes. */
(function () {
  try {
    // A browser too old to have CSS.supports at all is the one that most needs the
    // note, so only both checks passing explicitly keeps it hidden (Terra, Dec 5).
    var ok = !!(window.CSS && CSS.supports) &&
      CSS.supports('width', '1cqw') && CSS.supports('color', 'color-mix(in srgb, red 50%, blue)');
    if (ok) return;
    var go = function () {
      if (document.getElementById('tw-old')) return;
      var d = document.createElement('div');
      d.id = 'tw-old'; d.setAttribute('role', 'note');
      d.style.cssText = 'background:#FFD36E;color:#2B211A;padding:14px 18px;font:600 17px/1.5 Manrope,-apple-system,sans-serif;text-align:center';
      d.innerHTML = 'Your phone’s web browser is an older version, so some pictures here may not look right. ' +
        '<a href="/starter-kit/older-phones" style="display:inline-block;min-height:44px;line-height:44px;padding:0 6px;color:#2B211A;font-weight:800">Here’s how to update it.</a>';
      document.body.insertBefore(d, document.body.firstChild);
    };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  } catch (e) {}
})();
