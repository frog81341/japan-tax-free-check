/* Japan tax-free refund check: pure calculation logic (no network, no storage). */
(function (root) {
  var THRESHOLD = 5000;      // yen, tax-excluded, per store per day (Japan Customs / NTA)
  var DEADLINE_DAYS = 90;    // counted from the day AFTER purchase (NTA Q&A)
  var START = "2026-11-01";  // refund method applies to purchases on/after this date

  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    if (!m) return null;
    var t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    var d = new Date(t);
    if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return null;
    return t;
  }
  function fmtDate(t) { return new Date(t).toISOString().slice(0, 10); }
  function deadline(purchase) {
    var t = parseDate(purchase); if (t === null) return null;
    return fmtDate(t + DEADLINE_DAYS * 86400000); // day 1 = purchase+1, day 90 = purchase+90
  }
  function yen(n) { return Math.round(n); }

  /* receipts: [{store, date, total, food, carried}]; opts: {departure, feePct, feeFixed} */
  function compute(receipts, opts) {
    opts = opts || {};
    var feePct = Math.max(0, Math.min(100, +opts.feePct || 0));
    var feeFixed = Math.max(0, +opts.feeFixed || 0);
    var depT = parseDate(opts.departure);
    var groups = {}, order = [], warnings = [];
    receipts.forEach(function (r, i) {
      var total = Math.max(0, +r.total || 0), food = Math.max(0, Math.min(total, +r.food || 0));
      var date = r.date, store = (r.store || "").trim() || "Store " + (i + 1);
      if (!total || parseDate(date) === null) return;
      var general = total - food;
      var excl = general / 1.10 + food / 1.08;
      var tax = total - excl;
      var key = store.toLowerCase() + "|" + date;
      if (!groups[key]) { groups[key] = { store: store, date: date, receipts: [], excl: 0, tax: 0, taxCarried: 0, total: 0 }; order.push(key); }
      var g = groups[key];
      g.receipts.push({ total: total, food: food, carried: r.carried !== false, tax: tax, excl: excl });
      g.excl += excl; g.tax += tax; g.total += total;
      if (r.carried !== false) g.taxCarried += tax;
      if (parseDate(date) < parseDate(START)) warnings.push(store + " (" + date + "): purchases before " + START + " fall under the old tax-exempt-at-the-register system, not the refund method this page models.");
    });
    var out = [], totRefund = 0, totFees = 0;
    order.forEach(function (k) {
      var g = groups[k];
      var eligible = g.excl >= THRESHOLD;
      var borderline = Math.abs(g.excl - THRESHOLD) < 60; // rounding differs by store
      var dl = deadline(g.date);
      var expired = depT !== null && dl !== null && depT > parseDate(dl);
      var refund = (eligible && !expired) ? g.taxCarried : 0;
      var fee = refund > 0 ? refund * feePct / 100 + feeFixed : 0;
      if (fee > refund) fee = refund;
      totRefund += refund; totFees += fee;
      var note = "";
      if (!eligible) note = "Below the ¥5,000 (tax-excluded) minimum for this store on this day, so nothing is refundable.";
      else if (expired) note = "Departure is after the deadline (" + dl + "); the customs check would be too late.";
      else if (g.taxCarried < g.tax - 0.5) note = "At least one receipt is marked as not fully carried out. The whole receipt is lost, not just that item.";
      out.push({ store: g.store, date: g.date, total: yen(g.total), excl: yen(g.excl), tax: yen(g.tax),
        eligible: eligible, borderline: borderline, deadline: dl, expired: expired, refund: yen(refund), fee: yen(fee),
        net: yen(refund - fee), note: note });
    });
    return { groups: out, totalRefund: yen(totRefund), totalFees: yen(totFees), net: yen(totRefund - totFees), warnings: warnings };
  }
  var api = { compute: compute, deadline: deadline, parseDate: parseDate, THRESHOLD: THRESHOLD, DEADLINE_DAYS: DEADLINE_DAYS, START: START };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.TaxFreeCalc = api;
})(this);
