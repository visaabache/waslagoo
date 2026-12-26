/* Waslagoo home page: plan finder, plan cards, currency and country. Without it the page shows a 7-day trip in euros. */
(function () {
  var fr = /^fr/i.test(document.documentElement.lang);
  // Rounded rates for 1 euro, December 2026, updated by hand. For information only: Airalo shows the final price.
  var RATES = { EUR: 1, GBP: 0.85, CHF: 0.925, SEK: 11.2, NOK: 10.7, DKK: 7.47, PLN: 4.42, CZK: 24.5, HUF: 366, RON: 5.35 };
  // Time zone on the visitor's own device -> country. Used only to pre-select a country and currency.
  var ZONES = { Vienna: 'AT', Brussels: 'BE', Sofia: 'BG', Zagreb: 'HR', Nicosia: 'CY', Famagusta: 'CY', Prague: 'CZ', Copenhagen: 'DK', Tallinn: 'EE', Helsinki: 'FI', Mariehamn: 'FI', Paris: 'FR', Berlin: 'DE', Busingen: 'DE', Athens: 'GR', Budapest: 'HU', Dublin: 'IE', Rome: 'IT', Riga: 'LV', Vilnius: 'LT', Luxembourg: 'LU', Malta: 'MT', Amsterdam: 'NL', Warsaw: 'PL', Lisbon: 'PT', Madeira: 'PT', Azores: 'PT', Bucharest: 'RO', Bratislava: 'SK', Ljubljana: 'SI', Madrid: 'ES', Canary: 'ES', Ceuta: 'ES', Stockholm: 'SE', Reykjavik: 'IS', Vaduz: 'LI', Oslo: 'NO', Chisinau: 'MD', Kiev: 'UA', Kyiv: 'UA', London: 'GB', Belfast: 'GB', Jersey: 'GB', Guernsey: 'GB', Isle_of_Man: 'GB', Zurich: 'CH', Tirane: 'AL', Andorra: 'AD', Sarajevo: 'BA', Monaco: 'MC', Podgorica: 'ME', Skopje: 'MK', San_Marino: 'SM', Belgrade: 'RS', Istanbul: 'TR' };
  var ROAM = fr ? {
    eu: ['Hors zone UE', 'Le Maroc ne fait pas partie des 32 pays où le roaming est inclus au tarif national. Votre opérateur fixe son propre prix.'],
    uk: ['Hors zone Europe', 'La plupart des opérateurs britanniques excluent le Maroc de leur zone Europe. Vérifiez le prix avant d\'utiliser vos données.'],
    x: ['Prix de votre opérateur', 'Les règles européennes de roaming ne s\'appliquent pas à votre forfait au Maroc. Vérifiez s\'il cite le Maroc avant de partir.']
  } : {
    eu: ['Outside the EU zone', 'Morocco isn\'t one of the 32 countries where you can roam like at home. Your network sets its own price there.'],
    uk: ['Outside most Europe zones', 'Most UK networks leave Morocco out of their Europe allowance. Your network sets its own price there, so check before you use data.'],
    x: ['Your network\'s own price', 'EU roaming rules don\'t apply to your plan in Morocco. Check whether it names Morocco before you leave.']
  };
  var USE = fr ? { '0.25': 'léger', '0.6': 'normal', '1.5': 'intensif' } : { '0.25': 'light', '0.6': 'typical', '1.5': 'heavy' };
  var TABS = [3, 5, 7, 10, 15, 30];
  var $ = function (i) { return document.getElementById(i); };
  var cards = [].slice.call(document.querySelectorAll('.plan')), seen = {}, plans = [];
  cards.forEach(function (a) {
    var k = a.dataset.d + '-' + a.dataset.g;
    if (!seen[k]) { seen[k] = { d: +a.dataset.d, g: +a.dataset.g, p: +a.dataset.p }; plans.push(seen[k]); }
    a.plan = seen[k];
  });
  var sel = $('cur'), from = $('from'), cur = 'EUR', here = null, saved = null;
  try { here = ZONES[Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop()]; } catch (e) {}
  try { saved = localStorage.getItem('waslagoo-currency'); } catch (e) {}
  if (here && from.querySelector('option[value=' + here + ']')) { from.value = here; cur = from.selectedOptions[0].dataset.c; }
  if (saved && RATES[saved]) cur = saved;

  function num(x, n) { var s = x.toFixed(n).replace(/\B(?=(\d{3})+$)/, n ? '' : (fr ? '\u202f' : ',')); return fr ? s.replace('.', ',') : s; }
  function money(eur) {
    var v = eur * RATES[cur];
    var s = RATES[cur] < 2 ? num(v, 2) : num(cur === 'HUF' ? Math.round(v / 10) * 10 : v < 20 ? Math.round(v * 10) / 10 : Math.round(v), v < 20 ? 1 : 0);
    var sym = { EUR: '€', GBP: '£' }[cur];
    return fr ? s + '\u00a0' + (sym || cur) : sym ? sym + s : cur + '\u00a0' + s;
  }
  function days(n) { return n + (fr ? (n > 1 ? ' jours' : ' jour') : (n > 1 ? ' days' : ' day')); }
  function gb(p) { return p.g ? p.g + (fr ? ' Go' : ' GB') : (fr ? 'Illimité' : 'Unlimited'); }
  function name(p) { return gb(p) + ', ' + days(p.d); }
  function perDay(p) { return money(p.p / p.d) + (fr ? ' / jour' : ' a day'); }

  // Cheapest plan that lasts the whole trip and covers the estimated use plus 10%
  function choose(d, use) {
    var need = d * use * 1.1;
    var ok = plans.filter(function (p) { return p.d >= d && (!p.g || p.g >= need); }).sort(function (a, b) { return a.p - b.p; });
    if (ok.length) return { p: ok[0] };
    var big = plans.filter(function (p) { return p.d >= d && p.g; }).sort(function (a, b) { return b.g - a.g || a.d - b.d; });
    return { p: big[0], short: true };
  }
  function render() {
    var r = $('pf-days'), d = +r.value, u = document.querySelector('.pf-use input:checked').value, use = +u;
    var c = choose(d, use), p = c.p, tab = TABS.filter(function (t) { return t >= d; })[0];
    r.style.setProperty('--v', ((d - 1) / 29 * 100) + '%');
    r.setAttribute('aria-valuetext', days(d));
    $('pf-dout').textContent = days(d);
    $('pf-plan').textContent = $('st-plan').textContent = name(p);
    $('pf-price').textContent = $('st-price').textContent = $('s1-p').textContent = $('eu-p').textContent = money(p.p);
    $('s1-gb').textContent = gb(p); $('s1-d').textContent = days(p.d);
    $('eu-n').textContent = name(p) + (fr ? '. Un prix fixe, connu avant le départ.' : '. One fixed price, known before you fly.');
    $('pf-day').textContent = perDay(p);
    $('pf-need').textContent = (fr ? 'Besoin estimé\u00a0: ' : 'You\'ll use about ') + num(d * use, 1) + (fr ? '\u00a0Go' : '\u00a0GB');
    $('pf-tip').textContent = c.short
      ? (fr ? 'C\'est le plus grand forfait pour cette durée. Vous pourrez recharger dans l\'application Airalo.' : 'This is the largest plan for that length. You can top up in the Airalo app.')
      : !p.g ? (fr ? 'Vérifiez les conditions d\'usage raisonnable d\'Airalo avant l\'achat.' : 'Check Airalo\'s fair-use terms before you buy.') : '';
    cards.forEach(function (a) {
      var m = a.plan === p;
      a.classList.toggle('match', m);
      a.querySelector('.tag').textContent = !m ? '' : c.short ? (fr ? 'Le plus grand forfait' : 'Largest plan') : (fr ? 'Idéal pour un usage ' + USE[u] : 'Best for ' + USE[u] + ' use');
    });
    document.querySelectorAll('.panel').forEach(function (x) { x.classList.toggle('show', +x.dataset.day === tab); });
    document.querySelectorAll('.day-tabs button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.day === tab)); });
  }
  function currency(c) {
    cur = sel.value = c;
    cards.forEach(function (a) { a.querySelector('.pr').textContent = money(a.plan.p); a.querySelector('.pd').textContent = perDay(a.plan); });
    $('cur-note').hidden = c === 'EUR';
    render();
  }
  function country() { var t = ROAM[from.selectedOptions[0].dataset.r]; $('eu-v').textContent = t[0]; $('eu-t').textContent = t[1]; }
  function keep(c) { currency(c); try { localStorage.setItem('waslagoo-currency', c); } catch (x) {} }

  $('finder').addEventListener('submit', function (e) { e.preventDefault(); });
  $('finder').addEventListener('input', render);
  sel.addEventListener('change', function () { keep(sel.value); });
  from.addEventListener('change', function () { country(); keep(from.selectedOptions[0].dataset.c); });
  document.querySelector('.day-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (b) { $('pf-days').value = b.dataset.day; render(); }
  });
  // Phone: keep the chosen plan in reach once the finder button has scrolled away
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      $('stick').classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe($('pf-go'));
  }
  country(); currency(cur);
})();
