/* Waslagoo home page: plan finder, price table, currency. Works without it too: the page shows a 7-day trip in euros. */
(function () {
  var fr = /^fr/i.test(document.documentElement.lang);
  // Approximate EUR to GBP rate, updated by hand. Airalo always charges in euros.
  var RATE = 0.85;
  var $ = function (i) { return document.getElementById(i); };
  var cells = [].slice.call(document.querySelectorAll('.prow a'));
  var plans = cells.map(function (a) { return { d: +a.dataset.d, g: +a.dataset.g, p: +a.dataset.p, el: a }; });
  var tiles = document.querySelectorAll('.days-band i');
  var cur = 'EUR';
  try { if (localStorage.getItem('waslagoo-currency') === 'GBP') cur = 'GBP'; } catch (e) {}

  function num(x, n) { var s = x.toFixed(n); return fr ? s.replace('.', ',') : s; }
  function money(eur) { var v = num(cur === 'GBP' ? eur * RATE : eur, 2), s = cur === 'GBP' ? '£' : '€'; return fr ? v + '\u00a0' + s : s + v; }
  function days(n) { return n + (fr ? (n > 1 ? ' jours' : ' jour') : (n > 1 ? ' days' : ' day')); }
  function name(p) { return (p.g ? p.g + (fr ? ' Go' : ' GB') : (fr ? 'Illimité' : 'Unlimited')) + ', ' + days(p.d); }
  function perDay(p) { return money(p.p / p.d) + (fr ? ' / jour' : ' a day'); }

  // Cheapest plan that lasts the whole trip and covers the estimated use plus 10%
  function choose(d, use) {
    var need = d * use * 1.1;
    var ok = plans.filter(function (p) { return p.d >= d && (!p.g || p.g >= need); }).sort(function (a, b) { return a.p - b.p; });
    if (ok.length) return { p: ok[0] };
    var big = plans.filter(function (p) { return p.d >= d && p.g; }).sort(function (a, b) { return b.g - a.g || a.d - b.d; });
    return { p: big[0], short: true };
  }
  function showDay(d) {
    document.querySelectorAll('.prow').forEach(function (r) { r.classList.toggle('show', +r.dataset.day === d); });
    document.querySelectorAll('.day-tabs button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.day === d)); });
  }
  function render(moveTab) {
    var r = $('pf-days'), d = +r.value, use = +document.querySelector('.pf-use input:checked').value;
    var c = choose(d, use), p = c.p;
    r.style.setProperty('--v', ((d - 1) / 29 * 100) + '%');
    r.setAttribute('aria-valuetext', days(d));
    $('pf-dout').textContent = days(d);
    $('pf-plan').textContent = $('st-plan').textContent = name(p);
    $('pf-price').textContent = $('st-price').textContent = money(p.p);
    $('pf-day').textContent = perDay(p);
    $('pf-need').textContent = (fr ? 'Besoin estimé\u00a0: ' : 'You\'ll use about ') + num(d * use, 1) + (fr ? '\u00a0Go' : '\u00a0GB');
    $('pf-tip').textContent = c.short
      ? (fr ? 'C\'est le plus grand forfait pour cette durée. Vous pourrez recharger dans l\'application Airalo.' : 'This is the largest plan for that length. You can top up in the Airalo app.')
      : !p.g ? (fr ? 'Vérifiez les conditions d\'usage raisonnable d\'Airalo avant l\'achat.' : 'Check Airalo\'s fair-use terms before you buy.') : '';
    tiles.forEach(function (t, i) { t.classList.toggle('on', i < d); });
    plans.forEach(function (q) { q.el.classList.toggle('match', q === p); });
    if (moveTab) showDay(p.d);
  }
  function currency(c) {
    cur = c;
    plans.forEach(function (p) { p.el.querySelector('.pr').textContent = money(p.p); p.el.querySelector('.pd').textContent = perDay(p); });
    document.querySelectorAll('.cur button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cur === c)); });
    $('cur-note').hidden = c !== 'GBP';
    render(false);
  }

  $('finder').addEventListener('submit', function (e) { e.preventDefault(); });
  $('finder').addEventListener('input', function () { render(true); });
  document.querySelector('.cur').addEventListener('click', function (e) {
    var c = e.target.dataset.cur; if (!c) return;
    currency(c); try { localStorage.setItem('waslagoo-currency', c); } catch (x) {}
  });
  document.querySelector('.day-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (b) showDay(+b.dataset.day);
  });
  // Phone: keep the chosen plan in reach once the finder button has scrolled away
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      $('stick').classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe($('pf-go'));
  }
  currency(cur); render(true);
})();
