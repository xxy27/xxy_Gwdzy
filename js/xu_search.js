/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 搜索结果页：关键词搜索、分类/排序过滤、分页、搜索历史与 AI 荐书。
 */
(function (window, document) {
  "use strict";

  var xu_size = 10;
  var xu_history_key = "xu_search_history";
  var xu_hot_tags = ["余华", "活着", "三体", "百年孤独", "人类简史", "红楼梦", "东野圭吾", "村上春树"];
  var xu_hot_categories = ["小说", "文学", "历史", "社科", "科技", "艺术", "心理", "传记"];
  var xu_category_list = [];
  var xu_state = {
    kw: "",
    category: "",
    sort: "default",
    page: 1,
    total: 0
  };

  var xu_el = {
    form: document.getElementById("xuSearchForm"),
    input: document.getElementById("xuSearchInput"),
    category: document.getElementById("xuCategorySelect"),
    sort: document.getElementById("xuSortSelect"),
    result: document.getElementById("xuResultCount"),
    list: document.getElementById("xuSearchList"),
    pager: document.getElementById("xuSearchPager"),
    history: document.getElementById("xuHistory"),
    historyClear: document.getElementById("xuHistoryClear"),
    hotKeywords: document.getElementById("xuHotKeywords"),
    sideCategories: document.getElementById("xuSideCategories"),
    aiBtn: document.getElementById("xuAiBtn"),
    aiBody: document.getElementById("xuAiBody")
  };

  /* ---------- 搜索历史 ---------- */
  function xu_get_history() {
    try {
      var xu_raw = window.localStorage.getItem(xu_history_key);
      var xu_list = xu_raw ? JSON.parse(xu_raw) : [];
      if (!Array.isArray(xu_list)) {
        return [];
      }
      return xu_list.filter(function (xu_item) {
        return typeof xu_item === "string" && xu_item;
      }).slice(0, 8);
    } catch (xu_err) {
      console.error("[xu_search] 读取搜索历史失败：", xu_err);
      return [];
    }
  }

  function xu_save_history(xu_kw) {
    if (!xu_kw) {
      return;
    }
    var xu_list = xu_get_history().filter(function (xu_item) {
      return xu_item !== xu_kw;
    });
    xu_list.unshift(xu_kw);
    xu_list = xu_list.slice(0, 8);
    try {
      window.localStorage.setItem(xu_history_key, JSON.stringify(xu_list));
      console.log("[xu_search] 搜索历史已更新：", xu_list);
    } catch (xu_err) {
      console.error("[xu_search] 保存搜索历史失败：", xu_err);
    }
    xu_render_history();
  }

  function xu_render_history() {
    var xu_list = xu_get_history();
    if (!xu_list.length) {
      xu_el.history.innerHTML = '<span class="xu_search_his_empty">暂无搜索历史</span>';
      return;
    }
    xu_el.history.innerHTML = xu_list.map(function (xu_kw) {
      return '<a href="./xu_search.html?kw=' + encodeURIComponent(xu_kw) + '" data-xu-history="' +
        window.xu_escape_html(xu_kw) + '">' + window.xu_escape_html(xu_kw) + "</a>";
    }).join("");
  }

  /* ---------- 分类与热门词 ---------- */
  function xu_render_side_categories() {
    if (!xu_category_list.length) {
      xu_el.sideCategories.innerHTML = xu_hot_categories.slice(0, 8).map(function (xu_name) {
        return '<a href="./xu_list.html?category=' + encodeURIComponent(xu_name) + '">' +
          window.xu_escape_html(xu_name) + "</a>";
      }).join("");
      return;
    }
    xu_el.sideCategories.innerHTML = xu_category_list.slice(0, 12).map(function (xu_cat) {
      var xu_key = xu_cat.xu_slug || xu_cat.id;
      return '<a href="./xu_list.html?category=' + encodeURIComponent(xu_key) + '">' +
        window.xu_escape_html(xu_cat.xu_name || "分类") + "</a>";
    }).join("");
  }

  function xu_load_categories() {
    return window.xu_get_categories().then(function (xu_res) {
      console.log("[xu_search] 分类接口返回：", xu_res);
      if (!xu_res || xu_res.code !== 0) {
        console.error("[xu_search] 分类加载失败：", xu_res && xu_res.message);
        xu_render_side_categories();
        return;
      }
      xu_category_list = (xu_res.data && xu_res.data.list) || [];
      xu_el.category.innerHTML = '<option value="">全部分类</option>' + xu_category_list.map(function (xu_cat) {
        return '<option value="' + window.xu_escape_html(xu_cat.id) + '">' +
          window.xu_escape_html(xu_cat.xu_name || "未命名分类") + "</option>";
      }).join("");
      xu_el.category.value = xu_state.category || "";
      xu_render_side_categories();
      if (!xu_state.kw && !xu_state.category && xu_el.list.querySelector(".xu_search_empty")) {
        xu_render_empty();
      }
    }).catch(function (xu_err) {
      console.error("[xu_search] 分类请求异常：", xu_err);
      xu_render_side_categories();
    });
  }

  function xu_render_hot_keywords() {
    xu_el.hotKeywords.innerHTML = xu_hot_tags.map(function (xu_kw) {
      return '<a href="./xu_search.html?kw=' + encodeURIComponent(xu_kw) + '" data-xu-history="' +
        window.xu_escape_html(xu_kw) + '">' + window.xu_escape_html(xu_kw) + "</a>";
    }).join("");
  }

  /* ---------- 结果渲染 ---------- */
  function xu_sync_url() {
    var xu_query = window.xu_set_query({
      kw: xu_state.kw,
      category: xu_state.category,
      sort: xu_state.sort === "default" ? "" : xu_state.sort,
      page: xu_state.page > 1 ? xu_state.page : ""
    });
    window.history.replaceState(null, "", xu_query);
  }

  function xu_render_head() {
    var xu_text;
    if (!xu_state.kw && !xu_state.category) {
      xu_text = "输入关键词开始搜索";
    } else if (xu_state.kw) {
      xu_text = "“" + window.xu_escape_html(xu_state.kw) + "” 的搜索结果，共 <strong>" +
        xu_state.total + "</strong> 条";
    } else {
      xu_text = "共 <strong>" + xu_state.total + "</strong> 条图书";
    }
    xu_el.result.innerHTML = xu_text;
  }

  function xu_hot_links_html() {
    var xu_cat_html = xu_category_list.slice(0, 8).map(function (xu_cat) {
      var xu_key = xu_cat.xu_slug || xu_cat.id;
      return '<a href="./xu_list.html?category=' + encodeURIComponent(xu_key) + '">' +
        window.xu_escape_html(xu_cat.xu_name || "分类") + "</a>";
    }).join("");
    if (!xu_cat_html) {
      xu_cat_html = xu_hot_categories.slice(0, 8).map(function (xu_name) {
        return '<a href="./xu_list.html?category=' + encodeURIComponent(xu_name) + '">' +
          window.xu_escape_html(xu_name) + "</a>";
      }).join("");
    }
    var xu_tag_html = xu_hot_tags.slice(0, 8).map(function (xu_kw) {
      return '<a href="./xu_search.html?kw=' + encodeURIComponent(xu_kw) + '" data-xu-history="' +
        window.xu_escape_html(xu_kw) + '">' + window.xu_escape_html(xu_kw) + "</a>";
    }).join("");
    return '<div class="xu_search_empty_hot">' +
      "<p>热门分类：</p>" +
      '<div class="xu_side_tags">' + xu_cat_html + "</div>" +
      "<p>热门标签：</p>" +
      '<div class="xu_side_tags">' + xu_tag_html + "</div>" +
      "</div>";
  }

  function xu_render_empty() {
    var xu_text = xu_state.kw
      ? "没有找到与「" + window.xu_escape_html(xu_state.kw) + "」相关的图书"
      : "输入关键词，发现下一本好书";
    xu_el.list.innerHTML = '<div class="xu_state xu_search_empty">' +
      '<img src="./images/xu_empty.svg" alt="没有找到图书">' +
      '<p class="xu_state_text">' + xu_text + "</p>" +
      xu_hot_links_html() +
      "</div>";
    xu_el.pager.innerHTML = "";
  }

  function xu_render_error(xu_message) {
    xu_el.result.textContent = "搜索失败";
    xu_el.list.innerHTML = '<div class="xu_state">' +
      '<img src="./images/xu_empty.svg" alt="加载失败">' +
      '<p class="xu_state_text">' + window.xu_escape_html(xu_message || "搜索加载失败，请稍后重试") + "</p>" +
      '<div class="xu_state_actions"><button class="xu_btn" type="button" data-xu-retry>重新加载</button></div>' +
      "</div>";
    xu_el.pager.innerHTML = "";
  }

  /* /books/search 不支持 sort 参数，未选分类时对当前页结果做前端排序 */
  function xu_sort_list(xu_list, xu_sort) {
    var xu_copy = xu_list.slice();
    xu_copy.sort(function (xu_a, xu_b) {
      if (xu_sort === "rating") {
        return (Number(xu_b.xu_rating) || 0) - (Number(xu_a.xu_rating) || 0);
      }
      if (xu_sort === "price") {
        return (Number(xu_a.xu_price) || 0) - (Number(xu_b.xu_price) || 0);
      }
      if (xu_sort === "views") {
        return (Number(xu_b.xu_views) || 0) - (Number(xu_a.xu_views) || 0);
      }
      if (xu_sort === "new") {
        return String(xu_b.xu_publish_date || "").localeCompare(String(xu_a.xu_publish_date || ""));
      }
      return 0;
    });
    return xu_copy;
  }

  function xu_scroll_to_list() {
    var xu_top = xu_el.list.getBoundingClientRect().top + window.pageYOffset - 20;
    window.scrollTo({ top: xu_top, behavior: "smooth" });
  }

  function xu_load(xu_page) {
    xu_state.page = Math.max(1, Number(xu_page) || 1);
    xu_sync_url();

    if (!xu_state.kw && !xu_state.category) {
      xu_state.total = 0;
      xu_render_head();
      xu_render_empty();
      return;
    }

    xu_el.list.innerHTML = window.xu_skeleton_rows(3);
    xu_el.pager.innerHTML = "";
    xu_el.result.textContent = "正在搜索…";

    var xu_request;
    if (xu_state.category) {
      xu_request = window.xu_get_books({
        kw: xu_state.kw,
        category: xu_state.category,
        sort: xu_state.sort,
        page: xu_state.page,
        size: xu_size
      });
    } else {
      xu_request = window.xu_search_books({
        kw: xu_state.kw,
        page: xu_state.page,
        size: xu_size
      });
    }

    xu_request.then(function (xu_res) {
      console.log("[xu_search] 搜索接口返回：", xu_res);
      if (!xu_res || xu_res.code !== 0) {
        console.error("[xu_search] 搜索失败：", xu_res && xu_res.message);
        xu_render_error(xu_res && xu_res.message);
        return;
      }
      var xu_data = xu_res.data || {};
      var xu_list = xu_data.list || [];
      xu_state.total = Number(xu_data.total) || 0;
      if (!xu_state.category && xu_state.sort !== "default") {
        xu_list = xu_sort_list(xu_list, xu_state.sort);
      }
      xu_render_head();
      if (!xu_list.length) {
        xu_render_empty();
        return;
      }
      xu_el.list.innerHTML = xu_list.map(function (xu_book) {
        return window.xu_render_book_row(xu_book);
      }).join("");
      window.xu_render_pager(xu_el.pager, xu_state.total, xu_state.page, xu_size, function (xu_target) {
        xu_load(xu_target);
        xu_scroll_to_list();
      });
    }).catch(function (xu_err) {
      console.error("[xu_search] 搜索请求异常：", xu_err);
      xu_render_error("网络开小差了，请稍后重试");
    });
  }

  function xu_apply_search(xu_kw, xu_should_save) {
    xu_state.kw = String(xu_kw || "").trim();
    xu_state.category = "";
    xu_el.category.value = "";
    xu_state.page = 1;
    xu_el.input.value = xu_state.kw;
    if (xu_should_save && xu_state.kw) {
      xu_save_history(xu_state.kw);
    }
    xu_load(1);
  }

  /* ---------- AI 荐书 ---------- */
  function xu_ai_loading() {
    var xu_html = '<p class="xu_ai_loading">AI 正在翻书，请稍候…</p><div class="xu_ai_cards">';
    for (var xu_i = 0; xu_i < 4; xu_i += 1) {
      xu_html += '<div class="xu_ai_card">' +
        '<div class="xu_ai_cover_sk"></div>' +
        '<div class="xu_ai_sk_lines"><span></span><span></span><span></span></div>' +
        "</div>";
    }
    xu_el.aiBody.innerHTML = xu_html + "</div>";
  }

  function xu_render_ai(xu_books, xu_reason, xu_source) {
    var xu_cards = xu_books.map(function (xu_book) {
      var xu_cover = xu_book.xu_cover || "./images/books/xu_book_01.svg";
      return '<a class="xu_ai_card" href="./xu_detail.html?id=' + encodeURIComponent(xu_book.id) + '">' +
        '<img class="xu_ai_cover" src="' + window.xu_escape_html(xu_cover) + '" alt="' +
          window.xu_escape_html(xu_book.xu_title) + '">' +
        '<div class="xu_ai_card_body">' +
          '<p class="xu_ai_card_title">' + window.xu_escape_html(xu_book.xu_title) + "</p>" +
          '<p class="xu_ai_card_author">' + window.xu_escape_html(xu_book.xu_author || "佚名") + "</p>" +
          '<p class="xu_ai_card_rating"><span class="xu_stars">' + window.xu_stars(xu_book.xu_rating) + "</span>" +
            '<span class="xu_rating_num">' + window.xu_escape_html(xu_book.xu_rating) + " 分</span>" +
          "</p>" +
        "</div>" +
      "</a>";
    }).join("");
    xu_el.aiBody.innerHTML = '<div class="xu_ai_reason">推荐理由：' + window.xu_escape_html(xu_reason) +
      '<span class="xu_ai_source">' + (xu_source === "ai" ? "AI 生成" : "本地推荐") + "</span></div>" +
      '<div class="xu_ai_cards">' + xu_cards + "</div>";
  }

  function xu_ai_run() {
    var xu_kw = xu_el.input.value.trim() || xu_state.kw;
    if (!xu_kw) {
      window.xu_toast("请先输入关键词，再让 AI 荐书", "info");
      xu_el.input.focus();
      return;
    }
    xu_el.aiBtn.disabled = true;
    xu_el.aiBtn.classList.add("is_loading");
    xu_el.aiBtn.textContent = "生成中…";
    xu_ai_loading();

    window.xu_ai_recommend({ kw: xu_kw }).then(function (xu_res) {
      console.log("[xu_search] AI 荐书接口返回：", xu_res);
      if (!xu_res || xu_res.code !== 0) {
        console.error("[xu_search] AI 荐书失败：", xu_res && xu_res.message);
        xu_el.aiBody.innerHTML = '<p class="xu_ai_error">AI 荐书暂时不可用：' +
          window.xu_escape_html(xu_res && xu_res.message || "未知错误") + "（不影响普通搜索结果）</p>";
        return null;
      }
      var xu_data = xu_res.data || {};
      var xu_ids = Array.isArray(xu_data.ids) ? xu_data.ids.slice(0, 4) : [];
      if (!xu_ids.length) {
        xu_el.aiBody.innerHTML = '<p class="xu_ai_error">AI 没有找到合适的推荐，换个关键词试试。</p>';
        return null;
      }
      return Promise.all(xu_ids.map(function (xu_id) {
        return window.xu_get_book_detail(xu_id).then(function (xu_detail) {
          if (xu_detail && xu_detail.code === 0 && xu_detail.data && xu_detail.data.book) {
            console.log("[xu_search] 推荐图书详情：", xu_detail.data.book);
            return xu_detail.data.book;
          }
          console.error("[xu_search] 推荐图书详情失败：", xu_id, xu_detail);
          return null;
        }).catch(function (xu_err) {
          console.error("[xu_search] 推荐图书详情异常：", xu_id, xu_err);
          return null;
        });
      })).then(function (xu_books) {
        var xu_valid = xu_books.filter(function (xu_book) {
          return !!xu_book;
        });
        if (!xu_valid.length) {
          xu_el.aiBody.innerHTML = '<p class="xu_ai_error">推荐图书加载失败，请稍后重试。</p>';
          return;
        }
        xu_render_ai(xu_valid, xu_data.reason || "根据关键词与评分推荐", xu_data.source);
      });
    }).catch(function (xu_err) {
      console.error("[xu_search] AI 荐书请求异常：", xu_err);
      xu_el.aiBody.innerHTML = '<p class="xu_ai_error">AI 荐书请求异常，请稍后重试（不影响普通搜索结果）。</p>';
    }).then(function () {
      xu_el.aiBtn.disabled = false;
      xu_el.aiBtn.classList.remove("is_loading");
      xu_el.aiBtn.textContent = "AI 荐书";
    });
  }

  /* ---------- 事件绑定 ---------- */
  function xu_bind_events() {
    xu_el.form.addEventListener("submit", function (xu_event) {
      xu_event.preventDefault();
      var xu_kw = xu_el.input.value.trim();
      if (!xu_kw) {
        window.xu_toast("请输入搜索关键词", "info");
        xu_el.input.focus();
        return;
      }
      xu_apply_search(xu_kw, true);
    });

    xu_el.category.addEventListener("change", function () {
      xu_state.category = xu_el.category.value;
      xu_state.page = 1;
      xu_load(1);
    });

    xu_el.sort.addEventListener("change", function () {
      xu_state.sort = xu_el.sort.value;
      xu_state.page = 1;
      xu_load(1);
    });

    xu_el.historyClear.addEventListener("click", function () {
      try {
        window.localStorage.removeItem(xu_history_key);
        console.log("[xu_search] 搜索历史已清空");
      } catch (xu_err) {
        console.error("[xu_search] 清空搜索历史失败：", xu_err);
      }
      xu_render_history();
      window.xu_toast("已清空搜索历史", "success");
    });

    xu_el.aiBtn.addEventListener("click", xu_ai_run);

    document.addEventListener("click", function (xu_event) {
      var xu_history_link = xu_event.target.closest("[data-xu-history]");
      if (xu_history_link) {
        xu_event.preventDefault();
        xu_el.input.value = xu_history_link.getAttribute("data-xu-history") || "";
        xu_apply_search(xu_el.input.value, true);
        return;
      }
      var xu_retry = xu_event.target.closest("[data-xu-retry]");
      if (xu_retry) {
        xu_load(xu_state.page);
      }
    });
  }

  /* ---------- 初始化 ---------- */
  function xu_init() {
    xu_state.kw = window.xu_param("kw");
    xu_state.category = window.xu_param("category");
    xu_state.sort = window.xu_param("sort") || "default";
    xu_state.page = Math.max(1, Number(window.xu_param("page")) || 1);
    if (["default", "rating", "price", "views", "new"].indexOf(xu_state.sort) === -1) {
      xu_state.sort = "default";
    }
    xu_el.input.value = xu_state.kw;
    xu_el.sort.value = xu_state.sort;

    xu_render_history();
    xu_render_hot_keywords();
    xu_bind_events();
    xu_load_categories();
    xu_load(xu_state.page);
  }

  xu_init();
})(window, document);
