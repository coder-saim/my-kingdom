(function () {
  "use strict";

  var canvas;
  var ctx;
  var rockets = [];
  var sparks = [];
  var animation = 0;
  var lastFrame = 0;
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    if (!canvas || !ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function setupCanvas() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.position = "fixed";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "30";
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
  }

  function explode(rocket) {
    var total = 52;
    for (var i = 0; i < total; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 1.2 + Math.random() * 3.6;
      sparks.push({
        x: rocket.x,
        y: rocket.y,
        px: rocket.x,
        py: rocket.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        hue: rocket.hue + Math.random() * 35,
        age: 0,
        life: 42 + Math.random() * 28
      });
    }
  }

  function draw(now) {
    var step = Math.min((now - lastFrame) / 16.67, 2.5);
    lastFrame = now;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";

    rockets = rockets.filter(function (rocket) {
      rocket.age += step;
      var progress = Math.min(rocket.age / rocket.duration, 1);
      rocket.px = rocket.x;
      rocket.py = rocket.y;
      rocket.x = rocket.startX + (rocket.targetX - rocket.startX) * progress;
      rocket.y = rocket.startY + (rocket.targetY - rocket.startY) * progress;
      ctx.strokeStyle = "hsla(" + rocket.hue + ",100%,78%,.95)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rocket.px, rocket.py);
      ctx.lineTo(rocket.x, rocket.y);
      ctx.stroke();
      if (progress === 1) explode(rocket);
      return progress < 1;
    });

    sparks = sparks.filter(function (spark) {
      spark.age += step;
      spark.px = spark.x;
      spark.py = spark.y;
      spark.x += spark.vx * step;
      spark.y += spark.vy * step;
      spark.vx *= Math.pow(0.98, step);
      spark.vy = spark.vy * Math.pow(0.98, step) + 0.045 * step;
      var alpha = Math.max(0, 1 - spark.age / spark.life);
      ctx.strokeStyle = "hsla(" + spark.hue + ",100%,65%," + alpha + ")";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(spark.px, spark.py);
      ctx.lineTo(spark.x, spark.y);
      ctx.stroke();
      return spark.age < spark.life;
    });

    if (rockets.length || sparks.length) {
      animation = window.requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      animation = 0;
    }
  }

  window.launchCounterFireworks = function () {
    if (reducedMotion) return;
    setupCanvas();
    if (!ctx) return;

    var width = window.innerWidth;
    var height = window.innerHeight;
    for (var i = 0; i < 8; i++) {
      var startX = width * (0.2 + Math.random() * 0.6);
      rockets.push({
        x: startX,
        y: height,
        px: startX,
        py: height,
        startX: startX,
        startY: height,
        targetX: width * (0.15 + Math.random() * 0.7),
        targetY: height * (0.15 + Math.random() * 0.4),
        duration: 30 + Math.random() * 35,
        age: 0,
        hue: Math.random() * 360
      });
    }

    if (!animation) {
      lastFrame = performance.now();
      animation = window.requestAnimationFrame(draw);
    }
  };
})();
