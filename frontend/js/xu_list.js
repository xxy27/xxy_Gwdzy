/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 图书列表页：分类/排序筛选、URL 同步、分页、空态与错误重试。
 */
(function () {
  "use strict";

  var XU_PAGE_SIZE = 10;
  var XU_SORTS = [
    { xu_value: "default", xu_label: "综合" },
    { xu_value: "rating", xu_label: "评分" },
    { xu_value: "price", xu_label: "价格" },
    { xu_value: "new", xu_label: "最新" },
    { xu_value: "views", xu_label: "热度" }
  ];

  var xu_state = {
    page: 1,
    size: XU_PAGE_SIZE,
    category: "",
    sort: "default"
  };

  var xu_categories = [];

  var xu_els = {
    title: document.getElementById("xuListTitle"),
    categoryFilter: document.getElementById("xuCategoryFilter"),
    sortFilter: document.getElementById("xuSortFilter"),
    count: document.getElementById("xuListCount"),
    holder: document.getElementById("xuListHolder"),
    pager: document.getElementById("xuPager"),
    sideCats: document.getElementById("xuSideCats"),
    sideRank: document.getElementById("xuSideRank")
  };

  /* ---------- URL 读取与生成 ---------- */
  function xu_read_url() {
    var xu_page = parseInt(xu_param("page"), 10);
    xu_state.page = xu_page > 0 ? xu_page : 1;
    xu_state.category = xu_param("category") || "";

    var xu_sort = xu_param("sort") || "default";
    xu_state.sort = XU_SORTS.some(function (xu_item) {
      return xu_item.xu_value === xu_sort;
    }) ? xu_sort : "default";
  }

  function xu_build_url(xu_next) {
    var xu_parts = [];
    if (xu_next.category) {
      xu_parts.push("category=" + encodeURIComponent(xu_next.category));
    }
    if (xu_next.sort && xu_next.sort !== "default") {
      xu_parts.push("sort=" + encodeURIComponent(xu_next.sort));
    }
    if (xu_next.page && xu_next.page > 1) {
      xu_parts.push("page=" + xu_next.page);
    }
    return "./xu_list.html" + (xu_parts.length ? "?" + xu_parts.join("&") : "");
  }

  function xu_current_category_name() {
    for (var xu_i = 0; xu_i < xu_categories.length; xu_i += 1) {
      if (String(xu_categories[xu_i].id) === String(xu_state.category)) {
        return xu_categories[xu_i].xu_name;
      }
    }
    return "";
  }

  /* ---------- 筛选条渲染 ---------- */
  function xu_render_filters() {
    var xu_cat_html = '<a class="xu_filter_item' + (xu_state.category === "" ? " is_active" : "") +
      '" data-xu-category="" href="' + xu_build_url({ category: "", sort: xu_state.sort, page: 1 }) + '">全部</a>';

    xu_categories.forEach(function (xu_cat) {
      var xu_active = String(xu_cat.id) === String(xu_state.category);
      xu_cat_html += '<a class="xu_filter_item' + (xu_active ? " is_active" : "") +
        '" data-xu-category="' + xu_cat.id + '" href="' +
        xu_build_url({ category: xu_cat.id, sort: xu_state.sort, page: 1 }) + '">' +
        xu_escape_html(xu_cat.xu_name) + "</a>";
    });

    xu_els.categoryFilter.innerHTML = xu_cat_html;

    xu_els.sortFilter.innerHTML = XU_SORTS.map(function (xu_item) {
      return '<a class="xu_filter_item' + (xu_item.xu_value === xu_state.sort ? " is_active" : "") +
        '" data-xu-sort="' + xu_item.xu_value + '" href="' +
        xu_build_url({ category: xu_state.category, sort: xu_item.xu_value, page: 1 }) + '">' +
        xu_item.xu_label + "</a>";
    }).join("");

    var xu_name = xu_current_category_name();
    xu_els.title.textContent = xu_name || "全部图书";
    document.title = (xu_name || "图书列表") + " · 豆瓣读书复刻 | 徐昕妤";
  }

  /* ---------- 状态视图 ---------- */
  function xu_render_state(xu_text, xu_retry) {
    xu_els.holder.innerHTML = '' +
      '<div class="xu_state xu_list_state">' +
        '<img src="./images/xu_empty.svg" alt="暂无数据">' +
        '<p class="xu_state_text">' + xu_escape_html(xu_text) + "</p>" +
        '<div class="xu_state_actions">' +
          (xu_retry ? '<button class="xu_btn xu_btn_primary" type="button" data-xu-retry>重新加载</button>' : "") +
          '<a class="xu_btn" href="./xu_list.html">查看全部图书</a>' +
        "</div>" +
      "</div>";
    xu_els.pager.innerHTML = "";
  }

  /* ---------- 列表加载 ---------- */
  function xu_load_books() {
    xu_els.holder.innerHTML = xu_skeleton_rows(3);
    xu_els.count.textContent = "加载中…";
    xu_els.pager.innerHTML = "";

    xu_get_books({
      page: xu_state.page,
      size: xu_state.size,
      category: xu_state.category,
      sort: xu_state.sort
    }).then(function (xu_res) {
      if (!xu_res || xu_res.code !== 0) {
        console.error("[xu_list] 图书列表获取失败：", xu_res);
        xu_els.count.textContent = "共 0 本";
        xu_render_state("图书列表加载失败：" + ((xu_res && xu_res.message) || "网络异常，请稍后重试。"), true);
        return;
      }

      var xu_data = xu_res.data || {};
      var xu_list = xu_data.list || [];
      console.log("[xu_list] 图书列表数据：", xu_data);

      xu_els.count.textContent = "共 " + (xu_data.total || 0) + " 本";

      if (!xu_list.length) {
        xu_render_state(xu_state.page > 1 ? "该页暂无图书，请返回第一页。" : "暂无符合条件的图书，试试其他分类或排序。", false);
        return;
      }

      xu_els.holder.innerHTML = xu_list.map(xu_render_book_row).join("");
      xu_render_pager(xu_els.pager, xu_data.total, xu_data.page || xu_state.page,
        xu_data.size || xu_state.size, function (xu_target) {
          xu_apply({ page: xu_target });
        });
    });
  }

  /* ---------- 应用筛选并同步 URL ---------- */
  function xu_apply(xu_patch) {
    Object.keys(xu_patch).forEach(function (xu_key) {
      xu_state[xu_key] = xu_patch[xu_key];
    });
    history.pushState(null, "", xu_build_url(xu_state));
    xu_render_filters();
    xu_load_books();
  }

  /* ---------- 分类与侧栏 ---------- */
  function xu_load_categories() {
    xu_get_categories().then(function (xu_res) {
      if (!xu_res || xu_res.code !== 0 || !xu_res.data) {
        console.error("[xu_list] 分类加载失败：", xu_res);
        xu_els.sideCats.innerHTML = '<p class="xu_side_text">分类加载失败</p>';
        return;
      }

      xu_categories = xu_res.data.list || [];
      console.log("[xu_list] 分类数据：", xu_categories);

      xu_render_filters();
      xu_els.sideCats.innerHTML = xu_categories.map(function (xu_cat) {
        var xu_active = String(xu_cat.id) === String(xu_state.category);
        return '<a class="xu_side_cat' + (xu_active ? " is_active" : "") +
          '" data-xu-category="' + xu_cat.id + '" href="' +
          xu_build_url({ category: xu_cat.id, sort: xu_state.sort, page: 1 }) + '">' +
          xu_escape_html(xu_cat.xu_name) + "</a>";
      }).join("");
    });
  }

  function xu_load_side_rank() {
    xu_get_books({ sort: "rating", size: 5, page: 1 }).then(function (xu_res) {
      if (!xu_res || xu_res.code !== 0 || !xu_res.data) {
        console.error("[xu_list] 高分榜加载失败：", xu_res);
        xu_els.sideRank.innerHTML = '<p class="xu_side_text">榜单加载失败</p>';
        return;
      }

      var xu_list = xu_res.data.list || [];
      console.log("[xu_list] 高分榜数据：", xu_list);

      if (!xu_list.length) {
        xu_els.sideRank.innerHTML = '<p class="xu_side_text">暂无榜单数据</p>';
        return;
      }

      xu_els.sideRank.innerHTML = xu_list.map(function (xu_book, xu_index) {
        return '<div class="xu_side_rank_item">' +
          '<span class="xu_side_rank_num">' + (xu_index + 1) + "</span>" +
          '<span class="xu_side_rank_body">' +
            '<a class="xu_side_rank_title" href="' + xu_book_link(xu_book) + '">' +
              xu_escape_html(xu_book.xu_title) + "</a>" +
            '<span class="xu_side_rank_meta">' + xu_escape_html(xu_book.xu_author || "佚名") +
              " · " + xu_escape_html(xu_book.xu_rating) + " 分</span>" +
          "</span>" +
        "</div>";
      }).join("");
    });
  }

  /* ---------- 事件 ---------- */
  function xu_bind_events() {
    function xu_on_filter_click(xu_event) {
      var xu_link = xu_event.target.closest("[data-xu-category], [data-xu-sort]");
      if (!xu_link) {
        return;
      }
      xu_event.preventDefault();
      if (xu_link.hasAttribute("data-xu-category")) {
        xu_apply({ category: xu_link.getAttribute("data-xu-category"), page: 1 });
      } else {
        xu_apply({ sort: xu_link.getAttribute("data-xu-sort"), page: 1 });
      }
    }

    xu_els.categoryFilter.addEventListener("click", xu_on_filter_click);
    xu_els.sortFilter.addEventListener("click", xu_on_filter_click);
    xu_els.sideCats.addEventListener("click", xu_on_filter_click);

    xu_els.holder.addEventListener("click", function (xu_event) {
      if (xu_event.target.closest("[data-xu-retry]")) {
        xu_load_books();
      }
    });

    window.addEventListener("popstate", function () {
      xu_read_url();
      xu_render_filters();
      xu_load_books();
    });
  }

  /* ---------- 初始化 ---------- */
  xu_read_url();
  xu_bind_events();
  xu_render_filters();
  xu_load_books();
  xu_load_categories();
  xu_load_side_rank();
})();
