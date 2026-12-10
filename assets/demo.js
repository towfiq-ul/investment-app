/* Interactive demo of the Investment app. Same example data as the app's Demo build
   (DemoData.kt) and the same rules (Rules.kt, Portfolio.kt, Shares.kt, Reminders.kt).
   Everything stays in this page; nothing is saved or sent anywhere. */
(function () {
  'use strict';
  var root = document.getElementById('demo-app');
  if (!root) return;

  var VERSION = 'v1.0.0(build 21)';
  var PLAY = 'https://play.google.com/store/apps/details?id=com.advancedinventorybd.investment';
  var COLORS = ['#2A78D6', '#EB6834', '#1BAF7A', '#EDA100', '#E87BA4'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var TAKA = 100;

  // ---------- dates and numbers ----------
  var today = new Date();
  var NOW = today.getFullYear() * 12 + today.getMonth(); // month index: year*12 + month(0-11)
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(ym, d) { return Math.floor(ym / 12) + '-' + pad(ym % 12 + 1) + '-' + pad(d); }
  var TODAY = iso(NOW, today.getDate());
  function ymOf(isoDate) { var p = isoDate.split('-'); return +p[0] * 12 + (+p[1] - 1); }
  function mName(ym) { return MONTHS[ym % 12] + ' ' + Math.floor(ym / 12); }
  function day(isoDate) { var p = isoDate.split('-'); return (+p[2]) + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0]; }
  function addDays(isoDate, n) { var d = new Date(isoDate + 'T00:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function period(a, b) {
    if (a === b) return mName(a);
    if (Math.floor(a / 12) === Math.floor(b / 12)) return MONTHS[a % 12] + '-' + MONTHS[b % 12] + ' ' + Math.floor(a / 12);
    return mName(a) + '-' + mName(b);
  }
  function monthsBetween(isoDate) { return Math.max(1, NOW - ymOf(isoDate) + 1); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function money(paisa, decimals) {
    if (decimals === undefined) decimals = true;
    var neg = paisa < 0, v = Math.abs(paisa) / 100;
    var s = v.toLocaleString('en-IN', { minimumFractionDigits: decimals ? 2 : 0, maximumFractionDigits: decimals ? 2 : 0 });
    return (neg ? '-' : '') + '৳' + s;
  }
  function signed(p) { return (p > 0 ? '+' : '') + money(p); }
  function pct(r, d) { return isFinite(r) ? (r * 100).toFixed(d === undefined ? 1 : d) + '%' : '–'; }
  function parseAmt(s) { var v = parseFloat(String(s).replace(/[,৳\s]/g, '')); return isFinite(v) && v > 0 ? Math.round(v * 100) : null; }
  function parseUnits(s) { var v = String(s).replace(/[,\s]/g, ''); return /^\d+$/.test(v) && +v > 0 ? +v : null; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  // ---------- data (as DemoData.kt) ----------
  var S, nextId;
  function id() { return ++nextId; }
  function seed() {
    nextId = 100;
    S = {
      investors: [{ id: 1, name: 'Arif' }, { id: 2, name: 'Nadia' }, { id: 3, name: 'Samir' }],
      investments: [
        { id: 1, name: 'Bus-DEMO-0001', type: 'biz', every: 1, payDay: 10, expected: 10500 * TAKA },
        { id: 2, name: 'Bus-DEMO-0002', type: 'biz', every: 1, payDay: 10, expected: 6500 * TAKA },
        { id: 3, name: 'BO-DEMO-0001', type: 'shares' },
      ],
      contributions: [
        { id: 1, inv: 1, who: 1, date: iso(NOW - 13, 5), amt: 300000 * TAKA },
        { id: 2, inv: 1, who: 2, date: iso(NOW - 13, 18), amt: 200000 * TAKA },
        { id: 3, inv: 2, who: 1, date: iso(NOW - 9, 10), amt: 200000 * TAKA },
        { id: 4, inv: 2, who: 3, date: iso(NOW - 9, 10), amt: 100000 * TAKA },
        { id: 5, inv: 2, who: 2, date: iso(NOW - 6, 14), amt: 100000 * TAKA },
        { id: 6, inv: 3, who: 2, date: iso(NOW - 7, 3), amt: 80000 * TAKA },
        { id: 7, inv: 3, who: 3, date: iso(NOW - 7, 3), amt: 40000 * TAKA },
      ],
      returns: [],
      trades: [
        { kind: 'BUY', date: iso(NOW - 7, 12), stock: 'GP', units: 150, amt: 42000 * TAKA },
        { kind: 'BUY', date: iso(NOW - 6, 8), stock: 'SQURPHARMA', units: 60, amt: 13200 * TAKA },
        { kind: 'BUY', date: iso(NOW - 5, 20), stock: 'WALTONHIL', units: 40, amt: 18400 * TAKA },
        { kind: 'DIVIDEND', date: iso(NOW - 4, 15), stock: 'GP', units: 0, amt: 3750 * TAKA },
        { kind: 'BONUS', date: iso(NOW - 3, 6), stock: 'WALTONHIL', units: 4, amt: 0 },
        { kind: 'SELL', date: iso(NOW - 2, 11), stock: 'SQURPHARMA', units: 30, amt: 7350 * TAKA },
        { kind: 'DIVIDEND', date: iso(NOW - 2, 24), stock: 'SQURPHARMA', units: 0, amt: 600 * TAKA },
        { kind: 'FEE', date: iso(NOW - 1, 9), stock: '', units: 0, amt: 450 * TAKA, notes: 'BO annual fee' },
      ].filter(function (t) { return t.date <= TODAY; }),
    };
    S.trades.forEach(function (t, i) { t.id = i + 1; t.inv = 3; t.notes = t.notes || ''; });
    var b1 = [9850, 10420, 9310, 11200, 10050, 9780, 10960, 11480, 10240, 9620, 10870, 11150];
    var b2 = [6120, 5840, 6480, 6950, 6210, 5990, 6730, 7040];
    b1.forEach(function (t, i) { var m = NOW - (12 - i); S.returns.push({ inv: 1, start: m, end: m, date: iso(m + 1, 10), amt: t * TAKA, cap: false, notes: '' }); });
    b2.forEach(function (t, i) { var m = NOW - (8 - i); S.returns.push({ inv: 2, start: m, end: m, date: iso(m + 1, 10), amt: t * TAKA, cap: false, notes: '' }); });
    S.returns = S.returns.filter(function (r) { return r.date <= TODAY; });
    // Leave Bus-DEMO-0002's latest month unpaid, so on any date Home has a return due to Record.
    var last2 = S.returns.filter(function (r) { return r.inv === 2; }).pop();
    S.returns = S.returns.filter(function (r) { return r !== last2; });
    S.returns.forEach(function (r, i) { r.id = i + 1; });
  }

  // ---------- lookups ----------
  function find(list, i) { for (var k = 0; k < list.length; k++) if (list[k].id === i) return list[k]; return null; }
  function nameOf(list, i) { var x = find(list, i); return x ? x.name : '?'; }
  function color(who) { for (var k = 0; k < S.investors.length; k++) if (S.investors[k].id === who) return COLORS[k % COLORS.length]; return '#999'; }
  function sw(who) { return '<i class="sw" style="background:' + color(who) + '"></i>'; }
  function isShares(inv) { var x = find(S.investments, inv); return !!x && x.type === 'shares'; }
  function closingReturn(inv) { for (var k = 0; k < S.returns.length; k++) if (S.returns[k].inv === inv && S.returns[k].cap) return S.returns[k]; return null; }
  function isClosed(inv) { return !!closingReturn(inv); }
  function firstDate(inv) { var d = null; S.contributions.forEach(function (c) { if (c.inv === inv && (!d || c.date < d)) d = c.date; }); return d; }

  // ---------- rules: splitting a return (Rules.kt) ----------
  function capitalOn(inv, date) {
    var caps = {};
    S.contributions.forEach(function (c) { if (c.inv === inv && c.date <= date) caps[c.who] = (caps[c.who] || 0) + c.amt; });
    return caps;
  }
  function split(inv, date, amt, withCap) {
    var caps = capitalOn(inv, date), ids = Object.keys(caps).map(Number), base = 0;
    ids.forEach(function (k) { base += caps[k]; });
    if (base <= 0) return null;
    var capBack = withCap ? base : 0, profit = amt - capBack, shares = {}, sum = 0, top = ids[0];
    ids.forEach(function (k) {
      var v = profit * caps[k] / base;
      shares[k] = v >= 0 ? Math.floor(v + 0.5) : -Math.floor(-v + 0.5);
      sum += shares[k];
      if (caps[k] > caps[top]) top = k;
    });
    if (profit - sum !== 0) shares[top] += profit - sum; // rounding leftover to the largest holder
    return { base: base, capBack: capBack, profit: profit, caps: caps, shares: shares };
  }

  // ---------- share accounts (Shares.kt) ----------
  function costOf(cost, held, sold) { return Math.round(cost * sold / held); }
  function book(inv, extraTrades, skipId) {
    var trades = S.trades.filter(function (t) { return t.inv === inv && t.id !== skipId; }).concat(extraTrades || []);
    trades.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id; });
    var units = {}, cost = {}, divs = {}, sold = {}, order = [], events = [], saleProfit = {}, over = null;
    function touch(s) { if (!(s in units)) { units[s] = 0; cost[s] = 0; divs[s] = 0; sold[s] = 0; order.push(s); } }
    trades.forEach(function (t) {
      var s = t.stock;
      if (t.kind === 'BUY') { touch(s); units[s] += t.units; cost[s] += t.amt; }
      else if (t.kind === 'BONUS') { touch(s); units[s] += t.units; }
      else if (t.kind === 'SELL') {
        touch(s);
        var held = units[s];
        if (t.units > held) { if (!over) over = { t: t, held: held }; return; }
        var out = t.units === held ? cost[s] : costOf(cost[s], held, t.units);
        units[s] = held - t.units; cost[s] -= out;
        var gain = t.amt - out; sold[s] += gain; saleProfit[t.id] = gain;
        if (gain !== 0) events.push({ t: t, profit: gain });
      } else if (t.kind === 'DIVIDEND') { touch(s); divs[s] += t.amt; events.push({ t: t, profit: t.amt }); }
      else if (t.kind === 'FEE') events.push({ t: t, profit: -t.amt });
    });
    var all = order.map(function (s) { return { stock: s, units: units[s], cost: cost[s], dividends: divs[s], saleProfit: sold[s] }; });
    var B = {
      trades: trades, events: events, saleProfit: saleProfit, oversell: over,
      holdings: all.filter(function (h) { return h.units > 0; }).sort(function (a, b) { return b.cost - a.cost; }),
      soldOut: all.filter(function (h) { return h.units <= 0; }),
    };
    function sum(kind) { return trades.filter(function (t) { return t.kind === kind; }).reduce(function (a, t) { return a + t.amt; }, 0); }
    B.moneyIn = S.contributions.filter(function (c) { return c.inv === inv; }).reduce(function (a, c) { return a + c.amt; }, 0);
    B.bought = sum('BUY'); B.soldFor = sum('SELL'); B.dividends = sum('DIVIDEND'); B.fees = sum('FEE');
    B.saleProfitTotal = Object.keys(saleProfit).reduce(function (a, k) { return a + saleProfit[k]; }, 0);
    B.profit = B.dividends + B.saleProfitTotal - B.fees;
    B.costHeld = B.holdings.reduce(function (a, h) { return a + h.cost; }, 0);
    B.cash = B.moneyIn - B.bought + B.soldFor - B.fees; // dividends are paid to the bank, not the BO account
    B.unitsOf = function (s) { for (var k = 0; k < B.holdings.length; k++) if (B.holdings[k].stock === s) return B.holdings[k].units; return 0; };
    return B;
  }
  function stockKey(s) { return String(s || '').trim().toUpperCase().replace(/\s+/g, ' '); }
  var KIND = { BUY: 'Buy', SELL: 'Sell', BONUS: 'Bonus', DIVIDEND: 'Dividend', FEE: 'Fee' };
  function tradeLabel(t) { return KIND[t.kind] + (t.stock ? ' · ' + t.stock : ''); }

  // All returns, including each share account's dividends, sale profit and fees as a one-month return.
  function allReturns() {
    var out = S.returns.slice();
    S.investments.forEach(function (i) {
      if (i.type !== 'shares') return;
      book(i.id).events.forEach(function (e) {
        var m = ymOf(e.t.date);
        out.push({ id: -e.t.id, inv: i.id, start: m, end: m, date: e.t.date, amt: e.profit, cap: false, notes: tradeLabel(e.t), share: true });
      });
    });
    return out;
  }

  // ---------- portfolio (Portfolio.kt) ----------
  function portfolio() {
    var P = { capital: 0, paid: 0, splits: [], byInv: {}, byWho: {}, months: [], invMonths: {}, count: 0 };
    S.investments.forEach(function (i) { P.byInv[i.id] = { cap: 0, profit: 0, by: {}, pay: {} }; });
    S.investors.forEach(function (v) { P.byWho[v.id] = { cap: 0, pay: 0 }; });
    S.contributions.forEach(function (c) {
      P.capital += c.amt; P.byWho[c.who].cap += c.amt;
      P.byInv[c.inv].cap += c.amt; P.byInv[c.inv].by[c.who] = (P.byInv[c.inv].by[c.who] || 0) + c.amt;
    });
    var monthMap = {};
    allReturns().forEach(function (r) {
      var sp = split(r.inv, r.date, r.amt, r.cap);
      P.splits.push({ r: r, sp: sp }); P.count++;
      if (!sp) return;
      P.paid += sp.profit; P.byInv[r.inv].profit += sp.profit;
      var n = r.end - r.start + 1;
      Object.keys(sp.shares).forEach(function (k) {
        var w = +k;
        P.byWho[w].pay += sp.shares[w];
        P.byInv[r.inv].pay[w] = (P.byInv[r.inv].pay[w] || 0) + sp.shares[w];
        for (var m = r.start; m <= r.end; m++) {
          monthMap[m] = monthMap[m] || {}; monthMap[m][w] = (monthMap[m][w] || 0) + sp.shares[w] / n;
          var im = P.invMonths[r.inv] = P.invMonths[r.inv] || {}; im[m] = im[m] || {}; im[m][w] = (im[m][w] || 0) + sp.shares[w] / n;
        }
      });
    });
    P.months = monthList(monthMap);
    P.splits.sort(function (a, b) { return a.r.date < b.r.date ? 1 : a.r.date > b.r.date ? -1 : b.r.id - a.r.id; });
    return P;
  }
  function monthList(map) {
    var keys = Object.keys(map).map(Number), out = [];
    if (!keys.length) return out;
    var lo = Math.min.apply(null, keys), hi = Math.max.apply(null, keys);
    for (var m = lo; m <= hi; m++) out.push({ ym: m, by: map[m] || {} });
    return out;
  }
  function total(by) { var t = 0; for (var k in by) t += by[k]; return t; }
  function periods(months, kind, onlyWho) {
    var groups = {}, order = [];
    months.forEach(function (m) {
      var y = Math.floor(m.ym / 12), mo = m.ym % 12, key;
      if (kind === 'm') key = m.ym;
      else if (kind === 'h') key = y * 12 + (mo < 6 ? 0 : 6);
      else if (kind === 'y') key = y * 12;
      else key = (mo >= 6 ? y : y - 1) * 12 + 6; // fiscal year 1 Jul – 30 Jun
      if (!groups[key]) { groups[key] = {}; order.push(key); }
      for (var w in m.by) if (!onlyWho || +w === onlyWho) groups[key][w] = (groups[key][w] || 0) + m.by[w];
    });
    return order.sort(function (a, b) { return b - a; }).map(function (key) {
      var y = Math.floor(key / 12), label;
      if (kind === 'm') label = mName(key);
      else if (kind === 'h') label = (key % 12 === 0 ? 'Jan-Jun ' : 'Jul-Dec ') + y;
      else if (kind === 'y') label = String(y);
      else label = 'FY ' + y + '-' + pad((y + 1) % 100);
      var by = {}; for (var w in groups[key]) by[w] = Math.round(groups[key][w]);
      return { label: label, by: by, total: total(by) };
    });
  }

  // ---------- return schedule (Reminders.kt) ----------
  function nextDue(inv) {
    var x = find(S.investments, inv);
    if (!x || x.type === 'shares' || !x.every || isClosed(inv)) return null;
    var lastEnd = null;
    S.returns.forEach(function (r) { if (r.inv === inv && (lastEnd === null || r.end > lastEnd)) lastEnd = r.end; });
    if (lastEnd === null) { var f = firstDate(inv); if (!f) return null; lastEnd = ymOf(f); }
    var from = lastEnd + 1, to = lastEnd + x.every, dueDate = iso(to + 1, Math.min(x.payDay, 28));
    var state = TODAY < dueDate ? 'Upcoming' : TODAY <= addDays(dueDate, 7) ? 'Due' : 'Overdue';
    return { inv: x, from: from, to: to, date: dueDate, state: state };
  }
  function dueChip(d) { return '<span class="d-pill ' + (d.state === 'Overdue' ? 'bad' : d.state === 'Due' ? 'warn' : '') + '">' + d.state + '</span>'; }

  // ---------- UI state ----------
  var stack, tab, kind, bar, showAll, toastTimer, dialog, theme, prefs, splashOn, filt, accTab, detKind, schedEdit, sheetOpen, actMode, invFilt;
  var form, cform, tform;
  function resetUi() {
    stack = ['main']; tab = 'home'; sheetOpen = false; actMode = 'all'; invFilt = 'open'; kind = 'h'; bar = null; showAll = false; dialog = null; accTab = 'hold'; detKind = 'y'; schedEdit = null;
    filt = { q: '', inv: 0, who: 0, status: '' };
    prefs = { autoBackup: true, reminders: true, summary: true, widget: false, lock: false, rated: false };
    form = { inv: 2, from: NOW - 1, to: NOW - 1, amt: '6,500', cap: false, date: TODAY, dmode: 'today', custom: false, notes: '' };
    cform = { who: 3, inv: 2, amt: '50,000', date: TODAY, dmode: 'today', newWho: '', newInv: 'Shop-DEMO-0001', type: 'biz' };
    resetTrade(3);
  }
  function resetTrade(acc) { tform = { acc: acc, kind: 'BUY', date: TODAY, stock: '', units: '', amt: '', notes: '' }; }
  function route() { return stack[stack.length - 1]; }
  function go(r) { stack.push(r); render(true); }
  function back() { if (stack.length > 1) stack.pop(); schedEdit = null; render(true); }

  function toast(msg) {
    var t = root.querySelector('.d-toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }
  function confirmBox(title, text, okLabel, onOk) { dialog = { title: title, text: text, ok: okLabel, onOk: onOk }; render(); }

  // ---------- small view helpers ----------
  function tile(label, value, sub) {
    return '<div class="d-tile"><div class="d-tl">' + label + '</div><div class="d-tv">' + value + '</div><div class="d-ts">' + sub + '</div></div>';
  }
  function card(title, sub, inner) { return '<div class="d-card">' + (title ? '<h4>' + title + '</h4>' : '') + (sub ? '<p class="d-muted">' + sub + '</p>' : '') + inner + '</div>'; }
  function legend() { return '<div class="d-legend">' + S.investors.map(function (v) { return '<span>' + sw(v.id) + esc(v.name) + '</span>'; }).join('') + '</div>'; }
  function arow(title, sub, act, extra) {
    return '<button type="button" class="d-arow" data-act="' + act + '"' + (extra || '') + '><span class="g"><div class="t">' + title + '</div>' +
      (sub ? '<div class="s">' + sub + '</div>' : '') + '</span><span class="d-chev">›</span></button>';
  }
  function switchRow(title, sub, key) {
    return '<button type="button" class="d-arow" data-pref="' + key + '" role="switch" aria-checked="' + !!prefs[key] + '"><span class="g"><div class="t">' + title + '</div>' +
      (sub ? '<div class="s">' + sub + '</div>' : '') + '</span><span class="d-switch' + (prefs[key] ? ' on' : '') + '"></span></button>';
  }
  function chart(months) {
    months = months.slice(-12);
    if (!months.length) return '<p class="d-muted">Add a return to see monthly income.</p>';
    var max = 0; months.forEach(function (m) { max = Math.max(max, total(m.by)); });
    max = max || 1;
    var W = 300, H = 130, bw = W / months.length, out = '';
    months.forEach(function (m, i) {
      var y = H, x = i * bw + bw * 0.18, w = bw * 0.64;
      S.investors.forEach(function (v) {
        var val = m.by[v.id] || 0; if (val <= 0) return;
        var h = val / max * (H - 6); y -= h;
        out += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + color(v.id) + '"' + (bar !== null && bar !== m.ym ? ' opacity=".35"' : '') + '/>';
      });
      out += '<rect class="d-hit" data-bar="' + m.ym + '" x="' + (i * bw) + '" y="0" width="' + bw + '" height="' + (H + 16) + '" fill="transparent"/>';
      out += '<text x="' + (i * bw + bw / 2) + '" y="' + (H + 12) + '" text-anchor="middle">' + MONTHS[m.ym % 12] + '</text>';
    });
    var sel = bar !== null ? months.filter(function (m) { return m.ym === bar; })[0] : null;
    sel = sel || months[months.length - 1];
    var detail = '<div class="d-bar-detail"><b>' + mName(sel.ym) + '</b><b>' + money(Math.round(total(sel.by))) + '</b>' +
      S.investors.map(function (v) { var a = Math.round(sel.by[v.id] || 0); return a ? '<span>' + sw(v.id) + esc(v.name) + '</span><span>' + money(a) + '</span>' : ''; }).join('') + '</div>';
    return '<svg class="d-chart" viewBox="0 0 ' + W + ' ' + (H + 16) + '" role="img" aria-label="Monthly income chart">' + out + '</svg>' + detail;
  }
  function periodRows(list, limit) {
    return list.slice(0, limit).map(function (p, idx) {
      var prev = list[idx + 1], ch = '';
      if (prev && prev.total) {
        var r = (p.total - prev.total) / Math.abs(prev.total);
        ch = r === 0 ? '<small>same as previous</small>' : '<small class="' + (r > 0 ? 'up' : 'down') + '">' + (r > 0 ? '▲ ' : '▼ ') + pct(Math.abs(r)) + ' vs previous</small>';
      }
      var who = S.investors.map(function (v) { var a = p.by[v.id] || 0; return a ? '<span>' + sw(v.id) + esc(v.name) + ' ' + money(a) + '</span>' : ''; }).join('');
      return '<div class="d-period"><div class="d-prow"><b>' + p.label + '</b><div class="d-pr"><b class="' + (p.total < 0 ? 'down' : 'up') + '">' +
        (p.total < 0 ? 'Loss ' + money(-p.total) : money(p.total)) + '</b>' + ch + '</div></div><div class="d-who">' + who + '</div></div>';
    }).join('');
  }
  function kindSeg(attr, current) {
    return '<div class="d-seg">' + [['m', 'Month'], ['h', 'Half-year'], ['y', 'Year'], ['f', 'Fiscal yr']].map(function (k) {
      return '<button type="button" ' + attr + '="' + k[0] + '" aria-pressed="' + (current === k[0]) + '">' + k[1] + '</button>';
    }).join('') + '</div>';
  }
  function logo(play) {
    var rain = 'M14 10.7c0 0-1.35 1.7-1.35 2.6a1.35 1.35 0 0 0 2.7 0c0-.9-1.35-2.6-1.35-2.6zM23 9.7c0 0-1.35 1.7-1.35 2.6a1.35 1.35 0 0 0 2.7 0c0-.9-1.35-2.6-1.35-2.6zM31 15.7c0 0-1.35 1.7-1.35 2.6a1.35 1.35 0 0 0 2.7 0c0-.9-1.35-2.6-1.35-2.6zM53 10.7c0 0-1.35 1.7-1.35 2.6a1.35 1.35 0 0 0 2.7 0c0-.9-1.35-2.6-1.35-2.6zM19 21.7c0 0-1.35 1.7-1.35 2.6a1.35 1.35 0 0 0 2.7 0c0-.9-1.35-2.6-1.35-2.6zM28 27.7c0 0-1.35 1.7-1.35 2.6a1.35 1.35 0 0 0 2.7 0c0-.9-1.35-2.6-1.35-2.6zM11 23.7c0 0-1.35 1.7-1.35 2.6a1.35 1.35 0 0 0 2.7 0c0-.9-1.35-2.6-1.35-2.6zM52 26.7c0 0-1.35 1.7-1.35 2.6a1.35 1.35 0 0 0 2.7 0c0-.9-1.35-2.6-1.35-2.6zM48 36.7c0 0-1.35 1.7-1.35 2.6a1.35 1.35 0 0 0 2.7 0c0-.9-1.35-2.6-1.35-2.6zM24 34.7c0 0-1.35 1.7-1.35 2.6a1.35 1.35 0 0 0 2.7 0c0-.9-1.35-2.6-1.35-2.6zM43 47.7c0 0-1.35 1.7-1.35 2.6a1.35 1.35 0 0 0 2.7 0c0-.9-1.35-2.6-1.35-2.6zM52 46.7c0 0-1.35 1.7-1.35 2.6a1.35 1.35 0 0 0 2.7 0c0-.9-1.35-2.6-1.35-2.6zM18 50.7c0 0-1.35 1.7-1.35 2.6a1.35 1.35 0 0 0 2.7 0c0-.9-1.35-2.6-1.35-2.6z';
    return '<svg class="d-logo' + (play ? ' play' : '') + '" viewBox="6 6 52 52" role="img" aria-label="Investment logo">' +
      '<rect x="6" y="6" width="52" height="52" rx="12" fill="#18365D"/>' +
      '<path class="a-rain" d="' + rain + '" fill="#FFFFFF" fill-opacity="0.75"/>' +
      '<g class="a-seed"><ellipse cx="12.5" cy="40" rx="3.6" ry="2.5" transform="rotate(-30 12.5 40)" fill="#F2B544"/></g>' +
      '<path class="a-curve" pathLength="1" d="M13 39C14 50 28 52 33 41S37 27 42 24" fill="none" stroke="#F2B544" stroke-width="3.5" stroke-linecap="round"/>' +
      '<g class="a-coin"><circle cx="42" cy="24" r="5" fill="#F2B544"/><circle cx="42" cy="24" r="2.4" fill="none" stroke="#18365D" stroke-width="1.4"/></g>' +
      '<path class="a-leafL" d="M42 18.5c-4 0-7-2.5-7-6.5 4 0 7 2.5 7 6.5z" fill="#F2B544"/>' +
      '<path class="a-leafR" d="M42 17.5c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5z" fill="#F2B544"/></svg>';
  }
  function opts(list, sel, filter, label) {
    return list.filter(filter || function () { return true; }).map(function (x) {
      return '<option value="' + x.id + '"' + (x.id === sel ? ' selected' : '') + '>' + esc(label ? label(x) : x.name) + '</option>';
    }).join('');
  }
  function invLabel(x) { return x.type === 'shares' ? x.name + ' · Share & Stocks' : x.name; }
  function newOpt(sel, what) { return '<option value="new"' + (sel === 'new' ? ' selected' : '') + '>+ New ' + what + '</option>'; }
  function monthOpts(sel) { var o = ''; for (var m = NOW; m >= NOW - 23; m--) o += '<option value="' + m + '"' + (m === sel ? ' selected' : '') + '>' + mName(m) + '</option>'; return o; }

  // ---------- v2 view helpers (the app's v2 design) ----------
  var ICON = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    invs: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    act: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    ppl: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>',
    cloud: '<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'
  };
  var FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function ic(n, s, w) { s = s || 22; return '<svg class="d-ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>'; }
  function av(who, s) { s = s || 36; var v = find(S.investors, who); return '<span class="d-avt" style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * 0.42) + 'px;background:' + color(who) + '">' + esc((v ? v.name : '?').charAt(0).toUpperCase()) + '</span>'; }
  function ownBar(by, h) { return '<div class="d-own" style="height:' + (h || 8) + 'px">' + S.investors.map(function (v) { var a = by[v.id] || 0; return a > 0 ? '<span style="flex:' + a + ';background:' + color(v.id) + '"></span>' : ''; }).join('') + '</div>'; }
  function chipRow(attr, items, cur) { return '<div class="d-chiprow">' + items.map(function (k) { return '<button type="button" ' + attr + '="' + k[0] + '" aria-pressed="' + (String(cur) === String(k[0])) + '">' + k[1] + '</button>'; }).join('') + '</div>'; }
  function seg(attr, items, cur) { return '<div class="d-seg">' + items.map(function (k) { return '<button type="button" ' + attr + '="' + k[0] + '" aria-pressed="' + (cur === k[0]) + '">' + k[1] + '</button>'; }).join('') + '</div>'; }
  function q(t) { return '<p class="d-q">' + t + '</p>'; }
  function sign(p) { return p > 0 ? '+' + money(p, false) : money(p, false); }
  function amtB(p) { return '<b class="d-amt ' + (p > 0 ? 'up' : p < 0 ? 'down' : '') + '">' + sign(p) + '</b>'; }
  function abbr(i) { var x = find(S.investments, i); if (!x) return '?'; if (x.type === 'shares') return 'BO'; var d = x.name.match(/(\d)\D*$/); return x.name.charAt(0).toUpperCase() + (d ? d[1] : ''); }
  function dayShort(isoDate) { var p = isoDate.split('-'); return (+p[2]) + ' ' + MONTHS[+p[1] - 1]; }
  function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5); }
  function bigAmt(attr, val) { return '<div class="d-bigamt"><label>Amount (৳)<span><i>৳</i><input inputmode="decimal" ' + attr + '="amt" value="' + esc(val) + '"></span></label></div>'; }
  function allDues() { return S.investments.map(function (i) { return nextDue(i.id); }).filter(Boolean); }

  // ---------- Home ----------
  function dueCard(d) {
    var late = d.state !== 'Upcoming', x = d.inv, about = x.expected ? ' · about ' + money(x.expected, false) : '';
    var sub = d.state === 'Overdue' ? '<span class="down">Overdue ' + plural(daysBetween(d.date, TODAY), 'day', 'days') + '</span>' + about
      : d.state === 'Due' ? (d.date === TODAY ? 'Due today' : 'Due since ' + dayShort(d.date)) + about : 'Due ' + dayShort(d.date) + about;
    var quick = late && x.expected;
    return '<div class="d-card"><div class="d-rowx"><span class="d-tag2' + (d.state === 'Overdue' ? ' warn' : '') + '">' + MONTHS[d.to % 12].toUpperCase() + '</span><div class="g"><b>' + esc(x.name) + '</b><small>' + sub + '</small></div>' +
      (quick ? '' : '<button type="button" class="d-ibtn" data-recordo="' + x.id + '" aria-label="Record return for ' + esc(x.name) + '">' + ic('chev', 20) + '</button>') + '</div>' +
      (quick ? '<div class="d-btns"><button type="button" class="d-primary" data-record="' + x.id + '" aria-label="Record ' + money(x.expected, false) + ' received">Record ' + money(x.expected, false) + '</button><button type="button" class="d-soft" data-recordo="' + x.id + '">Other amount</button></div>' : '') + '</div>';
  }
  function home() {
    var P = portfolio();
    function got(ym) { var t = 0, n = 0; P.splits.forEach(function (s) { if (s.sp && ymOf(s.r.date) === ym) { t += s.sp.profit; n++; } }); return { t: Math.round(t), n: n }; }
    var dues = allDues(), waiting = dues.filter(function (d) { return ymOf(d.date) <= NOW; });
    var now = got(NOW), last = got(NOW - 1), prev = got(NOW - 2);
    var exp = now.t + waiting.reduce(function (a, d) { return a + (d.inv.expected || 0); }, 0), diff = last.t - prev.t;
    var html = '<div class="d-hero2"><span class="d-m">Profit earned so far</span><span class="d-big">' + money(Math.round(P.paid), false) + '</span>' +
      '<span class="d-m"><b class="up">' + (P.capital ? pct(P.paid / P.capital) : '–') + '</b> cash yield on ' + money(P.capital, false) + ' put in</span></div>';
    html += '<div class="d-card"><div class="d-prow"><h4>' + FULL[NOW % 12] + ' so far</h4><small class="d-m">' + now.n + ' of ' + (now.n + waiting.length) + ' received</small></div>' +
      '<div class="d-amtline"><span class="d-mid">' + money(now.t, false) + '</span>' + (exp > now.t ? '<span class="d-m">of about ' + money(exp, false) + ' expected</span>' : '') + '</div>' +
      '<div class="d-prog"><span style="width:' + (exp ? Math.min(100, now.t / exp * 100) : 100).toFixed(1) + '%"></span></div>' +
      '<div class="d-foot"><span>' + FULL[(NOW - 1) % 12] + ' ' + money(last.t, false) + '</span>' +
      (prev.t ? '<span class="' + (diff >= 0 ? 'up' : 'down') + '">' + money(Math.abs(diff), false) + (diff >= 0 ? ' more' : ' less') + ' than ' + FULL[(NOW - 2) % 12] + '</span>' : '') + '</div></div>';
    if (dues.length) html += '<p class="d-cap">Returns due</p>' + dues.map(dueCard).join('');
    html += card('Income by month', 'Each return spread over the months it covers. Tap a bar.', legend() + chart(P.months));
    var list = periods(P.months, kind);
    html += card('Profit by period', '', kindSeg('data-kind', kind) +
      (list.length ? periodRows(list, showAll ? list.length : 3) : '<p class="d-muted">Add a return to see profit by period.</p>') +
      (list.length > 3 ? '<button type="button" class="d-link" data-act="more">' + (showAll ? 'Show less' : 'Show all ' + list.length) + '</button>' : ''));
    var caps = {}; S.investors.forEach(function (v) { caps[v.id] = P.byWho[v.id].cap; });
    html += '<div class="d-card"><div class="d-prow"><h4>Who owns what</h4><button type="button" class="d-link" data-tab="ppl" style="padding:0">Partners</button></div>' + ownBar(caps, 10) +
      S.investors.map(function (v) {
        var w = P.byWho[v.id]; if (!w.cap) return '';
        return '<button type="button" class="d-rowx" data-partner="' + v.id + '">' + av(v.id) + '<div class="g"><b>' + esc(v.name) + '</b><small>' + money(w.cap, false) + ' in · ' + pct(w.cap / P.capital) + '</small></div>' + amtB(Math.round(w.pay)) + '</button>';
      }).join('') + '</div>';
    return html + '<p class="d-backed">' + ic('cloud', 16) + 'Backed up 2 minutes ago</p>';
  }

  // ---------- Investments ----------
  function investments() {
    var P = portfolio();
    var open = S.investments.filter(function (i) { return !isClosed(i.id); }), closed = S.investments.filter(function (i) { return isClosed(i.id); });
    var list = invFilt === 'closed' ? closed : open;
    var working = open.reduce(function (a, i) { return a + P.byInv[i.id].cap; }, 0), profit = list.reduce(function (a, i) { return a + P.byInv[i.id].profit; }, 0);
    var html = chipRow('data-ifilt', [['open', 'Open · ' + open.length], ['closed', 'Closed · ' + closed.length]], invFilt) +
      '<div class="d-foot" style="margin:0"><span>' + (invFilt === 'closed' ? 'History' : money(working, false) + ' working') + '</span><span class="up">' + sign(Math.round(profit)) + ' so far</span></div>';
    html += list.map(function (i) {
      var x = P.byInv[i.id], first = firstDate(i.id), mo = first ? monthsBetween(first) : 0, stats, sub, r;
      if (i.type === 'shares') {
        var B = book(i.id); r = B.moneyIn ? B.profit / B.moneyIn : 0;
        sub = 'Share &amp; Stocks · ' + plural(B.holdings.length, 'stock', 'stocks');
        stats = [['Money in', money(B.moneyIn, false)], ['Profit', sign(Math.round(B.profit))], ['Cash', money(B.cash, false)]];
      } else {
        r = x.cap ? x.profit / x.cap : 0;
        sub = 'Business · ' + plural(Object.keys(x.by).length, 'partner', 'partners') + ' · ' + plural(mo, 'month', 'months');
        stats = [['Capital', money(x.cap, false)], ['Returns', sign(Math.round(x.profit))], ['A month', money(Math.round(x.profit / Math.max(1, mo)), false)]];
      }
      var d = nextDue(i.id), p = Math.max(0, Math.min(100, Math.round(r * 100)));
      var tag = isClosed(i.id) ? '<span class="d-pill">Closed</span>' : d && d.state !== 'Upcoming' ? '<span class="d-pill' + (d.state === 'Overdue' ? ' warn' : '') + '">' + d.state + '</span>' : '';
      return '<button type="button" class="d-icard" data-open="' + i.id + '"><div class="d-rowx"><span class="d-ring" style="--p:' + p + '"><span>' + p + '%</span></span><div class="g"><b>' + esc(i.name) + '</b><small>' + sub + '</small></div>' + tag + '</div>' +
        '<div class="d-stats">' + stats.map(function (s) { var c0 = s[1].charAt(0); return '<div><small>' + s[0] + '</small><b class="' + (c0 === '+' ? 'up' : c0 === '-' ? 'down' : '') + '">' + s[1] + '</b></div>'; }).join('') + '</div>' + ownBar(x.by, 6) + '</button>';
    }).join('') || '<p class="d-muted">No closed investments yet. Tick “With capital” on a final return to close one.</p>';
    return html + '<button type="button" class="d-dash" data-act="add-new">+ New investment</button><p class="d-note">Ring: share of capital earned back. Bar: who owns it.</p>';
  }

  // ---------- Activity ----------
  function matches(text) { return !filt.q || String(text).toLowerCase().indexOf(filt.q.toLowerCase()) >= 0; }
  function evRow(attr, inv, sub, amtHtml) {
    return '<button type="button" class="d-rowx" ' + attr + '><span class="d-tag2 soft">' + abbr(inv) + '</span><div class="g"><b>' + esc(nameOf(S.investments, inv)) + '</b><small>' + sub + '</small></div>' + amtHtml + '</button>';
  }
  function activity() {
    var P = portfolio();
    var invOk = function (inv) {
      if (filt.inv && inv !== filt.inv) return false;
      if (filt.status === 'open' && isClosed(inv)) return false;
      if (filt.status === 'closed' && !isClosed(inv)) return false;
      return true;
    };
    var pays = P.splits.filter(function (s) {
      if (!s.sp || !invOk(s.r.inv)) return false;
      if (filt.who && s.sp.shares[filt.who] === undefined) return false;
      var who = Object.keys(s.sp.shares).map(function (k) { return nameOf(S.investors, +k); }).join(' ');
      return matches(nameOf(S.investments, s.r.inv) + ' ' + who + ' ' + s.r.notes);
    });
    var ins = S.contributions.filter(function (c) {
      return invOk(c.inv) && (!filt.who || c.who === filt.who) && matches(nameOf(S.investments, c.inv) + ' ' + nameOf(S.investors, c.who));
    }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var trades = filt.who ? [] : S.trades.filter(function (t) { return invOk(t.inv) && matches(nameOf(S.investments, t.inv) + ' ' + t.stock + ' ' + t.notes + ' ' + KIND[t.kind]); });
    var inSum = ins.reduce(function (a, c) { return a + c.amt; }, 0), paidSum = pays.reduce(function (a, s) { return a + s.sp.profit; }, 0);
    var filtering = filt.q || filt.inv || filt.who || filt.status;

    var html = seg('data-amode', [['all', 'Everything'], ['pay', 'Payouts'], ['in', 'Money in']], actMode) +
      '<div class="d-form" style="gap:6px"><input type="search" data-q placeholder="Search investment, partner or notes" value="' + esc(filt.q) + '" aria-label="Search">' +
      '<div class="d-filters"><select data-filt="inv" aria-label="Investment"><option value="0">Investment ▾</option>' + opts(S.investments, filt.inv) + '</select>' +
      '<select data-filt="who" aria-label="Partner"><option value="0">Partner ▾</option>' + opts(S.investors, filt.who) + '</select>' +
      '<select data-filt="status" aria-label="Open or closed"><option value="">Open / closed ▾</option><option value="open"' + (filt.status === 'open' ? ' selected' : '') + '>Open</option><option value="closed"' + (filt.status === 'closed' ? ' selected' : '') + '>Closed</option></select></div>' +
      (filtering ? '<p class="d-note">Filtered <button type="button" class="d-link" data-act="clear" style="padding:0 0 0 6px">Clear</button></p>' : '') + '</div>';
    html += '<div class="d-stat2"><div><small>Money in</small><b>' + money(inSum, false) + '</b></div><div><small>Profit paid</small><b class="up">' + sign(Math.round(paidSum)) + '</b></div></div>';
    var none = '<p class="d-muted">Nothing matches the search and filters.</p>';

    if (actMode === 'pay') {
      return html + '<p class="d-note" style="margin:0 2px">Tap a return to see or delete it.</p><div class="d-card d-list">' + pays.slice(0, 20).map(function (s) {
        var r = s.r, sp = s.sp;
        return '<button type="button" class="d-rowx col" data-ret="' + r.id + '"><div class="d-prow"><div class="g"><b>' + esc(nameOf(S.investments, r.inv)) + ' · ' + (r.share ? esc(r.notes) : period(r.start, r.end)) + '</b><small>Received ' + dayShort(r.date) + (r.cap ? ' · with capital' : '') + '</small></div>' + amtB(Math.round(sp.profit)) + '</div>' +
          '<div class="d-pills2">' + S.investors.map(function (v) { var a = sp.shares[v.id]; return a !== undefined ? '<span>' + esc(v.name) + ' ' + sign(Math.round(a + (r.cap ? sp.caps[v.id] : 0))) + '</span>' : ''; }).join('') + '</div></button>';
      }).join('') + '</div>' + (pays.length ? '' : none);
    }
    if (actMode === 'in') {
      return html + (ins.length ? '<div class="d-card d-list">' + ins.slice(0, 20).map(function (c) {
        return '<button type="button" class="d-rowx" data-contrib="' + c.id + '">' + av(c.who) + '<div class="g"><b>' + esc(nameOf(S.investors, c.who)) + '</b><small>' + esc(nameOf(S.investments, c.inv)) + ' · ' + dayShort(c.date) + '</small></div><b class="d-amt">' + money(c.amt, false) + '</b></button>';
      }).join('') + '</div>' : none);
    }
    var ev = [];
    pays.forEach(function (s) { if (!s.r.share) ev.push({ date: s.r.date, h: evRow('data-ret="' + s.r.id + '"', s.r.inv, 'Return · ' + period(s.r.start, s.r.end) + ' · ' + dayShort(s.r.date) + (s.r.cap ? ' · with capital' : ''), amtB(Math.round(s.sp.profit))) }); });
    ins.forEach(function (c) { ev.push({ date: c.date, h: evRow('data-contrib="' + c.id + '"', c.inv, esc(nameOf(S.investors, c.who)) + ' put in · ' + dayShort(c.date), '<b class="d-amt">' + money(c.amt, false) + '</b>') }); });
    trades.forEach(function (t) {
      var a = t.kind === 'FEE' ? amtB(-t.amt) : t.kind === 'DIVIDEND' ? amtB(t.amt) : t.kind === 'BONUS' ? '<b class="d-amt">–</b>' : '<b class="d-amt">' + money(t.amt, false) + '</b>';
      ev.push({ date: t.date, h: evRow('data-trade="' + t.id + '"', t.inv, KIND[t.kind] + (t.stock ? ' · ' + esc(t.stock) : '') + (t.units ? ' ' + t.units + ' units' : '') + (t.notes ? ' · ' + esc(t.notes) : '') + ' · ' + dayShort(t.date), a) });
    });
    ev.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    if (!ev.length) return html + none;
    var out = '', cur = null, open = false;
    ev.slice(0, 40).forEach(function (e) {
      var ym = ymOf(e.date);
      if (ym !== cur) { if (open) out += '</div>'; out += '<p class="d-cap">' + FULL[ym % 12] + ' ' + Math.floor(ym / 12) + '</p><div class="d-card d-list">'; cur = ym; open = true; }
      out += e.h;
    });
    return html + out + (open ? '</div>' : '');
  }

  // ---------- Partners ----------
  function partners() {
    var P = portfolio();
    var html = S.investors.map(function (v) {
      var w = P.byWho[v.id], n = S.investments.filter(function (i) { return (P.byInv[i.id].by[v.id] || 0) > 0; }).length;
      return '<button type="button" class="d-icard" data-partner="' + v.id + '"><div class="d-rowx">' + av(v.id, 40) + '<div class="g"><b>' + esc(v.name) + '</b><small>' + plural(n, 'investment', 'investments') + ' · owns ' + pct(P.capital ? w.cap / P.capital : 0) + '</small></div><span class="d-chev2">' + ic('chev', 20) + '</span></div>' +
        '<div class="d-stats"><div><small>Capital</small><b>' + money(w.cap, false) + '</b></div><div><small>Payouts</small><b class="up">' + sign(Math.round(w.pay)) + '</b></div><div><small>ROI</small><b>' + pct(w.cap ? w.pay / w.cap : 0) + '</b></div></div></button>';
    }).join('');
    html += card('Share of capital vs share of payouts', 'Partners who joined later get less than their capital share. Tap a name.', S.investors.map(function (v) {
      var w = P.byWho[v.id], cs = P.capital ? w.cap / P.capital : 0, ps = P.paid ? w.pay / P.paid : 0;
      return '<button type="button" class="d-fair" data-partner="' + v.id + '"><div class="d-prow"><b>' + esc(v.name) + '</b><small class="d-m">' + pct(cs) + ' capital · ' + pct(ps) + ' payouts</small></div>' +
        '<div class="d-bar2"><span style="width:' + (cs * 100).toFixed(1) + '%;background:' + color(v.id) + '"></span></div><div class="d-bar2"><span style="width:' + (ps * 100).toFixed(1) + '%;background:' + color(v.id) + ';opacity:.55"></span></div></button>';
    }).join('') + '<p class="d-note">Top bar: capital share. Lighter bar: payout share.</p>');
    html += '<p class="d-cap">Sharing</p><div class="d-card d-list">' +
      '<button type="button" class="d-rowx" data-act="sharing"><span class="d-itile">' + ic('ppl', 20) + '</span><div class="g"><b>Partner sharing</b><small>Let a partner see chosen investments, read-only</small></div><span class="d-chev2">' + ic('chev', 20) + '</span></button>' +
      '<button type="button" class="d-rowx" data-act="sharing"><span class="d-itile">' + ic('eye', 20) + '</span><div class="g"><b>Shared with me</b><small>Investments partners share with you</small></div><span class="d-chev2">' + ic('chev', 20) + '</span></button></div>';
    return html;
  }

  // ---------- + sheet and the add forms ----------
  function sheetOpt(act, icon, t, s) { return '<button type="button" class="d-opt" data-act="' + act + '"><span class="d-itile">' + ic(icon, 20) + '</span><span class="g"><b>' + t + '</b><small>' + s + '</small></span><span class="d-chev2">' + ic('chev', 20) + '</span></button>'; }
  function addSheet() {
    var due = allDues().filter(function (d) { return d.state !== 'Upcoming'; })[0];
    return '<div class="d-scrim" data-act="sheet-close"></div><div class="d-sheet" role="dialog" aria-modal="true" aria-label="What do you want to add?"><span class="grab"></span><h5>What do you want to add?</h5>' +
      (due ? '<button type="button" class="d-opt hot" data-recordo="' + due.inv.id + '"><span class="d-tag2 warn">' + MONTHS[due.to % 12].toUpperCase() + '</span><span class="g"><b>Record ' + esc(due.inv.name) + '</b><small>' + (due.state === 'Overdue' ? 'Overdue' : 'Due now') + (due.inv.expected ? ' · about ' + money(due.inv.expected, false) : '') + '</small></span><span class="d-chev2">' + ic('chev', 20) + '</span></button>' : '') +
      sheetOpt('add-ret', 'chart', 'Return received', 'Profit paid out, split by each partner\'s capital') +
      sheetOpt('add-in', 'invs', 'Money put in', 'A partner put money into an investment') +
      sheetOpt('add-new', 'plus', 'New investment', 'Start a bus, a shop or a share account') + '</div>';
  }
  function ownAfter() {
    if (cform.inv === 'new') return '';
    var x = portfolio().byInv[cform.inv]; if (!x) return '';
    var by = {}, a = parseAmt(cform.amt) || 0, t = 0;
    for (var k in x.by) by[k] = x.by[k];
    if (cform.who !== 'new') by[cform.who] = (by[cform.who] || 0) + a;
    for (var w in by) t += by[w];
    if (!t) return '';
    return '<div class="d-card"><div class="d-prow"><small class="d-m" style="font-weight:600">Ownership after this</small><small style="font-weight:600">' + money(t, false) + '</small></div>' + ownBar(by, 10) +
      '<div class="d-legend" style="margin:8px 0 0">' + S.investors.map(function (v) { return by[v.id] ? '<span>' + sw(v.id) + esc(v.name) + ' ' + pct(by[v.id] / t, 0) + '</span>' : ''; }).join('') + '</div></div>';
  }
  function addMoneyIn() {
    var openInv = S.investments.filter(function (i) { return !isClosed(i.id); });
    if (cform.inv !== 'new' && !find(openInv, cform.inv)) cform.inv = openInv.length ? openInv[0].id : 'new';
    var isNew = cform.inv === 'new';
    var html = '<div class="d-form">' + q('Which investment?') + chipRow('data-cinv', openInv.map(function (i) { return [i.id, esc(i.name)]; }).concat([['new', '+ New']]), cform.inv);
    if (isNew) html += '<label>New investment name<input data-c="newInv" placeholder="e.g. Shop-0001" value="' + esc(cform.newInv) + '"></label>' +
      q('Kind of investment') + chipRow('data-ctype', [['biz', 'Business'], ['shares', 'Share &amp; Stocks']], cform.type) +
      (cform.type === 'shares' ? '<p class="d-note">A broker (BO) account. This amount is its first deposit. Buys, sells, dividends and fees go in from the account\'s page.</p>' : '');
    html += q('Who put money in?') + chipRow('data-cwho', S.investors.map(function (v) { return [v.id, esc(v.name)]; }).concat([['new', '+ New']]), cform.who);
    if (cform.who === 'new') html += '<label>New partner name<input data-c="newWho" placeholder="e.g. Rina" value="' + esc(cform.newWho) + '"></label>';
    html += bigAmt('data-c', cform.amt);
    html += q('Date') + chipRow('data-cday', [['today', 'Today'], ['yest', 'Yesterday'], ['pick', 'Pick date']], cform.dmode) +
      (cform.dmode === 'pick' ? '<input type="date" data-c="date" value="' + cform.date + '" max="' + TODAY + '" aria-label="Date">' : '');
    html += '<div class="d-live-c">' + ownAfter() + '</div>';
    return html + '<button type="button" class="d-primary" data-act="save-c">Save' + (isNew ? ' new investment' : '') + '</button><p class="d-note" style="text-align:center">Saved on this phone, then backed up to Google Drive</p></div>';
  }
  function perKey() { if (form.custom || form.to !== NOW - 1) return 'c'; var n = form.to - form.from + 1; return n === 1 ? '1' : n === 3 ? '3' : n === 6 ? '6' : 'c'; }
  function addReturn() {
    var openInv = S.investments.filter(function (i) { return !isClosed(i.id); });
    if (!openInv.length) return card('Add return', '', '<p class="d-muted">There is no open investment. Add money to an investment first.</p>');
    if (!find(openInv, form.inv)) form.inv = openInv[0].id;
    var html = '<div class="d-form">' + q('Which investment?') + chipRow('data-fin', openInv.map(function (i) { return [i.id, esc(i.name)]; }), form.inv) + '<p class="d-note">Only open investments are listed.</p>';
    if (isShares(form.inv)) {
      if (tform.acc !== form.inv) resetTrade(form.inv);
      return html + tradeFields() + '</div>';
    }
    var per = perKey(), nm = nameOf(S.investments, form.inv);
    html += q('Period') + chipRow('data-per', [['1', FULL[(NOW - 1) % 12]], ['3', '3 months'], ['6', '6 months'], ['c', 'Custom']], per) +
      (per === 'c' ? '<div class="d-two"><label>From<select data-f="from">' + monthOpts(form.from) + '</select></label><label>To<select data-f="to">' + monthOpts(form.to) + '</select></label></div>' : '<p class="d-note">' + period(form.from, form.to) + '</p>');
    html += q('Date received') + chipRow('data-fday', [['today', 'Today'], ['yest', 'Yesterday'], ['pick', 'Pick date']], form.dmode) +
      (form.dmode === 'pick' ? '<input type="date" data-f="date" value="' + form.date + '" max="' + TODAY + '" aria-label="Date received">' : '');
    html += bigAmt('data-f', form.amt) + '<label>Notes (optional)<input data-f="notes" value="' + esc(form.notes) + '"></label>' +
      '<label class="d-check"><input type="checkbox" data-f="cap"' + (form.cap ? ' checked' : '') + '> <span>With capital<br><small>Tick if this return also pays the capital back. The investment then closes and becomes history.</small></span></label>' +
      (form.cap ? '<div class="d-warn">' + esc(nm) + ' will close. No more money in or returns can be added to it. Its records stay in Activity and the charts.</div>' : '') +
      '<div class="d-live">' + returnPreview() + '</div>';
    return html + '<button type="button" class="d-primary" data-act="save-r">' + (form.cap ? 'Save and close investment' : 'Save return') + '</button></div>';
  }
  function returnPreview() {
    var amt = parseAmt(form.amt), box = '';
    if (!amt) return '<p class="d-muted">Enter the amount to see each partner\'s share.</p>';
    var sp = split(form.inv, form.date, amt, form.cap);
    if (!sp) return '<p class="d-bad">Nobody had money in this investment on or before ' + day(form.date) + '.</p>';
    var months = form.to - form.from + 1;
    box += '<div class="d-preview"><div class="d-prow"><b>Split preview</b><small>' + (form.cap ? 'profit ' : '') + money(Math.round(sp.profit / Math.max(1, months))) + ' / month</small></div>';
    S.investors.forEach(function (v) {
      if (sp.shares[v.id] === undefined) return;
      var share = sp.caps[v.id] / sp.base;
      var val = form.cap ? money(sp.caps[v.id] + sp.shares[v.id]) : money(sp.shares[v.id]);
      box += '<div class="d-line"><span>' + sw(v.id) + esc(v.name) + ' · ' + pct(share) + '</span><span>' + val + '</span></div>';
      if (form.cap) box += '<div class="d-line" style="padding-left:14px"><small>(capital ' + money(sp.caps[v.id], false) + ' + ' + (sp.shares[v.id] < 0 ? 'loss ' : 'profit ') + money(Math.abs(sp.shares[v.id])) + ')</small><span></span></div>';
    });
    box += '<p class="d-note">By capital in this investment on the date received (' + money(sp.base, false) + ')</p>';
    if (form.cap) box += '<div class="d-line d-tot"><span>Capital back ' + money(sp.capBack, false) + ' + ' + (sp.profit < 0 ? 'loss' : 'profit') + '</span><span class="' + (sp.profit < 0 ? 'down' : 'up') + '">' + money(Math.abs(sp.profit)) + '</span></div>';
    return box + '</div>';
  }
  function recordDue(inv) {
    var d = nextDue(inv); if (!d || !d.inv.expected) return;
    if (!split(inv, TODAY, d.inv.expected, false)) { toast('Nobody had money in ' + d.inv.name + '.'); return; }
    S.returns.push({ id: id(), inv: inv, start: d.from, end: d.to, date: TODAY, amt: d.inv.expected, cap: false, notes: '' });
    sheetOpen = false; render(); toast('Return saved: ' + d.inv.name + ', ' + period(d.from, d.to) + ', ' + money(d.inv.expected, false));
  }

  // ---------- share activity form (TradeFields) ----------
  function salePreview(B) {
    var s = stockKey(tform.stock), u = parseUnits(tform.units), rec = parseAmt(tform.amt);
    var h = B.holdings.filter(function (x) { return x.stock === s; })[0];
    if (!h || !u || u > h.units) return '';
    var c = u === h.units ? h.cost : costOf(h.cost, h.units, u);
    return '<div class="d-preview"><div class="d-kv"><span>Cost of ' + u + ' units</span><span>' + money(c) + '</span></div>' +
      (rec ? '<div class="d-kv"><span>Profit on sale</span><span class="' + (rec - c < 0 ? 'down' : 'up') + '">' + signed(rec - c) + '</span></div>' : '') + '</div>';
  }
  function tradeFields() {
    var B = book(tform.acc), k = tform.kind;
    var known = B.holdings.map(function (h) { return h.stock; }).concat(B.soldOut.map(function (h) { return h.stock; }));
    var sugg = k === 'SELL' ? B.holdings.map(function (h) { return h.stock; }) : known;
    var s = stockKey(tform.stock), held = known.indexOf(s) >= 0 ? '<p class="d-note">' + B.unitsOf(s) + ' units held</p>' : '';
    var amtLabel = k === 'BUY' ? 'Total paid (৳), commission included' : k === 'SELL' ? 'Total received (৳), after commission' : k === 'DIVIDEND' ? 'Dividend received (৳)' : 'Fee (৳)';
    return '<label>What happened</label><div class="d-chips">' + ['BUY', 'SELL', 'BONUS', 'DIVIDEND', 'FEE'].map(function (x) {
        return '<button type="button" data-tkind="' + x + '" aria-pressed="' + (k === x) + '">' + KIND[x] + '</button>';
      }).join('') + '</div>' +
      '<label>Date<input type="date" data-t="date" value="' + tform.date + '" max="' + TODAY + '"></label>' +
      (k !== 'FEE' ? '<label>Stock<input data-t="stock" value="' + esc(tform.stock) + '" autocomplete="off"></label><div class="d-t-held">' + held + '</div>' +
        (sugg.length ? '<div class="d-sugg">' + sugg.map(function (x) { return '<button type="button" data-stock="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' : '') : '') +
      (k === 'BUY' || k === 'SELL' || k === 'BONUS' ? '<label>Units<input inputmode="numeric" data-t="units" value="' + esc(tform.units) + '"></label>' : '') +
      (k !== 'BONUS' ? '<label>' + amtLabel + '<input inputmode="decimal" data-t="amt" value="' + esc(tform.amt) + '"></label>' : '<p class="d-note">Free units: no cost, so the average cost per unit goes down.</p>') +
      (k === 'DIVIDEND' ? '<p class="d-note">Dividends are paid to your bank account, so they count as profit but not as cash in the BO account.</p>' : '') +
      '<div class="d-t-live">' + (k === 'SELL' ? salePreview(B) : '') + '</div>' +
      '<label>' + (k === 'FEE' ? 'What for, e.g. BO annual fee' : 'Notes (optional)') + '<input data-t="notes" value="' + esc(tform.notes) + '"></label>' +
      '<button type="button" class="d-primary" data-act="save-t">Save</button>';
  }
  function saveTrade() {
    var k = tform.kind, s = k === 'FEE' ? '' : stockKey(tform.stock);
    var u = k === 'BUY' || k === 'SELL' || k === 'BONUS' ? parseUnits(tform.units) : 0;
    var a = k === 'BONUS' ? 0 : parseAmt(tform.amt);
    if (k !== 'FEE' && !s) { toast('Enter the stock name.'); return false; }
    if ((k === 'BUY' || k === 'SELL' || k === 'BONUS') && !u) { toast('Enter the number of units (a whole number).'); return false; }
    if (k !== 'BONUS' && !a) { toast('Enter an amount greater than 0.'); return false; }
    if (!tform.date || tform.date > TODAY) { toast('Pick a date up to today.'); return false; }
    var t = { id: id(), inv: tform.acc, kind: k, date: tform.date, stock: s, units: u || 0, amt: a || 0, notes: tform.notes };
    var check = book(tform.acc, [t]);
    if (check.oversell) { toast('Only ' + check.oversell.held + ' units of ' + check.oversell.t.stock + ' were held on ' + day(check.oversell.t.date) + '.'); return false; }
    S.trades.push(t);
    resetTrade(tform.acc);
    return true;
  }

  // ---------- Investment detail ----------
  function everyText(n) { return { 1: 'Every month', 3: 'Every quarter (3 months)', 6: 'Every 6 months', 12: 'Every year' }[n] || 'Every ' + n + ' months'; }
  function investmentDetail(inv) {
    var x = find(S.investments, inv); if (!x) { stack.pop(); return bodyFor(route()); }
    var P = portfolio(), d = P.byInv[inv], first = firstDate(inv), closed = closingReturn(inv);
    var rets = P.splits.filter(function (s) { return s.r.inv === inv; });
    var months = first ? monthsBetween(first) : 0;
    var html = '<div class="d-pills">' + (closed ? '<span class="d-pill warn">Closed ' + day(closed.date) + '</span>' : '<span class="d-pill good">Open</span>') +
      (first ? '<span class="d-note" style="margin:0">Started ' + day(first) + ' · ' + plural(months, 'month', 'months') + '</span>' : '') + '</div>';
    html += '<div class="d-tiles">' + tile('Capital', money(d.cap, false), plural(Object.keys(d.by).length, 'partner', 'partners')) + tile('Returns paid', money(d.profit), plural(rets.length, 'return', 'returns')) +
      tile('Yield so far', pct(d.cap ? d.profit / d.cap : 0, 2), 'not annualised') + tile('Average per month', money(Math.round(d.profit / Math.max(1, months)), false), 'profit') + '</div>';
    var sc;
    if (schedEdit) {
      sc = '<p class="d-muted">When does this investment usually pay? Reminders come on the due day and if a return is late.</p>' +
        '<label>Pays<select data-s="every">' + [1, 2, 3, 6, 12].map(function (o) { return '<option value="' + o + '"' + (+schedEdit.every === o ? ' selected' : '') + '>' + everyText(o) + '</option>'; }).join('') + '</select></label>' +
        '<label>Day of the month it usually arrives<input inputmode="numeric" data-s="payDay" value="' + esc(schedEdit.payDay) + '"></label>' +
        '<label>Expected amount, ৳ (optional)<input inputmode="decimal" data-s="expected" value="' + esc(schedEdit.expected) + '"></label>' +
        '<button type="button" class="d-primary" data-act="save-sched">Save</button><button type="button" class="d-outline" data-act="cancel-sched">Cancel</button>';
    } else if (x.every) {
      var nd = nextDue(inv);
      sc = '<div class="d-prow"><div><b>' + everyText(x.every) + ', around day ' + x.payDay + '</b>' +
        (nd ? '<small class="d-note" style="display:block">' + period(nd.from, nd.to) + ' · due ' + day(nd.date) + (x.expected ? ' · about ' + money(x.expected, false) : '') + '</small>' : '') + '</div>' + (nd ? dueChip(nd) : '') + '</div>' +
        '<div class="d-two"><button type="button" class="d-outline" data-act="edit-sched">Edit</button><button type="button" class="d-outline d-danger" data-act="remove-sched">Remove</button></div>';
    } else sc = '<p class="d-muted">No schedule. Set one to see when the next return is due and get a reminder.</p><button type="button" class="d-outline" data-act="edit-sched">Set</button>';
    if (!closed) html += card('Return schedule', '', sc);
    html += card('Who owns it', '', '<div class="d-own">' + S.investors.map(function (v) { var a = d.by[v.id] || 0; return a ? '<span style="width:' + (a / d.cap * 100).toFixed(2) + '%;background:' + color(v.id) + '"></span>' : ''; }).join('') + '</div>' +
      S.investors.map(function (v) { var a = d.by[v.id] || 0; return a ? '<button type="button" class="d-row" data-partner="' + v.id + '"><div><b>' + sw(v.id) + esc(v.name) + '</b><small>' + pct(a / d.cap) + ' · ' + money(a, false) + '</small></div><div class="d-r"><b>' + money(d.pay[v.id] || 0) + '</b><small>received</small></div></button>' : ''; }).join(''));
    html += card('Monthly income', '', chart(monthList(P.invMonths[inv] || {})));
    html += card('Returns', 'Tap a return to see or delete it.', rets.map(function (s) {
      var r = s.r; return '<button type="button" class="d-pay" data-ret="' + r.id + '"><div class="d-prow"><b>' + period(r.start, r.end) + '</b><b>' + money(r.amt) + '</b></div><small>Received ' + day(r.date) + (r.cap ? ' · with capital · closed the investment' : '') + '</small></button>';
    }).join('') || '<p class="d-muted">No returns yet.</p>');
    html += card('Money in', '', S.contributions.filter(function (c) { return c.inv === inv; }).map(function (c) {
      return '<button type="button" class="d-row" data-contrib="' + c.id + '"><div><b>' + sw(c.who) + esc(nameOf(S.investors, c.who)) + '</b><small>' + day(c.date) + '</small></div><div class="d-r"><b>' + money(c.amt, false) + '</b></div></button>';
    }).join(''));
    if (!closed) html += '<button type="button" class="d-primary" data-act="ret-for" data-inv="' + inv + '">Add return</button>';
    return html;
  }

  // ---------- Partner detail ----------
  function partnerDetail(who) {
    var v = find(S.investors, who); if (!v) { stack.pop(); return bodyFor(route()); }
    var P = portfolio(), w = P.byWho[who], since = null;
    S.contributions.forEach(function (c) { if (c.who === who && (!since || c.date < since)) since = c.date; });
    var payouts = P.splits.filter(function (s) { return s.sp && s.sp.shares[who] !== undefined; });
    var html = '<div class="d-card"><h4 style="font-size:18px">' + sw(who) + esc(v.name) + '</h4>' + (since ? '<p class="d-muted" style="margin:0">Partner since ' + day(since) + '</p>' : '') + '</div>';
    html += '<div class="d-tiles">' + tile('Capital', money(w.cap, false), pct(P.capital ? w.cap / P.capital : 0) + ' equity') + tile('Payouts', money(w.pay), plural(payouts.length, 'payout', 'payouts')) +
      tile('ROI', pct(w.cap ? w.pay / w.cap : 0, 2), 'not annualised') + tile('Share of payouts', pct(P.paid ? w.pay / P.paid : 0), 'of all payouts') + '</div>';
    html += '<button type="button" class="d-outline" data-act="statement" style="margin-top:0">Share statement (PDF)</button>';
    html += card('Stakes', '', S.investments.map(function (i) {
      var x = P.byInv[i.id], a = x.by[who] || 0; if (!a) return '';
      return '<button type="button" class="d-row" data-open="' + i.id + '"><div><b>' + esc(i.name) + '</b><small>' + pct(a / x.cap) + ' owned · ' + money(x.pay[who] || 0) + ' received</small></div><div class="d-r"><b>' + money(a, false) + '</b></div></button>';
    }).join(''));
    var list = periods(P.months, detKind, who);
    html += card('Profit by period', '', kindSeg('data-dkind', detKind) + (list.length ? periodRows(list, 4) : '<p class="d-muted">No payouts yet.</p>'));
    html += card('Payout history', '', payouts.slice(0, 15).map(function (s) {
      var a = s.sp.shares[who] + (s.r.cap ? s.sp.caps[who] : 0);
      return '<div class="d-row"><div><b>' + period(s.r.start, s.r.end) + '</b><small>' + esc(nameOf(S.investments, s.r.inv)) + (s.r.share ? ' · ' + esc(s.r.notes) : '') + ' · ' + day(s.r.date) + '</small></div><div class="d-r"><b class="' + (a < 0 ? 'down' : '') + '">' + money(a) + '</b></div></div>';
    }).join('') || '<p class="d-muted">No payouts yet.</p>');
    return html;
  }

  // ---------- Share account page ----------
  function accountPage(inv) {
    var x = find(S.investments, inv); if (!x) { stack.pop(); return bodyFor(route()); }
    var B = book(inv), P = portfolio(), d = P.byInv[inv], first = firstDate(inv);
    var html = '<div class="d-pills"><span class="d-pill good">Open</span><span class="d-pill">Share &amp; Stocks</span>' + (first ? '<span class="d-note" style="margin:0">Started ' + day(first) + '</span>' : '') + '</div>';
    html += '<div class="d-card">' +
      '<div class="d-kv"><span>Money in</span><span>' + money(B.moneyIn, false) + '</span></div>' +
      '<div class="d-kv"><span>Cost of shares held</span><span>' + money(B.costHeld) + '</span></div>' +
      '<div class="d-kv"><span>Cash in account</span><span>' + money(B.cash) + '</span></div>' +
      '<p class="d-note">Deposits − buys + sells − fees. Should match the broker\'s cash balance. Dividends go to the bank, so they are not in it.</p>' +
      '<div class="d-tot" style="font-weight:400"></div>' +
      '<div class="d-kv"><span>Dividends (paid to bank)</span><span>' + money(B.dividends) + '</span></div>' +
      (B.saleProfitTotal ? '<div class="d-kv"><span>Sale profit</span><span>' + signed(B.saleProfitTotal) + '</span></div>' : '') +
      (B.fees ? '<div class="d-kv"><span>Fees</span><span>' + money(-B.fees) + '</span></div>' : '') +
      '<div class="d-kv big"><span>Profit</span><span class="' + (B.profit < 0 ? 'down' : 'up') + '">' + signed(B.profit) + '</span></div>' +
      '<p class="d-note">Gain or loss on shares still held is not shown: it needs market prices.</p></div>';
    html += card('Who owns it', '', S.investors.map(function (v) { var a = d.by[v.id] || 0; return a ? '<button type="button" class="d-row" data-partner="' + v.id + '"><div><b>' + sw(v.id) + esc(v.name) + '</b><small>' + pct(a / d.cap) + ' · ' + money(a, false) + '</small></div><div class="d-r"><b>' + money(d.pay[v.id] || 0) + '</b><small>profit share</small></div></button>' : ''; }).join(''));
    html += '<div class="d-card flush"><div class="d-toggle2"><button type="button" data-acc="hold" aria-pressed="' + (accTab === 'hold') + '">Holdings</button><button type="button" data-acc="act" aria-pressed="' + (accTab === 'act') + '">Activity</button></div><div style="padding:0 12px">';
    if (accTab === 'hold') {
      html += B.holdings.map(function (h) {
        var avg = Math.round(h.cost / h.units);
        var extra = [h.dividends ? 'Dividends ' + money(h.dividends) : '', h.saleProfit ? 'Sale profit ' + signed(h.saleProfit) : ''].filter(Boolean).join(' · ');
        return '<div class="d-row"><div><b>' + esc(h.stock) + '</b><small>' + h.units + ' units · avg ' + money(avg) + '</small>' + (extra ? '<small>' + extra + '</small>' : '') + '</div><div class="d-r"><b>' + money(h.cost) + '</b></div></div>';
      }).join('') || '<p class="d-muted" style="padding-top:10px">No shares held.</p>';
      var gone = B.soldOut.filter(function (h) { return h.dividends || h.saleProfit; });
      if (gone.length) html += '<p class="d-label">Sold out</p>' + gone.map(function (h) { return '<div class="d-row"><div><b>' + esc(h.stock) + '</b></div><div class="d-r"><b>' + signed(h.dividends + h.saleProfit) + '</b></div></div>'; }).join('');
    } else {
      var acts = B.trades.map(function (t) { return { date: t.date, t: t }; }).concat(S.contributions.filter(function (c) { return c.inv === inv; }).map(function (c) { return { date: c.date, c: c }; }));
      acts.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      html += acts.map(function (a) {
        if (a.c) return '<button type="button" class="d-row" data-contrib="' + a.c.id + '"><div><b><span class="d-pill">Deposit</span> ' + esc(nameOf(S.investors, a.c.who)) + '</b><small>' + day(a.date) + '</small></div><div class="d-r"><b>' + money(a.c.amt, false) + '</b></div></button>';
        var t = a.t, sub = day(t.date) + (t.units ? ' · ' + t.units + ' units' : '') + (t.notes ? ' · ' + esc(t.notes) : '');
        if (t.kind === 'SELL' && B.saleProfit[t.id] !== undefined) sub += ' · profit ' + signed(B.saleProfit[t.id]);
        var cls = t.kind === 'DIVIDEND' ? 'good' : t.kind === 'FEE' ? 'warn' : '';
        return '<button type="button" class="d-row" data-trade="' + t.id + '"><div><b><span class="d-pill ' + cls + '">' + KIND[t.kind] + '</span> ' + esc(t.stock) + '</b><small>' + sub + '</small></div><div class="d-r"><b>' + (t.kind === 'BONUS' ? '–' : money(t.amt)) + '</b></div></button>';
      }).join('') || '<p class="d-muted">No activity yet.</p>';
    }
    html += '</div></div><button type="button" class="d-primary" data-act="add-activity" data-inv="' + inv + '">+ Add activity</button>';
    return html;
  }
  function tradeScreen(inv) { if (tform.acc !== inv) resetTrade(inv); return '<div class="d-card"><h4>' + esc(nameOf(S.investments, inv)) + '</h4>' + tradeFields() + '</div>'; }

  // ---------- Settings and About ----------
  function settings() {
    return '<div class="d-card"><div class="d-prow" style="align-items:center"><div style="display:flex;gap:10px;align-items:center"><span class="d-av" style="background:var(--navy);color:#fff;width:40px;height:40px;font-size:16px">A</span>' +
      '<div><b>Arif Rahman</b><div class="d-note" style="margin:0">arif@example.com</div></div></div><button type="button" class="d-link" data-act="signout" style="padding:0">Sign out</button></div></div>' +
      '<div class="d-label">Backup</div><div class="d-card"><h4>Google Drive backup</h4><p class="d-muted" style="margin:0">Backed up 2 minutes ago</p><p class="d-note">investment-backup.json in your Drive · ' +
      plural(S.contributions.length, 'investment', 'investments') + ', ' + plural(S.returns.length, 'return', 'returns') + '</p>' +
      '<div class="d-card flush" style="border:0;margin-top:6px">' + switchRow('Back up after every change', '', 'autoBackup') + '</div><button type="button" class="d-outline" data-act="backup">Back up now</button></div>' +
      '<div class="d-card flush">' + arow('Restore from Google Drive', 'Replaces the data on this phone with the backup', 'restore') + '</div>' +
      '<p class="d-note" style="padding:0 4px">Drive keeps earlier versions of the backup file, so a restore can be undone from Drive.</p>' +
      '<div class="d-label">Reports</div><div class="d-card flush">' + arow('Share statement', 'PDF of a partner\'s capital and payouts, to send on WhatsApp or email', 'statement') + '</div>' +
      '<div class="d-label">Reminders</div><div class="d-card flush">' + switchRow('Return reminders', 'Notify when a scheduled return is due or overdue. Set a schedule on an investment\'s page.', 'reminders') +
      switchRow('Monthly summary', 'On the 1st of each month, a summary of the month before: profit received, returns and new money in.', 'summary') + '</div>' +
      '<div class="d-label">Appearance</div><div class="d-card"><b>Theme</b><div class="d-seg">' + [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']].map(function (t) {
        return '<button type="button" data-theme="' + t[0] + '" aria-pressed="' + (theme === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<b>Language</b><div class="d-seg"><button type="button" data-act="lang" aria-pressed="false">System</button><button type="button" aria-pressed="true">English</button><button type="button" data-act="lang" aria-pressed="false">বাংলা</button></div></div>' +
      '<div class="d-label">Widget</div><div class="d-card flush">' + switchRow('Show amounts when locked', 'With the fingerprint lock on, the home-screen widget hides amounts unless this is on', 'widget') + '</div>' +
      '<div class="d-label">Security</div><div class="d-card flush">' + switchRow('Fingerprint lock', 'Ask for fingerprint or phone PIN when opening the app, and after 1 minute away', 'lock') + '</div>' +
      '<div class="d-label">About</div><div class="d-card flush">' + arow('About Investment', 'Version ' + VERSION, 'about') + '</div>';
  }
  function about() {
    return '<div class="d-hero">' + logo(true) + '<b>Investment</b><span class="d-note" style="margin:0">Version ' + VERSION + '</span></div>' +
      '<div class="d-card" style="font-size:13px;line-height:1.5">Investment helps a group of partners keep track of the money they put into shared investments, like buses or a share account, and split every return fairly by each partner\'s capital. Your data stays on your phone, with a backup in your own Google Drive.</div>' +
      '<div class="d-label">Developer</div><div class="d-card"><b>Towfiqul Islam</b><p class="d-muted" style="margin:2px 0 0">Owner, Morph Technologies</p><p class="d-muted" style="margin:8px 0 0">Investment is a concern of M-Tech.</p></div>' +
      '<div class="d-card flush">' + arow('Contact us', 'towfiq106@gmail.com', 'contact') + arow('Share app', 'Send the Google Play link to a partner', 'share') +
      arow('Privacy policy', 'What the app stores and where your data goes', 'privacy') + (prefs.rated ? '' : arow('Rate this app', 'Share your experience on Google Play', 'rate')) + '</div>' +
      '<div class="d-copy">© 2026 M-Tech</div>';
  }

  // ---------- render ----------
  function titleFor(r) {
    if (r === 'settings') return 'Profile & settings';
    if (r === 'about') return 'About Investment';
    if (r === 'add-in') return cform.inv === 'new' ? 'New investment' : 'Add money in';
    if (r === 'add-ret') return 'Add return';
    if (r.indexOf('inv:') === 0 || r.indexOf('acc:') === 0) return nameOf(S.investments, +r.slice(4));
    if (r.indexOf('partner:') === 0) return nameOf(S.investors, +r.slice(8));
    if (r.indexOf('trade:') === 0) return 'Add activity';
    return 'Investment';
  }
  function bodyFor(r) {
    if (r === 'main') return tab === 'home' ? home() : tab === 'invs' ? investments() : tab === 'act' ? activity() : partners();
    if (r === 'settings') return settings();
    if (r === 'about') return about();
    if (r === 'add-in') return addMoneyIn();
    if (r === 'add-ret') return addReturn();
    if (r.indexOf('inv:') === 0) return investmentDetail(+r.slice(4));
    if (r.indexOf('acc:') === 0) return accountPage(+r.slice(4));
    if (r.indexOf('partner:') === 0) return partnerDetail(+r.slice(8));
    if (r.indexOf('trade:') === 0) return tradeScreen(+r.slice(6));
    return '';
  }
  function head(r) {
    if (r !== 'main') return '<div class="d-top"><button type="button" class="d-back" data-act="back" aria-label="Back">' + ic('back', 24) + '</button><span class="d-title">' + esc(titleFor(r)) + '</span></div>';
    var avb = '<button type="button" class="d-av" data-act="settings" aria-label="Profile and settings">A</button>';
    if (tab === 'home') {
      var h = today.getHours(), hi = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
      return '<div class="d-head"><div class="g"><small>' + today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '</small><b>' + hi + ', Arif</b></div>' +
        '<button type="button" class="d-ibtn" data-act="bell" aria-label="Notifications">' + ic('bell') + '</button>' + avb + '</div>';
    }
    return '<div class="d-head"><div class="g"><b class="big">' + { invs: 'Investments', act: 'Activity', ppl: 'Partners' }[tab] + '</b></div>' + avb + '</div>';
  }
  function navBar() {
    return '<nav class="d-nav" aria-label="Main">' + [['home', 'Home'], ['invs', 'Investments'], null, ['act', 'Activity'], ['ppl', 'Partners']].map(function (t) {
      if (!t) return '<button type="button" class="d-plus" data-act="plus" aria-label="Add money in or a return">' + ic('plus', 27, 2.6) + '</button>';
      return '<button type="button" class="d-navb" data-tab="' + t[0] + '" aria-label="' + t[1] + '"' + (tab === t[0] ? ' aria-current="page"' : '') + '>' + ic(t[0], 19) + '</button>';
    }).join('') + '</nav>';
  }
  function applyTheme() {
    var dark = theme === 'dark' || (theme === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    root.classList.toggle('dark', !!dark);
  }
  function render(scrollTop) {
    var body = bodyFor(route()), r = route(), main = r === 'main'; // a detail pops itself if its item was deleted
    var old = root.querySelector('.d-body'), keep = old && !scrollTop ? old.scrollTop : 0;
    var toastEl = root.querySelector('.d-toast'), toastText = toastEl && toastEl.classList.contains('on') ? toastEl.textContent : '';
    root.innerHTML = head(r) + '<div class="d-body' + (main ? ' main' : '') + '">' + body + '</div>' + (main ? navBar() : '') + (main && sheetOpen ? addSheet() : '') +
      (dialog ? '<div class="d-dialog" role="dialog" aria-modal="true"><div><h5>' + esc(dialog.title) + '</h5><p>' + esc(dialog.text) + '</p><div class="acts"><button type="button" data-act="dlg-cancel">Cancel</button><button type="button" data-act="dlg-ok" class="d-danger">' + esc(dialog.ok) + '</button></div></div></div>' : '') +
      (splashOn ? '<div class="d-splash" data-act="skip-splash">' + logo(true) + '<p>Track every investment and profit.<br>Split every return fairly between partners</p></div>' : '') +
      '<div class="d-toast' + (toastText ? ' on' : '') + '" role="status" aria-live="polite">' + esc(toastText) + '</div>';
    root.querySelector('.d-body').scrollTop = keep;
    applyTheme();
  }
  function splash() {
    splashOn = true; render(true);
    setTimeout(function () { if (splashOn) { splashOn = false; render(true); } }, 3100);
  }

  // ---------- actions ----------
  function openInvestment(i) { go((isShares(i) ? 'acc:' : 'inv:') + i); }
  function showReturn(rid) {
    if (rid < 0) { var t = find(S.trades, -rid); if (t) { accTab = 'act'; go('acc:' + t.inv); } return; }
    var r = find(S.returns, rid); if (!r) return;
    confirmBox('Delete this return?', period(r.start, r.end) + ' · ' + nameOf(S.investments, r.inv) + ' · ' + money(r.amt) + '. ' +
      (r.cap ? 'This return closed its investment; deleting it reopens the investment.' : 'If this return closed its investment, the investment reopens.'), 'Delete', function () {
      S.returns = S.returns.filter(function (x) { return x.id !== rid; }); toast('Deleted');
    });
  }
  function showContribution(cid) {
    var c = find(S.contributions, cid); if (!c) return;
    if (isClosed(c.inv)) { toast(nameOf(S.investments, c.inv) + ' is closed, so its entries are history only.'); return; }
    confirmBox('Delete this investment entry?', nameOf(S.investors, c.who) + ' · ' + money(c.amt, false) + ' · ' + day(c.date), 'Delete', function () {
      var keep = S.contributions;
      S.contributions = S.contributions.filter(function (x) { return x.id !== cid; });
      var broken = S.returns.filter(function (r) { return r.inv === c.inv && !split(r.inv, r.date, r.amt, r.cap); })[0];
      if (broken || (isShares(c.inv) && book(c.inv).events.some(function (e) { return !split(c.inv, e.t.date, e.profit, false); }))) {
        S.contributions = keep;
        toast('A return' + (broken ? ' received ' + day(broken.date) : '') + ' depends on this money. Change or delete that return first.');
        return;
      }
      toast('Deleted');
    });
  }
  function showTrade(tid) {
    var t = find(S.trades, tid); if (!t) return;
    confirmBox('Delete this activity?', tradeLabel(t) + ' · ' + day(t.date) + (t.amt ? ' · ' + money(t.amt) : ''), 'Delete', function () {
      var keep = S.trades; S.trades = S.trades.filter(function (x) { return x.id !== tid; });
      if (book(t.inv).oversell) { S.trades = keep; toast('Deleting it would sell more units than were held. Delete the later sale first.'); return; }
      toast('Deleted');
    });
  }
  function findOrAdd(list, wanted, extra) {
    var n = String(wanted || '').trim().replace(/\s+/g, ' ');
    for (var i = 0; i < list.length; i++) if (list[i].name.toLowerCase() === n.toLowerCase()) return list[i].id;
    var x = { id: id(), name: n.slice(0, 30) };
    if (extra) for (var k in extra) x[k] = extra[k];
    list.push(x);
    return x.id;
  }

  root.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tab],[data-kind],[data-dkind],[data-bar],[data-act],[data-open],[data-partner],[data-ret],[data-contrib],[data-trade],[data-tkind],[data-stock],[data-ctype],[data-pref],[data-theme],[data-acc],[data-ifilt],[data-amode],[data-cinv],[data-cwho],[data-cday],[data-fin],[data-per],[data-fday],[data-record],[data-recordo]');
    if (!t || !root.contains(t)) return;
    var ds = t.dataset;
    if (ds.tab) { tab = ds.tab; bar = null; sheetOpen = false; render(true); return; }
    if (ds.ifilt) { invFilt = ds.ifilt; render(); return; }
    if (ds.amode) { actMode = ds.amode; render(); return; }
    if (ds.cinv) { cform.inv = ds.cinv === 'new' ? 'new' : +ds.cinv; render(); return; }
    if (ds.cwho) { cform.who = ds.cwho === 'new' ? 'new' : +ds.cwho; render(); return; }
    if (ds.cday) { cform.dmode = ds.cday; if (ds.cday !== 'pick') cform.date = ds.cday === 'yest' ? addDays(TODAY, -1) : TODAY; render(); return; }
    if (ds.fin) { form.inv = +ds.fin; form.cap = false; render(); return; }
    if (ds.per) { form.custom = ds.per === 'c'; if (ds.per !== 'c') { form.to = NOW - 1; form.from = NOW - +ds.per; } render(); return; }
    if (ds.fday) { form.dmode = ds.fday; if (ds.fday !== 'pick') form.date = ds.fday === 'yest' ? addDays(TODAY, -1) : TODAY; render(); return; }
    if (ds.record) { recordDue(+ds.record); return; }
    if (ds.recordo) {
      var dd = nextDue(+ds.recordo); sheetOpen = false;
      if (dd) { form.inv = dd.inv.id; form.from = dd.from; form.to = dd.to; form.custom = false; form.amt = dd.inv.expected ? (dd.inv.expected / 100).toLocaleString('en-IN') : ''; form.date = TODAY; form.dmode = 'today'; form.cap = false; }
      go('add-ret'); return;
    }
    if (ds.kind) { kind = ds.kind; showAll = false; render(); return; }
    if (ds.dkind) { detKind = ds.dkind; render(); return; }
    if (ds.bar) { var b = +ds.bar; bar = bar === b ? null : b; render(); return; }
    if (ds.open) { bar = null; schedEdit = null; openInvestment(+ds.open); return; }
    if (ds.partner) { go('partner:' + ds.partner); return; }
    if (ds.ret) { showReturn(+ds.ret); return; }
    if (ds.contrib) { showContribution(+ds.contrib); return; }
    if (ds.trade) { showTrade(+ds.trade); return; }
    if (ds.tkind) { tform.kind = ds.tkind; render(); return; }
    if (ds.stock) { tform.stock = ds.stock; render(); return; }
    if (ds.ctype) { cform.type = ds.ctype; render(); return; }
    if (ds.acc) { accTab = ds.acc; render(); return; }
    if (ds.pref) {
      prefs[ds.pref] = !prefs[ds.pref];
      render();
      if (ds.pref === 'lock' && prefs.lock) toast('In the app, your fingerprint or phone PIN is asked when it opens.');
      return;
    }
    if (ds.theme) { theme = ds.theme; render(); return; }
    var act = ds.act;
    if (act === 'back') back();
    else if (act === 'plus') { sheetOpen = true; render(); }
    else if (act === 'sheet-close') { sheetOpen = false; render(); }
    else if (act === 'add-in') { sheetOpen = false; if (cform.inv === 'new') cform.inv = 0; go('add-in'); }
    else if (act === 'add-new') { sheetOpen = false; cform.inv = 'new'; go('add-in'); }
    else if (act === 'add-ret') { sheetOpen = false; go('add-ret'); }
    else if (act === 'bell') toast('In the app, return reminders and partner news show here.');
    else if (act === 'sharing') toast('Partner sharing works in the app, through Google Drive.');
    else if (act === 'settings') go('settings');
    else if (act === 'about') go('about');
    else if (act === 'more') { showAll = !showAll; render(); }
    else if (act === 'clear') { filt = { q: '', inv: 0, who: 0, status: '' }; render(); }
    else if (act === 'skip-splash') { splashOn = false; render(true); }
    else if (act === 'dlg-cancel') { dialog = null; render(); }
    else if (act === 'dlg-ok') { var fn = dialog.onOk; dialog = null; fn(); render(); }
    else if (act === 'signout') toast('Sign-out is turned off in the demo.');
    else if (act === 'backup') toast('Backed up to Google Drive (in the demo nothing is sent).');
    else if (act === 'restore') toast('In the app this restores your latest Drive backup.');
    else if (act === 'statement') toast('In the app this makes a PDF statement to share on WhatsApp or email.');
    else if (act === 'lang') toast('The app also speaks বাংলা. This demo is in English only.');
    else if (act === 'contact') { window.location.href = 'mailto:towfiq106@gmail.com?subject=' + encodeURIComponent('Investment ' + VERSION); }
    else if (act === 'share') {
      var text = 'Track shared investments and split returns with Investment: ' + PLAY;
      if (navigator.share) navigator.share({ text: text }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast('Link copied'); }, function () { toast(PLAY); });
      else toast(PLAY);
    }
    else if (act === 'privacy') window.open('privacy-policy/', '_blank', 'noopener');
    else if (act === 'rate') { prefs.rated = true; window.open(PLAY, '_blank', 'noopener'); render(); }
    else if (act === 'add-activity') { resetTrade(+ds.inv); go('trade:' + ds.inv); }
    else if (act === 'ret-for') { form.inv = +ds.inv; form.cap = false; go('add-ret'); }
    else if (act === 'edit-sched') { var x = find(S.investments, +route().slice(4)); schedEdit = { every: x.every || 1, payDay: x.payDay || 10, expected: x.expected ? String(x.expected / 100) : '' }; render(); }
    else if (act === 'cancel-sched') { schedEdit = null; render(); }
    else if (act === 'remove-sched') { var y = find(S.investments, +route().slice(4)); y.every = null; y.payDay = null; y.expected = null; render(); toast('Return schedule removed'); }
    else if (act === 'save-sched') {
      var z = find(S.investments, +route().slice(4)), pd = parseInt(schedEdit.payDay, 10);
      if (!(pd >= 1 && pd <= 31)) { toast('Enter the day of the month (1 to 31).'); return; }
      z.every = +schedEdit.every; z.payDay = pd; z.expected = parseAmt(schedEdit.expected);
      schedEdit = null; render(); toast('Return schedule saved');
    }
    else if (act === 'save-t') {
      if (!saveTrade()) return;
      if (route().indexOf('trade:') === 0) { accTab = 'act'; back(); } else { stack = ['main']; tab = 'act'; actMode = 'all'; render(true); }
      toast('Activity saved');
    }
    else if (act === 'save-c') {
      var a = parseAmt(cform.amt);
      if (!a) { toast('Enter an amount greater than 0.'); return; }
      if (cform.who === 'new' && !String(cform.newWho).trim()) { toast('Choose or type the investor\'s name.'); return; }
      if (cform.inv === 'new' && !String(cform.newInv).trim()) { toast('Choose or type the investment.'); return; }
      if (!cform.date || cform.date > TODAY) { toast('Pick a date up to today.'); return; }
      var isNewInv = cform.inv === 'new';
      if (isNewInv && S.investments.some(function (i) { return i.name.toLowerCase() === cform.newInv.trim().toLowerCase(); })) { toast(cform.newInv.trim() + ' already exists. Pick it from the list.'); return; }
      var who = cform.who === 'new' ? findOrAdd(S.investors, cform.newWho) : cform.who;
      var inv = isNewInv ? findOrAdd(S.investments, cform.newInv, { type: cform.type }) : cform.inv;
      S.contributions.push({ id: id(), inv: inv, who: who, date: cform.date, amt: a });
      var msg = (isNewInv ? 'New investment ' + nameOf(S.investments, inv) + ': ' : 'Investment saved: ') + nameOf(S.investors, who) + ' ' + money(a, false);
      cform.who = who; cform.inv = inv; cform.newWho = ''; cform.newInv = ''; cform.type = 'biz';
      form.inv = inv; form.cap = false;
      stack = ['main']; tab = 'invs'; invFilt = 'open'; render(true); toast(msg);
    } else if (act === 'save-r') {
      var amt = parseAmt(form.amt);
      if (!amt) { toast('Enter an amount greater than 0.'); return; }
      if (form.to < form.from) { toast('To must be on or after From.'); return; }
      if (!form.date || form.date > TODAY) { toast('Pick a date up to today.'); return; }
      if (!split(form.inv, form.date, amt, form.cap)) { toast('Nobody had money in ' + nameOf(S.investments, form.inv) + ' on or before ' + day(form.date) + '.'); return; }
      S.returns.push({ id: id(), inv: form.inv, start: form.from, end: form.to, date: form.date, amt: amt, cap: form.cap, notes: form.notes });
      var m2 = form.cap ? 'Return saved. The investment is now closed.' : 'Return saved';
      if (form.cap) { var openOne = S.investments.filter(function (i) { return !isClosed(i.id) && i.type !== 'shares'; })[0]; form.inv = openOne ? openOne.id : form.inv; form.cap = false; }
      form.notes = ''; stack = ['main']; tab = 'home'; render(true); toast(m2);
    }
  });
  root.addEventListener('input', function (e) {
    var el = e.target, d = el.dataset;
    if (d.f) {
      var f = d.f;
      form[f] = el.type === 'checkbox' ? el.checked : (f === 'inv' || f === 'from' || f === 'to') ? +el.value : el.value;
      if (f === 'from' && form.to < form.from) form.to = form.from;
      if (f === 'inv' || f === 'cap' || f === 'from') { render(); return; }
      var live = root.querySelector('.d-live'); if (live) live.innerHTML = returnPreview();
    }
    if (d.c) {
      cform[d.c] = el.value;
      if (d.c === 'amt') { var lc = root.querySelector('.d-live-c'); if (lc) lc.innerHTML = ownAfter(); }
    }
    if (d.t) {
      tform[d.t] = el.value;
      if (d.t === 'stock' || d.t === 'units' || d.t === 'amt') {
        var B = book(tform.acc), s = stockKey(tform.stock), known = B.holdings.concat(B.soldOut).map(function (h) { return h.stock; });
        var held = root.querySelector('.d-t-held'); if (held) held.innerHTML = known.indexOf(s) >= 0 ? '<p class="d-note">' + B.unitsOf(s) + ' units held</p>' : '';
        var lv = root.querySelector('.d-t-live'); if (lv) lv.innerHTML = tform.kind === 'SELL' ? salePreview(B) : '';
      }
    }
    if (d.s && schedEdit) schedEdit[d.s] = el.value;
    if (el.hasAttribute('data-q')) {
      filt.q = el.value; var pos = el.selectionStart; render();
      var q = root.querySelector('[data-q]'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (x) {} }
    }
    if (d.filt) { filt[d.filt] = d.filt === 'status' ? el.value : +el.value; render(); }
  });
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) mq.addEventListener('change', applyTheme); else if (mq.addListener) mq.addListener(applyTheme);
  }

  function reset() { seed(); resetUi(); theme = 'system'; splash(); }
  Array.prototype.forEach.call(document.querySelectorAll('[data-reset]'), function (b) { b.addEventListener('click', function () { reset(); toast('Demo data reset'); }); });

  // Start with the example data; the splash plays the first time the phone scrolls into view.
  seed(); resetUi(); theme = 'system'; splashOn = false; render(true);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); splash(); } }, { threshold: 0.5 });
    io.observe(root);
  }
})();
