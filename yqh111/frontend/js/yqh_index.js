/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
  首页 Canvas 背景动画：缓慢漂移的金色粒子与细线
*/
(function () {
  'use strict';

  var yqh_canvas = document.getElementById('yqh_canvas');
  var yqh_ctx = yqh_canvas.getContext('2d');
  var yqh_reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var yqh_width = 0;
  var yqh_height = 0;
  var yqh_dpr = 1;
  var yqh_particles = [];
  var yqh_rafId = null;

  var yqh_config = {
    maxParticles: 80,
    density: 18000,
    linkDistance: 150,
    speed: 0.22,
    minRadius: 0.8,
    maxRadius: 2.2,
    color: '200, 168, 107'
  };

  function yqh_randomRange(yqh_min, yqh_max) {
    return yqh_min + Math.random() * (yqh_max - yqh_min);
  }

  function yqh_resize() {
    yqh_dpr = Math.min(window.devicePixelRatio || 1, 2);
    yqh_width = window.innerWidth;
    yqh_height = window.innerHeight;

    yqh_canvas.width = Math.round(yqh_width * yqh_dpr);
    yqh_canvas.height = Math.round(yqh_height * yqh_dpr);
    yqh_ctx.setTransform(yqh_dpr, 0, 0, yqh_dpr, 0, 0);

    yqh_createParticles();
  }

  function yqh_createParticles() {
    var yqh_count = Math.min(
      yqh_config.maxParticles,
      Math.round((yqh_width * yqh_height) / yqh_config.density)
    );

    yqh_particles = [];
    for (var yqh_i = 0; yqh_i < yqh_count; yqh_i += 1) {
      yqh_particles.push({
        x: Math.random() * yqh_width,
        y: Math.random() * yqh_height,
        vx: yqh_randomRange(-yqh_config.speed, yqh_config.speed),
        vy: yqh_randomRange(-yqh_config.speed, yqh_config.speed),
        r: yqh_randomRange(yqh_config.minRadius, yqh_config.maxRadius),
        a: yqh_randomRange(0.15, 0.55)
      });
    }
  }

  function yqh_draw() {
    yqh_ctx.clearRect(0, 0, yqh_width, yqh_height);

    var yqh_i;
    var yqh_j;

    // 连线
    for (yqh_i = 0; yqh_i < yqh_particles.length; yqh_i += 1) {
      for (yqh_j = yqh_i + 1; yqh_j < yqh_particles.length; yqh_j += 1) {
        var yqh_p1 = yqh_particles[yqh_i];
        var yqh_p2 = yqh_particles[yqh_j];
        var yqh_dx = yqh_p1.x - yqh_p2.x;
        var yqh_dy = yqh_p1.y - yqh_p2.y;
        var yqh_dist = Math.sqrt(yqh_dx * yqh_dx + yqh_dy * yqh_dy);

        if (yqh_dist < yqh_config.linkDistance) {
          var yqh_alpha = (1 - yqh_dist / yqh_config.linkDistance) * 0.14;
          yqh_ctx.strokeStyle = 'rgba(' + yqh_config.color + ', ' + yqh_alpha.toFixed(3) + ')';
          yqh_ctx.lineWidth = 1;
          yqh_ctx.beginPath();
          yqh_ctx.moveTo(yqh_p1.x, yqh_p1.y);
          yqh_ctx.lineTo(yqh_p2.x, yqh_p2.y);
          yqh_ctx.stroke();
        }
      }
    }

    // 粒子
    for (yqh_i = 0; yqh_i < yqh_particles.length; yqh_i += 1) {
      var yqh_p = yqh_particles[yqh_i];
      yqh_ctx.beginPath();
      yqh_ctx.arc(yqh_p.x, yqh_p.y, yqh_p.r, 0, Math.PI * 2);
      yqh_ctx.fillStyle = 'rgba(' + yqh_config.color + ', ' + yqh_p.a.toFixed(3) + ')';
      yqh_ctx.fill();
    }
  }

  function yqh_update() {
    for (var yqh_i = 0; yqh_i < yqh_particles.length; yqh_i += 1) {
      var yqh_p = yqh_particles[yqh_i];
      yqh_p.x += yqh_p.vx;
      yqh_p.y += yqh_p.vy;

      if (yqh_p.x < -10) yqh_p.x = yqh_width + 10;
      if (yqh_p.x > yqh_width + 10) yqh_p.x = -10;
      if (yqh_p.y < -10) yqh_p.y = yqh_height + 10;
      if (yqh_p.y > yqh_height + 10) yqh_p.y = -10;
    }
  }

  function yqh_tick() {
    yqh_update();
    yqh_draw();
    yqh_rafId = window.requestAnimationFrame(yqh_tick);
  }

  yqh_resize();
  yqh_draw();

  if (!yqh_reduced) {
    yqh_rafId = window.requestAnimationFrame(yqh_tick);
  }

  var yqh_resizeTimer = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(yqh_resizeTimer);
    yqh_resizeTimer = window.setTimeout(function () {
      yqh_resize();
      yqh_draw();
    }, 180);
  });
})();
