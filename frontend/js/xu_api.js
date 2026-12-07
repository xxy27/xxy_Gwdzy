/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 统一接口封装：所有页面只通过本文件访问 xu-api。
 * 返回结构统一为 { code, message, data }，请求与错误均输出到控制台。
 */
(function (window) {
  "use strict";

  var XU_API_BASE = "https://nmactivbehjrgkqwbeox.supabase.co/functions/v1/xu-api";
  var XU_API_KEY = "sb_publishable_M6OWyK-4Y1yPulhftryaEQ_PR6Qkos0";
  var XU_SESSION_KEY = "xu_session";

  /* ---------- 登录态 ---------- */
  function xu_get_session() {
    try {
      var xu_raw = window.localStorage.getItem(XU_SESSION_KEY);
      if (!xu_raw) {
        return null;
      }
      var xu_session = JSON.parse(xu_raw);
      if (!xu_session || !xu_session.access_token) {
        return null;
      }
      return xu_session;
    } catch (xu_err) {
      console.error("[xu_api] 读取登录态失败：", xu_err);
      return null;
    }
  }

  function xu_set_session(xu_session) {
    try {
      window.localStorage.setItem(XU_SESSION_KEY, JSON.stringify(xu_session));
    } catch (xu_err) {
      console.error("[xu_api] 保存登录态失败：", xu_err);
    }
  }

  function xu_clear_session() {
    try {
      window.localStorage.removeItem(XU_SESSION_KEY);
    } catch (xu_err) {
      console.error("[xu_api] 清理登录态失败：", xu_err);
    }
  }

  function xu_get_token() {
    var xu_session = xu_get_session();
    return xu_session ? xu_session.access_token : "";
  }

  function xu_get_user() {
    var xu_session = xu_get_session();
    return xu_session && xu_session.user ? xu_session.user : null;
  }

  function xu_is_admin() {
    var xu_user = xu_get_user();
    if (!xu_user) {
      return false;
    }
    var xu_role = xu_user.xu_role || xu_user.role;
    return xu_role === "admin";
  }

  function xu_in_admin_dir() {
    return window.location.pathname.indexOf("/admin/") >= 0;
  }

  function xu_login_page() {
    return (xu_in_admin_dir() ? "../" : "./") + "xu_login.html";
  }

  function xu_redirect_login() {
    var xu_page = window.location.pathname.split("/").pop() || "index.html";
    if (xu_page === "xu_login.html" || xu_page === "xu_register.html") {
      return;
    }
    var xu_redirect = (xu_in_admin_dir() ? "admin/" : "") + xu_page + window.location.search;
    window.location.href = xu_login_page() + "?redirect=" + encodeURIComponent(xu_redirect);
  }

  /* ---------- 请求 ---------- */
  function xu_build_query(xu_params) {
    if (!xu_params) {
      return "";
    }
    var xu_parts = [];
    Object.keys(xu_params).forEach(function (xu_key) {
      var xu_value = xu_params[xu_key];
      if (xu_value === undefined || xu_value === null || xu_value === "") {
        return;
      }
      xu_parts.push(encodeURIComponent(xu_key) + "=" + encodeURIComponent(xu_value));
    });
    return xu_parts.join("&");
  }

  function xu_request(xu_path, xu_options) {
    var xu_opts = xu_options || {};
    var xu_url = /^https?:\/\//.test(xu_path) ? xu_path : XU_API_BASE + xu_path;
    var xu_token = xu_get_token();
    var xu_headers = {
      apikey: XU_API_KEY,
      Authorization: "Bearer " + (xu_token || XU_API_KEY)
    };

    if (xu_opts.body !== undefined && xu_opts.body !== null) {
      xu_headers["Content-Type"] = "application/json";
    }

    if (xu_opts.headers) {
      Object.keys(xu_opts.headers).forEach(function (xu_key) {
        xu_headers[xu_key] = xu_opts.headers[xu_key];
      });
    }

    var xu_init = {
      method: xu_opts.method || "GET",
      headers: xu_headers
    };

    if (xu_opts.body !== undefined && xu_opts.body !== null) {
      xu_init.body = typeof xu_opts.body === "string" ? xu_opts.body : JSON.stringify(xu_opts.body);
    }

    console.log("[xu_api] 请求：", xu_init.method, xu_url, xu_opts.body || "");

    return window.fetch(xu_url, xu_init)
      .then(function (xu_res) {
        return xu_res.json().catch(function () {
          return { code: xu_res.status, message: "响应解析失败", data: null };
        });
      })
      .then(function (xu_payload) {
        var xu_code = xu_payload && xu_payload.code;
        if (xu_code === 0) {
          console.log("[xu_api] 成功：", xu_url, xu_payload.data);
        } else {
          console.error("[xu_api] 业务错误：", xu_url, xu_payload);
        }
        if (xu_code === 401) {
          xu_clear_session();
          xu_redirect_login();
        }
        return xu_payload || { code: -1, message: "空响应", data: null };
      })
      .catch(function (xu_err) {
        console.error("[xu_api] 网络异常：", xu_url, xu_err);
        return { code: -1, message: "网络开小差了，请稍后重试", data: null };
      });
  }

  function xu_get(xu_path, xu_params) {
    var xu_query = xu_build_query(xu_params);
    return xu_request(xu_path + (xu_query ? "?" + xu_query : ""), { method: "GET" });
  }

  function xu_post(xu_path, xu_body) {
    return xu_request(xu_path, { method: "POST", body: xu_body || {} });
  }

  function xu_put(xu_path, xu_body) {
    return xu_request(xu_path, { method: "PUT", body: xu_body || {} });
  }

  function xu_del(xu_path, xu_body) {
    return xu_request(xu_path, { method: "DELETE", body: xu_body || {} });
  }

  /* ---------- 业务接口 ---------- */
  function xu_get_books(xu_params) {
    return xu_get("/books/list", xu_params);
  }

  function xu_get_book_detail(xu_id) {
    return xu_get("/books/detail", { id: xu_id });
  }

  function xu_search_books(xu_params) {
    return xu_get("/books/search", xu_params);
  }

  function xu_get_categories() {
    return xu_get("/categories/list");
  }

  function xu_get_news(xu_params) {
    return xu_get("/news/list", xu_params);
  }

  function xu_ai_guide(xu_body) {
    return xu_post("/ai/guide", xu_body);
  }

  function xu_ai_recommend(xu_body) {
    return xu_post("/ai/recommend", xu_body);
  }

  function xu_get_favorites(xu_params) {
    return xu_get("/favorites", xu_params);
  }

  function xu_add_favorite(xu_book_id) {
    return xu_post("/favorites", { bookId: xu_book_id, xu_book_id: xu_book_id });
  }

  function xu_remove_favorite(xu_book_id) {
    return xu_del("/favorites/" + encodeURIComponent(xu_book_id));
  }

  function xu_create_review(xu_body) {
    return xu_post("/reviews", xu_body);
  }

  function xu_update_profile(xu_body) {
    return xu_put("/user/profile", xu_body);
  }

  function xu_get_my_reviews() {
    return xu_get("/reviews");
  }

  function xu_delete_review(xu_id) {
    return xu_del("/reviews/" + encodeURIComponent(xu_id));
  }

  var XuApi = {
    base: XU_API_BASE,
    sessionKey: XU_SESSION_KEY,
    request: xu_request,
    get: xu_get,
    post: xu_post,
    put: xu_put,
    del: xu_del,
    getSession: xu_get_session,
    setSession: xu_set_session,
    clearSession: xu_clear_session,
    getToken: xu_get_token,
    getUser: xu_get_user,
    isAdmin: xu_is_admin,
    loginPage: xu_login_page,
    getBooks: xu_get_books,
    getBookDetail: xu_get_book_detail,
    searchBooks: xu_search_books,
    getCategories: xu_get_categories,
    getNews: xu_get_news,
    aiGuide: xu_ai_guide,
    aiRecommend: xu_ai_recommend,
    getFavorites: xu_get_favorites,
    addFavorite: xu_add_favorite,
    removeFavorite: xu_remove_favorite,
    createReview: xu_create_review,
    updateProfile: xu_update_profile,
    getMyReviews: xu_get_my_reviews,
    deleteReview: xu_delete_review
  };

  window.XuApi = XuApi;
  window.xu_request = xu_request;
  window.xu_get = xu_get;
  window.xu_post = xu_post;
  window.xu_put = xu_put;
  window.xu_del = xu_del;
  window.xu_get_token = xu_get_token;
  window.xu_get_session = xu_get_session;
  window.xu_set_session = xu_set_session;
  window.xu_clear_session = xu_clear_session;
  window.xu_get_user = xu_get_user;
  window.xu_is_admin = xu_is_admin;
  window.xu_get_books = xu_get_books;
  window.xu_get_book_detail = xu_get_book_detail;
  window.xu_search_books = xu_search_books;
  window.xu_get_categories = xu_get_categories;
  window.xu_get_news = xu_get_news;
  window.xu_ai_guide = xu_ai_guide;
  window.xu_ai_recommend = xu_ai_recommend;
  window.xu_get_favorites = xu_get_favorites;
  window.xu_add_favorite = xu_add_favorite;
  window.xu_remove_favorite = xu_remove_favorite;
  window.xu_create_review = xu_create_review;
  window.xu_update_profile = xu_update_profile;
  window.xu_get_my_reviews = xu_get_my_reviews;
  window.xu_delete_review = xu_delete_review;
})(window);
