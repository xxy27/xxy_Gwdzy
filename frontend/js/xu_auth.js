/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

(function () {
  "use strict";

  window.XU = window.XU || {};

  function xu_toLogin() {
    var xu_redirect = window.location.pathname + window.location.search;
    window.location.href = XU.root + "login.html?redirect=" + encodeURIComponent(xu_redirect);
  }

  function xu_applyUser(xu_user) {
    if (!xu_user) {
      return null;
    }
    var xu_token = XU.api.getToken();
    XU.api.saveSession(xu_token, xu_user);
    return xu_user;
  }

  XU.auth = {
    token: function () {
      return XU.api.getToken();
    },
    user: function () {
      return XU.api.getUser();
    },
    isLoggedIn: function () {
      return !!XU.api.getToken();
    },
    isAdmin: function () {
      var xu_user = XU.api.getUser();
      return !!xu_user && xu_user.xu_role === "admin";
    },
    save: function (xu_token, xu_user) {
      XU.api.saveSession(xu_token, xu_user);
    },
    clear: function () {
      XU.api.clearSession();
    },
    login: async function (xu_email, xu_password) {
      var xu_data = await XU.api.post("/auth/login", {
        xu_email: xu_email,
        xu_password: xu_password
      });
      XU.api.saveSession(xu_data.access_token, xu_data.user);
      return xu_data.user;
    },
    register: async function (xu_payload) {
      var xu_data = await XU.api.post("/auth/register", xu_payload);
      XU.api.saveSession(xu_data.access_token, xu_data.user);
      return xu_data.user;
    },
    refresh: async function () {
      if (!XU.api.getToken()) {
        return null;
      }
      try {
        var xu_data = await XU.api.get("/auth/me");
        return xu_applyUser(xu_data.user);
      } catch (xu_err) {
        console.error("刷新登录态失败：", xu_err);
        if (xu_err.code === 401) {
          XU.api.clearSession();
        }
        return null;
      }
    },
    requireLogin: async function () {
      if (!XU.api.getToken()) {
        xu_toLogin();
        return false;
      }
      var xu_user = await XU.auth.refresh();
      if (!xu_user) {
        xu_toLogin();
        return false;
      }
      return true;
    },
    requireAdmin: async function () {
      if (!XU.api.getToken()) {
        xu_toLogin();
        return false;
      }
      var xu_user = await XU.auth.refresh();
      if (!xu_user) {
        xu_toLogin();
        return false;
      }
      if (xu_user.xu_role !== "admin") {
        if (XU.toast) {
          XU.toast("暂无权限访问该页面", "error");
        }
        window.setTimeout(function () {
          window.location.href = XU.root + "index.html";
        }, 800);
        return false;
      }
      return true;
    },
    logout: function () {
      XU.api.clearSession();
      if (XU.toast) {
        XU.toast("已退出登录");
      }
      window.setTimeout(function () {
        window.location.href = XU.root + "index.html";
      }, 300);
    }
  };
})();
