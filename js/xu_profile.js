/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

(function () {
  "use strict";

  function xu_$(xu_id) {
    return document.getElementById(xu_id);
  }

  function xu_reviewItem(xu_review) {
    var xu_book = xu_review.xu_books || {};
    var xu_bookId = xu_book.id ? xu_book.id : "";
    var xu_title = xu_book.xu_title || "未知图书";
    var xu_rating = Number(xu_review.xu_rating || 0).toFixed(1);
    var xu_href = "./detail.html?id=" + encodeURIComponent(xu_bookId);
    return '' +
      '<article class="xu_profile-review xu_anim-up">' +
        '<a href="' + xu_href + '">' +
          '<img class="xu_profile-review__cover" src="' + XU.cover(xu_book.xu_cover) + '" alt="' + XU.escape(xu_title) + '" loading="lazy">' +
        '</a>' +
        '<div class="xu_profile-review__main">' +
          '<div class="xu_profile-review__head">' +
            '<a class="xu_profile-review__title" href="' + xu_href + '">' + XU.escape(xu_title) + '</a>' +
            '<span class="xu_rating">' + XU.icon("star", "xu-icon--fill") + xu_rating + '</span>' +
          '</div>' +
          '<div class="xu_profile-review__meta">' + XU.escape(XU.formatDate(xu_review.xu_created_at)) + '</div>' +
          '<p class="xu_profile-review__content">' + XU.escape(xu_review.xu_content) + '</p>' +
        '</div>' +
      '</article>';
  }

  function xu_renderUser(xu_user) {
    var xu_avatar = xu_$("xuProfileAvatar");
    if (xu_avatar) {
      xu_avatar.src = XU.cover(xu_user.xu_avatar || "./images/xu_avatar_default.svg");
    }
    xu_$("xuProfileName").textContent = xu_user.xu_nickname || "未命名用户";
    xu_$("xuProfileEmail").textContent = xu_user.xu_email || "";
    xu_$("xuProfileBio").textContent = xu_user.xu_bio || "这个人很懒，还没有写简介";

    xu_$("xuInfoNickname").textContent = xu_user.xu_nickname || "—";
    xu_$("xuInfoEmail").textContent = xu_user.xu_email || "—";
    xu_$("xuInfoRole").textContent = xu_user.xu_role === "admin" ? "管理员" : "普通用户";
    xu_$("xuInfoCreated").textContent = XU.formatDate(xu_user.xu_created_at) || "—";
  }

  function xu_initTabs() {
    var xu_menu = xu_$("xuProfileMenu");
    if (!xu_menu) {
      return;
    }
    xu_menu.addEventListener("click", function (xu_event) {
      var xu_button = xu_event.target.closest("button[data-tab]");
      if (!xu_button) {
        return;
      }
      var xu_key = xu_button.getAttribute("data-tab");
      Array.prototype.forEach.call(xu_menu.querySelectorAll("button[data-tab]"), function (xu_item) {
        xu_item.classList.toggle("xu_is-active", xu_item === xu_button);
      });
      Array.prototype.forEach.call(document.querySelectorAll(".xu_profile-panel"), function (xu_panel) {
        xu_panel.classList.toggle("xu_is-active", xu_panel.getAttribute("data-panel") === xu_key);
      });
    });
  }

  async function xu_loadFavorites() {
    var xu_grid = xu_$("xuFavGrid");
    var xu_empty = xu_$("xuFavEmpty");
    var xu_count = xu_$("xuFavCount");
    try {
      var xu_data = await XU.api.get("/user/favorites");
      console.log("[xu-profile] 收藏列表：", xu_data);
      var xu_list = (xu_data && xu_data.list) || [];
      xu_count.textContent = xu_list.length;
      if (!xu_list.length) {
        xu_grid.innerHTML = "";
        xu_grid.classList.add("xu_hidden");
        xu_empty.classList.remove("xu_hidden");
        return;
      }
      xu_grid.classList.remove("xu_hidden");
      xu_empty.classList.add("xu_hidden");
      xu_grid.innerHTML = xu_list.map(function (xu_item) {
        return xu_item.xu_books ? XU.bookCard(xu_item.xu_books) : "";
      }).join("");
    } catch (xu_err) {
      console.error("[xu-profile] 收藏加载失败：", xu_err);
      xu_count.textContent = "—";
      xu_grid.innerHTML = "";
      xu_grid.classList.add("xu_hidden");
      xu_empty.classList.remove("xu_hidden");
      XU.toast(xu_err.message || "收藏加载失败", "error");
    }
  }

  async function xu_loadReviews() {
    var xu_listBox = xu_$("xuReviewList");
    var xu_empty = xu_$("xuReviewEmpty");
    var xu_count = xu_$("xuReviewCount");
    try {
      var xu_data = await XU.api.get("/user/reviews");
      console.log("[xu-profile] 我的书评：", xu_data);
      var xu_list = (xu_data && xu_data.list) || [];
      xu_count.textContent = xu_list.length;
      if (!xu_list.length) {
        xu_listBox.innerHTML = "";
        xu_empty.classList.remove("xu_hidden");
        return;
      }
      xu_empty.classList.add("xu_hidden");
      xu_listBox.innerHTML = xu_list.map(xu_reviewItem).join("");
    } catch (xu_err) {
      console.error("[xu-profile] 书评加载失败：", xu_err);
      xu_count.textContent = "—";
      xu_listBox.innerHTML = "";
      xu_empty.classList.remove("xu_hidden");
      XU.toast(xu_err.message || "书评加载失败", "error");
    }
  }

  async function xu_boot() {
    var xu_ok = await XU.auth.requireLogin();
    if (!xu_ok) {
      return;
    }
    var xu_user = XU.auth.user();
    if (!xu_user) {
      return;
    }
    console.log("[xu-profile] 当前用户：", xu_user);

    xu_renderUser(xu_user);
    xu_initTabs();
    XU.layout.refreshUser();

    xu_$("xuProfileLoading").classList.add("xu_hidden");
    xu_$("xuProfileBody").classList.remove("xu_hidden");

    var xu_logout = xu_$("xuProfileLogout");
    if (xu_logout) {
      xu_logout.addEventListener("click", function () {
        XU.auth.logout();
      });
    }

    await Promise.all([xu_loadFavorites(), xu_loadReviews()]);
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (document.body.getAttribute("data-xu-page") === "profile") {
      xu_boot();
    }
  });
})();
