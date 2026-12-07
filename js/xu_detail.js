/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 图书详情页：详情渲染、收藏、AI 导读、书评列表与发表、相关推荐。
 */
(function () {
  "use strict";

  var xu_id = xu_param("id");
  var xu_root = document.getElementById("xuDetailRoot");
  var xu_crumb = document.getElementById("xuCrumb");

  var xu_detail = null;
  var xu_book = null;
  var xu_ai_loading = false;
  var xu_ai_result = null;

  function xu_esc(xu_value) {
    return xu_escape_html(xu_value);
  }

  function xu_score_text(xu_value) {
    var xu_num = Number(xu_value);
    return isNaN(xu_num) ? "--" : String(xu_num);
  }

  /* ---------- 空态与错误态 ---------- */
  function xu_render_state(xu_title, xu_text, xu_can_retry) {
    xu_crumb.innerHTML = '<a href="./index.html">首页</a><span class="xu_crumb_sep">›</span>' +
      '<a href="./xu_list.html">图书</a>';
    xu_root.innerHTML = '' +
      '<div class="xu_state">' +
        '<img src="./images/xu_empty.svg" alt="暂无数据">' +
        '<p class="xu_state_text"><strong>' + xu_esc(xu_title) + "</strong></p>" +
        '<p class="xu_state_text">' + xu_esc(xu_text) + "</p>" +
        '<div class="xu_state_actions">' +
          (xu_can_retry ? '<button class="xu_btn xu_btn_primary" type="button" data-xu-retry>重新加载</button>' : "") +
          '<a class="xu_btn" href="./xu_list.html">返回图书列表</a>' +
        "</div>" +
      "</div>";
    document.title = "图书详情 · 豆瓣读书复刻 | 徐昕妤";
  }

  function xu_render_loading() {
    xu_root.innerHTML = '' +
      '<div class="xu_layout">' +
        '<div class="xu_main_col"><div class="xu_detail_loading">正在加载图书信息…</div></div>' +
        '<aside class="xu_side_col"></aside>' +
      "</div>";
  }

  /* ---------- 详情数据加载 ---------- */
  function xu_load_detail() {
    xu_render_loading();

    xu_get_book_detail(xu_id).then(function (xu_res) {
      if (!xu_res || xu_res.code !== 0) {
        console.error("[xu_detail] 图书详情获取失败：", xu_res);
        if (xu_res && xu_res.code === 404) {
          xu_render_state("这本书可能已下架", xu_res.message || "没有找到对应图书，去列表看看其他书吧。", false);
        } else {
          xu_render_state("图书信息加载失败", (xu_res && xu_res.message) || "网络开小差了，请稍后重试。", true);
        }
        return;
      }

      xu_detail = xu_res.data || {};
      xu_book = xu_detail.book || {};
      console.log("[xu_detail] 图书详情数据：", xu_detail);

      xu_render_detail();
    });
  }

  /* ---------- 面包屑 ---------- */
  function xu_render_crumb() {
    var xu_category = xu_esc(xu_book.xu_category_name || "图书");
    var xu_category_href = xu_book.xu_category_id
      ? "./xu_list.html?category=" + encodeURIComponent(xu_book.xu_category_id)
      : "./xu_list.html";
    xu_crumb.innerHTML = '<a href="./index.html">首页</a><span class="xu_crumb_sep">›</span>' +
      '<a href="' + xu_category_href + '">' + xu_category + "</a>" +
      '<span class="xu_crumb_sep">›</span><span>' + xu_esc(xu_book.xu_title) + "</span>";
  }

  /* ---------- 主体渲染 ---------- */
  function xu_render_detail() {
    xu_render_crumb();

    var xu_cover = xu_book.xu_cover || "./images/books/xu_book_01.svg";
    var xu_tags = Array.isArray(xu_book.xu_tags) ? xu_book.xu_tags : [];
    var xu_tag_html = xu_tags.map(function (xu_tag) {
      return '<a class="xu_tag" href="./xu_search.html?kw=' + encodeURIComponent(xu_tag) + '">' +
        xu_esc(xu_tag) + "</a>";
    }).join("");
    var xu_reviews = Array.isArray(xu_detail.reviews) ? xu_detail.reviews : [];
    var xu_related = Array.isArray(xu_detail.related) ? xu_detail.related : [];
    var xu_favorited = Boolean(xu_detail.favorited);
    var xu_login_redirect = encodeURIComponent("xu_detail.html?id=" + encodeURIComponent(xu_id));

    xu_root.innerHTML = '' +
      '<div class="xu_layout">' +
        '<div class="xu_main_col">' +
          '<section class="xu_detail_hero">' +
            '<a class="xu_detail_cover_link" href="' + xu_cover + '" title="查看封面">' +
              '<img class="xu_book_cover xu_detail_cover" src="' + xu_esc(xu_cover) + '" alt="' + xu_esc(xu_book.xu_title) + '">' +
            "</a>" +
            '<div class="xu_detail_info">' +
              '<h1 class="xu_detail_title">' + xu_esc(xu_book.xu_title) +
                (xu_book.xu_subtitle ? '<span class="xu_detail_sub">' + xu_esc(xu_book.xu_subtitle) + "</span>" : "") +
              "</h1>" +
              '<ul class="xu_detail_meta">' +
                '<li><em>作者</em><a href="./xu_search.html?kw=' + encodeURIComponent(xu_book.xu_author || "") + '">' +
                  xu_esc(xu_book.xu_author || "佚名") + "</a></li>" +
                "<li><em>出版社</em><span>" + xu_esc(xu_book.xu_publisher || "-") + "</span></li>" +
                "<li><em>出版日期</em><span>" + xu_esc(xu_format_date(xu_book.xu_publish_date) || "-") + "</span></li>" +
                "<li><em>ISBN</em><span>" + xu_esc(xu_book.xu_isbn || "-") + "</span></li>" +
                '<li><em>定价</em><span class="xu_book_price">' + xu_format_price(xu_book.xu_price) + " 元</span></li>" +
                '<li><em>分类</em><a href="' + (xu_book.xu_category_id
                  ? "./xu_list.html?category=" + encodeURIComponent(xu_book.xu_category_id)
                  : "./xu_list.html") + '">' + xu_esc(xu_book.xu_category_name || "未分类") + "</a></li>" +
              "</ul>" +
              '<div class="xu_detail_rating">' +
                '<span class="xu_stars">' + xu_stars(xu_book.xu_rating) + "</span>" +
                '<strong class="xu_detail_score">' + xu_esc(xu_score_text(xu_book.xu_rating)) + "</strong>" +
                '<span class="xu_rating_num">' + (Number(xu_book.xu_rating_count) || 0) + " 人评价</span>" +
                '<span class="xu_detail_views"><svg class="xu_icon"><use href="./images/xu_icons.svg#icon-eye"></use></svg> ' +
                  (Number(xu_book.xu_views) || 0) + " 次浏览</span>" +
              "</div>" +
              (xu_tag_html ? '<div class="xu_tags">' + xu_tag_html + "</div>" : "") +
              '<div class="xu_detail_actions">' +
                '<button class="xu_btn xu_btn_fav' + (xu_favorited ? " is_active" : "") + '" type="button" id="xuFavBtn">' +
                  '<svg class="xu_icon"><use href="./images/xu_icons.svg#icon-heart"></use></svg>' +
                  '<span id="xuFavText">' + (xu_favorited ? "已收藏" : "想读") + "</span>" +
                "</button>" +
                '<a class="xu_btn xu_btn_primary" href="#xuReviewForm">写书评</a>' +
              "</div>" +
            "</div>" +
          "</section>" +

          '<section class="xu_panel xu_ai_panel">' +
            '<h2 class="xu_panel_title">AI 导读' +
              '<span class="xu_ai_source" id="xuAiSource" hidden></span>' +
              '<button class="xu_btn xu_btn_primary xu_ai_btn" type="button" id="xuAiBtn">生成导读</button>' +
            "</h2>" +
            '<div class="xu_ai_body" id="xuAiBody">' +
              '<p class="xu_ai_hint">点击「生成导读」，让 DeepSeek 用一段话带你进入这本书。</p>' +
            "</div>" +
          "</section>" +

          '<section class="xu_panel xu_intro_panel">' +
            '<h2 class="xu_panel_title">内容简介</h2>' +
            '<p class="xu_intro_text" id="xuIntroSummary"></p>' +
            '<p class="xu_intro_text" id="xuIntroDetail"></p>' +
          "</section>" +

          '<section class="xu_panel xu_review_panel">' +
            '<h2 class="xu_panel_title">读者书评（' + xu_reviews.length + "）</h2>" +
            '<div id="xuReviewList"></div>' +
            '<div class="xu_review_form_wrap" id="xuReviewForm" hidden>' +
              '<h3 class="xu_review_form_title">写书评</h3>' +
              '<div class="xu_field">' +
                '<label class="xu_field_label" for="xuReviewRating">评分（0-10 分，步长 0.5）</label>' +
                '<select class="xu_select" id="xuReviewRating"></select>' +
              "</div>" +
              '<div class="xu_field">' +
                '<label class="xu_field_label" for="xuReviewContent">书评内容（5-500 字）</label>' +
                '<textarea class="xu_textarea" id="xuReviewContent" rows="4" maxlength="500" placeholder="写下你的阅读感受…"></textarea>' +
                '<p class="xu_field_hint" id="xuReviewHint">还可以输入 500 字</p>' +
              "</div>" +
              '<button class="xu_btn xu_btn_primary" type="button" id="xuReviewSubmit">发表书评</button>' +
            "</div>" +
            '<p class="xu_review_login" id="xuReviewLogin" hidden>' +
              '<a href="./xu_login.html?redirect=' + xu_login_redirect + '">登录后写书评</a>' +
            "</p>" +
          "</section>" +

          '<section class="xu_panel xu_related_panel">' +
            '<h2 class="xu_panel_title">相关推荐' +
              '<span class="xu_panel_more"><a href="' +
                (xu_book.xu_category_id
                  ? "./xu_list.html?category=" + encodeURIComponent(xu_book.xu_category_id)
                  : "./xu_list.html") + '">更多同类</a></span>' +
            "</h2>" +
            '<div class="xu_related_list" id="xuRelatedList"></div>' +
          "</section>" +
        "</div>" +

        '<aside class="xu_side_col">' +
          '<section class="xu_side_block">' +
            '<h2 class="xu_side_title">作者信息</h2>' +
            '<ul class="xu_side_meta">' +
              "<li><em>作者</em><span>" + xu_esc(xu_book.xu_author || "佚名") + "</span></li>" +
              "<li><em>出版社</em><span>" + xu_esc(xu_book.xu_publisher || "-") + "</span></li>" +
              "<li><em>出版日期</em><span>" + xu_esc(xu_format_date(xu_book.xu_publish_date) || "-") + "</span></li>" +
              "<li><em>ISBN</em><span>" + xu_esc(xu_book.xu_isbn || "-") + "</span></li>" +
            "</ul>" +
          "</section>" +
          '<section class="xu_side_block">' +
            '<h2 class="xu_side_title">相关标签</h2>' +
            '<div class="xu_side_tags">' +
              (xu_tags.length
                ? xu_tags.map(function (xu_tag) {
                  return '<a href="./xu_search.html?kw=' + encodeURIComponent(xu_tag) + '">' + xu_esc(xu_tag) + "</a>";
                }).join("")
                : '<span class="xu_side_text">暂无标签</span>') +
            "</div>" +
          "</section>" +
          '<section class="xu_side_block">' +
            '<h2 class="xu_side_title">同类高分</h2>' +
            '<div id="xuSideRank"><p class="xu_side_text">加载中…</p></div>' +
          "</section>" +
        "</aside>" +
      "</div>";

    document.getElementById("xuIntroSummary").textContent = xu_book.xu_summary || "暂无简介";
    document.getElementById("xuIntroDetail").textContent = xu_book.xu_detail || "";

    xu_render_reviews(xu_reviews);
    xu_render_related(xu_related);
    xu_render_review_rating();
    xu_toggle_review_form();
    xu_bind_detail_events();
    xu_restore_ai();

    xu_load_side_rank(xu_related.sort(function (a, b) {
      return (Number(b.xu_rating) || 0) - (Number(a.xu_rating) || 0);
    }));

    document.title = xu_book.xu_title + " · 豆瓣读书复刻 | 徐昕妤";
  }

  /* ---------- 书评渲染 ---------- */
  function xu_render_reviews(xu_reviews) {
    var xu_holder = document.getElementById("xuReviewList");
    if (!xu_holder) {
      return;
    }

    if (!xu_reviews.length) {
      xu_holder.innerHTML = '<p class="xu_review_empty">还没有书评，来写下第一条阅读感受吧。</p>';
      return;
    }

    xu_holder.innerHTML = xu_reviews.map(function (xu_review) {
      var xu_avatar = xu_review.xu_avatar || "./images/xu_avatar_default.svg";
      return '<article class="xu_review_item">' +
        '<img class="xu_review_avatar" src="' + xu_esc(xu_avatar) + '" alt="' + xu_esc(xu_review.xu_nickname || "书友") + '">' +
        '<div class="xu_review_body">' +
          '<div class="xu_review_head">' +
            '<span class="xu_review_nick">' + xu_esc(xu_review.xu_nickname || "书友") + "</span>" +
            '<span class="xu_stars">' + xu_stars(xu_review.xu_rating) + "</span>" +
            '<span class="xu_review_rating">' + xu_esc(xu_score_text(xu_review.xu_rating)) + " 分</span>" +
            "<span>" + xu_esc(xu_format_date(xu_review.xu_created_at)) + "</span>" +
          "</div>" +
          '<p class="xu_review_content">' + xu_esc(xu_review.xu_content) + "</p>" +
          '<div class="xu_review_foot">赞 ' + (Number(xu_review.xu_likes) || 0) + "</div>" +
        "</div>" +
      "</article>";
    }).join("");
  }

  /* ---------- 相关推荐 ---------- */
  function xu_render_related(xu_related) {
    var xu_holder = document.getElementById("xuRelatedList");
    if (!xu_holder) {
      return;
    }

    if (!xu_related.length) {
      xu_holder.innerHTML = '<p class="xu_side_text">暂无相关推荐</p>';
      return;
    }

    xu_holder.innerHTML = xu_related.slice(0, 4).map(function (xu_item) {
      return '<a class="xu_related_card" href="./xu_detail.html?id=' + encodeURIComponent(xu_item.id) + '">' +
        '<img src="' + xu_esc(xu_item.xu_cover || "./images/books/xu_book_01.svg") + '" alt="' + xu_esc(xu_item.xu_title) + '">' +
        '<p class="xu_related_title">' + xu_esc(xu_item.xu_title) + "</p>" +
        '<p class="xu_related_meta">' + xu_esc(xu_item.xu_author || "佚名") + " · " +
          xu_esc(xu_score_text(xu_item.xu_rating)) + " 分</p>" +
      "</a>";
    }).join("");
  }

  /* ---------- 书评表单 ---------- */
  function xu_render_review_rating() {
    var xu_select = document.getElementById("xuReviewRating");
    if (!xu_select) {
      return;
    }
    var xu_options = [];
    for (var xu_i = 0; xu_i <= 20; xu_i += 1) {
      var xu_value = (xu_i / 2).toFixed(1);
      xu_options.push('<option value="' + xu_value + '"' + (xu_value === "8.0" ? " selected" : "") + ">" +
        xu_value + " 分</option>");
    }
    xu_select.innerHTML = xu_options.join("");
  }

  function xu_toggle_review_form() {
    var xu_form = document.getElementById("xuReviewForm");
    var xu_login = document.getElementById("xuReviewLogin");
    var xu_logged = Boolean(xu_get_token());
    if (xu_form) {
      xu_form.hidden = !xu_logged;
    }
    if (xu_login) {
      xu_login.hidden = xu_logged;
    }
  }

  /* ---------- 收藏 ---------- */
  function xu_update_fav_button(xu_favorited) {
    var xu_btn = document.getElementById("xuFavBtn");
    var xu_text = document.getElementById("xuFavText");
    if (!xu_btn || !xu_text) {
      return;
    }
    xu_btn.classList.toggle("is_active", xu_favorited);
    xu_text.textContent = xu_favorited ? "已收藏" : "想读";
  }

  function xu_toggle_favorite() {
    if (!xu_require_login()) {
      return;
    }
    var xu_btn = document.getElementById("xuFavBtn");
    var xu_next = !Boolean(xu_detail.favorited);
    if (xu_btn) {
      xu_btn.disabled = true;
    }

    var xu_task = xu_next ? xu_add_favorite(xu_book.id) : xu_remove_favorite(xu_book.id);
    xu_task.then(function (xu_res) {
      if (xu_btn) {
        xu_btn.disabled = false;
      }
      if (!xu_res || xu_res.code !== 0) {
        console.error("[xu_detail] 收藏操作失败：", xu_res);
        xu_toast((xu_res && xu_res.message) || "操作失败，请稍后重试", "error");
        return;
      }
      xu_detail.favorited = xu_next;
      xu_update_fav_button(xu_next);
      xu_toast(xu_next ? "已加入收藏" : "已取消收藏", "success");
    });
  }

  /* ---------- AI 导读 ---------- */
  function xu_paint_ai(xu_result) {
    var xu_body = document.getElementById("xuAiBody");
    var xu_source = document.getElementById("xuAiSource");
    var xu_btn = document.getElementById("xuAiBtn");
    if (!xu_body || !xu_source) {
      return;
    }

    var xu_tags = (xu_result.tags || []).slice(0, 3);
    xu_body.innerHTML = '<p class="xu_ai_text">' + xu_esc(xu_result.guide) + "</p>" +
      (xu_tags.length
        ? '<div class="xu_tags">' + xu_tags.map(function (xu_tag) {
          return '<a class="xu_tag" href="./xu_search.html?kw=' + encodeURIComponent(xu_tag) + '">' +
            xu_esc(xu_tag) + "</a>";
        }).join("") + "</div>"
        : "");

    xu_source.hidden = false;
    xu_source.textContent = xu_result.source;
    xu_source.className = "xu_ai_source" + (xu_result.source === "本地降级文案" ? " xu_ai_source_fallback" : "");

    if (xu_btn) {
      xu_btn.textContent = "重新生成";
    }
  }

  function xu_restore_ai() {
    if (xu_ai_result) {
      xu_paint_ai(xu_ai_result);
    }
  }

  function xu_run_ai() {
    if (!xu_get_token()) {
      xu_require_login();
      return;
    }

    var xu_btn = document.getElementById("xuAiBtn");
    var xu_body = document.getElementById("xuAiBody");
    var xu_source = document.getElementById("xuAiSource");
    if (!xu_btn || !xu_body || xu_ai_loading) {
      return;
    }

    xu_ai_loading = true;
    xu_btn.disabled = true;
    xu_btn.classList.add("is_loading");
    xu_btn.textContent = "生成中…";
    xu_body.innerHTML = '<p class="xu_ai_hint">DeepSeek 正在阅读这本书，请稍候…</p>';
    if (xu_source) {
      xu_source.hidden = true;
    }

    xu_ai_guide({ book_id: xu_book.id }).then(function (xu_res) {
      xu_ai_loading = false;
      xu_btn.disabled = false;
      xu_btn.classList.remove("is_loading");
      xu_btn.textContent = "重新生成";

      if (!xu_res || xu_res.code !== 0) {
        console.error("[xu_detail] AI 导读生成失败：", xu_res);
        xu_ai_result = null;
        xu_body.innerHTML = '<p class="xu_ai_text xu_ai_error">导读暂时生成失败：' +
          xu_esc((xu_res && xu_res.message) || "服务繁忙，请稍后重试") +
          "。你可以先阅读下方的内容简介。</p>";
        if (xu_source) {
          xu_source.hidden = true;
        }
        return;
      }

      var xu_data = xu_res.data || {};
      console.log("[xu_detail] AI 导读数据：", xu_data);
      var xu_guide = xu_data.guide || xu_data.xu_guide || xu_data.content || "";
      var xu_tags = Array.isArray(xu_data.tags) ? xu_data.tags : [];
      var xu_source_text = xu_data.source === "ai" ? "由 DeepSeek 生成" : "本地降级文案";

      if (!xu_guide) {
        xu_body.innerHTML = '<p class="xu_ai_text xu_ai_error">本次没有返回导读内容，请点击「重新生成」再试一次。</p>';
        return;
      }

      xu_ai_result = {
        guide: xu_guide,
        tags: xu_tags.slice(0, 3),
        source: xu_source_text
      };
      xu_paint_ai(xu_ai_result);
    });
  }

  /* ---------- 发表书评 ---------- */
  function xu_submit_review() {
    if (!xu_require_login()) {
      return;
    }

    var xu_rating_el = document.getElementById("xuReviewRating");
    var xu_content_el = document.getElementById("xuReviewContent");
    var xu_hint = document.getElementById("xuReviewHint");
    var xu_btn = document.getElementById("xuReviewSubmit");
    if (!xu_rating_el || !xu_content_el || !xu_btn) {
      return;
    }

    var xu_content = (xu_content_el.value || "").trim();
    if (xu_content.length < 5 || xu_content.length > 500) {
      if (xu_hint) {
        xu_hint.textContent = "书评内容需 5-500 字，当前 " + xu_content.length + " 字。";
        xu_hint.classList.add("xu_field_hint_error");
      }
      xu_content_el.focus();
      return;
    }

    var xu_rating = Number(xu_rating_el.value);
    xu_btn.disabled = true;
    xu_btn.classList.add("is_loading");
    xu_btn.textContent = "发表中…";

    xu_create_review({
      xu_book_id: xu_book.id,
      xu_rating: xu_rating,
      xu_content: xu_content
    }).then(function (xu_res) {
      xu_btn.disabled = false;
      xu_btn.classList.remove("is_loading");
      xu_btn.textContent = "发表书评";

      if (!xu_res || xu_res.code !== 0) {
        console.error("[xu_detail] 发表书评失败：", xu_res);
        xu_toast((xu_res && xu_res.message) || "发表失败，请稍后重试", "error");
        return;
      }

      console.log("[xu_detail] 发表书评成功：", xu_res.data);
      xu_toast("书评发表成功", "success");
      xu_load_detail();
    });
  }

  /* ---------- 侧栏同类高分 ---------- */
  function xu_load_side_rank(xu_fallback) {
    var xu_holder = document.getElementById("xuSideRank");
    if (!xu_holder) {
      return;
    }

    xu_get_books({
      category: xu_book.xu_category_id,
      sort: "rating",
      size: 6,
      page: 1
    }).then(function (xu_res) {
      var xu_list = [];
      if (xu_res && xu_res.code === 0 && xu_res.data && Array.isArray(xu_res.data.list)) {
        console.log("[xu_detail] 同类高分数据：", xu_res.data.list);
        xu_list = xu_res.data.list.filter(function (xu_item) {
          return String(xu_item.id) !== String(xu_book.id);
        });
      } else {
        console.error("[xu_detail] 同类高分加载失败：", xu_res);
      }

      if (!xu_list.length && Array.isArray(xu_fallback)) {
        xu_list = xu_fallback.filter(function (xu_item) {
          return String(xu_item.id) !== String(xu_book.id);
        });
      }

      xu_list = xu_list.slice(0, 5);

      if (!xu_list.length) {
        xu_holder.innerHTML = '<p class="xu_side_text">暂无同类图书</p>';
        return;
      }

      xu_holder.innerHTML = xu_list.map(function (xu_item, xu_index) {
        return '<div class="xu_side_rank_item">' +
          '<span class="xu_side_rank_num">' + (xu_index + 1) + "</span>" +
          '<span class="xu_side_rank_body">' +
            '<a class="xu_side_rank_title" href="./xu_detail.html?id=' + encodeURIComponent(xu_item.id) + '">' +
              xu_esc(xu_item.xu_title) + "</a>" +
            '<span class="xu_side_rank_meta">' + xu_esc(xu_item.xu_author || "佚名") + " · " +
              xu_esc(xu_score_text(xu_item.xu_rating)) + " 分</span>" +
          "</span>" +
        "</div>";
      }).join("");
    });
  }

  /* ---------- 事件绑定 ---------- */
  function xu_bind_detail_events() {
    var xu_fav_btn = document.getElementById("xuFavBtn");
    if (xu_fav_btn) {
      xu_fav_btn.addEventListener("click", xu_toggle_favorite);
    }

    var xu_ai_btn = document.getElementById("xuAiBtn");
    if (xu_ai_btn) {
      xu_ai_btn.addEventListener("click", xu_run_ai);
    }

    var xu_submit_btn = document.getElementById("xuReviewSubmit");
    if (xu_submit_btn) {
      xu_submit_btn.addEventListener("click", xu_submit_review);
    }

    var xu_content_el = document.getElementById("xuReviewContent");
    var xu_hint = document.getElementById("xuReviewHint");
    if (xu_content_el && xu_hint) {
      xu_content_el.addEventListener("input", function () {
        var xu_left = 500 - xu_content_el.value.length;
        xu_hint.textContent = "还可以输入 " + xu_left + " 字";
        xu_hint.classList.remove("xu_field_hint_error");
      });
    }
  }

  /* ---------- 初始化 ---------- */
  if (!xu_id) {
    xu_render_state("缺少图书编号", "请从图书列表进入详情页，或检查地址中的 id 参数。", false);
    return;
  }

  xu_root.addEventListener("click", function (xu_event) {
    if (xu_event.target.closest("[data-xu-retry]")) {
      xu_load_detail();
    }
  });

  xu_load_detail();
})();
