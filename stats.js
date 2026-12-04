/* Cookie-free, account-free visit counter. Sends only a counter increment (no identifiers, no content)
   to the public Abacus counter API. Skipped when the browser sends Do Not Track / Global Privacy Control. */
(function () {
  try {
    if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;
    var NS = "jtfc-d7f3a1", B = "https://abacus.jasoncameron.dev/hit/" + NS + "/";
    var d = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    function hit(k) { fetch(B + k, { mode: "no-cors", keepalive: true }).catch(function () {}); }
    hit("pv-" + d);
    var seen = null; try { seen = localStorage.getItem("jtfc-seen"); } catch (e) {}
    if (seen !== d) { hit("uv-" + d); try { localStorage.setItem("jtfc-seen", d); } catch (e) {} }
    var used = false;
    window.jtfcCalcUsed = function () { if (!used) { used = true; hit("calc-" + d); } };
  } catch (e) {}
})();
