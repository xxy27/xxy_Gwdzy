/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

(function () {
  "use strict";

  var xu_history_key = "xu_search_history";
  var xu_history_max = 10;
  var xu_state = {
    kw: "",
    page: 1,
    size: 12
  };
  var xu_all_books = null;
  var xu_seq = 0;

  var xu_el = {
    form: document.getElementById("xuSearchForm"),
    input: document.getElementById("xuSearchInput"),
    history: document.getElementById("xuHistory"),
    historyClear: document.getElementById("xuHistoryClear"),
    hint: document.getElementById("xuSearchHint"),
    loading: document.getElementById("xuSearchLoading"),
    books: document.getElementById("xuSearchBooks"),
    pager: document.getElementById("xuSearchPager"),
    summary: document.getElementById("xuSearchSummary"),
    aiBtn: document.getElementById("xuAiBtn"),
    aiResult: document.getElementById("xuAiResult")
  };

  /* ---------- 搜索历史 ---------- */
  function xu_getHistory() {
    try {
      var xu_list = JSON.parse(window.localStorage.getItem(xu_history_key) || "[]");
      return Array.isArray(xu_list) ? xu_list.filter(Boolean).map(String) : [];
    } catch (xu_err) {
      console.error("[搜索] 读取搜索历史失败：", xu_err);
      return [];
    }
  }

  function xu_renderHistory() {
    var xu_list = xu_getHistory();
    xu_el.history.innerHTML = xu_list.map(function (xu_kw) {
      return '<button type="button" data-kw="' + XU.escape(xu_kw) + '">' + XU.escape(xu_kw) + '</button>';
    }).join("");
    xu_el.historyClear.classList.toggle("xu_hidden", !xu_list.length);
  }

  function xu_saveHistory(xu_kw) {
    if (!xu_kw) {
      return;
    }
    var xu_list = xu_getHistory().filter(function (xu_item) {
      return xu_item !== xu_kw;
    });
    xu_list.unshift(xu_kw);
    xu_list = xu_list.slice(0, xu_history_max);
    window.localStorage.setItem(xu_history_key, JSON.stringify(xu_list));
    console.log("[搜索] 搜索历史已更新：", xu_list);
    xu_renderHistory();
  }

  /* ---------- URL ---------- */
  function xu_readUrl() {
    var xu_query = new URLSearchParams(window.location.search);
    xu_state.kw = (xu_query.get("kw") || "").trim();
    var xu_page_no = parseInt(xu_query.get("page"), 10);
    xu_state.page = xu_page_no > 0 ? xu_page_no : 1;
  }

  function xu_updateUrl() {
    var xu_query = new URLSearchParams();
    if (xu_state.kw) {
      xu_query.set("kw", xu_state.kw);
    }
    if (xu_state.page > 1) {
      xu_query.set("page", String(xu_state.page));
    }
    var xu_query_str = xu_query.toString();
    var xu_url = window.location.pathname + (xu_query_str ? "?" + xu_query_str : "");
    window.history.replaceState(null, "", xu_url);
    console.log("[搜索] 当前 URL：", xu_url);
  }

  /* ---------- 渲染辅助 ---------- */
  function xu_emptyHtml(xu_message) {
    return '<div class="xu_empty" style="grid-column:1/-1">' +
      '<img src="./images/xu_empty.svg" alt="暂无数据"><p>' + XU.escape(xu_message) + '</p></div>';
  }

  function xu_showHint(xu_on) {
    xu_el.hint.classList.toggle("xu_hidden", !xu_on);
  }

  function xu_setLoading(xu_on) {
    xu_el.loading.classList.toggle("xu_hidden", !xu_on);
    xu_el.books.classList.toggle("xu_hidden", xu_on);
  }

  /* ---------- 搜索 ---------- */
  async function xu_doSearch() {
    if (!xu_state.kw) {
      xu_showHint(true);
      xu_el.books.innerHTML = "";
      xu_el.books.classList.add("xu_hidden");
      xu_el.pager.innerHTML = "";
      xu_el.pager.classList.add("xu_hidden");
      xu_el.summary.textContent = "";
      return;
    }

    xu_showHint(false);
    xu_seq += 1;
    var xu_current_seq = xu_seq;
    xu_setLoading(true);
    xu_el.summary.textContent = "正在搜索「" + xu_state.kw + "」…";

    try {
      var xu_data = await XU.api.get("/books/search", {
        kw: xu_state.kw,
        page: xu_state.page,
        size: xu_state.size
      });
      console.log("[搜索] 接口返回：", xu_data);
      if (xu_current_seq !== xu_seq) {
        return;
      }

      var xu_list = (xu_data && xu_data.list) || [];
      var xu_total = Number((xu_data && xu_data.total) || 0);
      xu_state.page = Number((xu_data && xu_data.page) || xu_state.page);

      if (xu_total && xu_list.length) {
        XU.layout.renderBooks(xu_el.books, xu_list);
        xu_el.summary.innerHTML = "共 <strong>" + xu_total + "</strong> 本图书与「" +
          XU.escape(xu_state.kw) + "」相关";
      } else {
        xu_el.books.innerHTML = xu_emptyHtml("没有找到与「" + xu_state.kw + "」相关的图书，换个关键词试试");
        xu_el.summary.textContent = "";
      }

      XU.layout.renderPager(xu_el.pager, xu_total, xu_state.page, xu_state.size, function (xu_next) {
        xu_state.page = xu_next;
        xu_updateUrl();
        xu_doSearch();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    } catch (xu_err) {
      if (xu_current_seq !== xu_seq) {
        return;
      }
      console.error("[搜索] 加载失败：", xu_err);
      XU.toast(xu_err.message || "网络开小差了，请稍后重试", "error");
      xu_el.books.innerHTML = xu_emptyHtml("网络开小差了，请稍后重试");
      xu_el.summary.textContent = "";
      xu_el.pager.innerHTML = "";
      xu_el.pager.classList.add("xu_hidden");
    } finally {
      if (xu_current_seq === xu_seq) {
        xu_setLoading(false);
      }
    }
  }

  function xu_applyKeyword(xu_kw) {
    xu_state.kw = xu_kw;
    xu_state.page = 1;
    xu_el.input.value = xu_kw;
    xu_updateUrl();
    xu_saveHistory(xu_kw);
    xu_doSearch();
  }

  /* ---------- AI 荐书 ---------- */
  function xu_renderAiBooks(xu_books, xu_reason, xu_fallback) {
    var xu_html = "";
    if (xu_fallback) {
      xu_html += '<p class="xu_ai-reason">AI 服务繁忙，以下为示例推荐。</p>';
    }
    if (!xu_books.length) {
      xu_html += '<p class="xu_text-muted">没有匹配到推荐图书，换个关键词试试。</p>';
    } else {
      xu_html += xu_books.map(function (xu_book) {
        return '<a class="xu_ai-rec__item" href="./detail.html?id=' + XU.escape(xu_book.id) + '">' +
          '<img class="xu_ai-rec__cover" src="' + XU.cover(xu_book.xu_cover) + '" alt="' + XU.escape(xu_book.xu_title) + '">' +
          '<span class="xu_ai-rec__main">' +
            '<span class="xu_ai-rec__title">' + XU.escape(xu_book.xu_title) + '</span>' +
            '<span class="xu_ai-rec__meta">' + XU.escape(xu_book.xu_author || "") +
              ' · ' + Number(xu_book.xu_rating || 0).toFixed(1) + ' 分</span>' +
          '</span>' +
        '</a>';
      }).join("");
    }
    if (xu_reason) {
      xu_html += '<p class="xu_ai-reason">' + XU.escape(xu_reason) + '</p>';
    }
    xu_el.aiResult.innerHTML = xu_html;
  }

  async function xu_aiRecommend() {
    var xu_kw = xu_el.input.value.trim() || xu_state.kw;
    if (!xu_kw) {
      XU.toast("请先输入搜索关键词", "error");
      return;
    }

    xu_el.aiBtn.disabled = true;
    xu_el.aiBtn.textContent = "推荐中…";
    xu_el.aiResult.innerHTML = '<p class="xu_text-muted">正在生成推荐…</p>';

    try {
      var xu_data = await XU.api.post("/ai/recommend", { kw: xu_kw });
      console.log("[AI荐书] 接口返回：", xu_data);

      var xu_ids = Array.isArray(xu_data.ids) ? xu_data.ids.map(String) : [];
      if (!xu_ids.length) {
        xu_el.aiResult.innerHTML = '<p class="xu_text-muted">AI 暂时没有找到合适的推荐，换个关键词试试。</p>';
        return;
      }

      if (!xu_all_books) {
        var xu_all = await XU.api.get("/books/list", { size: 50 });
        xu_all_books = (xu_all && xu_all.list) || [];
        console.log("[AI荐书] 候选图书数量：", xu_all_books.length);
      }

      var xu_picked = [];
      xu_ids.forEach(function (xu_id) {
        var xu_found = xu_all_books.filter(function (xu_book) {
          return String(xu_book.id) === xu_id;
        })[0];
        if (xu_found) {
          xu_picked.push(xu_found);
        }
      });

      xu_renderAiBooks(xu_picked.slice(0, 4), xu_data.reason || "", xu_data.source === "fallback");
      if (xu_data.source === "fallback") {
        XU.toast("AI 服务繁忙，已为你展示示例推荐");
      }
    } catch (xu_err) {
      console.error("[AI荐书] 生成失败：", xu_err);
      XU.toast(xu_err.message || "AI 荐书失败，请稍后重试", "error");
      xu_el.aiResult.innerHTML = '<p class="xu_text-muted">推荐生成失败，请稍后重试。</p>';
    } finally {
      xu_el.aiBtn.disabled = false;
      xu_el.aiBtn.textContent = "AI 荐书";
    }
  }

  /* ---------- 事件与初始化 ---------- */
  function xu_bindEvents() {
    xu_el.form.addEventListener("submit", function (xu_event) {
      xu_event.preventDefault();
      var xu_kw = xu_el.input.value.trim();
      if (!xu_kw) {
        XU.toast("请输入搜索关键词", "error");
        xu_state.kw = "";
        xu_state.page = 1;
        xu_updateUrl();
        xu_doSearch();
        return;
      }
      xu_applyKeyword(xu_kw);
    });

    xu_el.history.addEventListener("click", function (xu_event) {
      var xu_btn = xu_event.target.closest("button[data-kw]");
      if (!xu_btn) {
        return;
      }
      xu_applyKeyword(xu_btn.getAttribute("data-kw"));
    });

    xu_el.historyClear.addEventListener("click", function () {
      window.localStorage.removeItem(xu_history_key);
      console.log("[搜索] 搜索历史已清空");
      xu_renderHistory();
      XU.toast("已清空搜索历史");
    });

    xu_el.aiBtn.addEventListener("click", xu_aiRecommend);
  }

  function xu_init() {
    xu_bindEvents();
    xu_readUrl();
    xu_renderHistory();
    xu_el.input.value = xu_state.kw;

    if (xu_state.kw) {
      xu_saveHistory(xu_state.kw);
      xu_doSearch();
    } else {
      xu_showHint(true);
      xu_el.books.classList.add("xu_hidden");
    }
  }

  document.addEventListener("DOMContentLoaded", xu_init);
})();
