// Website analytics, one file for all pages. WHY: one place to change what the site counts.
// Never send typed text, email or anything from LinkedIn from here.
(function () {
  var ID = 'G-4STR109LDN';
  // EU (27), rest of the EEA (IS, LI, NO), United Kingdom and Switzerland: no Analytics or ad cookies there.
  var NO_COOKIE_REGIONS = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT',
    'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH'];
  var tag = document.currentScript;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  // WHAT: marks the owner's own browser (?internal=1 on, ?internal=0 off). WHY: few visitors, own visits skew numbers.
  function isInternal() {
    try {
      var flag = new URLSearchParams(location.search).get('internal');
      if (flag === '1') localStorage.setItem('ea_internal', '1');
      if (flag === '0') localStorage.removeItem('ea_internal');
      return localStorage.getItem('ea_internal') === '1';
    } catch (e) { return false; } // storage can be blocked: the visit is then not marked
  }

  // The consent default must be queued before 'config', or cookies could be set first.
  gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied',
    region: NO_COOKIE_REGIONS
  });
  gtag('js', new Date());
  var config = {};
  // The uninstall page asks for no page view: a person who left must not count as a visit.
  if (tag && tag.hasAttribute('data-no-pageview')) config.send_page_view = false;
  if (isInternal()) config.traffic_type = 'internal';
  gtag('config', ID, config);

  var page = location.pathname.split('/').pop().replace(/\.html$/, '') || 'home';
  var STORE_LINKS = 'a[href*="chromewebstore.google.com/detail/"], a[href*="microsoftedge.microsoft.com/addons/detail/"]';

  // WHAT: true for a link that installs. WHY: the review button also goes to the store and must not count.
  function isInstallLink(a) { return a.id !== 'review' && a.href.indexOf('/reviews') === -1; }

  // WHAT: names where on the page a link sits. WHY: shows which button works.
  function placementOf(a) {
    if (page === 'bye') return 'bye';
    if (a.closest('header')) return 'top';
    if (a.closest('.hero, .hero__cta')) return 'hero';
    if (a.closest('.cta, .final')) return 'bottom';
    if (a.closest('footer')) return 'footer';
    return 'text';
  }

  // WHAT: tags one store link. WHY: the store's own analytics can then show the page and button.
  function tagLink(a) {
    var u = new URL(a.href);
    u.searchParams.set('utm_source', 'earlyapplyai.com');
    u.searchParams.set('utm_medium', 'website');
    u.searchParams.set('utm_campaign', page + '_' + placementOf(a));
    a.href = u.toString();
  }

  // WHAT: tags every install link. WHY: runs after the pages' Edge swap, which replaces the link address.
  function tagStoreLinks() {
    document.querySelectorAll(STORE_LINKS).forEach(function (a) { if (isInstallLink(a)) tagLink(a); });
  }
  if (document.readyState === 'complete') tagStoreLinks();
  else document.addEventListener('DOMContentLoaded', tagStoreLinks);

  // WHAT: puts the browser's own name in the Chrome-store install buttons ("Add to Brave", or "Add to your browser").
  // WHY: Brave, Vivaldi, Opera and Arc users otherwise read "Add to Chrome". Edge is handled by each page's own script (link to the Edge store).
  // Real Chrome lists "Google Chrome" in its brands, so it keeps the text. Brave hides its name, so it is asked directly.
  // Any other Chromium browser gets the neutral text. If the browser gives no brands at all, the text stays as it is.
  function nameInstallButtons() {
    var ua = navigator.userAgent;
    if (!/Chrome\//.test(ua) || /Mobi|Android|iPhone|iPad|iPod|CriOS|FxiOS|\sEdg\//.test(ua)) return;
    var brands = (navigator.userAgentData && navigator.userAgentData.brands) || [];
    if (!brands.length || brands.some(function (b) { return b.brand === 'Google Chrome'; })) return;

    // WHAT: swaps the word Chrome for the given name in the buttons that still go to the Chrome store.
    function rename(name) {
      document.querySelectorAll('a[data-store][href*="chromewebstore.google.com/detail/"]').forEach(function (a) {
        a.childNodes.forEach(function (n) { if (n.nodeType === 3) n.nodeValue = n.nodeValue.replace('Chrome', name); });
      });
    }
    var brave = navigator.brave && typeof navigator.brave.isBrave === 'function' ? navigator.brave.isBrave() : Promise.resolve(false);
    brave.then(function (yes) { rename(yes ? 'Brave' : 'your browser'); }, function () { rename('your browser'); });
  }
  if (document.readyState === 'complete') nameInstallButtons();
  else document.addEventListener('DOMContentLoaded', nameInstallButtons);

  // WHAT: guesses if this browser can install the extension. WHY: separates phone and Safari clicks.
  function canInstall() {
    var ua = navigator.userAgent;
    return /Chrome\//.test(ua) && !/Mobi|Android|iPhone|iPad|iPod|CriOS|FxiOS/.test(ua) ? 'yes' : 'no';
  }

  // WHAT: counts store and "send to my computer" clicks. WHY: one listener covers all pages.
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var send = e.target.closest('#send-btn, .send__mail');
    if (send) {
      var method = send.id !== 'send-btn' ? 'mail' : (navigator.share ? 'share' : 'copy');
      gtag('event', 'send_to_computer', { method: method, transport_type: 'beacon' });
      return;
    }
    var a = e.target.closest(STORE_LINKS);
    if (!a || !isInstallLink(a)) return;
    gtag('event', 'store_click', {
      store: a.href.indexOf('microsoftedge') > -1 ? 'edge' : 'chrome',
      page_path: location.pathname,
      placement: placementOf(a),
      can_install: canInstall(),
      transport_type: 'beacon'
    });
  });
})();
