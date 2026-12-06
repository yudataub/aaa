/* kt-bridge.js – מחבר את דפי העבודה "בלשי התנאים / בלשי האמוראים" למנגנון הנקודות של האתר (6.12.2026).
   השכבה של האתר: https://www.kol-toda.co.il/parasha-games/kt-game.js (רישום, נקודות, לוח מצטיינים).
   כל סיפור הוא "משחק" נפרד בשרת: gdw-<תקופה>-<מספר>. הנקודות שנשלחות = הניקוד של דף העבודה
   (10 לכל משימה, פחות 2 לכל רמז), כך שהלוח מראה בדיוק את מה שהתלמיד רואה בדף.
   בשני הדפים יש window.KT: כאן הוא מאוחד, כדי ש-KT.score / KT.allScores של דף העבודה ימשיכו לעבוד.
   שימוש: <script src="kt-bridge.js" data-era="ta"></script> לפני </body>, אחרי הסקריפט הראשי. */
(function () {
  var me = document.currentScript, ERA = (me && me.getAttribute("data-era")) || "x";
  var BOOK = "https://sfarim.kol-toda.co.il/%D7%A1%D7%A4%D7%A8%D7%99%20%D7%99%D7%94%D7%95%D7%93%D7%94%20%D7%98%D7%90%D7%95%D7%91/%D7%92%D7%93%D7%95%D7%9C%D7%99%20%D7%99%D7%A9%D7%A8%D7%90%D7%9C%20%D7%9C%D7%93%D7%95%D7%A8%D7%95%D7%AA%D7%99%D7%94%D7%9D.html";
  var WS = window.KT, SITE = null;
  if (!WS || typeof WS.score !== "function") return;
  try {
    Object.defineProperty(window, "KT", {
      configurable: true,
      get: function () { return SITE ? Object.assign({}, SITE, WS) : WS; },
      set: function (v) { if (v && v !== WS && typeof v.init === "function") SITE = v; }
    });
  } catch (e) { return; }

  var cur = null, sent = 0;
  function storyNo() { var m = location.hash.match(/story-(\d+)/); return m ? +m[1] : 1; }
  function titleOf(n) { try { return STORIES[n - 1].title; } catch (e) { return document.title; } }
  function open(n) {
    var id = "gdw-" + ERA + "-" + n;
    if (cur === id) return;
    if (cur && sent > 0 && SITE.save) SITE.save();   // מעבר לסיפור אחר: הנקודות של הסיפור הקודם נשמרות בשקט
    cur = id; sent = 0;
    SITE.init({ id: id, title: "דף עבודה: " + titleOf(n), quiet: true, home: BOOK, homeTxt: "📚 לספר גדולי ישראל לדורותיהם" });
  }
  function start() {
    var css = document.createElement("style");   // פס הנקודות של האתר יושב למעלה משמאל ומכסה את "מצב מורה" ו"הדפסה" – בדפי העבודה הוא למטה
    css.textContent = "#ktBar{top:auto!important;bottom:12px!important}@media print{#ktBar{display:none!important}}";
    document.head.appendChild(css);
    open(storyNo());
    addEventListener("hashchange", function () { open(storyNo()); });
    addEventListener("kt:task-complete", function (e) {
      var d = e.detail || {};
      open(d.story || storyNo());
      var delta = (Number(d.score) || 0) - sent;
      if (delta > 0) { if (SITE.pts) SITE.pts(delta); else SITE.ok(Math.round(delta / 10) || 1); sent += delta; }
      if (d.max && d.earned >= d.max) { SITE.end(2500); cur = null; sent = 0; }   // כל 5 המשימות: שמירה ולוח מצטיינים
    });
  }
  var s = document.createElement("script");
  s.src = "https://www.kol-toda.co.il/parasha-games/kt-game.js";
  s.onload = function () { if (SITE) start(); };
  document.head.appendChild(s);
})();
