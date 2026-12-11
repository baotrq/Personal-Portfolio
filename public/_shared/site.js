/*
 * Small helpers shared by the app sites (/nhacnheo, /tube, /dex, /roll, /loopwidget).
 * Each site keeps its own design; this file only adds behaviour, and only what the
 * <script data-features="…"> tag asks for:
 *
 *   lang     VI / EN switch: [data-set="vi|en"] buttons, [data-l="vi|en"] text, remembered in localStorage.
 *            (Put the inline "before first paint" snippet in <head> too, so the wrong language never flashes.)
 *   device   Marks [data-platform] items for this device with .is-here, opens details[data-platform],
 *            and shows #unsupported when there is no build for it.
 *   release  Fills [data-version] and [data-size="<platform>"] from /api/release/<app> (<body data-app>).
 *   inapp    In TikTok / Facebook / Instagram / Zalo's built-in browser, which often block downloads,
 *            shows a bar asking to open the page in the real browser, with a Copy link button.
 */
(function () {
  var script = document.currentScript;
  var features = ((script && script.dataset.features) || "").split(/[\s,]+/);
  var has = function (f) { return features.indexOf(f) !== -1; };
  var ua = navigator.userAgent;

  if (has("lang")) {
    document.querySelectorAll("[data-set]").forEach(function (button) {
      button.addEventListener("click", function () {
        document.documentElement.lang = button.dataset.set;
        try { localStorage.setItem("lang", button.dataset.set); } catch (e) {}
      });
    });
  }

  if (has("device")) {
    // iPadOS claims to be a Mac, so it is told apart by its touch screen.
    var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    var device = /Android/.test(ua) ? "android" : ios ? "ios" : /Windows/.test(ua) ? "windows" : /Macintosh/.test(ua) ? "mac" : "other";
    var mine = document.querySelectorAll('[data-platform="' + device + '"]');
    mine.forEach(function (el) {
      el.classList.add("is-here");
      if (el.tagName === "DETAILS") el.open = true;
    });
    document.documentElement.dataset.device = device;
    var unsupported = document.getElementById("unsupported");
    if (!mine.length && unsupported) unsupported.hidden = false;
  }

  if (has("release") && document.body.dataset.app) {
    // Version and sizes are extras: every button works without them.
    fetch("/api/release/" + document.body.dataset.app)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (info) {
        if (!info) return;
        document.querySelectorAll("[data-version]").forEach(function (el) { el.textContent = "v" + info.version; });
        document.querySelectorAll("[data-size]").forEach(function (el) {
          var file = info.files && info.files[el.dataset.size];
          if (file) el.textContent = Math.max(1, Math.round(file.size / 1048576)) + " MB";
        });
      })
      .catch(function () {});
  }

  if (has("inapp")) {
    var app = /musical_ly|BytedanceWebview|TikTok|trill_/i.test(ua) ? "TikTok"
      : /Instagram/i.test(ua) ? "Instagram"
      : /FBAN|FBAV|FB_IAB/i.test(ua) ? "Facebook"
      : /Zalo/i.test(ua) ? "Zalo"
      : /Line\//i.test(ua) ? "LINE" : null;
    if (app) showInAppBar(app);
  }

  function showInAppBar(app) {
    var vi = (document.documentElement.lang || "").indexOf("vi") === 0;
    var bar = document.createElement("div");
    bar.setAttribute("role", "note");
    bar.style.cssText = "position:sticky;top:0;z-index:1000;display:flex;gap:12px;align-items:center;justify-content:space-between;" +
      "padding:12px 16px;background:#111;color:#fff;font:500 14px/1.45 system-ui,sans-serif;border-bottom:1px solid rgba(255,255,255,.15)";
    var text = document.createElement("span");
    text.textContent = vi
      ? "Trình duyệt trong " + app + " hay chặn tải file. Bấm ⋯ rồi chọn “Mở trong trình duyệt”, hoặc sao chép link."
      : app + "'s browser often blocks downloads. Tap ⋯ and choose “Open in browser”, or copy the link.";
    var button = document.createElement("button");
    button.type = "button";
    button.textContent = vi ? "Sao chép link" : "Copy link";
    button.style.cssText = "flex:none;border:0;border-radius:99px;padding:9px 14px;background:#fff;color:#000;font:600 13px/1 system-ui,sans-serif;cursor:pointer";
    button.addEventListener("click", function () {
      var done = function () { button.textContent = vi ? "Đã chép ✓" : "Copied ✓"; };
      if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, function () { prompt("", location.href); });
      else prompt("", location.href);
    });
    bar.appendChild(text);
    bar.appendChild(button);
    document.body.insertBefore(bar, document.body.firstChild);
  }
})();
