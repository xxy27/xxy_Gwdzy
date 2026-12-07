/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

(function () {
  "use strict";

  var xu_state = {
    id: 0,
    detail: null,
    guide: null
  };

  var xu_el = {
    loading: document.getElementById("xuDetailLoading"),
    empty: document.getElementById("xuDetailEmpty"),
    body: document.getElementById("xuDetailBody"),
    crumb: document.getElementById("xuCrumbTitle"),
    cover: document.getElementById("xuCover"),
    title: document.getElementById("xuTitle"),
    subtitle: document.getElementById("xuSubtitle"),
    meta: document.getElementById("xuMeta"),
    rating: document.getElementById("xuRating"),
    stars: document.getElementById("xuStars"),
    ratingCount: document.getElementById("xuRatingCount"),
    price: document.getElementById("xuPrice"),
    tags: document.getElementById("xuTags"),
    favBtn: document.getElementById("xuFavBtn"),
    reviewBtn: document.getElementById("xuReviewBtn"),
    guideBtn: document.getElementById("xuGuideBtn"),
    guideBadge: document.getElementById("xuGuideBadge"),
    guideBody: document.getElementById("xuGuideBody"),
    guideTags: document.getElementById("xuGuideTags"),
    summary: document.getElementById("xuSummary"),
    author: document.getElementById("xuAuthor"),
    catalogSection: document.getElementById("xuCatalogSection"),
    catalog: document.getElementById("xuCatalog"),
    reviewCount: document.getElementById("xuReviewCount"),
    reviews: document.getElementById("xuReviews"),
    related: document.getElementById("xuRelated"),
    modal: document.getElementById("xuReviewModal"),
    reviewClose: document.getElementById("xuReviewClose"),
    reviewCancel: document.getElementById("xuReviewCancel"),
    reviewSubmit: document.getElementById("xuReviewSubmit"),
    ratingInput: document.getElementById("xuReviewRating"),
    ratingErr: document.getElementById("xuReviewRatingErr"),
    contentInput: document.getElementById("xuReviewContent"),
    contentErr: document.getElementById("xuReviewContentErr")
  };

  function xu_showState(xu_state_name) {
    xu_el.loading.classList.toggle("xu_hidden", xu_state_name !== "loading");
    xu_el.body.classList.toggle("xu_hidden", xu_state_name !== "body");
    xu_el.empty.classList.toggle("xu_hidden", xu_state_name !== "empty");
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

  function xu_goLogin(xu_message) {
    XU.toast(xu_message || "请先登录", "error");
    window.setTimeout(function () {
      var xu_redirect = window.location.pathname + window.location.search;
      window.location.href = "./login.html?redirect=" + encodeURIComponent(xu_redirect);
    }, 800);
  }

  /* ---------- 详情正文分段 ---------- */
  function xu_splitDetail(xu_text) {
    var xu_parts = { intro: [], author: [], catalog: [] };
    var xu_mode = "intro";
    String(xu_text || "").split(/\r?\n/).forEach(function (xu_line) {
      var xu_line_text = xu_line.trim();
      if (!xu_line_text) {
        return;
      }
      var xu_heading = xu_line_text.replace(/^[【\[]/, "").replace(/[】\]]$/, "");
      if (/^(作者简介|关于作者)/.test(xu_heading)) {
        xu_mode = "author";
        var xu_author_rest = xu_heading.replace(/^(作者简介|关于作者)[:：]?\s*/, "");
        if (xu_author_rest) {
          xu_parts.author.push(xu_author_rest);
        }
        return;
      }
      if (/^(目录|作品目录|内容目录)/.test(xu_heading)) {
        xu_mode = "catalog";
        var xu_catalog_rest = xu_heading.replace(/^(目录|作品目录|内容目录)[:：]?\s*/, "");
        if (xu_catalog_rest) {
          xu_parts.catalog.push(xu_catalog_rest);
        }
        return;
      }
      xu_parts[xu_mode].push(xu_line_text);
    });
    return xu_parts;
  }

  function xu_paragraphs(xu_list) {
    return xu_list.map(function (xu_text) {
      return "<p>" + XU.escape(xu_text) + "</p>";
    }).join("");
  }

  function xu_renderContent(xu_book) {
    var xu_parts = xu_splitDetail(xu_book.xu_detail);
    var xu_summary_html = "";
    if (xu_book.xu_summary) {
      xu_summary_html += "<p>" + XU.escape(xu_book.xu_summary) + "</p>";
    }
    xu_summary_html += xu_paragraphs(xu_parts.intro);
    xu_el.summary.innerHTML = xu_summary_html || "<p>暂无内容简介。</p>";

    if (xu_parts.author.length) {
      xu_el.author.innerHTML = xu_paragraphs(xu_parts.author);
    } else if (xu_book.xu_author) {
      xu_el.author.innerHTML = "<p>" + XU.escape(xu_book.xu_author) + "，本书作者。</p>";
    } else {
      xu_el.author.innerHTML = "<p>暂无作者简介。</p>";
    }

    if (xu_parts.catalog.length) {
      xu_el.catalog.innerHTML = xu_paragraphs(xu_parts.catalog);
      xu_el.catalogSection.classList.remove("xu_hidden");
    } else {
      xu_el.catalog.innerHTML = "";
      xu_el.catalogSection.classList.add("xu_hidden");
    }
  }

  /* ---------- 书评 ---------- */
  function xu_renderReviews(xu_list) {
    xu_el.reviewCount.textContent = "（" + xu_list.length + " 条）";
    if (!xu_list.length) {
      xu_el.reviews.innerHTML = '<div class="xu_empty"><img src="./images/xu_empty.svg" alt="暂无书评"><p>还没有书评，来写第一条吧</p></div>';
      return;
    }
    xu_el.reviews.innerHTML = xu_list.map(function (xu_review) {
      var xu_profile = xu_review.xu_profiles || {};
      var xu_nickname = xu_review.xu_nickname || xu_profile.xu_nickname || "匿名读者";
      var xu_avatar = xu_review.xu_avatar || xu_profile.xu_avatar || "./images/xu_avatar_default.svg";
      return '<div class="xu_review">' +
        '<img class="xu_review__avatar" src="' + XU.cover(xu_avatar) + '" alt="' + XU.escape(xu_nickname) + '头像">' +
        '<div class="xu_review__main">' +
          '<div class="xu_review__head">' +
            '<span class="xu_review__name">' + XU.escape(xu_nickname) + '</span>' +
            '<span class="xu_review__time">' + XU.escape(XU.formatDate(xu_review.xu_created_at)) + '</span>' +
          '</div>' +
          '<div class="xu_review__stars">' + XU.stars(xu_review.xu_rating) +
            '<em>' + Number(xu_review.xu_rating || 0).toFixed(1) + '</em></div>' +
          '<div class="xu_review__content">' + XU.escape(xu_review.xu_content) + '</div>' +
          '<div class="xu_review__foot">' + XU.icon("heart") + ' 有用 ' + Number(xu_review.xu_likes || 0) + '</div>' +
        '</div>' +
      '</div>';
    }).join("");
  }

  /* ---------- 相关推荐 ---------- */
  function xu_renderRelated(xu_list) {
    if (!xu_list || !xu_list.length) {
      xu_el.related.innerHTML = '<p class="xu_text-muted">暂无相关推荐</p>';
      return;
    }
    xu_el.related.innerHTML = xu_list.slice(0, 4).map(function (xu_book) {
      return '<a class="xu_related" href="./detail.html?id=' + XU.escape(xu_book.id) + '">' +
        '<img class="xu_related__cover" src="' + XU.cover(xu_book.xu_cover) + '" alt="' + XU.escape(xu_book.xu_title) + '">' +
        '<span class="xu_related__main">' +
          '<span class="xu_related__title">' + XU.escape(xu_book.xu_title) + '</span>' +
          '<span class="xu_related__author">' + XU.escape(xu_book.xu_author || "") + '</span>' +
          '<span class="xu_rating">' + XU.icon("star", "xu-icon--fill") +
            Number(xu_book.xu_rating || 0).toFixed(1) + '</span>' +
        '</span>' +
      '</a>';
    }).join("");
  }

  /* ---------- 收藏 ---------- */
  function xu_renderFavBtn() {
    var xu_favorited = !!(xu_state.detail && xu_state.detail.favorited);
    xu_el.favBtn.className = "xu_btn " + (xu_favorited ? "xu_btn--primary" : "xu_btn--ghost");
    xu_el.favBtn.innerHTML = XU.icon("heart", xu_favorited ? "xu-icon--fill" : "") +
      (xu_favorited ? "已收藏" : "收藏");
  }

  async function xu_toggleFavorite() {
    if (!XU.auth.isLoggedIn()) {
      xu_goLogin("请先登录后再收藏图书");
      return;
    }
    xu_el.favBtn.disabled = true;
    try {
      if (xu_state.detail.favorited) {
        await XU.api.del("/user/favorites?book_id=" + xu_state.id);
        xu_state.detail.favorited = false;
        XU.toast("已取消收藏", "success");
      } else {
        await XU.api.post("/user/favorites", { xu_book_id: xu_state.id });
        xu_state.detail.favorited = true;
        XU.toast("收藏成功", "success");
      }
      console.log("[详情] 收藏状态：", xu_state.detail.favorited);
      xu_renderFavBtn();
    } catch (xu_err) {
      console.error("[详情] 收藏操作失败：", xu_err);
      XU.toast(xu_err.message || "操作失败，请稍后重试", "error");
    } finally {
      xu_el.favBtn.disabled = false;
    }
  }

  /* ---------- AI 导读 ---------- */
  function xu_renderGuide(xu_data) {
    xu_el.guideBody.textContent = xu_data.guide || "暂无导读内容";
    var xu_fallback = xu_data.source === "fallback";
    xu_el.guideBadge.className = "xu_ai-guide__badge" + (xu_fallback ? " xu_ai-guide__badge--fallback" : "");
    xu_el.guideBadge.textContent = xu_fallback ? "示例导读" : "AI 生成";
    var xu_tags = Array.isArray(xu_data.tags) ? xu_data.tags : [];
    xu_el.guideTags.innerHTML = xu_tags.map(function (xu_tag) {
      return '<span class="xu_tag">' + XU.escape(xu_tag) + '</span>';
    }).join("");
    xu_el.guideTags.classList.toggle("xu_hidden", !xu_tags.length);
  }

  async function xu_generateGuide() {
    if (!XU.auth.isLoggedIn()) {
      xu_goLogin("请先登录后再生成 AI 导读");
      return;
    }
    xu_el.guideBtn.disabled = true;
    xu_el.guideBtn.textContent = "生成中…";
    try {
      var xu_data = await XU.api.post("/ai/guide", { book_id: xu_state.id });
      console.log("[AI导读] 接口返回：", xu_data);
      xu_state.guide = xu_data;
      xu_renderGuide(xu_data);
      if (xu_data.source === "fallback") {
        XU.toast("AI 服务繁忙，已为你展示示例导读");
      }
    } catch (xu_err) {
      console.error("[AI导读] 生成失败：", xu_err);
      XU.toast(xu_err.message || "AI 导读生成失败，请稍后重试", "error");
    } finally {
      xu_el.guideBtn.disabled = false;
      xu_el.guideBtn.textContent = xu_state.guide ? "重新生成" : "生成导读";
    }
  }

  /* ---------- 写书评 ---------- */
  function xu_clearReviewErrors() {
    xu_el.ratingErr.textContent = "";
    xu_el.contentErr.textContent = "";
  }

  function xu_openReviewModal() {
    if (!XU.auth.isLoggedIn()) {
      xu_goLogin("请先登录后再写书评");
      return;
    }
    xu_el.ratingInput.value = "";
    xu_el.contentInput.value = "";
    xu_clearReviewErrors();
    xu_el.modal.classList.add("xu_is-open");
    xu_el.ratingInput.focus();
  }

  function xu_closeReviewModal() {
    xu_el.modal.classList.remove("xu_is-open");
  }

  async function xu_submitReview() {
    xu_clearReviewErrors();
    var xu_rating_raw = xu_el.ratingInput.value.trim();
    var xu_rating = Number(xu_rating_raw);
    var xu_content = xu_el.contentInput.value.trim();
    var xu_valid = true;

    if (!xu_rating_raw || isNaN(xu_rating) || xu_rating < 0 || xu_rating > 10) {
      xu_el.ratingErr.textContent = "请输入 0–10 之间的评分";
      xu_valid = false;
    }
    if (xu_content.length < 20) {
      xu_el.contentErr.textContent = "书评内容至少 20 个字";
      xu_valid = false;
    } else if (xu_content.length > 500) {
      xu_el.contentErr.textContent = "书评内容最多 500 个字";
      xu_valid = false;
    }
    if (!xu_valid) {
      return;
    }

    xu_el.reviewSubmit.disabled = true;
    xu_el.reviewSubmit.textContent = "提交中…";
    try {
      await XU.api.post("/user/reviews", {
        xu_book_id: xu_state.id,
        xu_rating: xu_rating,
        xu_content: xu_content
      });
      XU.toast("书评发表成功", "success");
      xu_closeReviewModal();
      await xu_loadDetail();
    } catch (xu_err) {
      console.error("[详情] 书评提交失败：", xu_err);
      XU.toast(xu_err.message || "提交失败，请稍后重试", "error");
    } finally {
      xu_el.reviewSubmit.disabled = false;
      xu_el.reviewSubmit.textContent = "发表书评";
    }
  }

  /* ---------- 渲染详情 ---------- */
  function xu_renderDetail(xu_data) {
    var xu_book = xu_data.book || {};
    xu_state.detail = xu_data;
    xu_state.detail.favorited = !!xu_data.favorited;

    document.title = (xu_book.xu_title || "图书详情") + " | 豆瓣读书 · 阅读社区";
    xu_el.crumb.textContent = xu_book.xu_title || "图书详情";
    xu_el.cover.src = XU.cover(xu_book.xu_cover);
    xu_el.cover.alt = (xu_book.xu_title || "图书") + "封面";
    xu_el.title.textContent = xu_book.xu_title || "未知书名";
    xu_el.subtitle.textContent = xu_book.xu_subtitle || "";
    xu_el.subtitle.classList.toggle("xu_hidden", !xu_book.xu_subtitle);

    var xu_meta_items = [
      ["作者", xu_book.xu_author],
      ["出版社", xu_book.xu_publisher],
      ["出版日期", XU.formatDate(xu_book.xu_publish_date)],
      ["ISBN", xu_book.xu_isbn],
      ["浏览量", xu_book.xu_views ? xu_book.xu_views + " 次" : ""]
    ];
    xu_el.meta.innerHTML = xu_meta_items.filter(function (xu_item) {
      return xu_item[1];
    }).map(function (xu_item) {
      return "<p><span>" + xu_item[0] + "：</span>" + XU.escape(xu_item[1]) + "</p>";
    }).join("");

    xu_el.rating.textContent = Number(xu_book.xu_rating || 0).toFixed(1);
    xu_el.stars.innerHTML = XU.stars(xu_book.xu_rating);
    xu_el.ratingCount.textContent = Number(xu_book.xu_rating_count || 0) + " 人评价";
    xu_el.price.textContent = XU.money(xu_book.xu_price);

    xu_el.tags.innerHTML = xu_tagsOf(xu_book).map(function (xu_tag) {
      return '<span class="xu_tag">' + XU.escape(xu_tag) + '</span>';
    }).join("");

    xu_renderFavBtn();
    xu_renderContent(xu_book);
    xu_renderReviews(Array.isArray(xu_data.reviews) ? xu_data.reviews : []);
    xu_renderRelated(xu_data.related || []);

    if (xu_state.guide) {
      xu_renderGuide(xu_state.guide);
    }
  }

  async function xu_loadDetail() {
    xu_showState("loading");
    try {
      var xu_data = await XU.api.get("/books/detail", { id: xu_state.id });
      console.log("[详情] 接口返回：", xu_data);
      if (!xu_data || !xu_data.book) {
        xu_showState("empty");
        return;
      }
      xu_renderDetail(xu_data);
      xu_showState("body");
    } catch (xu_err) {
      console.error("[详情] 加载失败：", xu_err);
      XU.toast(xu_err.message || "网络开小差了，请稍后重试", "error");
      xu_showState("empty");
    }
  }

  function xu_bindEvents() {
    xu_el.favBtn.addEventListener("click", xu_toggleFavorite);
    xu_el.reviewBtn.addEventListener("click", xu_openReviewModal);
    xu_el.guideBtn.addEventListener("click", xu_generateGuide);
    xu_el.reviewClose.addEventListener("click", xu_closeReviewModal);
    xu_el.reviewCancel.addEventListener("click", xu_closeReviewModal);
    xu_el.reviewSubmit.addEventListener("click", xu_submitReview);
    xu_el.modal.addEventListener("click", function (xu_event) {
      if (xu_event.target === xu_el.modal) {
        xu_closeReviewModal();
      }
    });
    document.addEventListener("keydown", function (xu_event) {
      if (xu_event.key === "Escape") {
        xu_closeReviewModal();
      }
    });
  }

  function xu_init() {
    xu_bindEvents();
    var xu_id_raw = XU.getQuery("id");
    xu_state.id = parseInt(xu_id_raw, 10);
    console.log("[详情] URL 图书 id：", xu_id_raw);
    if (!(xu_state.id > 0)) {
      xu_showState("empty");
      return;
    }
    xu_loadDetail();
  }

  document.addEventListener("DOMContentLoaded", xu_init);
})();
