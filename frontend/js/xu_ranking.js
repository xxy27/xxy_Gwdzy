/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 排行榜页：新书榜 / 畅销榜 / 好评榜切换、排名列表、分页与分类入口。
 */
(function (window, document) {
  "use strict";

  var xu_size = 10;
  var xu_sort_labels = { new: "新书榜", views: "畅销榜", rating: "好评榜" };
  var xu_state = {
    sort: "new",
    page: 1,
    total: 0
  };

  var xu_el = {
    tabs: document.getElementById("xuRankTabs"),
    list: document.getElementById("xuRankList"),
    pager: document.getElementById("xuRankPager"),
    cats: document.getElementById("xuRankCats")
  };

  function xu_sync_url() {
    var xu_query = window.xu_set_query({
      sort: xu_state.sort,
      page: xu_state.page > 1 ? xu_state.page : ""
    });
    window.history.replaceState(null, "", xu_query);
  }

  function xu_update_tabs() {
    var xu_tabs = xu_el.tabs.querySelectorAll("[data-xu-sort]");
    for (var xu_i = 0; xu_i < xu_tabs.length; xu_i += 1) {
      var xu_tab = xu_tabs[xu_i];
      xu_tab.classList.toggle("is_active", xu_tab.getAttribute("data-xu-sort") === xu_state.sort);
    }
  }

  function xu_render_error(xu_message) {
    xu_el.list.innerHTML = '<div class="xu_state">' +
      '<img src="./images/xu_empty.svg" alt="加载失败">' +
      '<p class="xu_state_text">' + window.xu_escape_html(xu_message || "榜单加载失败，请稍后重试") + "</p>" +
      '<div class="xu_state_actions"><button class="xu_btn" type="button" data-xu-retry>重新加载</button></div>' +
      "</div>";
    xu_el.pager.innerHTML = "";
  }

  function xu_render_empty() {
    xu_el.list.innerHTML = '<div class="xu_state">' +
      '<img src="./images/xu_empty.svg" alt="暂无数据">' +
      '<p class="xu_state_text">这个榜单暂时还没有图书</p>' +
      '<div class="xu_state_actions"><a class="xu_btn" href="./xu_list.html">去看看全部图书</a></div>' +
      "</div>";
    xu_el.pager.innerHTML = "";
  }

  function xu_render_row(xu_book, xu_rank) {
    var xu_cover = xu_book.xu_cover || "./images/books/xu_book_01.svg";
    var xu_title = xu_book.xu_title || "未命名图书";
    var xu_subtitle = xu_book.xu_subtitle ? "：" + xu_book.xu_subtitle : "";
    var xu_author = xu_book.xu_author || "佚名";
    var xu_meta = [xu_author];
    if (xu_book.xu_publisher) {
      xu_meta.push(xu_book.xu_publisher);
    }
    if (xu_book.xu_publish_date) {
      xu_meta.push(window.xu_format_date(xu_book.xu_publish_date));
    }
    var xu_no_class = "xu_rank_no";
    if (xu_rank <= 3) {
      xu_no_class += " is_top is_top" + xu_rank;
    }
    return '<a class="xu_rank_row" href="./xu_detail.html?id=' + encodeURIComponent(xu_book.id) + '">' +
      '<i class="' + xu_no_class + '">' + xu_rank + "</i>" +
      '<img class="xu_rank_cover" src="' + window.xu_escape_html(xu_cover) + '" alt="' +
        window.xu_escape_html(xu_title) + '">' +
      '<div class="xu_rank_body">' +
        '<h3 class="xu_rank_title">' + window.xu_escape_html(xu_title + xu_subtitle) + "</h3>" +
        '<p class="xu_rank_author">' + xu_meta.map(function (xu_part) {
          return window.xu_escape_html(xu_part);
        }).join('<span class="xu_meta_sep">/</span>') + "</p>" +
        '<p class="xu_rank_meta">' +
          '<span class="xu_stars">' + window.xu_stars(xu_book.xu_rating) + "</span>" +
          '<span class="xu_rating_num">' + window.xu_escape_html(xu_book.xu_rating) + " 分 · " +
            (Number(xu_book.xu_rating_count) || 0) + "人评价</span>" +
          '<span class="xu_meta_sep">|</span>' +
          '<span class="xu_book_price">' + window.xu_format_price(xu_book.xu_price) + " 元</span>" +
        "</p>" +
        (xu_book.xu_summary ? '<p class="xu_rank_summary">' + window.xu_escape_html(xu_book.xu_summary) + "</p>" : "") +
      "</div>" +
    "</a>";
  }

  function xu_load(xu_page) {
    xu_state.page = Math.max(1, Number(xu_page) || 1);
    xu_sync_url();
    xu_el.list.innerHTML = window.xu_skeleton_rows(3);
    xu_el.pager.innerHTML = "";

    window.xu_get_books({
      page: xu_state.page,
      size: xu_size,
      sort: xu_state.sort
    }).then(function (xu_res) {
      console.log("[xu_ranking] 「" + xu_sort_labels[xu_state.sort] + "」接口返回：", xu_res);
      if (!xu_res || xu_res.code !== 0) {
        console.error("[xu_ranking] 榜单加载失败：", xu_res && xu_res.message);
        xu_render_error(xu_res && xu_res.message);
        return;
      }
      var xu_data = xu_res.data || {};
      var xu_list = xu_data.list || [];
      xu_state.total = Number(xu_data.total) || 0;
      if (!xu_list.length) {
        xu_render_empty();
        return;
      }
      xu_el.list.innerHTML = xu_list.map(function (xu_book, xu_index) {
        var xu_rank = (xu_state.page - 1) * xu_size + xu_index + 1;
        return xu_render_row(xu_book, xu_rank);
      }).join("");

      xu_el.list.classList.remove("is_fade");
      void xu_el.list.offsetWidth;
      xu_el.list.classList.add("is_fade");

      window.xu_render_pager(xu_el.pager, xu_state.total, xu_state.page, xu_size, function (xu_target) {
        xu_load(xu_target);
        var xu_top = xu_el.list.getBoundingClientRect().top + window.pageYOffset - 20;
        window.scrollTo({ top: xu_top, behavior: "smooth" });
      });
    }).catch(function (xu_err) {
      console.error("[xu_ranking] 榜单请求异常：", xu_err);
      xu_render_error("网络开小差了，请稍后重试");
    });
  }

  function xu_load_categories() {
    window.xu_get_categories().then(function (xu_res) {
      console.log("[xu_ranking] 分类接口返回：", xu_res);
      if (!xu_res || xu_res.code !== 0) {
        console.error("[xu_ranking] 分类加载失败：", xu_res && xu_res.message);
        xu_el.cats.innerHTML = '<p class="xu_side_text">分类暂时不可用</p>';
        return;
      }
      var xu_list = (xu_res.data && xu_res.data.list) || [];
      if (!xu_list.length) {
        xu_el.cats.innerHTML = '<p class="xu_side_text">暂无分类</p>';
        return;
      }
      xu_el.cats.innerHTML = xu_list.map(function (xu_cat) {
        var xu_key = xu_cat.xu_slug || xu_cat.id;
        return '<a href="./xu_list.html?category=' + encodeURIComponent(xu_key) + '">' +
          window.xu_escape_html(xu_cat.xu_name || "分类") + "</a>";
      }).join("");
    }).catch(function (xu_err) {
      console.error("[xu_ranking] 分类请求异常：", xu_err);
      xu_el.cats.innerHTML = '<p class="xu_side_text">分类暂时不可用</p>';
    });
  }

  function xu_bind_events() {
    xu_el.tabs.addEventListener("click", function (xu_event) {
      var xu_tab = xu_event.target.closest("[data-xu-sort]");
      if (!xu_tab) {
        return;
      }
      var xu_sort = xu_tab.getAttribute("data-xu-sort");
      if (!xu_sort_labels[xu_sort] || xu_sort === xu_state.sort) {
        return;
      }
      xu_state.sort = xu_sort;
      xu_state.page = 1;
      xu_update_tabs();
      xu_load(1);
    });

    document.addEventListener("click", function (xu_event) {
      if (xu_event.target.closest("[data-xu-retry]")) {
        xu_load(xu_state.page);
      }
    });
  }

  function xu_init() {
    var xu_sort = window.xu_param("sort");
    xu_state.sort = xu_sort_labels[xu_sort] ? xu_sort : "new";
    xu_state.page = Math.max(1, Number(window.xu_param("page")) || 1);
    xu_update_tabs();
    xu_bind_events();
    xu_load_categories();
    xu_load(xu_state.page);
  }

  xu_init();
})(window, document);
