/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 后台公共脚本：登录守卫、侧栏高亮、顶栏信息、分页、搜索防抖、弹窗、
 * 表单校验、toast 与四个实体的增删改查、仪表盘 ECharts 图表。
 */
(function (window, document) {
  "use strict";

  var xu_admin_page_name = window.location.pathname.split("/").pop() || "index.html";

  /* ==================== 基础工具 ==================== */
  function xu_esc(value) {
    if (window.xu_escape_html) {
      return window.xu_escape_html(value);
    }
    if (value === undefined || value === null) {
      return "";
    }
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function xu_to_number(value, fallback) {
    var xu_num = Number(value);
    return isNaN(xu_num) ? (fallback || 0) : xu_num;
  }

  function xu_fmt_time(value) {
    if (window.xu_format_date) {
      return window.xu_format_date(value, true);
    }
    return value ? String(value).slice(0, 16).replace("T", " ") : "-";
  }

  function xu_fmt_day(value) {
    var xu_text = String(value || "").trim();
    if (!xu_text) {
      return "";
    }
    return /^\d{4}-\d{2}-\d{2}/.test(xu_text) ? xu_text.slice(0, 10) : xu_text;
  }

  function xu_price_text(value) {
    if (value === null || value === undefined || value === "") {
      return "-";
    }
    var xu_num = Number(value);
    return isNaN(xu_num) ? "-" : xu_num.toFixed(2);
  }

  function xu_img_src(value, fallback) {
    var xu_src = String(value || "").trim();
    if (!xu_src) {
      return fallback || "../images/books/xu_book_01.svg";
    }
    if (/^(https?:)?\/\//i.test(xu_src) || /^data:/i.test(xu_src)) {
      return xu_src;
    }
    if (xu_src.indexOf("../") === 0) {
      return xu_src;
    }
    if (xu_src.charAt(0) === "/") {
      return ".." + xu_src;
    }
    return "../" + xu_src.replace(/^\.\//, "");
  }

  function xu_excerpt(text, max) {
    var xu_text = String(text || "").replace(/\s+/g, " ").trim();
    if (!xu_text) {
      return "";
    }
    return xu_text.length > max ? xu_text.slice(0, max) + "…" : xu_text;
  }

  function xu_debounce(fn, wait) {
    var xu_timer = null;
    return function () {
      var xu_args = arguments;
      var xu_context = this;
      window.clearTimeout(xu_timer);
      xu_timer = window.setTimeout(function () {
        fn.apply(xu_context, xu_args);
      }, wait || 300);
    };
  }

  function xu_notify_ok(xu_message) {
    console.log("[xu_admin] " + xu_message);
    if (window.xu_toast) {
      window.xu_toast(xu_message, "success");
    }
  }

  function xu_notify_error(xu_message) {
    console.error("[xu_admin] " + xu_message);
    if (window.xu_toast) {
      window.xu_toast(xu_message, "error");
    }
  }

  /* ==================== 请求封装 ==================== */
  function xu_call(xu_method, xu_path, xu_payload) {
    var xu_promise;
    if (xu_method === "POST") {
      xu_promise = window.xu_post(xu_path, xu_payload || {});
    } else if (xu_method === "PUT") {
      xu_promise = window.xu_put(xu_path, xu_payload || {});
    } else if (xu_method === "DELETE") {
      xu_promise = window.xu_del(xu_path);
    } else {
      xu_promise = window.xu_get(xu_path, xu_payload || {});
    }

    return xu_promise.then(function (xu_res) {
      var xu_result = xu_res || { code: -1, message: "空响应", data: null };
      if (xu_result.code === 0) {
        console.log("[xu_admin] " + xu_method + " " + xu_path + " 成功：", xu_result.data);
      } else {
        console.error("[xu_admin] " + xu_method + " " + xu_path + " 失败：", xu_result);
      }
      return xu_result;
    }, function (xu_err) {
      console.error("[xu_admin] " + xu_method + " " + xu_path + " 异常：", xu_err);
      return { code: -1, message: "请求异常，请稍后重试", data: null };
    });
  }

  /* ==================== 登录守卫 ==================== */
  function xu_render_top_user() {
    var xu_area = document.querySelector("[data-xu-admin-user]");
    if (!xu_area) {
      return;
    }
    var xu_user = window.xu_get_user ? window.xu_get_user() : null;
    if (!xu_user) {
      xu_area.textContent = "未登录";
      return;
    }
    var xu_nick = xu_user.xu_nickname || xu_user.nickname || xu_user.email || "管理员";
    var xu_role = xu_user.xu_role || xu_user.role;
    var xu_role_text = xu_role === "admin" ? "管理员" : "普通用户";
    var xu_role_class = xu_role === "admin" ? "xu_badge_blue" : "xu_badge_gray";
    xu_area.innerHTML = "你好，<strong>" + xu_esc(xu_nick) + "</strong>" +
      '<span class="xu_role_badge ' + xu_role_class + '">' + xu_role_text + "</span>";
  }

  function xu_highlight_side() {
    document.querySelectorAll("[data-xu-nav]").forEach(function (xu_link) {
      var xu_href = (xu_link.getAttribute("href") || "").split("?")[0];
      var xu_file = xu_href.split("/").pop();
      if (xu_file && xu_file === xu_admin_page_name) {
        xu_link.classList.add("is_active");
      }
    });
  }

  function xu_bind_logout() {
    document.querySelectorAll("[data-xu-admin-logout]").forEach(function (xu_link) {
      xu_link.addEventListener("click", function (xu_event) {
        xu_event.preventDefault();
        if (window.xu_clear_session) {
          window.xu_clear_session();
        }
        console.log("[xu_admin] 管理员退出登录");
        if (window.xu_toast) {
          window.xu_toast("已退出登录", "success");
        }
        window.setTimeout(function () {
          window.location.href = "../index.html";
        }, 500);
      });
    });
  }

  function xu_render_forbidden() {
    var xu_content = document.querySelector(".xu_admin_content");
    var xu_user = window.xu_get_user ? window.xu_get_user() : null;
    var xu_name = (xu_user && (xu_user.xu_nickname || xu_user.email)) || "当前账号";
    if (xu_content) {
      xu_content.innerHTML = '' +
        '<section class="xu_admin_card xu_admin_forbidden">' +
          "<h1>无权限访问后台</h1>" +
          "<p>账号「" + xu_esc(xu_name) + "」不是管理员，无法查看后台数据。</p>" +
          '<div class="xu_admin_forbidden_actions">' +
            '<a class="xu_btn xu_btn_primary" href="../index.html">返回前台</a>' +
            '<a class="xu_btn" href="../xu_login.html?redirect=' +
              encodeURIComponent("admin/" + xu_admin_page_name) + '">切换管理员账号</a>' +
          "</div>" +
        "</section>";
    }
    xu_render_top_user();
    xu_highlight_side();
  }

  function xu_guard() {
    var xu_token = window.xu_get_token ? window.xu_get_token() : "";
    if (!xu_token) {
      var xu_redirect = "admin/" + xu_admin_page_name + window.location.search;
      console.log("[xu_admin] 未登录，跳转登录页，redirect=", xu_redirect);
      window.location.replace("../xu_login.html?redirect=" + encodeURIComponent(xu_redirect));
      return false;
    }
    if (!window.xu_is_admin || !window.xu_is_admin()) {
      console.error("[xu_admin] 当前账号不是管理员，拒绝加载后台数据");
      xu_render_forbidden();
      return false;
    }
    return true;
  }

  /* ==================== 分页 ==================== */
  function xu_render_pager(xu_holder, xu_total, xu_page, xu_size, xu_on_change) {
    if (!xu_holder) {
      return;
    }
    var xu_total_num = Math.max(0, Number(xu_total) || 0);
    var xu_size_num = Math.max(1, Number(xu_size) || 10);
    var xu_total_pages = Math.max(1, Math.ceil(xu_total_num / xu_size_num));
    var xu_current = Math.min(xu_total_pages, Math.max(1, Number(xu_page) || 1));

    if (xu_total_num === 0) {
      xu_holder.innerHTML = "";
      return;
    }

    var xu_start = Math.max(1, xu_current - 2);
    var xu_end = Math.min(xu_total_pages, xu_start + 4);
    xu_start = Math.max(1, xu_end - 4);

    var xu_html = '<button type="button" class="xu_admin_pager_btn" data-xu-page="' +
      (xu_current - 1) + '"' + (xu_current <= 1 ? " disabled" : "") + ">上一页</button>";

    for (var xu_i = xu_start; xu_i <= xu_end; xu_i += 1) {
      xu_html += '<button type="button" class="xu_admin_pager_btn' +
        (xu_i === xu_current ? " is_active" : "") + '" data-xu-page="' + xu_i + '">' +
        xu_i + "</button>";
    }

    xu_html += '<button type="button" class="xu_admin_pager_btn" data-xu-page="' +
      (xu_current + 1) + '"' + (xu_current >= xu_total_pages ? " disabled" : "") + ">下一页</button>";
    xu_html += '<span class="xu_admin_pager_info">共 ' + xu_total_num + " 条 / " + xu_total_pages + " 页</span>";

    xu_holder.innerHTML = xu_html;
    xu_holder.querySelectorAll("[data-xu-page]").forEach(function (xu_btn) {
      xu_btn.addEventListener("click", function () {
        if (xu_btn.disabled) {
          return;
        }
        var xu_target = Number(xu_btn.getAttribute("data-xu-page"));
        if (xu_target >= 1 && xu_target <= xu_total_pages && xu_target !== xu_current) {
          xu_on_change(xu_target);
        }
      });
    });
  }

  /* ==================== 弹窗 ==================== */
  function xu_open_modal(xu_modal) {
    if (!xu_modal) {
      return;
    }
    if (xu_modal.xu_close_timer) {
      window.clearTimeout(xu_modal.xu_close_timer);
      xu_modal.xu_close_timer = null;
    }
    xu_modal.hidden = false;
    document.body.classList.add("xu_modal_open");
    window.requestAnimationFrame(function () {
      xu_modal.classList.add("is_open");
    });
  }

  function xu_close_modal(xu_modal) {
    if (!xu_modal || xu_modal.hidden) {
      return;
    }
    xu_modal.classList.remove("is_open");
    document.body.classList.remove("xu_modal_open");
    xu_modal.xu_close_timer = window.setTimeout(function () {
      xu_modal.hidden = true;
      xu_modal.xu_close_timer = null;
    }, 220);
  }

  function xu_setup_modal(xu_modal) {
    if (!xu_modal) {
      return;
    }
    xu_modal.querySelectorAll("[data-xu-modal-close]").forEach(function (xu_el) {
      xu_el.addEventListener("click", function () {
        xu_close_modal(xu_modal);
      });
    });
    document.addEventListener("keydown", function (xu_event) {
      if (xu_event.key === "Escape" || xu_event.keyCode === 27) {
        xu_close_modal(xu_modal);
      }
    });
  }

  function xu_modal_error(xu_modal, xu_message) {
    var xu_box = xu_modal ? xu_modal.querySelector("[data-xu-form-error]") : null;
    if (xu_box) {
      xu_box.textContent = xu_message || "";
    }
  }

  /* ==================== 表单工具 ==================== */
  function xu_field(form, xu_name) {
    return form && form.elements ? form.elements[xu_name] : null;
  }

  function xu_value(form, xu_name) {
    var xu_el = xu_field(form, xu_name);
    return xu_el ? String(xu_el.value || "").trim() : "";
  }

  function xu_set_value(form, xu_name, xu_value_data) {
    var xu_el = xu_field(form, xu_name);
    if (!xu_el) {
      return;
    }
    xu_el.value = xu_value_data === undefined || xu_value_data === null ? "" : String(xu_value_data);
  }

  function xu_read_number(form, xu_name) {
    var xu_raw = xu_value(form, xu_name);
    if (xu_raw === "") {
      return null;
    }
    var xu_num = Number(xu_raw);
    return isNaN(xu_num) ? null : xu_num;
  }

  function xu_validate(form) {
    var xu_missing = [];
    form.querySelectorAll("[required]").forEach(function (xu_el) {
      var xu_text = String(xu_el.value || "").trim();
      if (!xu_text) {
        xu_missing.push(xu_el.getAttribute("data-xu-label") || xu_el.name || "必填项");
        xu_el.classList.add("is_invalid");
      } else {
        xu_el.classList.remove("is_invalid");
      }
    });
    return xu_missing.length ? "请完善必填项：" + xu_missing.join("、") : "";
  }

  function xu_reset_form(form) {
    if (!form) {
      return;
    }
    form.reset();
    form.querySelectorAll(".is_invalid").forEach(function (xu_el) {
      xu_el.classList.remove("is_invalid");
    });
  }

  function xu_fill_category_select(xu_select, xu_list) {
    if (!xu_select) {
      return;
    }
    var xu_options = ['<option value="">请选择分类</option>'];
    (xu_list || []).forEach(function (xu_item) {
      xu_options.push('<option value="' + xu_esc(xu_item.id) + '">' + xu_esc(xu_item.xu_name) + "</option>");
    });
    xu_select.innerHTML = xu_options.join("");
  }

  function xu_set_submit_disabled(form, xu_disabled) {
    var xu_btn = form ? form.querySelector("[data-xu-submit]") : null;
    if (xu_btn) {
      xu_btn.disabled = !!xu_disabled;
    }
  }

  /* ==================== 徽标 ==================== */
  function xu_badge(xu_text, xu_type) {
    return '<span class="xu_badge xu_badge_' + xu_type + '">' + xu_esc(xu_text) + "</span>";
  }

  function xu_book_status_badge(xu_status) {
    return xu_status === "on" ? xu_badge("上架", "green") : xu_badge("下架", "gray");
  }

  function xu_review_status_badge(xu_status) {
    if (xu_status === "published") {
      return xu_badge("已发布", "green");
    }
    if (xu_status === "pending") {
      return xu_badge("待审核", "orange");
    }
    if (xu_status === "hidden") {
      return xu_badge("已隐藏", "gray");
    }
    return xu_badge(xu_status || "未知", "gray");
  }

  function xu_user_status_badge(xu_status) {
    return xu_status === "disabled" ? xu_badge("已禁用", "red") : xu_badge("正常", "green");
  }

  function xu_role_text_badge(xu_role) {
    return xu_role === "admin" ? xu_badge("管理员", "blue") : xu_badge("普通用户", "gray");
  }

  function xu_find_row(xu_rows, xu_id) {
    for (var xu_i = 0; xu_i < xu_rows.length; xu_i += 1) {
      if (String(xu_rows[xu_i].id) === String(xu_id)) {
        return xu_rows[xu_i];
      }
    }
    return null;
  }

  /* ==================== 仪表盘 ==================== */
  function xu_init_dashboard() {
    var xu_charts = {};
    var xu_stat_els = document.querySelectorAll("[data-xu-stat]");
    var xu_top_body = document.querySelector("[data-xu-top-viewed]");
    var xu_refresh = document.querySelector("[data-xu-refresh]");

    function xu_chart_of(xu_key, xu_selector) {
      var xu_el = document.querySelector(xu_selector);
      if (!xu_el) {
        return null;
      }
      if (!window.echarts) {
        console.error("[xu_admin] ECharts 未加载，无法渲染图表：" + xu_key);
        xu_el.innerHTML = '<p class="xu_admin_state">图表库加载失败</p>';
        return null;
      }
      if (!xu_charts[xu_key]) {
        xu_charts[xu_key] = window.echarts.init(xu_el);
      }
      return xu_charts[xu_key];
    }

    function xu_render_cards(xu_cards) {
      xu_stat_els.forEach(function (xu_el) {
        var xu_key = xu_el.getAttribute("data-xu-stat");
        var xu_value_data = xu_cards ? xu_cards[xu_key] : 0;
        xu_el.textContent = String(xu_value_data === undefined || xu_value_data === null ? 0 : xu_value_data);
      });
    }

    function xu_render_top(xu_list) {
      if (!xu_top_body) {
        return;
      }
      var xu_rows = Array.isArray(xu_list) ? xu_list : [];
      if (!xu_rows.length) {
        xu_top_body.innerHTML = '<tr><td colspan="3" class="xu_admin_state">暂无浏览数据</td></tr>';
        return;
      }
      xu_top_body.innerHTML = xu_rows.map(function (xu_item, xu_index) {
        return "<tr>" +
          '<td class="xu_rank_no">' + (xu_index + 1) + "</td>" +
          "<td>" + xu_esc(xu_item.xu_title || "未命名") + "</td>" +
          "<td>" + xu_to_number(xu_item.xu_views, 0) + "</td>" +
        "</tr>";
      }).join("");
    }

    function xu_draw_category(xu_list) {
      var xu_chart = xu_chart_of("category", '[data-xu-chart="category"]');
      if (!xu_chart) {
        return;
      }
      var xu_data = (Array.isArray(xu_list) ? xu_list : []).map(function (xu_item) {
        return { name: xu_item.name || "未分类", value: xu_to_number(xu_item.value, 0) };
      });
      xu_chart.setOption({
        tooltip: { trigger: "item", formatter: "{b}: {c} 本 ({d}%)" },
        legend: { bottom: 0, type: "scroll", textStyle: { fontSize: 11, color: "#666" } },
        color: ["#008025", "#3fbf6b", "#3377bd", "#7fb3e3", "#ff9900", "#f5b942", "#8e6bbf", "#b39ddb", "#c0392b", "#e57373"],
        series: [{
          name: "分类图书数",
          type: "pie",
          radius: ["38%", "62%"],
          center: ["50%", "44%"],
          avoidLabelOverlap: true,
          itemStyle: { borderColor: "#ffffff", borderWidth: 2 },
          label: { formatter: "{b}\n{c}本", fontSize: 11, color: "#555" },
          labelLine: { length: 8, length2: 6 },
          data: xu_data
        }]
      }, true);
    }

    function xu_draw_recent(xu_list) {
      var xu_chart = xu_chart_of("recent", '[data-xu-chart="recent"]');
      if (!xu_chart) {
        return;
      }
      var xu_rows = Array.isArray(xu_list) ? xu_list : [];
      var xu_dates = xu_rows.map(function (xu_item) {
        var xu_date = String(xu_item.date || "");
        return xu_date.length > 5 ? xu_date.slice(5) : xu_date;
      });
      var xu_reviews = xu_rows.map(function (xu_item) {
        return xu_to_number(xu_item.reviews, 0);
      });
      var xu_users = xu_rows.map(function (xu_item) {
        return xu_to_number(xu_item.users, 0);
      });
      xu_chart.setOption({
        tooltip: { trigger: "axis" },
        legend: { top: 0, data: ["新增书评", "新增用户"], textStyle: { color: "#666" } },
        grid: { left: 40, right: 20, top: 44, bottom: 30 },
        xAxis: {
          type: "category",
          boundaryGap: false,
          data: xu_dates,
          axisLine: { lineStyle: { color: "#dddddd" } },
          axisTick: { show: false },
          axisLabel: { color: "#888888" }
        },
        yAxis: {
          type: "value",
          minInterval: 1,
          axisLine: { show: false },
          splitLine: { lineStyle: { color: "#f0f1f3" } },
          axisLabel: { color: "#888888" }
        },
        series: [
          {
            name: "新增书评",
            type: "line",
            smooth: true,
            symbolSize: 6,
            data: xu_reviews,
            itemStyle: { color: "#008025" },
            lineStyle: { width: 2 },
            areaStyle: { color: "rgba(0,128,37,0.08)" }
          },
          {
            name: "新增用户",
            type: "line",
            smooth: true,
            symbolSize: 6,
            data: xu_users,
            itemStyle: { color: "#3377bd" },
            lineStyle: { width: 2 }
          }
        ]
      }, true);
    }

    function xu_draw_rating(xu_list) {
      var xu_chart = xu_chart_of("rating", '[data-xu-chart="rating"]');
      if (!xu_chart) {
        return;
      }
      var xu_rows = Array.isArray(xu_list) ? xu_list : [];
      xu_chart.setOption({
        tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
        grid: { left: 44, right: 20, top: 24, bottom: 34 },
        xAxis: {
          type: "category",
          data: xu_rows.map(function (xu_item) {
            return xu_item.range || "-";
          }),
          axisLine: { lineStyle: { color: "#dddddd" } },
          axisTick: { show: false },
          axisLabel: { color: "#888888" }
        },
        yAxis: {
          type: "value",
          minInterval: 1,
          axisLine: { show: false },
          splitLine: { lineStyle: { color: "#f0f1f3" } },
          axisLabel: { color: "#888888" }
        },
        series: [{
          name: "图书数量",
          type: "bar",
          barWidth: 26,
          itemStyle: { color: "#008025", borderRadius: [3, 3, 0, 0] },
          label: { show: true, position: "top", color: "#666666" },
          data: xu_rows.map(function (xu_item) {
            return xu_to_number(xu_item.count, 0);
          })
        }]
      }, true);
    }

    function xu_load_dashboard() {
      console.log("[xu_admin] 加载仪表盘统计数据");
      xu_stat_els.forEach(function (xu_el) {
        xu_el.textContent = "…";
      });
      xu_call("GET", "/admin/stat/overview").then(function (xu_res) {
        if (xu_res.code !== 0) {
          xu_stat_els.forEach(function (xu_el) {
            xu_el.textContent = "--";
          });
          xu_notify_error(xu_res.message || "统计数据加载失败");
          return;
        }
        var xu_data = xu_res.data || {};
        console.log("[xu_admin] 仪表盘接口数据：", xu_data);
        xu_render_cards(xu_data.cards || {});
        xu_render_top(xu_data.topViewed || []);
        xu_draw_category(xu_data.categoryDist || []);
        xu_draw_recent(xu_data.recent7 || []);
        xu_draw_rating(xu_data.ratingDist || []);
      });
    }

    if (xu_refresh) {
      xu_refresh.addEventListener("click", xu_load_dashboard);
    }
    window.addEventListener("resize", xu_debounce(function () {
      Object.keys(xu_charts).forEach(function (xu_key) {
        if (xu_charts[xu_key]) {
          xu_charts[xu_key].resize();
        }
      });
    }, 120));

    xu_load_dashboard();
  }

  /* ==================== 图书管理 ==================== */
  function xu_init_books() {
    var xu_search = document.querySelector("[data-xu-search]");
    var xu_tbody = document.querySelector("[data-xu-tbody]");
    var xu_pager = document.querySelector("[data-xu-pager]");
    var xu_total = document.querySelector("[data-xu-total]");
    var xu_add_btn = document.querySelector("[data-xu-add]");
    var xu_modal = document.querySelector("[data-xu-modal]");
    var xu_form = xu_modal ? xu_modal.querySelector("[data-xu-form]") : null;
    var xu_title_el = xu_modal ? xu_modal.querySelector("[data-xu-modal-title]") : null;
    var xu_category_select = xu_field(xu_form, "xu_category_id");

    var xu_ui = { page: 1, size: 10, kw: "", rows: [], category_map: {}, edit_id: null };

    xu_setup_modal(xu_modal);

    function xu_load_categories() {
      return xu_call("GET", "/categories/list").then(function (xu_res) {
        if (xu_res.code !== 0) {
          xu_notify_error(xu_res.message || "分类列表加载失败");
          return;
        }
        var xu_data = xu_res.data || {};
        var xu_list = Array.isArray(xu_data.list) ? xu_data.list : [];
        xu_ui.category_map = {};
        xu_list.forEach(function (xu_item) {
          xu_ui.category_map[String(xu_item.id)] = xu_item.xu_name;
        });
        xu_fill_category_select(xu_category_select, xu_list);
      });
    }

    function xu_render_books(xu_list, xu_total_num) {
      if (!xu_tbody) {
        return;
      }
      if (xu_total) {
        xu_total.textContent = "共 " + xu_total_num + " 本";
      }
      if (!xu_list.length) {
        xu_tbody.innerHTML = '<tr><td colspan="8" class="xu_admin_state">暂无符合条件的图书</td></tr>';
        return;
      }
      xu_tbody.innerHTML = xu_list.map(function (xu_book) {
        var xu_category = xu_book.xu_category_name ||
          xu_ui.category_map[String(xu_book.xu_category_id)] || "未分类";
        var xu_rating = xu_book.xu_rating === null || xu_book.xu_rating === undefined ? "-" : xu_book.xu_rating;
        return "<tr>" +
          "<td>" +
            '<img class="xu_table_cover" src="' + xu_esc(xu_img_src(xu_book.xu_cover)) +
              '" alt="' + xu_esc(xu_book.xu_title) + '">' +
          "</td>" +
          "<td><span class=\"xu_table_title\" title=\"" + xu_esc(xu_book.xu_title) + "\">" +
            xu_esc(xu_book.xu_title || "未命名") + "</span></td>" +
          "<td>" + xu_esc(xu_book.xu_author || "-") + "</td>" +
          "<td>" + xu_esc(xu_category) + "</td>" +
          "<td>" + xu_esc(xu_rating) + "</td>" +
          '<td class="xu_price">' + xu_price_text(xu_book.xu_price) + "</td>" +
          "<td>" + xu_book_status_badge(xu_book.xu_status) + "</td>" +
          "<td><div class=\"xu_table_actions\">" +
            '<button type="button" class="xu_btn xu_btn_sm" data-xu-edit="' + xu_esc(xu_book.id) + '">编辑</button>' +
            '<button type="button" class="xu_btn xu_btn_sm xu_btn_danger" data-xu-del="' + xu_esc(xu_book.id) + '">删除</button>' +
          "</div></td>" +
        "</tr>";
      }).join("");

      xu_tbody.querySelectorAll("[data-xu-edit]").forEach(function (xu_btn) {
        xu_btn.addEventListener("click", function () {
          xu_open_edit(xu_btn.getAttribute("data-xu-edit"));
        });
      });
      xu_tbody.querySelectorAll("[data-xu-del]").forEach(function (xu_btn) {
        xu_btn.addEventListener("click", function () {
          xu_delete_book(xu_btn.getAttribute("data-xu-del"));
        });
      });
    }

    function xu_load_books() {
      if (xu_tbody) {
        xu_tbody.innerHTML = '<tr><td colspan="8" class="xu_admin_loading">加载中…</td></tr>';
      }
      xu_call("GET", "/admin/books", { page: xu_ui.page, size: xu_ui.size, kw: xu_ui.kw }).then(function (xu_res) {
        if (xu_res.code !== 0) {
          if (xu_tbody) {
            xu_tbody.innerHTML = '<tr><td colspan="8" class="xu_admin_state">加载失败，请稍后重试</td></tr>';
          }
          xu_notify_error(xu_res.message || "图书列表加载失败");
          return;
        }
        var xu_data = xu_res.data || {};
        var xu_list = Array.isArray(xu_data.list) ? xu_data.list : [];
        var xu_total_num = xu_to_number(xu_data.total, xu_list.length);
        xu_ui.rows = xu_list;
        xu_ui.page = xu_to_number(xu_data.page, xu_ui.page);
        xu_ui.size = xu_to_number(xu_data.size, xu_ui.size);
        xu_render_books(xu_list, xu_total_num);
        xu_render_pager(xu_pager, xu_total_num, xu_ui.page, xu_ui.size, function (xu_target) {
          xu_ui.page = xu_target;
          xu_load_books();
        });
      });
    }

    function xu_open_new() {
      if (!xu_form) {
        return;
      }
      xu_reset_form(xu_form);
      xu_modal_error(xu_modal, "");
      xu_ui.edit_id = null;
      if (xu_title_el) {
        xu_title_el.textContent = "新增图书";
      }
      xu_open_modal(xu_modal);
    }

    function xu_open_edit(xu_id) {
      var xu_book = xu_find_row(xu_ui.rows, xu_id);
      if (!xu_form || !xu_book) {
        xu_notify_error("未找到该图书数据");
        return;
      }
      xu_reset_form(xu_form);
      xu_modal_error(xu_modal, "");
      xu_ui.edit_id = xu_book.id;
      if (xu_title_el) {
        xu_title_el.textContent = "编辑图书";
      }
      xu_set_value(xu_form, "xu_title", xu_book.xu_title);
      xu_set_value(xu_form, "xu_subtitle", xu_book.xu_subtitle);
      xu_set_value(xu_form, "xu_author", xu_book.xu_author);
      xu_set_value(xu_form, "xu_publisher", xu_book.xu_publisher);
      xu_set_value(xu_form, "xu_publish_date", xu_fmt_day(xu_book.xu_publish_date));
      xu_set_value(xu_form, "xu_isbn", xu_book.xu_isbn);
      xu_set_value(xu_form, "xu_category_id", xu_book.xu_category_id);
      xu_set_value(xu_form, "xu_cover", xu_book.xu_cover);
      xu_set_value(xu_form, "xu_rating", xu_book.xu_rating);
      xu_set_value(xu_form, "xu_rating_count", xu_book.xu_rating_count);
      xu_set_value(xu_form, "xu_price", xu_book.xu_price);
      xu_set_value(xu_form, "xu_summary", xu_book.xu_summary);
      xu_set_value(xu_form, "xu_detail", xu_book.xu_detail);
      xu_set_value(xu_form, "xu_tags", Array.isArray(xu_book.xu_tags) ? xu_book.xu_tags.join(",") : xu_book.xu_tags);
      xu_set_value(xu_form, "xu_status", xu_book.xu_status || "on");
      xu_open_modal(xu_modal);
    }

    function xu_submit_book(xu_event) {
      xu_event.preventDefault();
      if (!xu_form) {
        return;
      }
      var xu_error = xu_validate(xu_form);
      if (xu_error) {
        xu_modal_error(xu_modal, xu_error);
        return;
      }
      xu_modal_error(xu_modal, "");

      var xu_tags_raw = xu_value(xu_form, "xu_tags");
      var xu_tags = xu_tags_raw
        ? xu_tags_raw.split(/[,，]/).map(function (xu_item) { return xu_item.trim(); }).filter(Boolean)
        : [];

      var xu_body = {
        xu_title: xu_value(xu_form, "xu_title"),
        xu_subtitle: xu_value(xu_form, "xu_subtitle"),
        xu_author: xu_value(xu_form, "xu_author"),
        xu_publisher: xu_value(xu_form, "xu_publisher"),
        xu_publish_date: xu_value(xu_form, "xu_publish_date") || null,
        xu_isbn: xu_value(xu_form, "xu_isbn") || null,
        xu_cover: xu_value(xu_form, "xu_cover"),
        xu_category_id: xu_value(xu_form, "xu_category_id") || null,
        xu_rating: xu_to_number(xu_read_number(xu_form, "xu_rating"), 0),
        xu_rating_count: xu_to_number(xu_read_number(xu_form, "xu_rating_count"), 0),
        xu_price: xu_read_number(xu_form, "xu_price"),
        xu_summary: xu_value(xu_form, "xu_summary"),
        xu_detail: xu_value(xu_form, "xu_detail"),
        xu_tags: xu_tags,
        xu_status: xu_value(xu_form, "xu_status") || "on"
      };

      var xu_is_edit = xu_ui.edit_id !== null && xu_ui.edit_id !== undefined;
      var xu_method = xu_is_edit ? "PUT" : "POST";
      var xu_path = xu_is_edit ? "/admin/books/" + encodeURIComponent(xu_ui.edit_id) : "/admin/books";

      xu_set_submit_disabled(xu_form, true);
      xu_call(xu_method, xu_path, xu_body).then(function (xu_res) {
        xu_set_submit_disabled(xu_form, false);
        if (xu_res.code !== 0) {
          xu_notify_error(xu_res.message || "图书保存失败");
          return;
        }
        xu_notify_ok(xu_is_edit ? "图书已更新" : "图书已新增");
        xu_close_modal(xu_modal);
        xu_load_books();
      });
    }

    function xu_delete_book(xu_id) {
      var xu_book = xu_find_row(xu_ui.rows, xu_id);
      var xu_name = xu_book ? xu_book.xu_title : "该图书";
      if (!window.confirm("确定删除《" + xu_name + "》吗？删除后不可恢复。")) {
        return;
      }
      xu_call("DELETE", "/admin/books/" + encodeURIComponent(xu_id)).then(function (xu_res) {
        if (xu_res.code !== 0) {
          xu_notify_error(xu_res.message || "删除失败");
          return;
        }
        xu_notify_ok("图书已删除");
        if (xu_ui.rows.length === 1 && xu_ui.page > 1) {
          xu_ui.page -= 1;
        }
        xu_load_books();
      });
    }

    if (xu_search) {
      var xu_search_run = xu_debounce(function () {
        xu_ui.kw = String(xu_search.value || "").trim();
        xu_ui.page = 1;
        xu_load_books();
      }, 300);
      xu_search.addEventListener("input", xu_search_run);
    }
    if (xu_add_btn) {
      xu_add_btn.addEventListener("click", xu_open_new);
    }
    if (xu_form) {
      xu_form.addEventListener("submit", xu_submit_book);
    }

    xu_load_categories().then(xu_load_books);
  }

  /* ==================== 分类管理 ==================== */
  function xu_init_categories() {
    var xu_search = document.querySelector("[data-xu-search]");
    var xu_tbody = document.querySelector("[data-xu-tbody]");
    var xu_pager = document.querySelector("[data-xu-pager]");
    var xu_total = document.querySelector("[data-xu-total]");
    var xu_add_btn = document.querySelector("[data-xu-add]");
    var xu_modal = document.querySelector("[data-xu-modal]");
    var xu_form = xu_modal ? xu_modal.querySelector("[data-xu-form]") : null;
    var xu_title_el = xu_modal ? xu_modal.querySelector("[data-xu-modal-title]") : null;

    var xu_ui = { page: 1, size: 10, kw: "", rows: [], edit_id: null };

    xu_setup_modal(xu_modal);

    function xu_render_categories(xu_list, xu_total_num) {
      if (!xu_tbody) {
        return;
      }
      if (xu_total) {
        xu_total.textContent = "共 " + xu_total_num + " 个分类";
      }
      if (!xu_list.length) {
        xu_tbody.innerHTML = '<tr><td colspan="6" class="xu_admin_state">暂无符合条件的分类</td></tr>';
        return;
      }
      xu_tbody.innerHTML = xu_list.map(function (xu_item) {
        return "<tr>" +
          "<td>" + xu_esc(xu_item.xu_name || "-") + "</td>" +
          "<td>" + xu_esc(xu_item.xu_slug || "-") + "</td>" +
          '<td><span class="xu_cell_ellipsis" title="' + xu_esc(xu_item.xu_desc) + '">' +
            xu_esc(xu_item.xu_desc || "—") + "</span></td>" +
          "<td>" + xu_esc(xu_item.xu_sort === undefined || xu_item.xu_sort === null ? "-" : xu_item.xu_sort) + "</td>" +
          "<td>" + xu_to_number(xu_item.xu_book_count, 0) + "</td>" +
          "<td><div class=\"xu_table_actions\">" +
            '<button type="button" class="xu_btn xu_btn_sm" data-xu-edit="' + xu_esc(xu_item.id) + '">编辑</button>' +
            '<button type="button" class="xu_btn xu_btn_sm xu_btn_danger" data-xu-del="' + xu_esc(xu_item.id) + '">删除</button>' +
          "</div></td>" +
        "</tr>";
      }).join("");

      xu_tbody.querySelectorAll("[data-xu-edit]").forEach(function (xu_btn) {
        xu_btn.addEventListener("click", function () {
          xu_open_edit(xu_btn.getAttribute("data-xu-edit"));
        });
      });
      xu_tbody.querySelectorAll("[data-xu-del]").forEach(function (xu_btn) {
        xu_btn.addEventListener("click", function () {
          xu_delete_category(xu_btn.getAttribute("data-xu-del"));
        });
      });
    }

    function xu_load_categories() {
      if (xu_tbody) {
        xu_tbody.innerHTML = '<tr><td colspan="6" class="xu_admin_loading">加载中…</td></tr>';
      }
      xu_call("GET", "/admin/categories", { page: xu_ui.page, size: xu_ui.size, kw: xu_ui.kw }).then(function (xu_res) {
        if (xu_res.code !== 0) {
          if (xu_tbody) {
            xu_tbody.innerHTML = '<tr><td colspan="6" class="xu_admin_state">加载失败，请稍后重试</td></tr>';
          }
          xu_notify_error(xu_res.message || "分类列表加载失败");
          return;
        }
        var xu_data = xu_res.data || {};
        var xu_list = Array.isArray(xu_data.list) ? xu_data.list : [];
        var xu_total_num = xu_to_number(xu_data.total, xu_list.length);
        xu_ui.rows = xu_list;
        xu_ui.page = xu_to_number(xu_data.page, xu_ui.page);
        xu_ui.size = xu_to_number(xu_data.size, xu_ui.size);
        xu_render_categories(xu_list, xu_total_num);
        xu_render_pager(xu_pager, xu_total_num, xu_ui.page, xu_ui.size, function (xu_target) {
          xu_ui.page = xu_target;
          xu_load_categories();
        });
      });
    }

    function xu_open_new() {
      if (!xu_form) {
        return;
      }
      xu_reset_form(xu_form);
      xu_modal_error(xu_modal, "");
      xu_ui.edit_id = null;
      if (xu_title_el) {
        xu_title_el.textContent = "新增分类";
      }
      xu_open_modal(xu_modal);
    }

    function xu_open_edit(xu_id) {
      var xu_item = xu_find_row(xu_ui.rows, xu_id);
      if (!xu_form || !xu_item) {
        xu_notify_error("未找到该分类数据");
        return;
      }
      xu_reset_form(xu_form);
      xu_modal_error(xu_modal, "");
      xu_ui.edit_id = xu_item.id;
      if (xu_title_el) {
        xu_title_el.textContent = "编辑分类";
      }
      xu_set_value(xu_form, "xu_name", xu_item.xu_name);
      xu_set_value(xu_form, "xu_slug", xu_item.xu_slug);
      xu_set_value(xu_form, "xu_desc", xu_item.xu_desc);
      xu_set_value(xu_form, "xu_sort", xu_item.xu_sort);
      xu_open_modal(xu_modal);
    }

    function xu_submit_category(xu_event) {
      xu_event.preventDefault();
      if (!xu_form) {
        return;
      }
      var xu_error = xu_validate(xu_form);
      if (xu_error) {
        xu_modal_error(xu_modal, xu_error);
        return;
      }
      xu_modal_error(xu_modal, "");

      var xu_body = {
        xu_name: xu_value(xu_form, "xu_name"),
        xu_slug: xu_value(xu_form, "xu_slug"),
        xu_desc: xu_value(xu_form, "xu_desc"),
        xu_sort: xu_to_number(xu_read_number(xu_form, "xu_sort"), 0)
      };

      var xu_is_edit = xu_ui.edit_id !== null && xu_ui.edit_id !== undefined;
      var xu_method = xu_is_edit ? "PUT" : "POST";
      var xu_path = xu_is_edit ? "/admin/categories/" + encodeURIComponent(xu_ui.edit_id) : "/admin/categories";

      xu_set_submit_disabled(xu_form, true);
      xu_call(xu_method, xu_path, xu_body).then(function (xu_res) {
        xu_set_submit_disabled(xu_form, false);
        if (xu_res.code !== 0) {
          xu_notify_error(xu_res.message || "分类保存失败");
          return;
        }
        xu_notify_ok(xu_is_edit ? "分类已更新" : "分类已新增");
        xu_close_modal(xu_modal);
        xu_load_categories();
      });
    }

    function xu_delete_category(xu_id) {
      var xu_item = xu_find_row(xu_ui.rows, xu_id);
      var xu_name = xu_item ? xu_item.xu_name : "该分类";
      if (!window.confirm("确定删除分类「" + xu_name + "」吗？删除后不可恢复。")) {
        return;
      }
      xu_call("DELETE", "/admin/categories/" + encodeURIComponent(xu_id)).then(function (xu_res) {
        if (xu_res.code !== 0) {
          xu_notify_error(xu_res.message || "删除失败");
          return;
        }
        xu_notify_ok("分类已删除");
        if (xu_ui.rows.length === 1 && xu_ui.page > 1) {
          xu_ui.page -= 1;
        }
        xu_load_categories();
      });
    }

    if (xu_search) {
      var xu_search_run = xu_debounce(function () {
        xu_ui.kw = String(xu_search.value || "").trim();
        xu_ui.page = 1;
        xu_load_categories();
      }, 300);
      xu_search.addEventListener("input", xu_search_run);
    }
    if (xu_add_btn) {
      xu_add_btn.addEventListener("click", xu_open_new);
    }
    if (xu_form) {
      xu_form.addEventListener("submit", xu_submit_category);
    }

    xu_load_categories();
  }

  /* ==================== 书评管理 ==================== */
  function xu_init_reviews() {
    var xu_search = document.querySelector("[data-xu-search]");
    var xu_status_filter = document.querySelector("[data-xu-filter-status]");
    var xu_tbody = document.querySelector("[data-xu-tbody]");
    var xu_pager = document.querySelector("[data-xu-pager]");
    var xu_total = document.querySelector("[data-xu-total]");
    var xu_add_btn = document.querySelector("[data-xu-add]");
    var xu_modal = document.querySelector("[data-xu-modal]");
    var xu_form = xu_modal ? xu_modal.querySelector("[data-xu-form]") : null;
    var xu_title_el = xu_modal ? xu_modal.querySelector("[data-xu-modal-title]") : null;
    var xu_book_select = xu_field(xu_form, "xu_book_id");
    var xu_user_select = xu_field(xu_form, "xu_user_id");

    var xu_ui = { page: 1, size: 10, kw: "", status: "", rows: [], edit_id: null };

    xu_setup_modal(xu_modal);

    function xu_render_reviews(xu_list, xu_total_num) {
      if (!xu_tbody) {
        return;
      }
      if (xu_total) {
        xu_total.textContent = "共 " + xu_total_num + " 条书评";
      }
      if (!xu_list.length) {
        xu_tbody.innerHTML = '<tr><td colspan="8" class="xu_admin_state">暂无符合条件的书评</td></tr>';
        return;
      }
      xu_tbody.innerHTML = xu_list.map(function (xu_item) {
        return "<tr>" +
          "<td><span class=\"xu_table_title\" title=\"" + xu_esc(xu_item.xu_book_title) + "\">" +
            xu_esc(xu_item.xu_book_title || "未知图书") + "</span></td>" +
          "<td>" + xu_esc(xu_item.xu_nickname || "匿名用户") + "</td>" +
          "<td>" + xu_esc(xu_item.xu_rating === null || xu_item.xu_rating === undefined ? "-" : xu_item.xu_rating) + "</td>" +
          '<td><span class="xu_cell_ellipsis" title="' + xu_esc(xu_item.xu_content) + '">' +
            xu_esc(xu_excerpt(xu_item.xu_content, 40)) + "</span></td>" +
          "<td>" + xu_to_number(xu_item.xu_likes, 0) + "</td>" +
          "<td>" + xu_review_status_badge(xu_item.xu_status) + "</td>" +
          "<td>" + xu_esc(xu_fmt_time(xu_item.xu_created_at || xu_item.created_at)) + "</td>" +
          "<td><div class=\"xu_table_actions\">" +
            '<button type="button" class="xu_btn xu_btn_sm" data-xu-edit="' + xu_esc(xu_item.id) + '">编辑</button>' +
            '<button type="button" class="xu_btn xu_btn_sm xu_btn_danger" data-xu-del="' + xu_esc(xu_item.id) + '">删除</button>' +
          "</div></td>" +
        "</tr>";
      }).join("");

      xu_tbody.querySelectorAll("[data-xu-edit]").forEach(function (xu_btn) {
        xu_btn.addEventListener("click", function () {
          xu_open_edit(xu_btn.getAttribute("data-xu-edit"));
        });
      });
      xu_tbody.querySelectorAll("[data-xu-del]").forEach(function (xu_btn) {
        xu_btn.addEventListener("click", function () {
          xu_delete_review(xu_btn.getAttribute("data-xu-del"));
        });
      });
    }

    function xu_load_reviews() {
      if (xu_tbody) {
        xu_tbody.innerHTML = '<tr><td colspan="8" class="xu_admin_loading">加载中…</td></tr>';
      }
      xu_call("GET", "/admin/reviews", {
        page: xu_ui.page,
        size: xu_ui.size,
        kw: xu_ui.kw,
        status: xu_ui.status
      }).then(function (xu_res) {
        if (xu_res.code !== 0) {
          if (xu_tbody) {
            xu_tbody.innerHTML = '<tr><td colspan="8" class="xu_admin_state">加载失败，请稍后重试</td></tr>';
          }
          xu_notify_error(xu_res.message || "书评列表加载失败");
          return;
        }
        var xu_data = xu_res.data || {};
        var xu_list = Array.isArray(xu_data.list) ? xu_data.list : [];
        var xu_total_num = xu_to_number(xu_data.total, xu_list.length);
        xu_ui.rows = xu_list;
        xu_ui.page = xu_to_number(xu_data.page, xu_ui.page);
        xu_ui.size = xu_to_number(xu_data.size, xu_ui.size);
        xu_render_reviews(xu_list, xu_total_num);
        xu_render_pager(xu_pager, xu_total_num, xu_ui.page, xu_ui.size, function (xu_target) {
          xu_ui.page = xu_target;
          xu_load_reviews();
        });
      });
    }

    function xu_fill_review_options() {
      if (xu_book_select) {
        xu_book_select.innerHTML = '<option value="">加载中…</option>';
        xu_book_select.disabled = true;
      }
      if (xu_user_select) {
        xu_user_select.innerHTML = '<option value="">加载中…</option>';
        xu_user_select.disabled = true;
      }
      return xu_call("GET", "/admin/books", { page: 1, size: 50 }).then(function (xu_res) {
        var xu_books = xu_res.code === 0 && xu_res.data && Array.isArray(xu_res.data.list) ? xu_res.data.list : [];
        if (xu_book_select) {
          var xu_book_html = ['<option value="">请选择图书</option>'];
          xu_books.forEach(function (xu_book) {
            xu_book_html.push('<option value="' + xu_esc(xu_book.id) + '">' +
              xu_esc(xu_book.xu_title || ("#" + xu_book.id)) + "</option>");
          });
          xu_book_select.innerHTML = xu_book_html.join("");
          xu_book_select.disabled = false;
        }
        return xu_call("GET", "/admin/users", { page: 1, size: 50 });
      }).then(function (xu_res) {
        var xu_users = xu_res.code === 0 && xu_res.data && Array.isArray(xu_res.data.list) ? xu_res.data.list : [];
        if (xu_user_select) {
          var xu_user_html = ['<option value="">请选择用户</option>'];
          xu_users.forEach(function (xu_user) {
            xu_user_html.push('<option value="' + xu_esc(xu_user.id) + '">' +
              xu_esc(xu_user.xu_nickname || xu_user.xu_email || ("#" + xu_user.id)) + "</option>");
          });
          xu_user_select.innerHTML = xu_user_html.join("");
          xu_user_select.disabled = false;
        }
      });
    }

    function xu_open_new() {
      if (!xu_form) {
        return;
      }
      xu_reset_form(xu_form);
      xu_modal_error(xu_modal, "");
      xu_ui.edit_id = null;
      if (xu_title_el) {
        xu_title_el.textContent = "新增书评";
      }
      xu_set_value(xu_form, "xu_likes", 0);
      xu_open_modal(xu_modal);
      xu_fill_review_options();
    }

    function xu_open_edit(xu_id) {
      var xu_item = xu_find_row(xu_ui.rows, xu_id);
      if (!xu_form || !xu_item) {
        xu_notify_error("未找到该书评数据");
        return;
      }
      xu_reset_form(xu_form);
      xu_modal_error(xu_modal, "");
      xu_ui.edit_id = xu_item.id;
      if (xu_title_el) {
        xu_title_el.textContent = "编辑书评";
      }
      if (xu_book_select) {
        xu_book_select.innerHTML = '<option value="' + xu_esc(xu_item.xu_book_id) + '">' +
          xu_esc(xu_item.xu_book_title || ("#" + xu_item.xu_book_id)) + "</option>";
        xu_book_select.value = xu_item.xu_book_id === undefined || xu_item.xu_book_id === null ? "" : String(xu_item.xu_book_id);
        xu_book_select.disabled = true;
      }
      if (xu_user_select) {
        xu_user_select.innerHTML = '<option value="' + xu_esc(xu_item.xu_user_id) + '">' +
          xu_esc(xu_item.xu_nickname || ("#" + xu_item.xu_user_id)) + "</option>";
        xu_user_select.value = xu_item.xu_user_id === undefined || xu_item.xu_user_id === null ? "" : String(xu_item.xu_user_id);
        xu_user_select.disabled = true;
      }
      xu_set_value(xu_form, "xu_rating", xu_item.xu_rating);
      xu_set_value(xu_form, "xu_likes", xu_item.xu_likes);
      xu_set_value(xu_form, "xu_content", xu_item.xu_content);
      xu_set_value(xu_form, "xu_status", xu_item.xu_status || "published");
      xu_open_modal(xu_modal);
    }

    function xu_submit_review(xu_event) {
      xu_event.preventDefault();
      if (!xu_form) {
        return;
      }
      var xu_error = xu_validate(xu_form);
      if (xu_error) {
        xu_modal_error(xu_modal, xu_error);
        return;
      }
      xu_modal_error(xu_modal, "");

      var xu_is_edit = xu_ui.edit_id !== null && xu_ui.edit_id !== undefined;
      var xu_body = {
        xu_book_id: xu_value(xu_form, "xu_book_id") || null,
        xu_user_id: xu_value(xu_form, "xu_user_id") || null,
        xu_rating: xu_to_number(xu_read_number(xu_form, "xu_rating"), 0),
        xu_content: xu_value(xu_form, "xu_content"),
        xu_likes: xu_to_number(xu_read_number(xu_form, "xu_likes"), 0),
        xu_status: xu_value(xu_form, "xu_status") || "published"
      };

      var xu_method = xu_is_edit ? "PUT" : "POST";
      var xu_path = xu_is_edit ? "/admin/reviews/" + encodeURIComponent(xu_ui.edit_id) : "/admin/reviews";

      xu_set_submit_disabled(xu_form, true);
      xu_call(xu_method, xu_path, xu_body).then(function (xu_res) {
        xu_set_submit_disabled(xu_form, false);
        if (xu_res.code !== 0) {
          xu_notify_error(xu_res.message || "书评保存失败");
          return;
        }
        xu_notify_ok(xu_is_edit ? "书评已更新" : "书评已新增");
        xu_close_modal(xu_modal);
        if (!xu_is_edit) {
          xu_ui.page = 1;
        }
        xu_load_reviews();
      });
    }

    function xu_delete_review(xu_id) {
      var xu_item = xu_find_row(xu_ui.rows, xu_id);
      var xu_book = xu_item ? (xu_item.xu_book_title || "该图书") : "该图书";
      if (!window.confirm("确定删除《" + xu_book + "》的这条书评吗？")) {
        return;
      }
      xu_call("DELETE", "/admin/reviews/" + encodeURIComponent(xu_id)).then(function (xu_res) {
        if (xu_res.code !== 0) {
          xu_notify_error(xu_res.message || "删除失败");
          return;
        }
        xu_notify_ok("书评已删除");
        if (xu_ui.rows.length === 1 && xu_ui.page > 1) {
          xu_ui.page -= 1;
        }
        xu_load_reviews();
      });
    }

    if (xu_search) {
      var xu_search_run = xu_debounce(function () {
        xu_ui.kw = String(xu_search.value || "").trim();
        xu_ui.page = 1;
        xu_load_reviews();
      }, 300);
      xu_search.addEventListener("input", xu_search_run);
    }
    if (xu_status_filter) {
      xu_status_filter.addEventListener("change", function () {
        xu_ui.status = xu_status_filter.value;
        xu_ui.page = 1;
        xu_load_reviews();
      });
    }
    if (xu_add_btn) {
      xu_add_btn.addEventListener("click", xu_open_new);
    }
    if (xu_form) {
      xu_form.addEventListener("submit", xu_submit_review);
    }

    xu_load_reviews();
  }

  /* ==================== 用户管理 ==================== */
  function xu_init_users() {
    var xu_search = document.querySelector("[data-xu-search]");
    var xu_status_filter = document.querySelector("[data-xu-filter-status]");
    var xu_tbody = document.querySelector("[data-xu-tbody]");
    var xu_pager = document.querySelector("[data-xu-pager]");
    var xu_total = document.querySelector("[data-xu-total]");
    var xu_add_btn = document.querySelector("[data-xu-add]");
    var xu_modal = document.querySelector("[data-xu-modal]");
    var xu_form = xu_modal ? xu_modal.querySelector("[data-xu-form]") : null;
    var xu_title_el = xu_modal ? xu_modal.querySelector("[data-xu-modal-title]") : null;

    var xu_ui = { page: 1, size: 10, kw: "", status: "", rows: [], edit_id: null };

    xu_setup_modal(xu_modal);

    function xu_render_users(xu_list, xu_total_num) {
      if (!xu_tbody) {
        return;
      }
      if (xu_total) {
        xu_total.textContent = "共 " + xu_total_num + " 位用户";
      }
      if (!xu_list.length) {
        xu_tbody.innerHTML = '<tr><td colspan="7" class="xu_admin_state">暂无符合条件的用户</td></tr>';
        return;
      }
      xu_tbody.innerHTML = xu_list.map(function (xu_item) {
        var xu_nick = xu_item.xu_nickname || xu_item.nickname || "未命名";
        return "<tr>" +
          "<td>" +
            '<img class="xu_table_avatar" src="' +
              xu_esc(xu_img_src(xu_item.xu_avatar, "../images/xu_avatar_default.svg")) +
              '" alt="' + xu_esc(xu_nick) + '">' +
          "</td>" +
          "<td>" + xu_esc(xu_nick) + "</td>" +
          "<td>" + xu_esc(xu_item.xu_email || "-") + "</td>" +
          "<td>" + xu_role_text_badge(xu_item.xu_role) + "</td>" +
          "<td>" + xu_user_status_badge(xu_item.xu_status) + "</td>" +
          "<td>" + xu_esc(xu_fmt_time(xu_item.xu_created_at || xu_item.created_at)) + "</td>" +
          "<td><div class=\"xu_table_actions\">" +
            '<button type="button" class="xu_btn xu_btn_sm" data-xu-edit="' + xu_esc(xu_item.id) + '">编辑</button>' +
            '<button type="button" class="xu_btn xu_btn_sm xu_btn_danger" data-xu-del="' + xu_esc(xu_item.id) + '">删除</button>' +
          "</div></td>" +
        "</tr>";
      }).join("");

      xu_tbody.querySelectorAll("[data-xu-edit]").forEach(function (xu_btn) {
        xu_btn.addEventListener("click", function () {
          xu_open_edit(xu_btn.getAttribute("data-xu-edit"));
        });
      });
      xu_tbody.querySelectorAll("[data-xu-del]").forEach(function (xu_btn) {
        xu_btn.addEventListener("click", function () {
          xu_delete_user(xu_btn.getAttribute("data-xu-del"));
        });
      });
    }

    function xu_load_users() {
      if (xu_tbody) {
        xu_tbody.innerHTML = '<tr><td colspan="7" class="xu_admin_loading">加载中…</td></tr>';
      }
      xu_call("GET", "/admin/users", {
        page: xu_ui.page,
        size: xu_ui.size,
        kw: xu_ui.kw,
        status: xu_ui.status
      }).then(function (xu_res) {
        if (xu_res.code !== 0) {
          if (xu_tbody) {
            xu_tbody.innerHTML = '<tr><td colspan="7" class="xu_admin_state">加载失败，请稍后重试</td></tr>';
          }
          xu_notify_error(xu_res.message || "用户列表加载失败");
          return;
        }
        var xu_data = xu_res.data || {};
        var xu_list = Array.isArray(xu_data.list) ? xu_data.list : [];
        var xu_total_num = xu_to_number(xu_data.total, xu_list.length);
        xu_ui.rows = xu_list;
        xu_ui.page = xu_to_number(xu_data.page, xu_ui.page);
        xu_ui.size = xu_to_number(xu_data.size, xu_ui.size);
        xu_render_users(xu_list, xu_total_num);
        xu_render_pager(xu_pager, xu_total_num, xu_ui.page, xu_ui.size, function (xu_target) {
          xu_ui.page = xu_target;
          xu_load_users();
        });
      });
    }

    function xu_open_new() {
      if (!xu_form) {
        return;
      }
      xu_reset_form(xu_form);
      xu_modal_error(xu_modal, "");
      xu_ui.edit_id = null;
      if (xu_title_el) {
        xu_title_el.textContent = "新增用户";
      }
      xu_open_modal(xu_modal);
    }

    function xu_open_edit(xu_id) {
      var xu_item = xu_find_row(xu_ui.rows, xu_id);
      if (!xu_form || !xu_item) {
        xu_notify_error("未找到该用户数据");
        return;
      }
      xu_reset_form(xu_form);
      xu_modal_error(xu_modal, "");
      xu_ui.edit_id = xu_item.id;
      if (xu_title_el) {
        xu_title_el.textContent = "编辑用户";
      }
      xu_set_value(xu_form, "xu_nickname", xu_item.xu_nickname || xu_item.nickname);
      xu_set_value(xu_form, "xu_email", xu_item.xu_email);
      xu_set_value(xu_form, "xu_avatar", xu_item.xu_avatar);
      xu_set_value(xu_form, "xu_bio", xu_item.xu_bio);
      xu_set_value(xu_form, "xu_role", xu_item.xu_role || "user");
      xu_set_value(xu_form, "xu_status", xu_item.xu_status || "active");
      xu_open_modal(xu_modal);
    }

    function xu_submit_user(xu_event) {
      xu_event.preventDefault();
      if (!xu_form) {
        return;
      }
      var xu_error = xu_validate(xu_form);
      if (xu_error) {
        xu_modal_error(xu_modal, xu_error);
        return;
      }
      xu_modal_error(xu_modal, "");

      var xu_body = {
        xu_nickname: xu_value(xu_form, "xu_nickname"),
        xu_email: xu_value(xu_form, "xu_email"),
        xu_avatar: xu_value(xu_form, "xu_avatar") || "./images/xu_avatar_default.svg",
        xu_bio: xu_value(xu_form, "xu_bio"),
        xu_role: xu_value(xu_form, "xu_role") || "user",
        xu_status: xu_value(xu_form, "xu_status") || "active"
      };

      var xu_is_edit = xu_ui.edit_id !== null && xu_ui.edit_id !== undefined;
      var xu_method = xu_is_edit ? "PUT" : "POST";
      var xu_path = xu_is_edit ? "/admin/users/" + encodeURIComponent(xu_ui.edit_id) : "/admin/users";

      xu_set_submit_disabled(xu_form, true);
      xu_call(xu_method, xu_path, xu_body).then(function (xu_res) {
        xu_set_submit_disabled(xu_form, false);
        if (xu_res.code !== 0) {
          xu_notify_error(xu_res.message || "用户保存失败");
          return;
        }
        xu_notify_ok(xu_is_edit ? "用户已更新" : "用户已新增");
        xu_close_modal(xu_modal);
        xu_load_users();
      });
    }

    function xu_delete_user(xu_id) {
      var xu_item = xu_find_row(xu_ui.rows, xu_id);
      var xu_current = window.xu_get_user ? window.xu_get_user() : null;
      var xu_same_id = xu_current && String(xu_current.id) === String(xu_id);
      var xu_same_email = xu_current && xu_item && xu_current.xu_email && xu_current.xu_email === xu_item.xu_email;
      if (xu_same_id || xu_same_email) {
        xu_notify_error("不能删除当前登录的管理员账号");
        return;
      }
      var xu_nick = xu_item ? (xu_item.xu_nickname || xu_item.xu_email) : "该用户";
      if (!window.confirm("确定删除用户「" + xu_nick + "」吗？删除后不可恢复。")) {
        return;
      }
      xu_call("DELETE", "/admin/users/" + encodeURIComponent(xu_id)).then(function (xu_res) {
        if (xu_res.code !== 0) {
          xu_notify_error(xu_res.message || "删除失败");
          return;
        }
        xu_notify_ok("用户已删除");
        if (xu_ui.rows.length === 1 && xu_ui.page > 1) {
          xu_ui.page -= 1;
        }
        xu_load_users();
      });
    }

    if (xu_search) {
      var xu_search_run = xu_debounce(function () {
        xu_ui.kw = String(xu_search.value || "").trim();
        xu_ui.page = 1;
        xu_load_users();
      }, 300);
      xu_search.addEventListener("input", xu_search_run);
    }
    if (xu_status_filter) {
      xu_status_filter.addEventListener("change", function () {
        xu_ui.status = xu_status_filter.value;
        xu_ui.page = 1;
        xu_load_users();
      });
    }
    if (xu_add_btn) {
      xu_add_btn.addEventListener("click", xu_open_new);
    }
    if (xu_form) {
      xu_form.addEventListener("submit", xu_submit_user);
    }

    xu_load_users();
  }

  /* ==================== 启动 ==================== */
  function xu_admin_boot() {
    if (!xu_guard()) {
      return;
    }
    xu_render_top_user();
    xu_bind_logout();
    xu_highlight_side();

    var xu_page_el = document.querySelector("[data-xu-page]");
    var xu_page = xu_page_el ? xu_page_el.getAttribute("data-xu-page") : "";
    console.log("[xu_admin] 初始化后台页面：", xu_page);
    if (xu_page === "dashboard") {
      xu_init_dashboard();
    } else if (xu_page === "books") {
      xu_init_books();
    } else if (xu_page === "categories") {
      xu_init_categories();
    } else if (xu_page === "reviews") {
      xu_init_reviews();
    } else if (xu_page === "users") {
      xu_init_users();
    } else {
      console.error("[xu_admin] 未识别的后台页面标识：", xu_page);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", xu_admin_boot);
  } else {
    xu_admin_boot();
  }
})(window, document);
