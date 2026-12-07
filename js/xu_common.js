/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

(function () {
  "use strict";

  window.XU = window.XU || {};
  var xu_root = XU.root || "./";

  function xu_icon(xu_name, xu_class) {
    return '<svg class="xu-icon ' + (xu_class || "") + '" aria-hidden="true"><use href="' +
      xu_root + 'images/xu_icons.svg#icon-' + xu_name + '"></use></svg>';
  }

  function xu_escape(xu_text) {
    return String(xu_text === undefined || xu_text === null ? "" : xu_text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function xu_cover(xu_path) {
    if (!xu_path) {
      return xu_root + "images/xu_empty.svg";
    }
    if (xu_path.indexOf("http") === 0) {
      return xu_path;
    }
    if (xu_path.indexOf("./") === 0) {
      return xu_root + xu_path.slice(2);
    }
    return xu_root + xu_path;
  }

  function xu_formatDate(xu_value) {
    if (!xu_value) {
      return "";
    }
    return String(xu_value).slice(0, 10);
  }

  function xu_money(xu_value) {
    var xu_number = Number(xu_value);
    if (!xu_number && xu_number !== 0) {
      return "暂无";
    }
    return "¥" + xu_number.toFixed(2);
  }

  function xu_stars(xu_rating) {
    var xu_score = Math.round(Number(xu_rating || 0) / 2);
    var xu_html = "";
    for (var xu_i = 1; xu_i <= 5; xu_i += 1) {
      xu_html += xu_icon("star", xu_i <= xu_score ? "xu-icon--fill" : "");
    }
    return xu_html;
  }

  function xu_bookCard(xu_book) {
    var xu_id = xu_escape(xu_book.id);
    var xu_rating = Number(xu_book.xu_rating || 0).toFixed(1);
    return '' +
      '<a class="xu_book-card xu_anim-up" href="' + xu_root + 'detail.html?id=' + xu_id + '">' +
        '<div class="xu_book-card__cover">' +
          '<img src="' + xu_cover(xu_book.xu_cover) + '" alt="' + xu_escape(xu_book.xu_title) + '" loading="lazy">' +
        '</div>' +
        '<div class="xu_book-card__body">' +
          '<div class="xu_book-card__title">' + xu_escape(xu_book.xu_title) + '</div>' +
          '<div class="xu_book-card__author">' + xu_escape(xu_book.xu_author) + '</div>' +
          '<div class="xu_book-card__meta">' +
            '<span class="xu_rating">' + xu_icon("star", "xu-icon--fill") + xu_rating + '</span>' +
            '<span class="xu_price">' + xu_money(xu_book.xu_price) + '</span>' +
          '</div>' +
        '</div>' +
      '</a>';
  }

  function xu_renderBooks(xu_container, xu_list) {
    if (!xu_container) {
      return;
    }
    if (!xu_list || !xu_list.length) {
      xu_container.innerHTML = '<div class="xu_empty" style="grid-column:1/-1">' +
        '<img src="' + xu_root + 'images/xu_empty.svg" alt="暂无数据">' +
        '<p>暂无符合条件的图书，试试其他分类</p></div>';
      return;
    }
    xu_container.innerHTML = xu_list.map(xu_bookCard).join("");
  }

  function xu_renderPager(xu_container, xu_total, xu_page, xu_size, xu_onChange) {
    if (!xu_container) {
      return;
    }
    var xu_pages = Math.max(1, Math.ceil(Number(xu_total || 0) / Number(xu_size || 12)));
    if (xu_pages <= 1) {
      xu_container.innerHTML = "";
      xu_container.classList.add("xu_hidden");
      return;
    }
    xu_container.classList.remove("xu_hidden");
    var xu_start = Math.max(1, xu_page - 3);
    var xu_end = Math.min(xu_pages, xu_start + 6);
    xu_start = Math.max(1, xu_end - 6);
    var xu_html = '<button type="button" data-page="' + (xu_page - 1) + '" ' +
      (xu_page <= 1 ? 'class="xu_is-disabled" disabled' : "") + '>上一页</button>';
    for (var xu_i = xu_start; xu_i <= xu_end; xu_i += 1) {
      xu_html += '<button type="button" data-page="' + xu_i + '" class="' +
        (xu_i === xu_page ? "xu_is-active" : "") + '">' + xu_i + '</button>';
    }
    xu_html += '<button type="button" data-page="' + (xu_page + 1) + '" ' +
      (xu_page >= xu_pages ? 'class="xu_is-disabled" disabled' : "") + '>下一页</button>';
    xu_container.innerHTML = xu_html;
    xu_container.onclick = function (xu_event) {
      var xu_button = xu_event.target.closest("button[data-page]");
      if (!xu_button || xu_button.disabled) {
        return;
      }
      var xu_next = Number(xu_button.getAttribute("data-page"));
      if (xu_next >= 1 && xu_next <= xu_pages && xu_next !== xu_page) {
        xu_onChange(xu_next);
      }
    };
  }

  function xu_toast(xu_message, xu_type) {
    var xu_box = document.getElementById("xuToast");
    if (!xu_box) {
      xu_box = document.createElement("div");
      xu_box.id = "xuToast";
      xu_box.className = "xu_toast";
      document.body.appendChild(xu_box);
    }
    xu_box.className = "xu_toast" + (xu_type ? " xu_toast--" + xu_type : "");
    xu_box.textContent = xu_message;
    window.clearTimeout(xu_box.xu_timer);
    window.requestAnimationFrame(function () {
      xu_box.classList.add("xu_is-show");
    });
    xu_box.xu_timer = window.setTimeout(function () {
      xu_box.classList.remove("xu_is-show");
    }, 2500);
  }

  function xu_userAreaHtml() {
    var xu_user = XU.auth ? XU.auth.user() : null;
    if (!xu_user) {
      return '<a class="xu_header__link" href="' + xu_root + 'login.html">登录</a>' +
        '<a class="xu_btn xu_btn--primary xu_btn--sm" href="' + xu_root + 'register.html">注册</a>';
    }
    var xu_adminLink = xu_user.xu_role === "admin"
      ? '<a href="' + xu_root + 'admin/index.html">后台管理</a>' : "";
    return '<div class="xu_header__user" id="xuUserMenu">' +
      '<button type="button" class="xu_header__user-btn" id="xuUserBtn">' +
        '<img class="xu_header__avatar" src="' + xu_cover(xu_user.xu_avatar) + '" alt="头像">' +
        '<span>' + xu_escape(xu_user.xu_nickname) + '</span>' +
        xu_icon("arrow-right", "xu-icon--sm") +
      '</button>' +
      '<div class="xu_header__dropdown">' +
        '<a href="' + xu_root + 'profile.html">个人中心</a>' +
        xu_adminLink +
        '<button type="button" id="xuLogoutBtn">退出登录</button>' +
      '</div>' +
    '</div>';
  }

  function xu_mountHeader(xu_active) {
    var xu_header = document.getElementById("xuHeader");
    if (!xu_header) {
      return;
    }
    var xu_items = [
      { key: "home", label: "首页", href: "index.html" },
      { key: "list", label: "图书", href: "list.html" },
      { key: "search", label: "搜索", href: "search.html" },
      { key: "about", label: "关于", href: "about.html" }
    ];
    var xu_nav = xu_items.map(function (xu_item) {
      return '<a href="' + xu_root + xu_item.href + '" class="' +
        (xu_active === xu_item.key ? "xu_is-active" : "") + '">' + xu_item.label + '</a>';
    }).join("");
    xu_header.className = "xu_header";
    xu_header.innerHTML = '<div class="xu_container xu_header__inner">' +
      '<a class="xu_logo" href="' + xu_root + 'index.html">' +
        '<img src="' + xu_root + 'images/xu_logo.svg" alt="豆瓣读书">' +
        '<span>豆瓣读书</span>' +
      '</a>' +
      '<nav class="xu_nav">' + xu_nav + '</nav>' +
      '<div class="xu_header__spacer"></div>' +
      '<form class="xu_header__search" id="xuHeaderSearch">' +
        '<input type="search" name="kw" placeholder="搜索书名或作者" aria-label="搜索">' +
        '<button type="submit" aria-label="搜索">' + xu_icon("search") + '</button>' +
      '</form>' +
      '<div class="xu_header__actions" id="xuHeaderActions">' + xu_userAreaHtml() + '</div>' +
    '</div>';

    var xu_search = document.getElementById("xuHeaderSearch");
    if (xu_search) {
      xu_search.addEventListener("submit", function (xu_event) {
        xu_event.preventDefault();
        var xu_kw = xu_search.querySelector("input").value.trim();
        window.location.href = xu_root + "search.html" + (xu_kw ? "?kw=" + encodeURIComponent(xu_kw) : "");
      });
    }
    xu_bindUserMenu();
  }

  function xu_bindUserMenu() {
    var xu_menu = document.getElementById("xuUserMenu");
    var xu_btn = document.getElementById("xuUserBtn");
    var xu_logout = document.getElementById("xuLogoutBtn");
    if (xu_btn && xu_menu) {
      xu_btn.addEventListener("click", function (xu_event) {
        xu_event.stopPropagation();
        xu_menu.classList.toggle("xu_is-open");
      });
      document.addEventListener("click", function () {
        xu_menu.classList.remove("xu_is-open");
      });
    }
    if (xu_logout) {
      xu_logout.addEventListener("click", function () {
        XU.auth.logout();
      });
    }
  }

  function xu_mountFooter() {
    var xu_footer = document.getElementById("xuFooter");
    if (!xu_footer) {
      return;
    }
    xu_footer.className = "xu_footer";
    xu_footer.innerHTML = '<div class="xu_container xu_footer__inner">' +
      '<div>© 2026 豆瓣读书 · 阅读社区 | 徐昕妤 · 24001010927</div>' +
      '<div class="xu_footer__links">' +
        '<a href="' + xu_root + 'about.html">关于本站</a>' +
        '<a href="' + xu_root + 'about.html#faq">帮助中心</a>' +
        '<a href="' + xu_root + 'list.html">图书分类</a>' +
      '</div>' +
    '</div>';
  }

  function xu_initScroll() {
    var xu_back = document.createElement("button");
    xu_back.type = "button";
    xu_back.className = "xu_backtop";
    xu_back.setAttribute("aria-label", "返回顶部");
    xu_back.innerHTML = xu_icon("arrow-left");
    xu_back.style.transform = "rotate(90deg)";
    document.body.appendChild(xu_back);
    xu_back.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    function xu_onScroll() {
      xu_back.classList.toggle("xu_is-show", window.scrollY > 480);
    }
    window.addEventListener("scroll", xu_onScroll, { passive: true });
    xu_onScroll();
  }

  function xu_getQuery(xu_name) {
    return new URLSearchParams(window.location.search).get(xu_name) || "";
  }

  XU.icon = xu_icon;
  XU.escape = xu_escape;
  XU.cover = xu_cover;
  XU.formatDate = xu_formatDate;
  XU.money = xu_money;
  XU.stars = xu_stars;
  XU.bookCard = xu_bookCard;
  XU.toast = xu_toast;
  XU.getQuery = xu_getQuery;
  XU.layout = {
    mountHeader: xu_mountHeader,
    mountFooter: xu_mountFooter,
    renderBooks: xu_renderBooks,
    renderPager: xu_renderPager,
    initScroll: xu_initScroll,
    refreshUser: function () {
      var xu_actions = document.getElementById("xuHeaderActions");
      if (xu_actions) {
        xu_actions.innerHTML = xu_userAreaHtml();
        xu_bindUserMenu();
      }
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    var xu_page = document.body.getAttribute("data-xu-page") || "";
    if (xu_page !== "admin") {
      xu_mountHeader(xu_page);
      xu_mountFooter();
      xu_initScroll();
      if (XU.auth && XU.auth.isLoggedIn()) {
        XU.auth.refresh().then(function () {
          XU.layout.refreshUser();
        });
      }
    }
  });
})();
