/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

(function () {
  "use strict";

  var xu_sort_keys = ["default", "rating", "new", "price"];
  var xu_state = {
    page: 1,
    size: 12,
    category: "",
    sort: "default"
  };
  var xu_categories = [];
  var xu_seq = 0;

  var xu_el = {
    tabs: document.getElementById("xuTabs"),
    sort: document.getElementById("xuSort"),
    books: document.getElementById("xuBooks"),
    pager: document.getElementById("xuPager"),
    summary: document.getElementById("xuSummary"),
    loading: document.getElementById("xuListLoading"),
    catTitle: document.getElementById("xuCatTitle"),
    catDesc: document.getElementById("xuCatDesc"),
    hotTags: document.getElementById("xuHotTags")
  };

  function xu_readUrl() {
    var xu_query = new URLSearchParams(window.location.search);
    var xu_page_no = parseInt(xu_query.get("page"), 10);
    xu_state.page = xu_page_no > 0 ? xu_page_no : 1;
    xu_state.category = xu_query.get("category") || "";
    var xu_sort = xu_query.get("sort") || "default";
    xu_state.sort = xu_sort_keys.indexOf(xu_sort) >= 0 ? xu_sort : "default";
  }

  function xu_updateUrl() {
    var xu_query = new URLSearchParams();
    if (xu_state.category) {
      xu_query.set("category", xu_state.category);
    }
    if (xu_state.sort !== "default") {
      xu_query.set("sort", xu_state.sort);
    }
    if (xu_state.page > 1) {
      xu_query.set("page", String(xu_state.page));
    }
    var xu_query_str = xu_query.toString();
    var xu_url = window.location.pathname + (xu_query_str ? "?" + xu_query_str : "");
    window.history.replaceState(null, "", xu_url);
    console.log("[列表] 当前 URL：", xu_url);
  }

  function xu_tagsOf(xu_book) {
    var xu_tags = xu_book && xu_book.xu_tags;
    if (Array.isArray(xu_tags)) {
      return xu_tags.filter(Boolean).map(String);
    }
    if (typeof xu_tags === "string") {
      return xu_tags.replace(/[{}]/g, "").split(",").map(function (xu_tag) {
        return xu_tag.trim().replace(/^"|"$/g, "");
      }).filter(Boolean);
    }
    return [];
  }

  function xu_renderTabs() {
    var xu_html = '<button type="button" class="xu_filter__tab' +
      (xu_state.category ? "" : " xu_is-active") + '" data-cat="">全部</button>';
    xu_categories.forEach(function (xu_cat) {
      xu_html += '<button type="button" class="xu_filter__tab' +
        (String(xu_cat.id) === String(xu_state.category) ? " xu_is-active" : "") +
        '" data-cat="' + XU.escape(xu_cat.id) + '">' + XU.escape(xu_cat.xu_name) + '</button>';
    });
    xu_el.tabs.innerHTML = xu_html;
  }

  function xu_renderSort() {
    Array.prototype.forEach.call(xu_el.sort.querySelectorAll("button[data-sort]"), function (xu_btn) {
      xu_btn.classList.toggle("xu_is-active", xu_btn.getAttribute("data-sort") === xu_state.sort);
    });
  }

  function xu_renderCatInfo() {
    if (!xu_state.category) {
      xu_el.catTitle.textContent = "全部分类";
      xu_el.catDesc.textContent = "浏览站内全部图书，使用上方分类与排序快速筛选你感兴趣的书。";
      return;
    }
    var xu_cat = xu_categories.filter(function (xu_item) {
      return String(xu_item.id) === String(xu_state.category);
    })[0];
    xu_el.catTitle.textContent = xu_cat ? xu_cat.xu_name : "分类说明";
    xu_el.catDesc.textContent = (xu_cat && xu_cat.xu_desc) || "该分类暂未提供说明。";
  }

  function xu_renderHotTags(xu_list) {
    var xu_counts = {};
    xu_list.forEach(function (xu_book) {
      xu_tagsOf(xu_book).forEach(function (xu_tag) {
        xu_counts[xu_tag] = (xu_counts[xu_tag] || 0) + 1;
      });
    });
    var xu_tags = Object.keys(xu_counts).sort(function (xu_a, xu_b) {
      return xu_counts[xu_b] - xu_counts[xu_a];
    }).slice(0, 12);
    if (!xu_tags.length) {
      xu_el.hotTags.innerHTML = '<span class="xu_text-muted">暂无标签</span>';
      return;
    }
    xu_el.hotTags.innerHTML = xu_tags.map(function (xu_tag) {
      return '<a class="xu_tag-cloud__item" href="./search.html?kw=' +
        encodeURIComponent(xu_tag) + '">' + XU.escape(xu_tag) + '</a>';
    }).join("");
  }

  function xu_setLoading(xu_on) {
    xu_el.loading.classList.toggle("xu_hidden", !xu_on);
    xu_el.books.classList.toggle("xu_hidden", xu_on);
  }

  function xu_showEmpty(xu_message) {
    xu_el.books.innerHTML = '<div class="xu_empty" style="grid-column:1/-1">' +
      '<img src="./images/xu_empty.svg" alt="暂无数据"><p>' + XU.escape(xu_message) + '</p></div>';
  }

  async function xu_loadList() {
    xu_seq += 1;
    var xu_current_seq = xu_seq;
    xu_setLoading(true);
    try {
      var xu_data = await XU.api.get("/books/list", {
        page: xu_state.page,
        size: xu_state.size,
        category: xu_state.category,
        sort: xu_state.sort
      });
      console.log("[列表] 接口返回：", xu_data);
      if (xu_current_seq !== xu_seq) {
        return;
      }

      var xu_list = (xu_data && xu_data.list) || [];
      var xu_total = Number((xu_data && xu_data.total) || 0);
      xu_state.page = Number((xu_data && xu_data.page) || xu_state.page);

      XU.layout.renderBooks(xu_el.books, xu_list);
      XU.layout.renderPager(xu_el.pager, xu_total, xu_state.page, xu_state.size, function (xu_next) {
        xu_state.page = xu_next;
        xu_updateUrl();
        xu_loadList();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      xu_el.summary.innerHTML = "共 <strong>" + xu_total + "</strong> 本图书";
      xu_renderHotTags(xu_list);
    } catch (xu_err) {
      if (xu_current_seq !== xu_seq) {
        return;
      }
      console.error("[列表] 加载失败：", xu_err);
      XU.toast(xu_err.message || "网络开小差了，请稍后重试", "error");
      xu_showEmpty("网络开小差了，请稍后重试");
      xu_el.summary.textContent = "";
      xu_el.pager.innerHTML = "";
      xu_el.pager.classList.add("xu_hidden");
    } finally {
      if (xu_current_seq === xu_seq) {
        xu_setLoading(false);
      }
    }
  }

  function xu_bindEvents() {
    xu_el.tabs.addEventListener("click", function (xu_event) {
      var xu_btn = xu_event.target.closest("button[data-cat]");
      if (!xu_btn) {
        return;
      }
      var xu_cat = xu_btn.getAttribute("data-cat");
      if (xu_cat === xu_state.category) {
        return;
      }
      xu_state.category = xu_cat;
      xu_state.page = 1;
      xu_renderTabs();
      xu_renderCatInfo();
      xu_updateUrl();
      xu_loadList();
    });

    xu_el.sort.addEventListener("click", function (xu_event) {
      var xu_btn = xu_event.target.closest("button[data-sort]");
      if (!xu_btn) {
        return;
      }
      var xu_sort = xu_btn.getAttribute("data-sort");
      if (xu_sort === xu_state.sort) {
        return;
      }
      xu_state.sort = xu_sort;
      xu_state.page = 1;
      xu_renderSort();
      xu_updateUrl();
      xu_loadList();
    });
  }

  async function xu_init() {
    xu_readUrl();
    xu_renderTabs();
    xu_renderSort();
    xu_renderCatInfo();
    xu_bindEvents();
    xu_loadList();

    try {
      var xu_data = await XU.api.get("/categories/list");
      xu_categories = (xu_data && xu_data.list) || [];
      console.log("[列表] 分类接口返回：", xu_categories);
      xu_renderTabs();
      xu_renderCatInfo();
    } catch (xu_err) {
      console.error("[列表] 分类加载失败：", xu_err);
      XU.toast("分类加载失败，请稍后重试", "error");
    }
  }

  document.addEventListener("DOMContentLoaded", xu_init);
})();
