/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

(function () {
  "use strict";

  window.XU = window.XU || {};

  var xu_config = {
    url: "https://nmactivbehjrgkqwbeox.supabase.co",
    anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5tYWN0aXZiZWhqcmdrcXdiZW94Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwMTQ5NjIsImV4cCI6MjExMTU5MDk2Mn0.gve1G5z8a_YdHxNHUtjJbbAbvz41FKfjinhAKcLMh0s",
    apiBase: "https://nmactivbehjrgkqwbeox.supabase.co/functions/v1/xu-api"
  };

  XU.config = xu_config;
  XU.root = window.location.pathname.indexOf("/admin/") !== -1 ? "../" : "./";

  function xu_getToken() {
    return window.localStorage.getItem("xu_token") || "";
  }

  function xu_getUser() {
    try {
      return JSON.parse(window.localStorage.getItem("xu_user") || "null");
    } catch (xu_err) {
      console.error("读取本地用户信息失败：", xu_err);
      return null;
    }
  }

  function xu_saveSession(xu_token, xu_user) {
    window.localStorage.setItem("xu_token", xu_token || "");
    window.localStorage.setItem("xu_user", JSON.stringify(xu_user || null));
  }

  function xu_clearSession() {
    window.localStorage.removeItem("xu_token");
    window.localStorage.removeItem("xu_user");
  }

  function xu_buildQuery(xu_params) {
    if (!xu_params) {
      return "";
    }
    var xu_parts = [];
    Object.keys(xu_params).forEach(function (xu_key) {
      var xu_value = xu_params[xu_key];
      if (xu_value !== undefined && xu_value !== null && xu_value !== "") {
        xu_parts.push(encodeURIComponent(xu_key) + "=" + encodeURIComponent(xu_value));
      }
    });
    return xu_parts.length ? "?" + xu_parts.join("&") : "";
  }

  function xu_redirectToLogin() {
    if (window.location.pathname.indexOf("login.html") !== -1) {
      return;
    }
    var xu_redirect = window.location.pathname + window.location.search;
    window.location.href = XU.root + "login.html?redirect=" + encodeURIComponent(xu_redirect);
  }

  async function xu_request(xu_path, xu_options) {
    var xu_options = xu_options || {};
    var xu_method = xu_options.method || "GET";
    var xu_token = xu_getToken();
    var xu_headers = {
      "apikey": xu_config.anonKey,
      "Authorization": "Bearer " + (xu_token || xu_config.anonKey),
      "Content-Type": "application/json"
    };

    var xu_fetchOptions = {
      method: xu_method,
      headers: xu_headers
    };
    if (xu_options.body !== undefined && xu_method !== "GET") {
      xu_fetchOptions.body = JSON.stringify(xu_options.body);
    }

    console.log("[xu-api] 请求", xu_method, xu_path, xu_options.body || "");

    var xu_response;
    try {
      xu_response = await fetch(xu_config.apiBase + xu_path, xu_fetchOptions);
    } catch (xu_err) {
      console.error("[xu-api] 网络异常：", xu_err);
      var xu_networkError = new Error("网络开小差了，请稍后重试");
      xu_networkError.code = -1;
      throw xu_networkError;
    }

    var xu_text = await xu_response.text();
    var xu_result;
    try {
      xu_result = JSON.parse(xu_text);
    } catch (xu_err) {
      console.error("[xu-api] 响应不是 JSON：", xu_text);
      var xu_parseError = new Error("服务器返回格式异常");
      xu_parseError.code = -2;
      throw xu_parseError;
    }

    console.log("[xu-api] 响应", xu_response.status, xu_result);

    if (xu_result.code === 401) {
      xu_clearSession();
      xu_redirectToLogin();
      var xu_authError = new Error(xu_result.message || "登录已过期，请重新登录");
      xu_authError.code = 401;
      throw xu_authError;
    }

    if (xu_result.code !== 0) {
      var xu_error = new Error(xu_result.message || "请求失败");
      xu_error.code = xu_result.code;
      throw xu_error;
    }

    return xu_result.data;
  }

  XU.api = {
    getToken: xu_getToken,
    getUser: xu_getUser,
    saveSession: xu_saveSession,
    clearSession: xu_clearSession,
    request: xu_request,
    get: function (xu_path, xu_params) {
      return xu_request(xu_path + xu_buildQuery(xu_params), { method: "GET" });
    },
    post: function (xu_path, xu_body) {
      return xu_request(xu_path, { method: "POST", body: xu_body });
    },
    put: function (xu_path, xu_body) {
      return xu_request(xu_path, { method: "PUT", body: xu_body });
    },
    del: function (xu_path) {
      return xu_request(xu_path, { method: "DELETE" });
    }
  };

  console.log("[xu-api] 接口地址：", xu_config.apiBase);
})();
