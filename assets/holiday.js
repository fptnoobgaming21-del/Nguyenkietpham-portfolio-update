(function () {
  "use strict";
  var TXT = {
    en: { msg: "Happy holidays! Thanks for visiting, and warm wishes for the new year.", on: "Snow: on", off: "Snow: off" },
    vi: { msg: "Giáng sinh an lành! Cảm ơn bạn đã ghé thăm, chúc bạn năm mới thật ấm áp.", on: "Tuyết: bật", off: "Tuyết: tắt" }
  };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var snowOn = !reduce;
  try { var s = localStorage.getItem("kp-snow"); if (s === "off") snowOn = false; if (s === "on") snowOn = true; } catch (e) {}

  var banner = document.createElement("div");
  banner.className = "hol-banner"; banner.setAttribute("role", "note");
  var msg = document.createElement("p"); msg.style.margin = "0";
  var deco = document.createElement("span"); deco.setAttribute("aria-hidden", "true"); deco.textContent = "❄ ✦ ❄";
  var btn = document.createElement("button"); btn.type = "button"; btn.className = "hol-snow-btn";
  banner.append(deco, msg, btn);
  document.body.prepend(banner);

  var header = document.querySelector("header.top") || document.querySelector("header");
  var lights = document.createElement("div"); lights.className = "hol-lights"; lights.setAttribute("aria-hidden", "true");
  if (header && header.parentNode) header.after(lights); else banner.after(lights);

  var canvas = document.createElement("canvas"); canvas.className = "hol-snow"; canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  var ctx = canvas.getContext("2d"), flakes = [], W = 0, H = 0, raf = 0, last = 0;
  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(110, W * H / 14000));
    while (flakes.length < n) flakes.push(make(true));
    flakes.length = n;
  }
  function make(any) {
    return { x: Math.random() * W, y: any ? Math.random() * H : -6, r: 1.6 + Math.random() * 2.8,
             v: 18 + Math.random() * 40, drift: Math.random() * Math.PI * 2, a: 0.45 + Math.random() * 0.45 };
  }
  function tick(t) {
    var dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt; f.drift += dt * 0.8; f.x += Math.sin(f.drift) * 12 * dt;
      if (f.y > H + 6) flakes[i] = f = make(false);
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283);
      ctx.fillStyle = "rgba(255,255,255," + f.a + ")"; ctx.fill();
      ctx.lineWidth = 0.8; ctx.strokeStyle = "rgba(18,59,44," + (f.a * 0.5) + ")"; ctx.stroke();
    }
    raf = requestAnimationFrame(tick);
  }
  function start() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } canvas.hidden = false; }
  function stop() { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); canvas.hidden = true; }
  function lang() { return document.documentElement.lang === "vi" ? "vi" : "en"; }
  function render() {
    var d = TXT[lang()]; msg.textContent = d.msg;
    btn.textContent = snowOn ? d.on : d.off; btn.setAttribute("aria-pressed", String(snowOn));
  }
  btn.addEventListener("click", function () {
    snowOn = !snowOn; try { localStorage.setItem("kp-snow", snowOn ? "on" : "off"); } catch (e) {}
    snowOn ? start() : stop(); render();
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (snowOn) start(); });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  addEventListener("resize", size);
  size(); render(); if (snowOn) start(); else canvas.hidden = true;
})();
