/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

(function () {
  "use strict";

  var xu_canvas = document.getElementById("xuCanvas");
  if (!xu_canvas) {
    console.error("未找到 Canvas 背景元素 #xuCanvas");
    return;
  }

  var xu_ctx = xu_canvas.getContext("2d");
  var xu_dpr = Math.min(window.devicePixelRatio || 1, 2);
  var xu_width = 0;
  var xu_height = 0;
  var xu_particles = [];
  var xu_frame_id = null;
  var xu_link_distance = 130;
  var xu_reduced_motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function xu_random(min, max) {
    return min + Math.random() * (max - min);
  }

  function xu_choose_count() {
    var xu_area = xu_width * xu_height;
    return Math.max(30, Math.min(80, Math.round(xu_area / 24000)));
  }

  function xu_create_particle() {
    return {
      x: xu_random(0, xu_width),
      y: xu_random(0, xu_height),
      vx: xu_random(-0.22, 0.22),
      vy: xu_random(-0.22, 0.22),
      radius: xu_random(1.6, 3.6),
      alpha: xu_random(0.25, 0.6)
    };
  }

  function xu_resize() {
    xu_width = window.innerWidth;
    xu_height = window.innerHeight;
    xu_canvas.width = Math.round(xu_width * xu_dpr);
    xu_canvas.height = Math.round(xu_height * xu_dpr);
    xu_ctx.setTransform(xu_dpr, 0, 0, xu_dpr, 0, 0);

    var xu_target = xu_choose_count();
    xu_particles = [];
    for (var xu_i = 0; xu_i < xu_target; xu_i += 1) {
      xu_particles.push(xu_create_particle());
    }
  }

  function xu_draw_glow() {
    var xu_gradient = xu_ctx.createRadialGradient(
      xu_width * 0.18, xu_height * 0.16, 0,
      xu_width * 0.18, xu_height * 0.16, Math.max(xu_width, xu_height) * 0.55
    );
    xu_gradient.addColorStop(0, "rgba(196, 178, 255, 0.22)");
    xu_gradient.addColorStop(1, "rgba(196, 178, 255, 0)");
    xu_ctx.fillStyle = xu_gradient;
    xu_ctx.fillRect(0, 0, xu_width, xu_height);
  }

  function xu_draw_frame() {
    xu_ctx.clearRect(0, 0, xu_width, xu_height);
    xu_draw_glow();

    xu_particles.forEach(function (xu_p) {
      xu_p.x += xu_p.vx;
      xu_p.y += xu_p.vy;

      if (xu_p.x < -20 || xu_p.x > xu_width + 20) {
        xu_p.vx = -xu_p.vx;
      }
      if (xu_p.y < -20 || xu_p.y > xu_height + 20) {
        xu_p.vy = -xu_p.vy;
      }

      xu_ctx.beginPath();
      xu_ctx.arc(xu_p.x, xu_p.y, xu_p.radius, 0, Math.PI * 2);
      xu_ctx.fillStyle = "rgba(124, 92, 255, " + xu_p.alpha + ")";
      xu_ctx.fill();
    });

    for (var xu_i = 0; xu_i < xu_particles.length; xu_i += 1) {
      for (var xu_j = xu_i + 1; xu_j < xu_particles.length; xu_j += 1) {
        var xu_a = xu_particles[xu_i];
        var xu_b = xu_particles[xu_j];
        var xu_dx = xu_a.x - xu_b.x;
        var xu_dy = xu_a.y - xu_b.y;
        var xu_distance = Math.sqrt(xu_dx * xu_dx + xu_dy * xu_dy);

        if (xu_distance < xu_link_distance) {
          var xu_opacity = (1 - xu_distance / xu_link_distance) * 0.18;
          xu_ctx.beginPath();
          xu_ctx.moveTo(xu_a.x, xu_a.y);
          xu_ctx.lineTo(xu_b.x, xu_b.y);
          xu_ctx.strokeStyle = "rgba(124, 92, 255, " + xu_opacity + ")";
          xu_ctx.lineWidth = 1;
          xu_ctx.stroke();
        }
      }
    }
  }

  function xu_loop() {
    xu_draw_frame();
    xu_frame_id = window.requestAnimationFrame(xu_loop);
  }

  function xu_start() {
    if (xu_frame_id !== null) {
      return;
    }
    xu_loop();
  }

  function xu_stop() {
    if (xu_frame_id === null) {
      return;
    }
    window.cancelAnimationFrame(xu_frame_id);
    xu_frame_id = null;
  }

  xu_resize();
  xu_draw_frame();

  if (xu_reduced_motion) {
    console.log("检测到系统减弱动效偏好，Canvas 背景已切换为静态绘制");
  } else {
    xu_start();
  }

  window.addEventListener("resize", function () {
    xu_resize();
    if (xu_reduced_motion) {
      xu_draw_frame();
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (xu_reduced_motion) {
      return;
    }
    if (document.hidden) {
      xu_stop();
    } else {
      xu_start();
    }
  });

  console.log("首页 Canvas 背景动画已启动，粒子数量：", xu_particles.length);
})();
