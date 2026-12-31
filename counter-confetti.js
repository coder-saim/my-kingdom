(function () {
  "use strict";

  var COLORS = ["#ff3b6b", "#ff8a00", "#ffd23f", "#2ecc71", "#00c2d1", "#1e90ff", "#8e5bff", "#ff4fa0"];
  var TAU = Math.PI * 2;
  var canvas;
  var ctx;
  var pieces = [];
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

  function addPiece(x, y, direction, width, height) {
    var angle = Math.random() * TAU;
    var speed = 2 + Math.random() * Math.max(7, width / 45);
    pieces.push({
      x: x,
      y: y,
      vx: direction * speed,
      vy: -(6 + Math.random() * Math.max(8, height / 45)),
      kind: Math.random() < 0.55 ? 1 : 2 + (Math.random() * 4 | 0),
      color: COLORS[Math.random() * COLORS.length | 0],
      size: 6 + Math.random() * 6,
      rotation: Math.random() * TAU,
      rotationSpeed: (Math.random() - 0.5) * 0.3,
      flip: angle,
      flipSpeed: 0.08 + Math.random() * 0.17,
      age: 0
    });
  }

  function drawPiece(piece) {
    var size = piece.size;
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.rotation);
    ctx.scale(1, Math.max(0.15, Math.abs(Math.cos(piece.flip))));
    ctx.fillStyle = ctx.strokeStyle = piece.color;
    ctx.beginPath();

    if (piece.kind === 1) {
      ctx.rect(-size / 2, -size * 0.7, size, size * 1.4);
    } else if (piece.kind === 2) {
      ctx.arc(0, 0, size * 0.6, 0, TAU);
    } else if (piece.kind === 3) {
      for (var i = 0; i < 10; i++) {
        var angle = i * TAU / 10;
        var radius = i % 2 ? size * 0.4 : size * 0.95;
        var x = Math.cos(angle) * radius;
        var y = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    } else if (piece.kind === 4) {
      ctx.moveTo(0, size * 0.8);
      ctx.bezierCurveTo(-size * 1.4, -size * 0.2, -size * 0.5, -size, 0, -size * 0.35);
      ctx.bezierCurveTo(size * 0.5, -size, size * 1.4, -size * 0.2, 0, size * 0.8);
    } else {
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.moveTo(-size * 1.5, 0);
      ctx.bezierCurveTo(-size / 2, -size, size / 2, size, size * 1.5, 0);
      ctx.stroke();
    }

    if (piece.kind !== 5) ctx.fill();
    ctx.restore();
  }

  function draw(now) {
    var step = Math.min((now - lastFrame) / 16.67, 3);
    lastFrame = now;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    pieces = pieces.filter(function (piece) {
      piece.vx *= Math.pow(0.97, step);
      piece.vy = Math.min(3.2, piece.vy * Math.pow(0.97, step) + 0.2 * step);
      piece.x += (piece.vx + Math.sin(piece.flip * 0.6) * 0.8) * step;
      piece.y += piece.vy * step;
      piece.rotation += piece.rotationSpeed * step;
      piece.flip += piece.flipSpeed * step;
      piece.age += step;
      drawPiece(piece);
      return piece.age < 240 && piece.y < window.innerHeight + 24 &&
        piece.x > -24 && piece.x < window.innerWidth + 24;
    });

    if (pieces.length) {
      animation = window.requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      animation = 0;
    }
  }

  window.launchCounterConfetti = function () {
    if (reducedMotion) return;
    setupCanvas();
    if (!ctx) return;

    var width = window.innerWidth;
    var height = window.innerHeight;
    for (var i = 0; i < 130; i++) {
      addPiece(0, height * 0.78, 1, width, height);
      addPiece(width, height * 0.78, -1, width, height);
    }

    if (!animation) {
      lastFrame = performance.now();
      animation = window.requestAnimationFrame(draw);
    }
  };
})();
