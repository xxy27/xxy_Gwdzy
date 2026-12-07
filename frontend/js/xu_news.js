/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 图书资讯页：分类筛选、搜索防抖、置顶、分页、侧栏置顶/热门/分类导航。
 * 排序说明：接口未提供排序参数，「阅读最多」仅对当前页数据做前端排序。
 */
(function (window, document) {
  "use strict";

  var xu_size = 8;
  var xu_all = [];
  var xu_current = [];
  var xu_feature_id = null;
  var xu_categories = [];
  var xu_timer = null;
  var xu_state = {
    page: 1,
    category: "全部",
    kw: "",
    sort: "latest",
    total: 0
  };

  var xu_el = {
    chips: document.getElementById("xuNewsChips"),
    search: document.getElementById("xuNewsSearch"),
    sort: document.getElementById("xuNewsSort"),
    top: document.getElementById("xuNewsTop"),
    list: document.getElementById("xuNewsList"),
    pager: document.getElementById("xuNewsPager"),
    pinned: document.getElementById("xuNewsPinned"),
    hot: document.getElementById("xuNewsHot"),
    catNav: document.getElementById("xuNewsCatNav")
  };

  function xu_escape(xu_value) {
    return window.xu_escape_html(xu_value);
  }

  function xu_format_views(xu_value) {
    var xu_num = Number(xu_value) || 0;
    if (xu_num >= 10000) {
      return (xu_num / 10000).toFixed(1) + " 万";
    }
    return String(xu_num);
  }

  function xu_sync_url() {
    var xu_query = window.xu_set_query({
      category: xu_state.category === "全部" ? "" : xu_state.category,
      kw: xu_state.kw,
      sort: xu_state.sort === "hot" ? "hot" : "",
      page: xu_state.page > 1 ? xu_state.page : ""
    });
    window.history.replaceState(null, "", xu_query);
  }

  /* ---------- 分类筛选 ---------- */
  function xu_render_chips() {
    var xu_html = '<button class="xu_news_chip' + (xu_state.category === "全部" ? " is_active" : "") +
      '" type="button" data-xu-cat="全部">全部</button>';
    xu_categories.forEach(function (xu_name) {
      xu_html += '<button class="xu_news_chip' + (xu_state.category === xu_name ? " is_active" : "") +
        '" type="button" data-xu-cat="' + xu_escape(xu_name) + '">' + xu_escape(xu_name) + "</button>";
    });
    xu_el.chips.innerHTML = xu_html;
  }

  function xu_count_category(xu_name) {
    var xu_count = 0;
    xu_all.forEach(function (xu_item) {
      if (xu_item.xu_category === xu_name) {
        xu_count += 1;
      }
    });
    return xu_count;
  }

  function xu_render_cat_nav() {
    var xu_html = '<button class="' + (xu_state.category === "全部" ? "is_active" : "") +
      '" type="button" data-xu-cat="全部"><span>全部资讯</span><span class="xu_news_cat_count">' +
      xu_all.length + "</span></button>";
    xu_categories.forEach(function (xu_name) {
      xu_html += '<button class="' + (xu_state.category === xu_name ? "is_active" : "") +
        '" type="button" data-xu-cat="' + xu_escape(xu_name) + '"><span>' + xu_escape(xu_name) +
        '</span><span class="xu_news_cat_count">' + xu_count_category(xu_name) + "</span></button>";
    });
    xu_el.catNav.innerHTML = xu_html;
  }

  /* ---------- 列表渲染 ---------- */
  function xu_meta_html(xu_item, xu_class) {
    return '<div class="' + xu_class + '">' +
      "<span>来源：" + xu_escape(xu_item.xu_source || "豆瓣读书") + "</span>" +
      "<span>作者：" + xu_escape(xu_item.xu_author || "佚名") + "</span>" +
      "<span>" + xu_escape(window.xu_format_date(xu_item.xu_published_at, true)) + "</span>" +
      '<span><svg class="xu_icon xu_icon--sm" aria-hidden="true"><use href="./images/xu_icons.svg#icon-eye"></use></svg>' +
        "阅读 " + xu_escape(xu_format_views(xu_item.xu_views)) + "</span>" +
    "</div>";
  }

  function xu_item_html(xu_item) {
    return '<article class="xu_news_item' + (xu_item.xu_is_top ? " is_top" : "") + '">' +
      '<div class="xu_news_item_head">' +
        (xu_item.xu_is_top ? '<span class="xu_news_badge">置顶</span>' : "") +
        '<span class="xu_news_cat">' + xu_escape(xu_item.xu_category || "资讯") + "</span>" +
      "</div>" +
      '<h2 class="xu_news_item_title"><a href="#" data-xu-news>' + xu_escape(xu_item.xu_title) + "</a></h2>" +
      '<p class="xu_news_item_summary">' + xu_escape(xu_item.xu_summary) + "</p>" +
      xu_meta_html(xu_item, "xu_news_item_meta") +
    "</article>";
  }

  function xu_render_feature() {
    var xu_top = null;
    for (var xu_i = 0; xu_i < xu_current.length; xu_i += 1) {
      if (xu_current[xu_i].xu_is_top) {
        xu_top = xu_current[xu_i];
        break;
      }
    }
    xu_feature_id = xu_top ? xu_top.id : null;
    if (!xu_top) {
      xu_el.top.innerHTML = "";
      return;
    }
    xu_el.top.innerHTML = '<article class="xu_news_feature">' +
      '<div class="xu_news_feature_head">' +
        '<span class="xu_news_badge">置顶</span>' +
        '<span class="xu_news_cat">' + xu_escape(xu_top.xu_category || "资讯") + "</span>" +
      "</div>" +
      '<h2 class="xu_news_feature_title"><a href="#" data-xu-news>' + xu_escape(xu_top.xu_title) + "</a></h2>" +
      '<p class="xu_news_item_summary">' + xu_escape(xu_top.xu_summary) + "</p>" +
      xu_meta_html(xu_top, "xu_news_feature_meta") +
    "</article>";
  }

  function xu_render_list() {
    var xu_list = xu_current.filter(function (xu_item) {
      return xu_item.id !== xu_feature_id;
    });
    if (xu_state.sort === "hot") {
      xu_list = xu_list.slice().sort(function (xu_a, xu_b) {
        return (Number(xu_b.xu_views) || 0) - (Number(xu_a.xu_views) || 0);
      });
    }
    if (!xu_list.length) {
      xu_el.list.innerHTML = '<p class="xu_news_note">' +
        (xu_feature_id ? "本页暂无更多资讯，试试翻页或切换分类。" : "暂无符合条件的资讯。") + "</p>";
      return;
    }
    xu_el.list.innerHTML = xu_list.map(xu_item_html).join("");
  }

  function xu_news_skeleton(xu_count) {
    var xu_html = '<div class="xu_skeleton">';
    for (var xu_i = 0; xu_i < xu_count; xu_i += 1) {
      xu_html += '<div class="xu_news_sk">' +
        '<div class="xu_sk_line" style="width:24%"></div>' +
        '<div class="xu_sk_line" style="width:82%"></div>' +
        '<div class="xu_sk_line" style="width:64%"></div>' +
        '<div class="xu_sk_line xu_sk_line_short"></div>' +
      "</div>";
    }
    return xu_html + "</div>";
  }

  function xu_render_empty() {
    xu_el.list.innerHTML = '<div class="xu_state">' +
      '<img src="./images/xu_empty.svg" alt="暂无资讯">' +
      '<p class="xu_state_text">没有找到相关资讯，换个关键词或分类试试。</p>' +
      '<div class="xu_state_actions"><button class="xu_btn" type="button" data-xu-reset>清空筛选</button></div>' +
      "</div>";
    xu_el.pager.innerHTML = "";
  }

  function xu_render_error(xu_message) {
    xu_el.list.innerHTML = '<div class="xu_state">' +
      '<img src="./images/xu_empty.svg" alt="加载失败">' +
      '<p class="xu_state_text">' + xu_escape(xu_message || "资讯加载失败，请稍后重试") + "</p>" +
      '<div class="xu_state_actions"><button class="xu_btn" type="button" data-xu-retry>重新加载</button></div>' +
      "</div>";
    xu_el.pager.innerHTML = "";
  }

  /* ---------- 数据请求 ---------- */
  function xu_load(xu_page) {
    xu_state.page = Math.max(1, Number(xu_page) || 1);
    xu_sync_url();
    xu_el.top.innerHTML = "";
    xu_el.list.innerHTML = xu_news_skeleton(4);
    xu_el.pager.innerHTML = "";

    var xu_params = { page: xu_state.page, size: xu_size };
    if (xu_state.category !== "全部") {
      xu_params.category = xu_state.category;
    }
    if (xu_state.kw) {
      xu_params.kw = xu_state.kw;
    }

    window.xu_get_news(xu_params).then(function (xu_res) {
      console.log("[xu_news] 资讯列表接口返回：", xu_res);
      if (!xu_res || xu_res.code !== 0) {
        console.error("[xu_news] 资讯加载失败：", xu_res && xu_res.message);
        xu_render_error(xu_res && xu_res.message);
        return;
      }
      var xu_data = xu_res.data || {};
      xu_current = Array.isArray(xu_data.list) ? xu_data.list : [];
      xu_state.total = Number(xu_data.total) || 0;
      if (!xu_current.length) {
        xu_feature_id = null;
        xu_render_empty();
        return;
      }
      xu_render_feature();
      xu_render_list();
      window.xu_render_pager(xu_el.pager, xu_state.total, xu_state.page, xu_size, function (xu_target) {
        xu_load(xu_target);
        var xu_top = xu_el.list.getBoundingClientRect().top + window.pageYOffset - 20;
        window.scrollTo({ top: xu_top, behavior: "smooth" });
      });
    }).catch(function (xu_err) {
      console.error("[xu_news] 资讯请求异常：", xu_err);
      xu_render_error("网络开小差了，请稍后重试");
    });
  }

  function xu_load_all() {
    window.xu_get_news({ page: 1, size: 50 }).then(function (xu_res) {
      console.log("[xu_news] 全量资讯接口返回：", xu_res);
      if (!xu_res || xu_res.code !== 0) {
        console.error("[xu_news] 分类数据加载失败：", xu_res && xu_res.message);
        return;
      }
      xu_all = (xu_res.data && xu_res.data.list) || [];
      xu_categories = [];
      xu_all.forEach(function (xu_item) {
        if (xu_item.xu_category && xu_categories.indexOf(xu_item.xu_category) === -1) {
          xu_categories.push(xu_item.xu_category);
        }
      });
      console.log("[xu_news] 提取分类：", xu_categories);
      xu_render_chips();
      xu_render_cat_nav();
      xu_render_hot();
    }).catch(function (xu_err) {
      console.error("[xu_news] 全量资讯请求异常：", xu_err);
    });
  }

  function xu_load_pinned() {
    window.xu_get_news({ page: 1, size: 3, isTop: true }).then(function (xu_res) {
      console.log("[xu_news] 置顶资讯接口返回：", xu_res);
      if (!xu_res || xu_res.code !== 0) {
        console.error("[xu_news] 置顶资讯加载失败：", xu_res && xu_res.message);
        xu_el.pinned.innerHTML = '<p class="xu_side_text">置顶资讯暂时不可用</p>';
        return;
      }
      var xu_list = (xu_res.data && xu_res.data.list) || [];
      if (!xu_list.length) {
        xu_el.pinned.innerHTML = '<p class="xu_side_text">暂无置顶资讯</p>';
        return;
      }
      xu_el.pinned.innerHTML = '<ul class="xu_news_side_list">' + xu_list.map(function (xu_item) {
        return "<li><a href=\"#\" data-xu-news>" + xu_escape(xu_item.xu_title) + "</a>" +
          '<span class="xu_news_side_meta">' + xu_escape(window.xu_format_date(xu_item.xu_published_at)) + "</span></li>";
      }).join("") + "</ul>";
    }).catch(function (xu_err) {
      console.error("[xu_news] 置顶资讯请求异常：", xu_err);
      xu_el.pinned.innerHTML = '<p class="xu_side_text">置顶资讯暂时不可用</p>';
    });
  }

  function xu_render_hot() {
    var xu_list = xu_all.slice().sort(function (xu_a, xu_b) {
      return (Number(xu_b.xu_views) || 0) - (Number(xu_a.xu_views) || 0);
    }).slice(0, 5);
    if (!xu_list.length) {
      xu_el.hot.innerHTML = '<p class="xu_side_text">暂无热门资讯</p>';
      return;
    }
    xu_el.hot.innerHTML = '<ul class="xu_news_side_list">' + xu_list.map(function (xu_item, xu_index) {
      return '<li><a href="#" data-xu-news><span class="xu_news_side_no' + (xu_index < 3 ? " is_hot" : "") + '">' +
        (xu_index + 1) + "</span>" + xu_escape(xu_item.xu_title) + "</a>" +
        '<span class="xu_news_side_meta">阅读 ' + xu_escape(xu_format_views(xu_item.xu_views)) + "</span></li>";
    }).join("") + "</ul>";
  }

  /* ---------- 筛选操作 ---------- */
  function xu_set_category(xu_category) {
    xu_state.category = xu_category || "全部";
    xu_state.page = 1;
    xu_render_chips();
    xu_render_cat_nav();
    xu_load(1);
  }

  function xu_reset_filters() {
    xu_state.category = "全部";
    xu_state.kw = "";
    xu_state.sort = "latest";
    xu_state.page = 1;
    xu_el.search.value = "";
    xu_el.sort.value = "latest";
    xu_render_chips();
    xu_render_cat_nav();
    xu_load(1);
  }

  function xu_bind_events() {
    xu_el.search.addEventListener("input", function () {
      if (xu_timer) {
        window.clearTimeout(xu_timer);
      }
      xu_timer = window.setTimeout(function () {
        xu_state.kw = xu_el.search.value.trim();
        xu_state.page = 1;
        console.log("[xu_news] 搜索关键词：", xu_state.kw);
        xu_load(1);
      }, 300);
    });

    xu_el.sort.addEventListener("change", function () {
      xu_state.sort = xu_el.sort.value;
      xu_sync_url();
      console.log("[xu_news] 当前页排序：", xu_state.sort === "hot" ? "阅读最多" : "最新发布");
      if (xu_current.length) {
        xu_render_list();
      }
    });

    document.addEventListener("click", function (xu_event) {
      var xu_news_link = xu_event.target.closest("[data-xu-news]");
      if (xu_news_link) {
        xu_event.preventDefault();
        window.xu_toast("资讯详情开发中", "info");
        return;
      }
      var xu_cat_btn = xu_event.target.closest("[data-xu-cat]");
      if (xu_cat_btn) {
        xu_set_category(xu_cat_btn.getAttribute("data-xu-cat"));
        return;
      }
      if (xu_event.target.closest("[data-xu-reset]")) {
        xu_reset_filters();
        return;
      }
      if (xu_event.target.closest("[data-xu-retry]")) {
        xu_load(xu_state.page);
      }
    });
  }

  function xu_init() {
    xu_state.category = window.xu_param("category") || "全部";
    xu_state.kw = window.xu_param("kw");
    xu_state.sort = window.xu_param("sort") === "hot" ? "hot" : "latest";
    xu_state.page = Math.max(1, Number(window.xu_param("page")) || 1);
    xu_el.search.value = xu_state.kw;
    xu_el.sort.value = xu_state.sort;

    xu_render_chips();
    xu_bind_events();
    xu_load_all();
    xu_load_pinned();
    xu_load(xu_state.page);
  }

  xu_init();
})(window, document);
