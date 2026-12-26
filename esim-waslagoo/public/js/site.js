/* Waslagoo: consent banner, statistics and partner-click tracking (all pages).
   Nothing that tracks is loaded before the visitor accepts. The partner links work either way. */
(function () {
  // Google Analytics 4 measurement ID, like 'G-XXXXXXXXXX'. Empty = Google Analytics is off.
  var GA_ID = '';
  var IMPACT_SRC = 'https://utt.impactcdn.com/P-A5955808-d328-4f7b-ae0d-db1a1e9fc1071.js';
  var KEY = 'waslagoo-consent';

  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function isFr() { return /^fr/i.test(document.documentElement.lang); }
  function load(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    if (GA_ID) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
      load('https://www.googletagmanager.com/gtag/js?id=' + GA_ID);
    }
    window.ire_o = 'impactStat';
    window.impactStat = window.impactStat || function () { (window.impactStat.a = window.impactStat.a || []).push(arguments); };
    window.impactStat('transformLinks');
    window.impactStat('trackImpression');
    load(IMPACT_SRC);
  }

  // Which partner button was clicked, and on which page
  function onClick(e) {
    var a = e.target.closest && e.target.closest('a[href*="airalo.pxf.io"]');
    if (!a || !window.gtag || read(KEY) !== 'yes') return;
    var pos = a.getAttribute('data-pos') || (a.closest('#plans') ? 'price-list' : a.closest('.cta-block') ? 'bottom' : a.closest('.planner') ? 'planner' : 'content');
    window.gtag('event', 'affiliate_click', {
      partner: 'airalo',
      position: pos,
      label: (a.getAttribute('data-label') || a.textContent).replace(/\s+/g, ' ').trim().slice(0, 60),
      transport_type: 'beacon'
    });
  }
  document.addEventListener('click', onClick);
  document.addEventListener('auxclick', function (e) { if (e.button === 1) onClick(e); });

  var css = '.wl-bar{position:fixed;left:12px;right:12px;bottom:12px;z-index:900;max-width:640px;margin:0 auto;display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center;justify-content:space-between;background:var(--bg);color:var(--ink);border:1px solid var(--edge);border-radius:14px;padding:14px 18px;box-shadow:0 12px 34px rgba(0,0,0,.22);font:14px/1.5 var(--font)}' +
    '.wl-bar p{margin:0;flex:1 1 280px;font-size:14px;color:var(--ink)}.wl-bar p a{color:inherit}.wl-bar div{display:flex;gap:8px}' +
    '.wl-bar button{font:600 14px var(--font);padding:11px 20px;border-radius:99px;border:1px solid #151515;background:#151515;color:#fff;cursor:pointer}' +
    '.wl-link{background:none;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer}' +
    '.wl-lang{background:#151515;color:#fff;text-align:center;padding:9px 16px;font:14px/1.5 var(--font);position:relative;z-index:30}.wl-lang a{color:#fff;font-weight:600}.wl-lang button{background:none;border:0;color:#fff;font-size:18px;line-height:1;margin-left:12px;padding:4px 8px;cursor:pointer}';

  function banner() {
    if (document.querySelector('.wl-bar')) return;
    var fr = isFr();
    var b = document.createElement('div');
    b.className = 'wl-bar';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', fr ? 'Choix des cookies' : 'Cookie choices');
    b.innerHTML = '<p>' + (fr
      ? 'Acceptez-vous les cookies de mesure ? Ils nous aident à savoir quels guides sont utiles. <a href="/privacy">En savoir plus</a>'
      : 'Can we use measurement cookies? They help us see which guides are useful. <a href="/privacy">Learn more</a>') +
      '</p><div><button type="button" data-c="no">' + (fr ? 'Refuser' : 'Decline') + '</button><button type="button" data-c="yes">' + (fr ? 'Accepter' : 'Accept') + '</button></div>';
    b.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c');
      if (!c) return;
      var before = read(KEY);
      save(KEY, c);
      b.remove();
      if (c === 'yes') start();
      else if (before === 'yes') {
        // consent withdrawn: remove the statistics cookies and reload without the scripts
        document.cookie.split(';').forEach(function (x) {
          var n = x.split('=')[0].trim();
          if (/^(_ga|IR_)/.test(n)) ['', ';domain=.waslagoo.com'].forEach(function (d) { document.cookie = n + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + d; });
        });
        location.reload();
      }
    });
    document.body.appendChild(b);
  }

  // English home page only: offer the French version to visitors whose browser is in French
  function suggestFrench() {
    if (location.pathname !== '/' || !/^fr/i.test(navigator.language || '') || read('waslagoo-lang-hint') === 'no') return;
    var d = document.createElement('div');
    d.className = 'wl-lang';
    d.lang = 'fr';
    d.innerHTML = 'Ce site existe aussi en français. <a href="/fr/">Voir en français</a><button type="button" aria-label="Fermer">×</button>';
    d.querySelector('button').addEventListener('click', function () { save('waslagoo-lang-hint', 'no'); d.remove(); });
    document.body.insertBefore(d, document.body.firstChild);
  }

  function init() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    // "Cookies" link beside the privacy link in the footer
    var p = document.querySelector('footer a[href="/privacy"]');
    if (p) {
      var k = document.createElement('button');
      k.type = 'button'; k.className = 'wl-link'; k.textContent = 'Cookies';
      p.after(' · ', k);
      k.addEventListener('click', banner);
    }
    document.querySelectorAll('[data-cookie-settings]').forEach(function (x) { x.addEventListener('click', banner); });
    suggestFrench();
    var c = read(KEY);
    if (c === 'yes') start(); else if (c !== 'no') banner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
