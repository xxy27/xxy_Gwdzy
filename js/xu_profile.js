/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 个人中心：登录守卫、资料编辑、我的收藏、我的书评、退出登录。
 * 选项卡切换使用 data-xu-tab / data-xu-panel，避免整页刷新。
 */
(function (window, document) {
  "use strict";

  if (!window.xu_get_token || !window.xu_get_token()) {
    window.location.replace("./xu_login.html?redirect=" + encodeURIComponent("xu_profile.html"));
    return;
  }

  var xu_state = {
    user: (window.xu_get_user && window.xu_get_user()) || {},
    favorites: [],
    reviews: [],
    favLoaded: false,
    reviewLoaded: false
  };

  var xu_el = {
    avatar: document.getElementById("xuProfileAvatar"),
    nick: document.getElementById("xuProfileNick"),
    email: document.getElementById("xuProfileEmail"),
    role: document.getElementById("xuProfileRole"),
    joined: document.getElementById("xuProfileJoined"),
    sideBio: document.getElementById("xuProfileSideBio"),
    favCount: document.getElementById("xuFavCount"),
    reviewCount: document.getElementById("xuReviewCount"),
    logout: document.getElementById("xuProfileLogout"),
    form: document.getElementById("xuProfileForm"),
    nickInput: document.getElementById("xuProfileNickInput"),
    nickError: document.getElementById("xuProfileNickError"),
    bioInput: document.getElementById("xuProfileBioInput"),
    bioCount: document.getElementById("xuProfileBioCount"),
    bioError: document.getElementById("xuProfileBioError"),
    avatarInput: document.getElementById("xuProfileAvatarInput"),
    avatarError: document.getElementById("xuProfileAvatarError"),
    avatarPreview: document.getElementById("xuProfileAvatarPreview"),
    save: document.getElementById("xuProfileSave"),
    favList: document.getElementById("xuFavList"),
    reviewList: document.getElementById("xuReviewList")
  };

  var xu_tabs = document.querySelectorAll("[data-xu-tab]");
  var xu_panels = document.querySelectorAll("[data-xu-panel]");

  function xu_escape(xu_value) {
    return window.xu_escape_html(xu_value);
  }

  function xu_closest(xu_node, xu_selector) {
    var xu_current = xu_node;
    while (xu_current && xu_current !== document) {
      if (xu_current.nodeType === 1 && xu_current.matches && xu_current.matches(xu_selector)) {
        return xu_current;
      }
      xu_current = xu_current.parentNode;
    }
    return null;
  }

  function xu_get_value(xu_object, xu_key, xu_alt) {
    if (!xu_object) {
      return "";
    }
    if (xu_object[xu_key] !== undefined && xu_object[xu_key] !== null && xu_object[xu_key] !== "") {
      return xu_object[xu_key];
    }
    if (xu_alt && xu_object[xu_alt] !== undefined && xu_object[xu_alt] !== null) {
      return xu_object[xu_alt];
    }
    return "";
  }

  function xu_user_nick() {
    return xu_get_value(xu_state.user, "xu_nickname", "nickname") || "书友";
  }

  function xu_user_email() {
    return xu_get_value(xu_state.user, "xu_email", "email") || "未绑定邮箱";
  }

  function xu_user_avatar() {
    return xu_get_value(xu_state.user, "xu_avatar", "avatar") || "./images/xu_avatar_default.svg";
  }

  function xu_user_bio() {
    return String(xu_get_value(xu_state.user, "xu_bio", "bio") || "");
  }

  function xu_user_role() {
    return xu_get_value(xu_state.user, "xu_role", "role") || "user";
  }

  function xu_set_error(xu_input, xu_error_el, xu_message) {
    if (xu_error_el) {
      xu_error_el.textContent = xu_message || "";
    }
    if (xu_input) {
      xu_input.classList.toggle("is_error", !!xu_message);
    }
  }

  function xu_set_loading(xu_btn, xu_loading, xu_text) {
    if (!xu_btn) {
      return;
    }
    xu_btn.disabled = xu_loading;
    xu_btn.classList.toggle("is_loading", xu_loading);
    if (xu_text) {
      xu_btn.textContent = xu_text;
    }
  }

  function xu_render_user() {
    var xu_nick = xu_user_nick();
    var xu_avatar_src = xu_user_avatar();
    var xu_bio = xu_user_bio();
    var xu_joined = xu_get_value(xu_state.user, "xu_created_at", "created_at");
    var xu_role = xu_user_role();

    xu_el.avatar.src = xu_avatar_src;
    xu_el.avatar.alt = xu_nick + " 的头像";
    xu_el.nick.textContent = xu_nick;
    xu_el.email.textContent = xu_user_email();
    xu_el.role.textContent = xu_role === "admin" ? "管理员" : "书友";
    xu_el.role.classList.toggle("is_admin", xu_role === "admin");
    xu_el.joined.textContent = "注册时间：" + (xu_joined ? window.xu_format_date(xu_joined) : "—");
    xu_el.sideBio.textContent = xu_bio || "还没有填写简介";

    xu_el.nickInput.value = xu_nick;
    xu_el.bioInput.value = xu_bio;
    xu_el.bioCount.textContent = xu_bio.length;
    xu_el.avatarInput.value = String(xu_get_value(xu_state.user, "xu_avatar", "avatar") || "");
    xu_el.avatarPreview.src = xu_avatar_src;
  }

  function xu_update_counts() {
    xu_el.favCount.textContent = xu_state.favorites.length;
    xu_el.reviewCount.textContent = xu_state.reviews.length;
  }

  /* ---------- 选项卡 ---------- */
  function xu_activate_tab(xu_name) {
    xu_tabs.forEach(function (xu_tab) {
      var xu_active = xu_tab.getAttribute("data-xu-tab") === xu_name;
      xu_tab.classList.toggle("is_active", xu_active);
      if (xu_tab.getAttribute("role") === "tab") {
        xu_tab.setAttribute("aria-selected", xu_active ? "true" : "false");
      }
    });
    xu_panels.forEach(function (xu_panel) {
      xu_panel.classList.toggle("is_active", xu_panel.getAttribute("data-xu-panel") === xu_name);
    });
    if (xu_name === "favorites") {
      xu_load_favorites();
    }
    if (xu_name === "reviews") {
      xu_load_reviews();
    }
  }

  function xu_bind_tabs() {
    xu_tabs.forEach(function (xu_tab) {
      xu_tab.addEventListener("click", function (xu_event) {
        xu_event.preventDefault();
        xu_activate_tab(xu_tab.getAttribute("data-xu-tab"));
      });
    });
  }

  /* ---------- 我的收藏 ---------- */
  function xu_fav_empty_html() {
    return '<div class="xu_state">' +
      '<img src="./images/xu_empty.svg" alt="暂无收藏">' +
      '<p class="xu_state_text">还没有收藏任何图书</p>' +
      '<div class="xu_state_actions"><a class="xu_btn xu_btn_primary" href="./xu_list.html">去逛逛</a></div>' +
      "</div>";
  }

  function xu_render_favorites() {
    if (!xu_state.favorites.length) {
      xu_el.favList.innerHTML = xu_fav_empty_html();
      return;
    }
    var xu_html = "";
    xu_state.favorites.forEach(function (xu_item) {
      var xu_book = xu_item.xu_books || xu_item.book || {};
      var xu_book_id = xu_book.id || xu_item.xu_book_id || "";
      var xu_title = xu_book.xu_title || "未知图书";
      var xu_cover = xu_book.xu_cover || "./images/books/xu_book_01.svg";
      var xu_author = xu_book.xu_author || "佚名";
      var xu_rating = xu_book.xu_rating;
      var xu_price = xu_book.xu_price;
      var xu_price_html = (xu_price === null || xu_price === undefined || xu_price === "")
        ? "暂无定价"
        : window.xu_format_price(xu_price) + " 元";
      var xu_link = "./xu_detail.html?id=" + encodeURIComponent(xu_book_id);

      xu_html += '<article class="xu_fav_item">' +
        '<a href="' + xu_link + '"><img class="xu_fav_cover" src="' + xu_escape(xu_cover) + '" alt="' + xu_escape(xu_title) + '"></a>' +
        '<div class="xu_fav_body">' +
          '<h3 class="xu_fav_title"><a href="' + xu_link + '">' + xu_escape(xu_title) + "</a></h3>" +
          '<p class="xu_fav_author">' + xu_escape(xu_author) + "</p>" +
          '<p class="xu_fav_meta">' +
            '<span class="xu_stars">' + window.xu_stars(xu_rating) + "</span>" +
            '<span class="xu_rating_num">' + (xu_rating === null || xu_rating === undefined ? "暂无评分" : xu_escape(xu_rating) + " 分") + "</span>" +
            '<span class="xu_meta_sep">|</span>' +
            '<span class="xu_book_price">' + xu_price_html + "</span>" +
          "</p>" +
          '<p class="xu_fav_time">收藏于 ' + xu_escape(window.xu_format_date(xu_item.xu_created_at, true)) + "</p>" +
          '<button class="xu_btn xu_btn_small" type="button" data-xu-remove-fav="' + xu_escape(String(xu_book_id)) + '">取消收藏</button>' +
        "</div>" +
      "</article>";
    });
    xu_el.favList.innerHTML = xu_html;
  }

  function xu_load_favorites(xu_force) {
    if (xu_state.favLoaded && !xu_force) {
      return;
    }
    xu_el.favList.innerHTML = '<p class="xu_profile_loading">正在加载收藏…</p>';
    window.xu_get_favorites().then(function (xu_res) {
      console.log("[xu_profile] 收藏列表返回：", xu_res);
      if (xu_res.code === 0) {
        xu_state.favorites = (xu_res.data && xu_res.data.list) || [];
        xu_state.favLoaded = true;
        xu_render_favorites();
        xu_update_counts();
      } else {
        xu_el.favList.innerHTML = '<div class="xu_state">' +
          '<img src="./images/xu_empty.svg" alt="加载失败">' +
          '<p class="xu_state_text">' + xu_escape(xu_res.message || "收藏加载失败") + "</p>" +
          '<div class="xu_state_actions"><button class="xu_btn" type="button" data-xu-fav-retry>重试</button></div>' +
        "</div>";
      }
    }).catch(function (xu_err) {
      console.error("[xu_profile] 收藏请求异常：", xu_err);
      xu_el.favList.innerHTML = '<p class="xu_profile_loading">网络异常，请稍后重试</p>';
    });
  }

  function xu_bind_fav_list() {
    xu_el.favList.addEventListener("click", function (xu_event) {
      var xu_remove_btn = xu_closest(xu_event.target, "[data-xu-remove-fav]");
      if (xu_remove_btn) {
        xu_event.preventDefault();
        var xu_book_id = xu_remove_btn.getAttribute("data-xu-remove-fav");
        xu_remove_btn.disabled = true;
        window.xu_remove_favorite(xu_book_id).then(function (xu_res) {
          console.log("[xu_profile] 取消收藏返回：", xu_res);
          if (xu_res.code === 0) {
            xu_state.favorites = xu_state.favorites.filter(function (xu_item) {
              var xu_book = xu_item.xu_books || xu_item.book || {};
              return String(xu_book.id || xu_item.xu_book_id || "") !== String(xu_book_id);
            });
            xu_render_favorites();
            xu_update_counts();
            window.xu_toast("已取消收藏", "success");
          } else {
            xu_remove_btn.disabled = false;
            window.xu_toast(xu_res.message || "取消收藏失败", "error");
          }
        }).catch(function (xu_err) {
          console.error("[xu_profile] 取消收藏异常：", xu_err);
          xu_remove_btn.disabled = false;
          window.xu_toast("网络异常，请稍后重试", "error");
        });
        return;
      }
      if (xu_closest(xu_event.target, "[data-xu-fav-retry]")) {
        xu_load_favorites(true);
      }
    });
  }

  /* ---------- 我的书评 ---------- */
  function xu_render_reviews() {
    if (!xu_state.reviews.length) {
      xu_el.reviewList.innerHTML = '<div class="xu_state">' +
        '<img src="./images/xu_empty.svg" alt="暂无书评">' +
        '<p class="xu_state_text">还没有写过书评，去图书详情页写一条吧</p>' +
        '<div class="xu_state_actions"><a class="xu_btn xu_btn_primary" href="./xu_list.html">去挑一本书</a></div>' +
      "</div>";
      return;
    }
    var xu_html = "";
    xu_state.reviews.forEach(function (xu_item) {
      var xu_book = xu_item.xu_books || xu_item.book || {};
      var xu_book_id = xu_book.id || xu_item.xu_book_id || "";
      var xu_title = xu_book.xu_title || "未知图书";
      var xu_cover = xu_book.xu_cover || "./images/books/xu_book_01.svg";
      var xu_link = "./xu_detail.html?id=" + encodeURIComponent(xu_book_id);

      xu_html += '<article class="xu_review_item">' +
        '<a href="' + xu_link + '"><img class="xu_review_cover" src="' + xu_escape(xu_cover) + '" alt="' + xu_escape(xu_title) + '"></a>' +
        '<div class="xu_review_body">' +
          '<h3 class="xu_review_title"><a href="' + xu_link + '">' + xu_escape(xu_title) + "</a></h3>" +
          '<p class="xu_review_meta">' +
            '<span class="xu_stars">' + window.xu_stars(xu_item.xu_rating) + "</span>" +
            '<span>' + xu_escape(xu_item.xu_rating || 0) + " 分</span>" +
            '<span>点赞 ' + xu_escape(xu_item.xu_likes || 0) + "</span>" +
            "<span>" + xu_escape(window.xu_format_date(xu_item.xu_created_at, true)) + "</span>" +
          "</p>" +
          '<p class="xu_review_content">' + xu_escape(xu_item.xu_content) + "</p>" +
          '<button class="xu_btn xu_btn_small" type="button" data-xu-delete-review="' + xu_escape(String(xu_item.id)) + '">删除</button>' +
        "</div>" +
      "</article>";
    });
    xu_el.reviewList.innerHTML = xu_html;
  }

  function xu_load_reviews(xu_force) {
    if (xu_state.reviewLoaded && !xu_force) {
      return;
    }
    xu_el.reviewList.innerHTML = '<p class="xu_profile_loading">正在加载书评…</p>';
    window.xu_get_my_reviews().then(function (xu_res) {
      console.log("[xu_profile] 书评列表返回：", xu_res);
      if (xu_res.code === 0) {
        xu_state.reviews = (xu_res.data && xu_res.data.list) || [];
        xu_state.reviewLoaded = true;
        xu_render_reviews();
        xu_update_counts();
      } else {
        xu_el.reviewList.innerHTML = '<div class="xu_state">' +
          '<img src="./images/xu_empty.svg" alt="加载失败">' +
          '<p class="xu_state_text">' + xu_escape(xu_res.message || "书评加载失败") + "</p>" +
          '<div class="xu_state_actions"><button class="xu_btn" type="button" data-xu-review-retry>重试</button></div>' +
        "</div>";
      }
    }).catch(function (xu_err) {
      console.error("[xu_profile] 书评请求异常：", xu_err);
      xu_el.reviewList.innerHTML = '<p class="xu_profile_loading">网络异常，请稍后重试</p>';
    });
  }

  function xu_bind_review_list() {
    xu_el.reviewList.addEventListener("click", function (xu_event) {
      var xu_delete_btn = xu_closest(xu_event.target, "[data-xu-delete-review]");
      if (xu_delete_btn) {
        xu_event.preventDefault();
        if (!window.confirm("确定要删除这条书评吗？删除后不可恢复。")) {
          return;
        }
        xu_delete_btn.disabled = true;
        window.xu_delete_review(xu_delete_btn.getAttribute("data-xu-delete-review")).then(function (xu_res) {
          console.log("[xu_profile] 删除书评返回：", xu_res);
          if (xu_res.code === 0) {
            window.xu_toast("书评已删除", "success");
            xu_load_reviews(true);
          } else {
            xu_delete_btn.disabled = false;
            window.xu_toast(xu_res.message || "删除失败", "error");
          }
        }).catch(function (xu_err) {
          console.error("[xu_profile] 删除书评异常：", xu_err);
          xu_delete_btn.disabled = false;
          window.xu_toast("网络异常，请稍后重试", "error");
        });
        return;
      }
      if (xu_closest(xu_event.target, "[data-xu-review-retry]")) {
        xu_load_reviews(true);
      }
    });
  }

  /* ---------- 资料编辑 ---------- */
  function xu_bind_profile_form() {
    xu_el.bioInput.addEventListener("input", function () {
      xu_el.bioCount.textContent = xu_el.bioInput.value.length;
      if (xu_el.bioInput.value.length <= 200) {
        xu_set_error(xu_el.bioInput, xu_el.bioError, "");
      }
    });

    xu_el.avatarInput.addEventListener("input", function () {
      var xu_value = xu_el.avatarInput.value.trim();
      xu_el.avatarPreview.src = xu_value || "./images/xu_avatar_default.svg";
      xu_set_error(xu_el.avatarInput, xu_el.avatarError, "");
    });

    xu_el.nickInput.addEventListener("input", function () {
      xu_set_error(xu_el.nickInput, xu_el.nickError, "");
    });

    xu_el.form.addEventListener("submit", function (xu_event) {
      xu_event.preventDefault();

      var xu_nick = xu_el.nickInput.value.trim();
      var xu_bio = xu_el.bioInput.value.trim();
      var xu_avatar = xu_el.avatarInput.value.trim() || "./images/xu_avatar_default.svg";
      var xu_nick_message = "";
      var xu_bio_message = "";

      if (!xu_nick) {
        xu_nick_message = "请输入昵称";
      } else if (xu_nick.length < 2 || xu_nick.length > 20) {
        xu_nick_message = "昵称需为 2-20 个字符";
      }
      if (xu_bio.length > 200) {
        xu_bio_message = "简介不能超过 200 个字符";
      }

      xu_set_error(xu_el.nickInput, xu_el.nickError, xu_nick_message);
      xu_set_error(xu_el.bioInput, xu_el.bioError, xu_bio_message);

      if (xu_nick_message || xu_bio_message) {
        return;
      }

      var xu_btn_text = xu_el.save.textContent;
      xu_set_loading(xu_el.save, true, "保存中…");

      window.xu_update_profile({
        xu_nickname: xu_nick,
        xu_bio: xu_bio,
        xu_avatar: xu_avatar
      }).then(function (xu_res) {
        xu_set_loading(xu_el.save, false, xu_btn_text);
        console.log("[xu_profile] 保存资料返回：", xu_res);

        if (xu_res.code === 0) {
          var xu_session = window.xu_get_session() || {};
          var xu_api_user = (xu_res.data && xu_res.data.user) || {};
          var xu_merged = {};
          var xu_source = xu_session.user || {};
          var xu_key;

          for (xu_key in xu_source) {
            if (Object.prototype.hasOwnProperty.call(xu_source, xu_key)) {
              xu_merged[xu_key] = xu_source[xu_key];
            }
          }
          xu_merged.xu_nickname = xu_nick;
          xu_merged.xu_bio = xu_bio;
          xu_merged.xu_avatar = xu_avatar;
          for (xu_key in xu_api_user) {
            if (Object.prototype.hasOwnProperty.call(xu_api_user, xu_key)) {
              xu_merged[xu_key] = xu_api_user[xu_key];
            }
          }

          xu_session.user = xu_merged;
          window.xu_set_session(xu_session);
          xu_state.user = xu_merged;
          xu_render_user();
          if (window.xu_render_user_area) {
            window.xu_render_user_area();
          }
          window.xu_toast("资料已更新", "success");
        } else {
          window.xu_toast(xu_res.message || "保存失败，请稍后重试", "error");
        }
      }).catch(function (xu_err) {
        console.error("[xu_profile] 保存资料异常：", xu_err);
        xu_set_loading(xu_el.save, false, xu_btn_text);
        window.xu_toast("网络异常，请稍后重试", "error");
      });
    });
  }

  function xu_bind_logout() {
    xu_el.logout.addEventListener("click", function () {
      window.xu_clear_session();
      window.xu_toast("已退出登录", "success");
      window.setTimeout(function () {
        window.location.href = "./index.html";
      }, 500);
    });
  }

  function xu_init() {
    xu_render_user();
    xu_update_counts();
    xu_bind_tabs();
    xu_bind_profile_form();
    xu_bind_fav_list();
    xu_bind_review_list();
    xu_bind_logout();

    xu_el.avatar.addEventListener("error", function () {
      xu_el.avatar.src = "./images/xu_avatar_default.svg";
    });
    xu_el.avatarPreview.addEventListener("error", function () {
      xu_el.avatarPreview.src = "./images/xu_avatar_default.svg";
    });

    xu_load_favorites();
    xu_load_reviews();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", xu_init);
  } else {
    xu_init();
  }
})(window, document);
