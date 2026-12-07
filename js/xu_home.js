/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 首页数据渲染：新书速递、每月热门榜、畅销榜、电子图书、热门标签、图书资讯。
 * 接口失败时保留 HTML 中的静态降级内容，不出现白屏。
 */
(function (window, document) {
  "use strict";

  var xu_default_cover = "./images/books/xu_book_01.svg";
  var xu_news_image = "./images/douban/6.png";

  function xu_cover(xu_book) {
    return xu_book.xu_cover || xu_default_cover;
  }

  function xu_book_url(xu_book) {
    return "./xu_detail.html?id=" + encodeURIComponent(xu_book.id);
  }

  function xu_5stars(xu_rating) {
    return window.xu_stars ? window.xu_stars(xu_rating) : "★★★★★";
  }

  function xu_sk_cards(xu_count) {
    var xu_html = '<div class="xu_home_skeleton">';
    for (var xu_i = 0; xu_i < xu_count; xu_i += 1) {
      xu_html += '<div class="xu_home_sk_card"></div>';
    }
    return xu_html + "</div>";
  }

  /* ---------- 新书速递：2 行 × 5 ---------- */
  function xu_render_new_books(xu_list) {
    var xu_box = document.getElementById("xuNewBooks");
    if (!xu_box || !xu_list.length) {
      return;
    }
    var xu_html = "";
    for (var xu_row = 0; xu_row < 2; xu_row += 1) {
      var xu_slice = xu_list.slice(xu_row * 5, xu_row * 5 + 5);
      if (!xu_slice.length) {
        break;
      }
      xu_html += '<div class="xu_home_cards">';
      xu_slice.forEach(function (xu_book) {
        xu_html += '<a class="xu_home_card" href="' + xu_book_url(xu_book) + '">' +
          '<img src="' + window.xu_escape_html(xu_cover(xu_book)) + '" alt="' + window.xu_escape_html(xu_book.xu_title) + '">' +
          "<p>" + window.xu_escape_html(xu_book.xu_title) + "</p>" +
          '<p class="xu_home_author">' + window.xu_escape_html(xu_book.xu_author || "佚名") + "</p>" +
        "</a>";
      });
      xu_html += "</div>";
    }
    xu_box.innerHTML = xu_html;
  }

  /* ---------- 每月热门榜：2 列 × 5 行 ---------- */
  function xu_render_month_rank(xu_list) {
    var xu_box = document.getElementById("xuMonthRank");
    if (!xu_box || !xu_list.length) {
      return;
    }
    xu_box.innerHTML = xu_list.slice(0, 10).map(function (xu_book, xu_index) {
      var xu_tags = Array.isArray(xu_book.xu_tags) ? xu_book.xu_tags : [];
      var xu_tag = xu_tags[0] || xu_book.xu_category_name || "图书";
      return '<a class="xu_home_rank_row" href="' + xu_book_url(xu_book) + '">' +
        '<div class="xu_home_rank_num">' + (xu_index + 1) + "</div>" +
        '<img src="' + window.xu_escape_html(xu_cover(xu_book)) + '" alt="' + window.xu_escape_html(xu_book.xu_title) + '">' +
        '<div class="xu_home_rank_info">' +
          '<div class="xu_home_book_name">' + window.xu_escape_html(xu_book.xu_title) + "</div>" +
          '<div class="xu_home_star">' + xu_5stars(xu_book.xu_rating) + " " + window.xu_escape_html(xu_book.xu_rating) + "</div>" +
          '<div class="xu_home_author">作者：' + window.xu_escape_html(xu_book.xu_author || "佚名") + "</div>" +
          '<span class="xu_home_tag">' + window.xu_escape_html(xu_tag) + "</span>" +
        "</div>" +
      "</a>";
    }).join("");
  }

  /* ---------- 电子图书 ---------- */
  function xu_render_ebooks(xu_list) {
    var xu_box = document.getElementById("xuEbookCards");
    if (!xu_box || !xu_list.length) {
      return;
    }
    xu_box.innerHTML = xu_list.slice(0, 5).map(function (xu_book) {
      return '<a class="xu_home_ebook_card" href="' + xu_book_url(xu_book) + '">' +
        '<img src="' + window.xu_escape_html(xu_cover(xu_book)) + '" alt="' + window.xu_escape_html(xu_book.xu_title) + '">' +
        "<p>" + window.xu_escape_html(xu_book.xu_title) + "</p>" +
        '<p class="xu_home_price">' + window.xu_format_price(xu_book.xu_price) + "元</p>" +
      "</a>";
    }).join("");
  }

  /* ---------- 畅销榜 ---------- */
  function xu_render_best(xu_list) {
    var xu_box = document.getElementById("xuBestList");
    if (!xu_box || !xu_list.length) {
      return;
    }
    xu_box.innerHTML = xu_list.slice(0, 5).map(function (xu_book, xu_index) {
      return '<div class="xu_home_best_item">' +
        '<span class="xu_home_best_book">' +
          '<span class="xu_home_best_num">' + (xu_index + 1) + ".</span>" +
          '<a class="xu_home_best_title" href="' + xu_book_url(xu_book) + '">' + window.xu_escape_html(xu_book.xu_title) + "</a>" +
          '<span class="xu_home_best_author">' + window.xu_escape_html(xu_book.xu_author || "佚名") + "</span>" +
        "</span>" +
        '<a class="xu_home_buy_link" href="' + xu_book_url(xu_book) + '">去购买</a>' +
      "</div>";
    }).join("");
  }

  /* ---------- 热门标签 ---------- */
  function xu_render_tags(xu_list) {
    var xu_box = document.getElementById("xuHotTags");
    if (!xu_box || !xu_list.length) {
      return;
    }
    var xu_html = xu_list.slice(0, 8).map(function (xu_cat) {
      return '<a href="./xu_list.html?category=' + encodeURIComponent(xu_cat.id) + '">' +
        window.xu_escape_html(xu_cat.xu_name) + "</a>";
    }).join("");
    xu_html += '<a href="./xu_list.html">更多</a>';
    xu_box.innerHTML = xu_html;
  }

  /* ---------- 图书资讯（置顶 1 条） ---------- */
  function xu_render_news(xu_list) {
    var xu_box = document.getElementById("xuNewsBox");
    if (!xu_box || !xu_list.length) {
      return;
    }
    var xu_item = xu_list[0];
    xu_box.innerHTML = '<div class="xu_home_news_item">' +
      '<div class="xu_home_news_text">' +
        "<h3><a href=\"./xu_news.html\">" + window.xu_escape_html(xu_item.xu_title) + "</a></h3>" +
        '<div class="xu_home_source">' + window.xu_escape_html(xu_item.xu_source || "豆瓣读书") + "</div>" +
        "<p>" + window.xu_escape_html(xu_item.xu_summary || "") + "</p>" +
      "</div>" +
      '<img src="' + window.xu_escape_html(xu_item.xu_cover || xu_news_image) + '" alt="图书资讯">' +
    "</div>";
  }

  function xu_restore_fallback(xu_box, xu_fallback) {
    if (xu_box && xu_fallback) {
      xu_box.innerHTML = xu_fallback;
    }
  }

  function xu_load_block(xu_box_id, xu_request_fn, xu_render_fn) {
    var xu_box = document.getElementById(xu_box_id);
    var xu_fallback = xu_box ? xu_box.innerHTML : "";
    if (xu_box) {
      xu_box.innerHTML = xu_sk_cards(5);
    }
    xu_request_fn().then(function (xu_payload) {
      if (xu_payload.code !== 0 || !xu_payload.data) {
        console.error("[xu_home] 模块加载失败，使用静态降级内容：", xu_box_id, xu_payload);
        xu_restore_fallback(xu_box, xu_fallback);
        return;
      }
      var xu_data = xu_payload.data;
      var xu_list = xu_data.list || xu_data;
      if (!Array.isArray(xu_list) || !xu_list.length) {
        xu_restore_fallback(xu_box, xu_fallback);
        return;
      }
      xu_render_fn(xu_list);
    }).catch(function (xu_err) {
      console.error("[xu_home] 模块异常：", xu_box_id, xu_err);
      xu_restore_fallback(xu_box, xu_fallback);
    });
  }

  function xu_init_home() {
    xu_load_block("xuNewBooks", function () {
      return window.xu_get_books({ sort: "new", size: 10, page: 1 });
    }, xu_render_new_books);

    xu_load_block("xuMonthRank", function () {
      return window.xu_get_books({ sort: "views", size: 10, page: 1 });
    }, xu_render_month_rank);

    xu_load_block("xuEbookCards", function () {
      return window.xu_get_books({ sort: "price", size: 5, page: 1 });
    }, xu_render_ebooks);

    xu_load_block("xuBestList", function () {
      return window.xu_get_books({ sort: "views", size: 5, page: 1 });
    }, xu_render_best);

    xu_load_block("xuHotTags", function () {
      return window.xu_get_categories();
    }, xu_render_tags);

    /* 资讯接口尚未上线时保留静态降级内容 */
    var xu_news_box = document.getElementById("xuNewsBox");
    var xu_news_fallback = xu_news_box ? xu_news_box.innerHTML : "";
    window.xu_get_news({ size: 1, page: 1, isTop: true }).then(function (xu_payload) {
      if (xu_payload.code !== 0 || !xu_payload.data) {
        console.error("[xu_home] 图书资讯加载失败，使用静态降级内容：", xu_payload);
        xu_restore_fallback(xu_news_box, xu_news_fallback);
        return;
      }
      var xu_data = xu_payload.data;
      var xu_list = xu_data.list || xu_data;
      if (!Array.isArray(xu_list) || !xu_list.length) {
        xu_restore_fallback(xu_news_box, xu_news_fallback);
        return;
      }
      xu_render_news(xu_list);
    }).catch(function (xu_err) {
      console.error("[xu_home] 图书资讯异常：", xu_err);
      xu_restore_fallback(xu_news_box, xu_news_fallback);
    });

    console.log("[xu_home] 首页数据模块已开始加载");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", xu_init_home);
  } else {
    xu_init_home();
  }
})(window, document);
