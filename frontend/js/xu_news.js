/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

(function () {
  "use strict";

  var xu_url = "https://nmactivbehjrgkqwbeox.supabase.co";
  var xu_key = "sb_publishable_M6OWyK-4Y1yPulhftryaEQ_PR6Qkos0";

  var xu_el = {
    list: document.getElementById("xuList"),
    state: document.getElementById("xuState"),
    stateText: document.getElementById("xuStateText"),
    retry: document.getElementById("xuRetry"),
    filters: document.getElementById("xuFilters"),
    search: document.getElementById("xuSearch"),
    sort: document.getElementById("xuSort"),
    statTotal: document.getElementById("xuStatTotal"),
    statCategory: document.getElementById("xuStatCategory"),
    statViews: document.getElementById("xuStatViews")
  };

  var xu_client = null;
  var xu_news = [];
  var xu_categories = [];
  var xu_category = "全部";
  var xu_keyword = "";
  var xu_sort = "latest";

  function xu_pad(num) {
    return num < 10 ? "0" + num : String(num);
  }

  function xu_escape_html(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function xu_format_time(value) {
    if (!value) {
      return "未知时间";
    }
    var xu_date = new Date(value);
    if (isNaN(xu_date.getTime())) {
      return String(value);
    }
    return (
      xu_date.getFullYear() + "-" + xu_pad(xu_date.getMonth() + 1) + "-" + xu_pad(xu_date.getDate()) +
      " " + xu_pad(xu_date.getHours()) + ":" + xu_pad(xu_date.getMinutes())
    );
  }

  function xu_format_views(value) {
    var xu_num = Number(value) || 0;
    if (xu_num >= 10000) {
      return (xu_num / 10000).toFixed(1) + " 万";
    }
    return String(xu_num);
  }

  function xu_show_state(text, canRetry) {
    xu_el.stateText.textContent = text;
    xu_el.retry.hidden = !canRetry;
    xu_el.state.hidden = false;
    xu_el.list.innerHTML = "";
  }

  function xu_hide_state() {
    xu_el.state.hidden = true;
  }

  function xu_show_skeleton() {
    xu_hide_state();
    var xu_html = "";
    for (var xu_i = 0; xu_i < 4; xu_i += 1) {
      xu_html +=
        '<div class="xu_skeleton">' +
          '<div class="xu_skeleton_rank"></div>' +
          '<div class="xu_skeleton_body">' +
            '<div class="xu_skeleton_line"></div>' +
            '<div class="xu_skeleton_line xu_skeleton_line_short"></div>' +
            '<div class="xu_skeleton_line"></div>' +
          "</div>" +
        "</div>";
    }
    xu_el.list.innerHTML = xu_html;
  }

  function xu_render_stats() {
    var xu_total_views = xu_news.reduce(function (sum, item) {
      return sum + (Number(item.xu_views) || 0);
    }, 0);

    xu_el.statTotal.textContent = xu_news.length;
    xu_el.statCategory.textContent = xu_categories.length;
    xu_el.statViews.textContent = xu_format_views(xu_total_views);
  }

  function xu_render_filters() {
    var xu_html = '<button class="xu_filter' + (xu_category === "全部" ? " xu_filter_active" : "") +
      '" type="button" data-category="全部">全部</button>';

    xu_categories.forEach(function (name) {
      xu_html += '<button class="xu_filter' + (xu_category === name ? " xu_filter_active" : "") +
        '" type="button" data-category="' + xu_escape_html(name) + '">' + xu_escape_html(name) + "</button>";
    });

    xu_el.filters.innerHTML = xu_html;
  }

  function xu_get_visible_news() {
    var xu_result = xu_news.filter(function (item) {
      var xu_match_category = xu_category === "全部" || item.xu_category === xu_category;
      if (!xu_match_category) {
        return false;
      }
      if (!xu_keyword) {
        return true;
      }
      var xu_text = [item.xu_title, item.xu_summary, item.xu_source, item.xu_author].join(" ").toLowerCase();
      return xu_text.indexOf(xu_keyword) !== -1;
    });

    xu_result.sort(function (a, b) {
      if (xu_sort === "hot") {
        return (Number(b.xu_views) || 0) - (Number(a.xu_views) || 0);
      }
      if (Boolean(a.xu_is_top) !== Boolean(b.xu_is_top)) {
        return a.xu_is_top ? -1 : 1;
      }
      return new Date(b.xu_published_at) - new Date(a.xu_published_at);
    });

    return xu_result;
  }

  function xu_render_list() {
    var xu_data = xu_get_visible_news();
    xu_el.list.innerHTML = "";

    if (xu_data.length === 0) {
      xu_show_state("没有符合条件的新闻，试试其他关键词或分类。", false);
      return;
    }

    xu_hide_state();

    var xu_html = "";
    xu_data.forEach(function (item, index) {
      var xu_cat_index = xu_categories.indexOf(item.xu_category);
      xu_html +=
        '<article class="xu_news_card' + (item.xu_is_top ? " xu_news_card_top" : "") + '">' +
          '<span class="xu_rank' + (index < 3 ? " xu_rank_hot" : "") + '">' + (index + 1) + "</span>" +
          '<div class="xu_news_body">' +
            '<div class="xu_news_head">' +
              '<span class="xu_tag xu_tag_' + (xu_cat_index % 7) + '">' + xu_escape_html(item.xu_category) + "</span>" +
              (item.xu_is_top ? '<span class="xu_pin">置顶</span>' : "") +
            "</div>" +
            '<h2 class="xu_news_title">' + xu_escape_html(item.xu_title) + "</h2>" +
            '<p class="xu_news_summary">' + xu_escape_html(item.xu_summary) + "</p>" +
            '<div class="xu_news_meta">' +
              "<span>来源：" + xu_escape_html(item.xu_source) + "</span>" +
              "<span>作者：" + xu_escape_html(item.xu_author) + "</span>" +
              "<span>" + xu_escape_html(xu_format_time(item.xu_published_at)) + "</span>" +
              "<span>阅读 " + xu_escape_html(xu_format_views(item.xu_views)) + "</span>" +
            "</div>" +
          "</div>" +
        "</article>";
    });

    xu_el.list.innerHTML = xu_html;
  }

  function xu_apply_filters() {
    xu_render_list();
  }

  function xu_collect_categories() {
    var xu_seen = [];
    xu_news.forEach(function (item) {
      if (xu_seen.indexOf(item.xu_category) === -1) {
        xu_seen.push(item.xu_category);
      }
    });
    xu_categories = xu_seen;
  }

  function xu_load_news() {
    xu_show_skeleton();

    xu_client
      .from("xu_news")
      .select("id, xu_title, xu_summary, xu_category, xu_source, xu_author, xu_is_top, xu_views, xu_published_at")
      .order("xu_is_top", { ascending: false })
      .order("xu_published_at", { ascending: false })
      .then(function (result) {
        if (result.error) {
          console.error("获取新闻列表失败：", result.error);
          xu_show_state("新闻数据加载失败：" + result.error.message, true);
          return;
        }

        xu_news = result.data || [];
        console.log("成功获取新闻数据，共 " + xu_news.length + " 条：", xu_news);

        xu_collect_categories();
        xu_render_stats();
        xu_render_filters();
        xu_render_list();
      })
      .catch(function (xu_err) {
        console.error("请求新闻数据异常：", xu_err);
        xu_show_state("网络请求异常，请稍后重试。", true);
      });
  }

  function xu_bind_events() {
    xu_el.filters.addEventListener("click", function (event) {
      var xu_btn = event.target.closest("button[data-category]");
      if (!xu_btn) {
        return;
      }
      xu_category = xu_btn.getAttribute("data-category");
      xu_render_filters();
      xu_apply_filters();
    });

    xu_el.search.addEventListener("input", function () {
      xu_keyword = xu_el.search.value.trim().toLowerCase();
      xu_apply_filters();
    });

    xu_el.sort.addEventListener("change", function () {
      xu_sort = xu_el.sort.value;
      xu_apply_filters();
    });

    xu_el.retry.addEventListener("click", function () {
      xu_load_news();
    });
  }

  function xu_init() {
    if (typeof window.supabase === "undefined" || !window.supabase.createClient) {
      console.error("Supabase SDK 未加载，请检查 ./js/vendor/supabase.js");
      xu_show_state("Supabase SDK 加载失败，无法获取新闻数据。", true);
      return;
    }

    xu_client = window.supabase.createClient(xu_url, xu_key);
    console.log("Supabase 客户端初始化完成：", xu_url);

    xu_bind_events();
    xu_load_news();
  }

  xu_init();
})();
