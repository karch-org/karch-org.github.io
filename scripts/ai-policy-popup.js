/* Popup that points visitors to the AI usage policy before they read the docs.
 *
 * - Shows on a docs page EVERY time the visitor arrives from the landing page
 *   (same-origin referrer is the landing page).
 * - Also shows once for a visitor who opens a docs page directly, without the
 *   landing page; that "seen" flag is stored in localStorage.
 * - NOT on the landing page itself, and NOT on the policy page.
 * - The script tag carries data-base (the GitHub Pages mirror base path), so
 *   paths and the policy link work on the mirror too.
 */
(function () {
  var SEEN_KEY     = 'karch-ai-policy-seen-v1';
  var base         = (document.currentScript && document.currentScript.dataset.base) || '';
  var landing_path = base + '/';
  var policy_path  = base + '/ai-policy/';

  function read_seen() {
    try { return localStorage.getItem(SEEN_KEY) === '1'; } catch (e) { return false; }
  }
  function write_seen() {
    try { localStorage.setItem(SEEN_KEY, '1'); } catch (e) {}
  }
  function to_dir_path(path) { return path.replace(/\/*$/, '/'); }

  function came_from_landing() {
    if (!document.referrer) return false;
    try {
      var ref = new URL(document.referrer);
      return ref.origin === location.origin && to_dir_path(ref.pathname) === landing_path;
    } catch (e) { return false; }
  }

  function build_dialog() {
    var dialog = document.createElement('dialog');
    dialog.className = 'kat-policy-popup';
    dialog.setAttribute('aria-labelledby', 'kat-policy-popup-title');
    dialog.innerHTML =
      '<h2 id="kat-policy-popup-title">AI usage policy</h2>' +
      '<p>Karch has a written policy on how AI tools are used in its code, ' +
      'documents, and papers. Please read it before you use or contribute to ' +
      'Kathryn or Carolyne.</p>' +
      '<div class="kat-policy-popup-actions">' +
      '<a class="kat-policy-popup-read" href="' + policy_path + '">Read the AI usage policy</a>' +
      '<button type="button" class="kat-policy-popup-close">Continue to the page</button>' +
      '</div>';
    dialog.querySelector('.kat-policy-popup-close').addEventListener('click', function () { dialog.close(); });
    return dialog;
  }

  function init() {
    var path = to_dir_path(location.pathname);
    if (path === landing_path) return;
    if (path === policy_path) { write_seen(); return; }
    if (document.querySelector('.kat-policy-popup')) return;
    if (!came_from_landing() && read_seen()) return;
    write_seen();
    var dialog = build_dialog();
    document.body.appendChild(dialog);
    dialog.showModal();
  }

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
