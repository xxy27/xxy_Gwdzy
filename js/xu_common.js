/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 全站公共脚本：页头登录态、导航高亮、滚动吸顶、返回顶部、轻提示、格式化与模板。
 */
(function (window, document) {
  "use strict";

  function xu_escape_html(xu_value) {
    if (xu_value === undefined || xu_value === null) {
      return "";
    }
    return String(xu_value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function xu_format_date(xu_value, xu_with_time) {
    if (!xu_value) {
      return "";
    }
    var xu_date = new Date(xu_value);
    if (isNaN(xu_date.getTime())) {
      return String(xu_value).slice(0, 10);
    }
    var xu_pad = function (xu_num) {
      return xu_num < 10 ? "0" + xu_num : String(xu_num);
    };
    var xu_day = xu_date.getFullYear() + "-" + xu_pad(xu_date.getMonth() + 1) + "-" + xu_pad(xu_date.getDate());
    if (!xu_with_time) {
      return xu_day;
    }
    return xu_day + " " + xu_pad(xu_date.getHours()) + ":" + xu_pad(xu_date.getMinutes());
  }

  function xu_format_price(xu_value) {
    var xu_num = Number(xu_value);
    if (xu_value === null || xu_value === undefined || isNaN(xu_num)) {
      return "-";
    }
    return xu_num.toFixed(2);
  }

  function xu_param(xu_name) {
    var xu_search = window.location.search.replace(/^\?/, "");
    if (!xu_search) {
      return "";
    }
    var xu_pairs = xu_search.split("&");
    for (var xu_i = 0; xu_i < xu_pairs.length; xu_i += 1) {
      var xu_pair = xu_pairs[xu_i].split("=");
      if (decodeURIComponent(xu_pair[0]) === xu_name) {
        return decodeURIComponent((xu_pair[1] || "").replace(/\+/g, " "));
      }
    }
    return "";
  }

  function xu_set_query(xu_params) {
    var xu_url = new URL(window.location.href);
    Object.keys(xu_params).forEach(function (xu_key) {
      var xu_value = xu_params[xu_key];
      if (xu_value === undefined || xu_value === null || xu_value === "") {
        xu_url.searchParams.delete(xu_key);
      } else {
        xu_url.searchParams.set(xu_key, xu_value);
      }
    });
    return xu_url.pathname.split("/").pop() + xu_url.search;
  }

  /* ---------- 轻提示 ---------- */
  var xu_toast_timer = null;

  function xu_toast(xu_message, xu_type) {
    var xu_box = document.getElementById("xuToast");
    if (!xu_box) {
      xu_box = document.createElement("div");
      xu_box.id = "xuToast";
      xu_box.className = "xu_toast";
      document.body.appendChild(xu_box);
    }
    xu_box.className = "xu_toast is_show" + (xu_type ? " is_" + xu_type : "");
    xu_box.textContent = xu_message;
    if (xu_toast_timer) {
      window.clearTimeout(xu_toast_timer);
    }
    xu_toast_timer = window.setTimeout(function () {
      xu_box.className = "xu_toast";
    }, 2500);
  }

  /* ---------- 登录校验 ---------- */
  function xu_require_login(xu_redirect) {
    if (window.xu_get_token && window.xu_get_token()) {
      return true;
    }
    xu_toast("请先登录后再操作", "info");
    var xu_target = xu_redirect || (window.location.pathname.split("/").pop() + window.location.search);
    window.setTimeout(function () {
      window.location.href = "./xu_login.html?redirect=" + encodeURIComponent(xu_target);
    }, 600);
    return false;
  }

  /* ---------- 星级与价格 ---------- */
  function xu_stars(xu_rating) {
    var xu_score = Number(xu_rating);
    if (isNaN(xu_score)) {
      return "☆☆☆☆☆";
    }
    var xu_full = Math.max(0, Math.min(5, Math.round(xu_score / 2)));
    return new Array(xu_full + 1).join("★") + new Array(6 - xu_full).join("☆");
  }

  function xu_book_link(xu_book) {
    return "./xu_detail.html?id=" + encodeURIComponent(xu_book.id);
  }

  /**
   * 图书列表行模板：列表页与搜索页共用。
   */
  function xu_render_book_row(xu_book) {
    var xu_id = xu_book.id;
    var xu_title = xu_escape_html(xu_book.xu_title);
    var xu_cover = xu_escape_html(xu_book.xu_cover || "./images/books/xu_book_01.svg");
    var xu_author = xu_escape_html(xu_book.xu_author || "佚名");
    var xu_publisher = xu_escape_html(xu_book.xu_publisher || "");
    var xu_date = xu_escape_html(xu_format_date(xu_book.xu_publish_date));
    var xu_rating = xu_book.xu_rating === null || xu_book.xu_rating === undefined ? "--" : xu_book.xu_rating;
    var xu_count = xu_book.xu_rating_count || 0;
    var xu_price = xu_format_price(xu_book.xu_price);
    var xu_summary = xu_escape_html(xu_book.xu_summary || "");
    var xu_tags = Array.isArray(xu_book.xu_tags) ? xu_book.xu_tags : [];
    var xu_subtitle = xu_escape_html(xu_book.xu_subtitle || "");
    var xu_tag_html = xu_tags.slice(0, 4).map(function (xu_tag) {
      return '<a class="xu_tag" href="./xu_search.html?kw=' + encodeURIComponent(xu_tag) + '">' + xu_escape_html(xu_tag) + "</a>";
    }).join("");
    var xu_meta_parts = [xu_author];
    if (xu_publisher) {
      xu_meta_parts.push(xu_publisher);
    }
    if (xu_date) {
      xu_meta_parts.push(xu_date);
    }

    return '' +
      '<article class="xu_book_row">' +
        '<a href="' + xu_book_link(xu_book) + '">' +
          '<img class="xu_book_cover" src="' + xu_cover + '" alt="' + xu_title + '">' +
        "</a>" +
        '<div class="xu_book_body">' +
          '<h3 class="xu_book_title"><a href="' + xu_book_link(xu_book) + '">' + xu_title +
            (xu_subtitle ? "：" + xu_subtitle : "") +
          "</a></h3>" +
          '<p class="xu_book_meta">' + xu_meta_parts.join('<span class="xu_meta_sep">/</span>') + "</p>" +
          '<p class="xu_book_meta">' +
            '<span class="xu_stars">' + xu_stars(xu_rating) + "</span>" +
            '<span class="xu_rating_num">' + xu_escape_html(xu_rating) + " 分 · " + xu_count + "人评价</span>" +
            '<span class="xu_meta_sep">|</span>' +
            '<span class="xu_book_price">' + xu_price + " 元</span>" +
          "</p>" +
          (xu_tag_html ? '<div class="xu_tags">' + xu_tag_html + "</div>" : "") +
          (xu_summary ? '<p class="xu_book_summary">' + xu_summary + "</p>" : "") +
        "</div>" +
      "</article>";
  }

  /* ---------- 分页器 ---------- */
  function xu_render_pager(xu_holder, xu_total, xu_page, xu_size, xu_on_change) {
    if (!xu_holder) {
      return;
    }
    var xu_total_pages = Math.max(1, Math.ceil((Number(xu_total) || 0) / (Number(xu_size) || 10)));
    var xu_current = Math.max(1, Math.min(xu_total_pages, Number(xu_page) || 1));
    if (Number(xu_total) <= Number(xu_size)) {
      xu_holder.innerHTML = xu_total > 0
        ? '<span class="xu_pager_info">共 ' + xu_total + " 条</span>"
        : "";
      return;
    }

    var xu_start = Math.max(1, xu_current - 2);
    var xu_end = Math.min(xu_total_pages, xu_start + 4);
    xu_start = Math.max(1, xu_end - 4);

    var xu_html = '<button class="xu_pager_btn" type="button" data-page="' + (xu_current - 1) + '"' +
      (xu_current <= 1 ? " disabled" : "") + ">上一页</button>";

    for (var xu_i = xu_start; xu_i <= xu_end; xu_i += 1) {
      xu_html += '<button class="xu_pager_btn' + (xu_i === xu_current ? " is_active" : "") +
        '" type="button" data-page="' + xu_i + '">' + xu_i + "</button>";
    }

    xu_html += '<button class="xu_pager_btn" type="button" data-page="' + (xu_current + 1) + '"' +
      (xu_current >= xu_total_pages ? " disabled" : "") + ">下一页</button>";
    xu_html += '<span class="xu_pager_info">共 ' + xu_total + " 条 / " + xu_total_pages + " 页</span>";

    xu_holder.innerHTML = xu_html;
    xu_holder.querySelectorAll(".xu_pager_btn").forEach(function (xu_btn) {
      xu_btn.addEventListener("click", function () {
        if (xu_btn.disabled) {
          return;
        }
        var xu_target = Number(xu_btn.getAttribute("data-page"));
        if (xu_target >= 1 && xu_target <= xu_total_pages && xu_target !== xu_current) {
          xu_on_change(xu_target);
        }
      });
    });
  }

  /* ---------- 骨架屏 ---------- */
  function xu_skeleton_rows(xu_count) {
    var xu_html = '<div class="xu_skeleton">';
    for (var xu_i = 0; xu_i < (xu_count || 3); xu_i += 1) {
      xu_html += '<div class="xu_sk_row">' +
        '<div class="xu_sk_cover"></div>' +
        '<div class="xu_sk_body">' +
          '<div class="xu_sk_line" style="width:46%"></div>' +
          '<div class="xu_sk_line xu_sk_line_short"></div>' +
          '<div class="xu_sk_line" style="width:70%"></div>' +
          '<div class="xu_sk_line" style="width:88%"></div>' +
        "</div>" +
      "</div>";
    }
    return xu_html + "</div>";
  }

  /* ---------- 页头登录态 ---------- */
  function xu_render_user_area() {
    var xu_user = window.xu_get_user ? window.xu_get_user() : null;
    var xu_areas = document.querySelectorAll("[data-xu-user]");
    if (!xu_areas.length) {
      return;
    }
    var xu_html;
    if (xu_user) {
      var xu_nick = xu_escape_html(xu_user.xu_nickname || xu_user.nickname || xu_user.email || "书友");
      xu_html = '<span class="xu_user_nick">' + xu_nick + "</span>" +
        '<a href="./xu_profile.html">个人中心</a>' +
        (window.xu_is_admin && window.xu_is_admin() ? '<a href="./admin/index.html">后台</a>' : "") +
        '<a href="#" data-xu-logout>退出</a>';
    } else {
      xu_html = '<a href="./xu_login.html">登录</a><a href="./xu_register.html">注册</a>';
    }
    xu_areas.forEach(function (xu_area) {
      xu_area.innerHTML = xu_html;
    });

    document.querySelectorAll("[data-xu-logout]").forEach(function (xu_link) {
      xu_link.addEventListener("click", function (xu_event) {
        xu_event.preventDefault();
        if (window.xu_clear_session) {
          window.xu_clear_session();
        }
        xu_toast("已退出登录", "success");
        window.setTimeout(function () {
          window.location.href = "./index.html";
        }, 500);
      });
    });
  }

  /* ---------- 页头搜索 ---------- */
  function xu_bind_search_forms() {
    document.querySelectorAll(".xu_header_search").forEach(function (xu_form) {
      xu_form.addEventListener("submit", function (xu_event) {
        xu_event.preventDefault();
        var xu_input = xu_form.querySelector("input");
        var xu_kw = xu_input ? xu_input.value.trim() : "";
        window.location.href = "./xu_search.html" + (xu_kw ? "?kw=" + encodeURIComponent(xu_kw) : "");
      });
    });
  }

  /* ---------- 导航高亮 ---------- */
  function xu_highlight_nav() {
    var xu_current = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll("[data-xu-nav]").forEach(function (xu_link) {
      var xu_href = (xu_link.getAttribute("href") || "").split("?")[0];
      var xu_file = xu_href.split("/").pop();
      if (xu_file && xu_file === xu_current) {
        xu_link.classList.add("is_active");
      }
    });
  }

  /* ---------- 滚动吸顶 + 返回顶部 ---------- */
  function xu_create_sticky_bar() {
    var xu_header = document.querySelector(".xu_site_header");
    if (!xu_header || document.getElementById("xuStickyBar")) {
      return;
    }
    var xu_bar = document.createElement("div");
    xu_bar.id = "xuStickyBar";
    xu_bar.className = "xu_sticky_bar";
    xu_bar.innerHTML = '' +
      '<div class="xu_wrap">' +
        '<a class="xu_header_logo" href="./index.html">豆瓣读书</a>' +
        '<form class="xu_header_search">' +
          '<input type="text" placeholder="书名、作者、ISBN">' +
          '<button type="submit"><img src="./images/douban/search.png" alt="搜索"></button>' +
        "</form>" +
        '<div class="xu_header_user" data-xu-user></div>' +
      "</div>";
    document.body.appendChild(xu_bar);
    xu_render_user_area();
    xu_bind_search_forms();
  }

  function xu_create_back_top() {
    if (document.getElementById("xuBackTop")) {
      return;
    }
    var xu_btn = document.createElement("button");
    xu_btn.id = "xuBackTop";
    xu_btn.type = "button";
    xu_btn.className = "xu_back_top";
    xu_btn.title = "返回顶部";
    xu_btn.textContent = "↑";
    xu_btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.body.appendChild(xu_btn);
  }

  function xu_bind_scroll() {
    xu_create_sticky_bar();
    xu_create_back_top();
    var xu_bar = document.getElementById("xuStickyBar");
    var xu_btn = document.getElementById("xuBackTop");

    function xu_on_scroll() {
      var xu_y = window.pageYOffset || document.documentElement.scrollTop;
      if (xu_bar) {
        xu_bar.classList.toggle("is_show", xu_y > 220);
      }
      if (xu_btn) {
        xu_btn.classList.toggle("is_show", xu_y > 400);
      }
    }

    window.addEventListener("scroll", xu_on_scroll, { passive: true });
    xu_on_scroll();
  }

  function xu_init_page() {
    xu_render_user_area();
    xu_bind_search_forms();
    xu_highlight_nav();
    xu_bind_scroll();
  }

  window.xu_escape_html = xu_escape_html;
  window.xu_format_date = xu_format_date;
  window.xu_format_price = xu_format_price;
  window.xu_param = xu_param;
  window.xu_set_query = xu_set_query;
  window.xu_toast = xu_toast;
  window.xu_require_login = xu_require_login;
  window.xu_stars = xu_stars;
  window.xu_book_link = xu_book_link;
  window.xu_render_book_row = xu_render_book_row;
  window.xu_render_pager = xu_render_pager;
  window.xu_skeleton_rows = xu_skeleton_rows;
  window.xu_render_user_area = xu_render_user_area;
  window.xu_init_page = xu_init_page;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", xu_init_page);
  } else {
    xu_init_page();
  }
})(window, document);
