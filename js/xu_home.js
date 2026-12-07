/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

(function () {
  "use strict";

  var xu_page = document.body.getAttribute("data-xu-page") || "";

  /* ==================== Canvas 粒子背景 ==================== */
  function xu_initParticles() {
    var xu_canvas = document.getElementById("xuCanvas");
    if (!xu_canvas) {
      console.error("[首页] 未找到 Canvas 背景元素 #xuCanvas");
      return;
    }
    var xu_ctx = xu_canvas.getContext("2d");
    if (!xu_ctx) {
      console.error("[首页] 当前浏览器不支持 Canvas 2D 上下文");
      return;
    }

    var xu_dpr = Math.min(window.devicePixelRatio || 1, 2);
    var xu_width = 0;
    var xu_height = 0;
    var xu_particles = [];
    var xu_frameId = null;
    var xu_linkDistance = 130;
    var xu_palette = ["46, 125, 91", "143, 199, 168"];
    var xu_reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function xu_random(xu_min, xu_max) {
      return xu_min + Math.random() * (xu_max - xu_min);
    }

    function xu_count() {
      var xu_area = xu_width * xu_height;
      return Math.max(30, Math.min(80, Math.round(xu_area / 24000)));
    }

    function xu_createParticle() {
      return {
        x: xu_random(0, xu_width),
        y: xu_random(0, xu_height),
        vx: xu_random(-0.22, 0.22),
        vy: xu_random(-0.22, 0.22),
        radius: xu_random(1.6, 3.6),
        alpha: xu_random(0.25, 0.6),
        color: xu_palette[Math.floor(Math.random() * xu_palette.length)]
      };
    }

    function xu_resize() {
      xu_width = window.innerWidth;
      xu_height = window.innerHeight;
      xu_canvas.width = Math.round(xu_width * xu_dpr);
      xu_canvas.height = Math.round(xu_height * xu_dpr);
      xu_ctx.setTransform(xu_dpr, 0, 0, xu_dpr, 0, 0);

      var xu_target = xu_count();
      xu_particles = [];
      for (var xu_i = 0; xu_i < xu_target; xu_i += 1) {
        xu_particles.push(xu_createParticle());
      }
    }

    function xu_drawGlow() {
      var xu_gradient = xu_ctx.createRadialGradient(
        xu_width * 0.18, xu_height * 0.16, 0,
        xu_width * 0.18, xu_height * 0.16, Math.max(xu_width, xu_height) * 0.55
      );
      xu_gradient.addColorStop(0, "rgba(143, 199, 168, 0.20)");
      xu_gradient.addColorStop(1, "rgba(143, 199, 168, 0)");
      xu_ctx.fillStyle = xu_gradient;
      xu_ctx.fillRect(0, 0, xu_width, xu_height);
    }

    function xu_drawFrame() {
      xu_ctx.clearRect(0, 0, xu_width, xu_height);
      xu_drawGlow();

      xu_particles.forEach(function (xu_particle) {
        xu_particle.x += xu_particle.vx;
        xu_particle.y += xu_particle.vy;

        if (xu_particle.x < -20 || xu_particle.x > xu_width + 20) {
          xu_particle.vx = -xu_particle.vx;
        }
        if (xu_particle.y < -20 || xu_particle.y > xu_height + 20) {
          xu_particle.vy = -xu_particle.vy;
        }

        xu_ctx.beginPath();
        xu_ctx.arc(xu_particle.x, xu_particle.y, xu_particle.radius, 0, Math.PI * 2);
        xu_ctx.fillStyle = "rgba(" + xu_particle.color + ", " + xu_particle.alpha + ")";
        xu_ctx.fill();
      });

      for (var xu_i = 0; xu_i < xu_particles.length; xu_i += 1) {
        for (var xu_j = xu_i + 1; xu_j < xu_particles.length; xu_j += 1) {
          var xu_a = xu_particles[xu_i];
          var xu_b = xu_particles[xu_j];
          var xu_dx = xu_a.x - xu_b.x;
          var xu_dy = xu_a.y - xu_b.y;
          var xu_distance = Math.sqrt(xu_dx * xu_dx + xu_dy * xu_dy);

          if (xu_distance < xu_linkDistance) {
            var xu_opacity = (1 - xu_distance / xu_linkDistance) * 0.18;
            xu_ctx.beginPath();
            xu_ctx.moveTo(xu_a.x, xu_a.y);
            xu_ctx.lineTo(xu_b.x, xu_b.y);
            xu_ctx.strokeStyle = "rgba(143, 199, 168, " + xu_opacity + ")";
            xu_ctx.lineWidth = 1;
            xu_ctx.stroke();
          }
        }
      }
    }

    function xu_loop() {
      xu_drawFrame();
      xu_frameId = window.requestAnimationFrame(xu_loop);
    }

    function xu_start() {
      if (xu_frameId !== null) {
        return;
      }
      xu_loop();
    }

    function xu_stop() {
      if (xu_frameId === null) {
        return;
      }
      window.cancelAnimationFrame(xu_frameId);
      xu_frameId = null;
    }

    xu_resize();
    xu_drawFrame();

    if (xu_reducedMotion) {
      console.log("[首页] 检测到 prefers-reduced-motion，粒子背景使用静态绘制");
    } else {
      xu_start();
    }

    window.addEventListener("resize", function () {
      xu_resize();
      if (xu_reducedMotion) {
        xu_drawFrame();
      }
    });

    document.addEventListener("visibilitychange", function () {
      if (xu_reducedMotion) {
        return;
      }
      if (document.hidden) {
        xu_stop();
      } else {
        xu_start();
      }
    });

    console.log("[首页] Canvas 粒子背景已初始化，粒子数量：", xu_particles.length);
  }

  /* ==================== 首页轮播 ==================== */
  function xu_initBanner() {
    var xu_banner = document.getElementById("xuBanner");
    if (!xu_banner) {
      return;
    }
    var xu_slides = Array.prototype.slice.call(xu_banner.querySelectorAll(".xu_banner__slide"));
    var xu_dots = Array.prototype.slice.call(xu_banner.querySelectorAll(".xu_banner__dot"));
    var xu_prev = document.getElementById("xuBannerPrev");
    var xu_next = document.getElementById("xuBannerNext");
    var xu_index = 0;
    var xu_timer = null;

    if (!xu_slides.length) {
      console.error("[首页] 未找到轮播内容 .xu_banner__slide");
      return;
    }

    function xu_show(xu_target) {
      xu_index = (xu_target + xu_slides.length) % xu_slides.length;
      xu_slides.forEach(function (xu_slide, xu_i) {
        xu_slide.classList.toggle("xu_is-active", xu_i === xu_index);
      });
      xu_dots.forEach(function (xu_dot, xu_i) {
        xu_dot.classList.toggle("xu_is-active", xu_i === xu_index);
      });
    }

    function xu_stopAuto() {
      if (xu_timer !== null) {
        window.clearInterval(xu_timer);
        xu_timer = null;
      }
    }

    function xu_startAuto() {
      xu_stopAuto();
      xu_timer = window.setInterval(function () {
        xu_show(xu_index + 1);
      }, 4000);
    }

    if (xu_prev) {
      xu_prev.addEventListener("click", function () {
        xu_show(xu_index - 1);
        xu_startAuto();
      });
    }
    if (xu_next) {
      xu_next.addEventListener("click", function () {
        xu_show(xu_index + 1);
        xu_startAuto();
      });
    }
    xu_dots.forEach(function (xu_dot) {
      xu_dot.addEventListener("click", function () {
        xu_show(Number(xu_dot.getAttribute("data-index")) || 0);
        xu_startAuto();
      });
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        xu_stopAuto();
      } else {
        xu_startAuto();
      }
    });

    xu_show(0);
    xu_startAuto();
    console.log("[首页] 轮播已初始化，共 " + xu_slides.length + " 张，自动切换间隔 4000ms");
  }

  /* ==================== 骨架屏与空状态 ==================== */
  function xu_skeletonCards(xu_count) {
    var xu_html = "";
    for (var xu_i = 0; xu_i < xu_count; xu_i += 1) {
      xu_html += '<div class="xu_home-skl-card">' +
        '<div class="xu_home-skl-card__cover xu_skeleton"></div>' +
        '<div class="xu_home-skl-line xu_skeleton"></div>' +
        '<div class="xu_home-skl-line xu_home-skl-line--short xu_skeleton"></div>' +
        '</div>';
    }
    return xu_html;
  }

  function xu_skeletonCats(xu_count) {
    var xu_html = "";
    for (var xu_i = 0; xu_i < xu_count; xu_i += 1) {
      xu_html += '<span class="xu_cat-skl xu_skeleton"></span>';
    }
    return xu_html;
  }

  function xu_skeletonRows(xu_count) {
    var xu_html = "";
    for (var xu_i = 0; xu_i < xu_count; xu_i += 1) {
      xu_html += '<div class="xu_home-skl-row">' +
        '<span class="xu_home-skl-thumb xu_skeleton"></span>' +
        '<span class="xu_home-skl-rows">' +
          '<span class="xu_home-skl-line xu_skeleton"></span>' +
          '<span class="xu_home-skl-line xu_home-skl-line--short xu_skeleton"></span>' +
        '</span>' +
        '</div>';
    }
    return xu_html;
  }

  function xu_emptyHtml(xu_text) {
    return '<div class="xu_home-empty">' + XU.escape(xu_text) + '</div>';
  }

  /* ==================== 分类快捷入口 ==================== */
  async function xu_loadCategories() {
    var xu_container = document.getElementById("xuCatNav");
    if (!xu_container) {
      return;
    }
    xu_container.innerHTML = xu_skeletonCats(8);

    try {
      var xu_data = await XU.api.get("/categories/list");
      console.log("[首页] 分类接口返回：", xu_data);
      var xu_list = Array.isArray(xu_data) ? xu_data : (xu_data && xu_data.list) || [];

      if (!xu_list.length) {
        xu_container.innerHTML = xu_emptyHtml("暂无分类数据");
        return;
      }

      var xu_icons = ["book", "category", "chart", "star", "heart", "comment", "user", "search"];
      xu_container.innerHTML = xu_list.map(function (xu_item, xu_i) {
        return '<a href="./list.html?category=' + encodeURIComponent(xu_item.id) + '">' +
          XU.icon(xu_icons[xu_i % xu_icons.length]) +
          '<span>' + XU.escape(xu_item.xu_name) + '</span>' +
          '</a>';
      }).join("");
    } catch (xu_err) {
      console.error("[首页] 分类加载失败：", xu_err);
      XU.toast("网络开小差了，请稍后重试", "error");
      xu_container.innerHTML = xu_emptyHtml("分类暂时加载失败，请稍后重试");
    }
  }

  /* ==================== 热门图书 ==================== */
  async function xu_loadHotBooks() {
    var xu_container = document.getElementById("xuHotBooks");
    if (!xu_container) {
      return;
    }
    xu_container.innerHTML = xu_skeletonCards(8);

    try {
      var xu_data = await XU.api.get("/books/list", { sort: "views", size: 8 });
      console.log("[首页] 热门图书接口返回：", xu_data);
      XU.layout.renderBooks(xu_container, (xu_data && xu_data.list) || []);
    } catch (xu_err) {
      console.error("[首页] 热门图书加载失败：", xu_err);
      XU.toast("网络开小差了，请稍后重试", "error");
      XU.layout.renderBooks(xu_container, []);
    }
  }

  /* ==================== 新书速递 ==================== */
  async function xu_loadNewBooks() {
    var xu_container = document.getElementById("xuNewBooks");
    if (!xu_container) {
      return;
    }
    xu_container.innerHTML = xu_skeletonRows(5);

    try {
      var xu_data = await XU.api.get("/books/list", { sort: "new", size: 5 });
      console.log("[首页] 新书速递接口返回：", xu_data);
      var xu_list = (xu_data && xu_data.list) || [];

      if (!xu_list.length) {
        xu_container.innerHTML = xu_emptyHtml("暂无新书，请稍后再来看看");
        return;
      }

      xu_container.innerHTML = xu_list.map(function (xu_book) {
        var xu_category = xu_book.xu_category_name ? " · " + XU.escape(xu_book.xu_category_name) : "";
        return '<a class="xu_new-item xu_anim-up" href="./detail.html?id=' + XU.escape(xu_book.id) + '">' +
          '<img src="' + XU.cover(xu_book.xu_cover) + '" alt="' + XU.escape(xu_book.xu_title) + '" loading="lazy">' +
          '<div class="xu_new-item__body">' +
            '<div class="xu_new-item__title">' + XU.escape(xu_book.xu_title) + '</div>' +
            '<div class="xu_new-item__desc">' + XU.escape(xu_book.xu_author) + xu_category + '</div>' +
            '<div class="xu_new-item__meta">' +
              '<span class="xu_rating">' + XU.icon("star", "xu-icon--fill") + Number(xu_book.xu_rating || 0).toFixed(1) + '</span>' +
              '<span>' + Number(xu_book.xu_rating_count || 0) + ' 人评价</span>' +
            '</div>' +
          '</div>' +
          '</a>';
      }).join("");
    } catch (xu_err) {
      console.error("[首页] 新书速递加载失败：", xu_err);
      XU.toast("网络开小差了，请稍后重试", "error");
      xu_container.innerHTML = xu_emptyHtml("新书速递暂时加载失败，请稍后重试");
    }
  }

  /* ==================== 阅读榜单 Top5 ==================== */
  async function xu_loadRank() {
    var xu_container = document.getElementById("xuRankList");
    if (!xu_container) {
      return;
    }
    xu_container.innerHTML = xu_skeletonRows(5);

    try {
      var xu_data = await XU.api.get("/books/list", { sort: "rating", size: 5 });
      console.log("[首页] 阅读榜单接口返回：", xu_data);
      var xu_list = (xu_data && xu_data.list) || [];

      if (!xu_list.length) {
        xu_container.innerHTML = xu_emptyHtml("暂无榜单数据");
        return;
      }

      xu_container.innerHTML = xu_list.map(function (xu_book, xu_i) {
        return '<a class="xu_rank-item" href="./detail.html?id=' + XU.escape(xu_book.id) + '">' +
          '<span class="xu_rank-item__no">' + (xu_i + 1) + '</span>' +
          '<span class="xu_rank-item__title">' + XU.escape(xu_book.xu_title) + '</span>' +
          '<span class="xu_rank-item__score">' + Number(xu_book.xu_rating || 0).toFixed(1) + '</span>' +
          '</a>';
      }).join("");
    } catch (xu_err) {
      console.error("[首页] 阅读榜单加载失败：", xu_err);
      XU.toast("网络开小差了，请稍后重试", "error");
      xu_container.innerHTML = xu_emptyHtml("阅读榜单暂时加载失败，请稍后重试");
    }
  }

  /* ==================== 关于页 FAQ 手风琴 ==================== */
  function xu_initFaq() {
    var xu_items = Array.prototype.slice.call(document.querySelectorAll(".xu_faq-item"));
    if (!xu_items.length) {
      return;
    }
    console.log("[关于页] FAQ 手风琴已初始化，共 " + xu_items.length + " 条");

    xu_items.forEach(function (xu_item) {
      var xu_btn = xu_item.querySelector(".xu_faq-q");
      if (!xu_btn) {
        return;
      }
      xu_btn.addEventListener("click", function () {
        var xu_wasOpen = xu_item.classList.contains("xu_is-open");
        xu_items.forEach(function (xu_other) {
          xu_other.classList.remove("xu_is-open");
          var xu_otherBtn = xu_other.querySelector(".xu_faq-q");
          if (xu_otherBtn) {
            xu_otherBtn.setAttribute("aria-expanded", "false");
          }
        });
        if (!xu_wasOpen) {
          xu_item.classList.add("xu_is-open");
          xu_btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  /* ==================== 启动 ==================== */
  function xu_boot() {
    if (xu_page === "home") {
      xu_initParticles();
      xu_initBanner();
      xu_loadCategories();
      xu_loadHotBooks();
      xu_loadNewBooks();
      xu_loadRank();
    } else if (xu_page === "about") {
      xu_initFaq();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", xu_boot);
  } else {
    xu_boot();
  }
})();
