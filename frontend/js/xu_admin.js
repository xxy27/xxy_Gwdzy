/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/
(function () {
  "use strict";

  window.XU = window.XU || {};

  var xu_pageKey = document.body.getAttribute("data-xu-admin") || "dashboard";
  var xu_root = XU.root || "./";

  var XU_MENU = [
    { key: "dashboard", label: "仪表盘", icon: "chart", href: "index.html" },
    { key: "books", label: "图书管理", icon: "book", href: "books.html" },
    { key: "categories", label: "分类管理", icon: "category", href: "categories.html" },
    { key: "reviews", label: "书评管理", icon: "comment", href: "reviews.html" },
    { key: "users", label: "用户管理", icon: "user", href: "users.html" }
  ];
  var XU_TITLES = {
    dashboard: "仪表盘",
    books: "图书管理",
    categories: "分类管理",
    reviews: "书评管理",
    users: "用户管理"
  };

  XU.admin = { _refresh: null };

  /* ==================== 通用工具 ==================== */

  function xuEsc(value) {
    return XU.escape(value);
  }

  function xuNum(value, fallback) {
    var number = Number(value);
    return isNaN(number) ? (fallback || 0) : number;
  }

  function xuDateTime(value) {
    if (!value) {
      return "";
    }
    return String(value).slice(0, 16).replace("T", " ");
  }

  function xuRenderIconSlots() {
    document.querySelectorAll("[data-xu-icon]").forEach(function (el) {
      el.innerHTML = XU.icon(el.getAttribute("data-xu-icon"));
    });
  }

  function xuLoadingRow(cols, text) {
    return '<tr><td class="xu_admin-table__empty" colspan="' + cols + '">' +
      '<div class="xu_loading"><span class="xu_spinner"></span>' + (text || "加载中…") + '</div></td></tr>';
  }

  function xuEmptyRow(cols, text) {
    return '<tr><td class="xu_admin-table__empty" colspan="' + cols + '">' +
      '<div class="xu_empty"><img src="' + xu_root + 'images/xu_empty.svg" alt="暂无数据">' +
      '<p>' + xuEsc(text || "暂无数据") + '</p></div></td></tr>';
  }

  function xuHandleError(xu_err) {
    console.error("[admin] " + xu_pageKey + " 操作失败：", xu_err);
    XU.toast((xu_err && xu_err.message) || "操作失败，请稍后重试", "error");
  }

  function xuSetCount(el, text) {
    if (el) {
      el.textContent = text;
    }
  }

  /* ==================== 状态徽章 ==================== */

  function xuBookStatusBadge(status) {
    return status === "on"
      ? '<span class="xu_admin-badge xu_admin-badge--green">上架</span>'
      : '<span class="xu_admin-badge xu_admin-badge--gray">下架</span>';
  }

  function xuReviewStatusBadge(status) {
    var map = {
      published: ["已发布", "green"],
      pending: ["待审核", "orange"],
      hidden: ["已隐藏", "red"]
    };
    var item = map[status] || ["未知", "gray"];
    return '<span class="xu_admin-badge xu_admin-badge--' + item[1] + '">' + item[0] + '</span>';
  }

  function xuRoleBadge(role) {
    return role === "admin"
      ? '<span class="xu_admin-badge xu_admin-badge--blue">管理员</span>'
      : '<span class="xu_admin-badge xu_admin-badge--gray">普通用户</span>';
  }

  function xuUserStatusBadge(status) {
    return status === "disabled"
      ? '<span class="xu_admin-badge xu_admin-badge--red">已禁用</span>'
      : '<span class="xu_admin-badge xu_admin-badge--green">正常</span>';
  }

  /* ==================== 侧栏 / 顶部栏 ==================== */

  function xuMountSidebar() {
    var side = document.getElementById("xuAdminSide");
    if (!side) {
      return;
    }
    var links = XU_MENU.map(function (item) {
      return '<a href="' + item.href + '"' + (item.key === xu_pageKey ? ' class="xu_is-active"' : "") + '>' +
        XU.icon(item.icon) + '<span>' + item.label + '</span></a>';
    }).join("");
    side.innerHTML =
      '<a class="xu_admin__brand" href="index.html">' +
      '<img src="' + xu_root + 'images/xu_logo.svg" alt="豆瓣读书">' +
      '<span>豆瓣读书</span>' +
      '</a>' +
      '<div class="xu_admin__side-label">后台管理</div>' +
      '<nav class="xu_admin__nav">' + links + '</nav>' +
      '<div class="xu_admin__side-foot">' +
      '<a href="' + xu_root + 'index.html">' + XU.icon("arrow-left") + '<span>返回前台</span></a>' +
      '<button type="button" id="xuAdminLogout">' + XU.icon("logout") + '<span>退出登录</span></button>' +
      '</div>';
    var logout = document.getElementById("xuAdminLogout");
    if (logout) {
      logout.addEventListener("click", function () {
        XU.auth.logout();
      });
    }
  }

  function xuMountTopbar() {
    var crumb = document.getElementById("xuAdminCrumb");
    if (crumb) {
      crumb.innerHTML = '<a href="index.html">后台管理</a><span>/</span><strong>' +
        xuEsc(XU_TITLES[xu_pageKey] || "后台") + '</strong>';
    }
    var user = XU.auth.user();
    var name = document.getElementById("xuAdminName");
    var avatar = document.getElementById("xuAdminAvatar");
    if (name) {
      name.textContent = user && user.xu_nickname ? user.xu_nickname : "管理员";
    }
    if (avatar && user && user.xu_avatar) {
      avatar.src = XU.cover(user.xu_avatar);
    }
    var refresh = document.getElementById("xuAdminRefresh");
    if (refresh) {
      refresh.addEventListener("click", xuRefresh);
    }
  }

  function xuRefresh() {
    var fn = XU.admin._refresh;
    if (typeof fn !== "function") {
      return;
    }
    var btn = document.getElementById("xuAdminRefresh");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "刷新中…";
    }
    Promise.resolve(fn()).catch(function () { }).then(function () {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "刷新";
      }
    });
  }

  /* ==================== 弹窗与表单 ==================== */

  function xuBindModalClose(mask) {
    if (!mask) {
      return;
    }
    mask.addEventListener("click", function (event) {
      if (event.target === mask || event.target.closest("[data-xu-close]")) {
        mask.classList.remove("xu_is-open");
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        mask.classList.remove("xu_is-open");
      }
    });
  }

  function xuOpenModal(id) {
    var mask = document.getElementById(id);
    if (mask) {
      mask.classList.add("xu_is-open");
    }
  }

  function xuCloseModal(id) {
    var mask = document.getElementById(id);
    if (mask) {
      mask.classList.remove("xu_is-open");
    }
  }

  function xuClearErrors(form) {
    form.querySelectorAll(".xu_field__error").forEach(function (el) {
      el.textContent = "";
    });
    form.querySelectorAll(".xu_is-error").forEach(function (el) {
      el.classList.remove("xu_is-error");
    });
  }

  function xuSetFieldError(form, field, message) {
    var name = field.getAttribute("name");
    var box = name ? form.querySelector('[data-error="' + name + '"]') : null;
    if (box) {
      box.textContent = message || "";
    }
    if (message) {
      field.classList.add("xu_is-error");
    } else {
      field.classList.remove("xu_is-error");
    }
  }

  function xuValidate(form) {
    var valid = true;
    form.querySelectorAll("input,select,textarea").forEach(function (field) {
      if (!field.getAttribute("name")) {
        return;
      }
      var value = (field.value || "").trim();
      var message = "";
      if (field.hasAttribute("data-required") && !value) {
        message = "请填写" + (field.getAttribute("data-label") || "该项");
      } else if (value && field.type === "number") {
        var number = Number(value);
        var min = field.getAttribute("data-min");
        var max = field.getAttribute("data-max");
        if (isNaN(number)) {
          message = "请输入有效数字";
        } else if (min !== null && number < Number(min)) {
          message = "不能小于 " + min;
        } else if (max !== null && number > Number(max)) {
          message = "不能大于 " + max;
        }
      }
      xuSetFieldError(form, field, message);
      if (message) {
        valid = false;
      }
    });
    if (!valid) {
      var first = form.querySelector(".xu_is-error");
      if (first) {
        first.focus();
      }
    }
    return valid;
  }

  function xuFormPayload(form) {
    var data = {};
    form.querySelectorAll("[name]").forEach(function (field) {
      if (field.disabled) {
        return;
      }
      var name = field.getAttribute("name");
      var raw = (field.value || "").trim();
      if (field.getAttribute("data-tags") === "true") {
        data[name] = raw ? raw.split(/[,，\s]+/).filter(Boolean) : [];
        return;
      }
      if (field.getAttribute("data-number") === "true") {
        data[name] = raw === "" ? null : Number(raw);
        return;
      }
      if (field.type === "number") {
        if (raw !== "") {
          data[name] = Number(raw);
        }
        return;
      }
      if (raw === "" && (field.type === "date" || field.getAttribute("data-null") === "true")) {
        data[name] = null;
        return;
      }
      data[name] = raw;
    });
    return data;
  }

  function xuFillForm(form, data) {
    form.querySelectorAll("[name]").forEach(function (field) {
      var name = field.getAttribute("name");
      var value = data ? data[name] : "";
      if (field.getAttribute("data-tags") === "true") {
        value = Array.isArray(value) ? value.join(", ") : (value || "");
      } else if (field.type === "date") {
        value = value ? String(value).slice(0, 10) : "";
      } else if (value === undefined || value === null) {
        value = "";
      }
      field.value = value;
    });
  }

  function xuConfirm(title, message, okText) {
    return new Promise(function (resolve) {
      var mask = document.createElement("div");
      mask.className = "xu_modal-mask xu_is-open";
      mask.innerHTML =
        '<div class="xu_modal" style="width:420px">' +
        '<div class="xu_modal__head">' +
        '<div class="xu_modal__title">' + xuEsc(title) + '</div>' +
        '<button type="button" class="xu_modal__close" data-act="cancel" aria-label="关闭">×</button>' +
        '</div>' +
        '<div class="xu_modal__body"><p class="xu_admin-confirm__text">' + xuEsc(message) + '</p></div>' +
        '<div class="xu_modal__foot">' +
        '<button type="button" class="xu_btn xu_btn--ghost" data-act="cancel">取消</button>' +
        '<button type="button" class="xu_btn xu_btn--danger" data-act="ok">' + xuEsc(okText || "确认删除") + '</button>' +
        '</div>' +
        '</div>';
      document.body.appendChild(mask);
      function done(result) {
        mask.remove();
        resolve(result);
      }
      mask.addEventListener("click", function (event) {
        var act = event.target.getAttribute("data-act");
        if (act === "ok") {
          done(true);
        } else if (act === "cancel" || event.target === mask) {
          done(false);
        }
      });
    });
  }

  /* ==================== 仪表盘 ==================== */

  var xu_charts = {};

  function xuChartEmpty(id, text) {
    var dom = document.getElementById(id);
    if (!dom) {
      return;
    }
    var instance = window.echarts ? window.echarts.getInstanceByDom(dom) : null;
    if (instance) {
      instance.dispose();
    }
    delete xu_charts[id];
    dom.classList.add("xu_chart--empty");
    dom.innerHTML = '<div class="xu_chart-empty"><img src="' + xu_root + 'images/xu_empty.svg" alt="暂无数据">' +
      '<div>' + xuEsc(text || "暂无数据") + '</div></div>';
  }

  function xuChartPrepare(id) {
    var dom = document.getElementById(id);
    if (!dom) {
      return null;
    }
    dom.classList.remove("xu_chart--empty");
    dom.innerHTML = "";
    if (!window.echarts) {
      dom.innerHTML = '<div class="xu_chart-empty">图表组件加载失败</div>';
      return null;
    }
    var instance = window.echarts.getInstanceByDom(dom);
    if (!instance) {
      instance = window.echarts.init(dom);
    }
    xu_charts[id] = instance;
    return instance;
  }

  function xuRenderRecentChart(rows) {
    if (!rows || !rows.length) {
      xuChartEmpty("xuChartRecent", "近 7 天暂无新增数据");
      return;
    }
    var hasData = rows.some(function (row) {
      return Number(row.reviews) > 0 || Number(row.users) > 0;
    });
    if (!hasData) {
      xuChartEmpty("xuChartRecent", "近 7 天暂无新增数据");
      return;
    }
    var chart = xuChartPrepare("xuChartRecent");
    if (!chart) {
      return;
    }
    chart.setOption({
      color: ["#2e7d5b", "#e07b39"],
      tooltip: { trigger: "axis" },
      legend: { data: ["新增书评", "新增用户"], right: 0, top: 0, textStyle: { color: "#666" } },
      grid: { left: 8, right: 16, top: 38, bottom: 6, containLabel: true },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: rows.map(function (row) { return row.date; }),
        axisLine: { lineStyle: { color: "#dddddd" } },
        axisTick: { show: false },
        axisLabel: { color: "#999999" }
      },
      yAxis: {
        type: "value",
        minInterval: 1,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: "#f0f0f0" } },
        axisLabel: { color: "#999999" }
      },
      series: [
        {
          name: "新增书评",
          type: "line",
          smooth: true,
          symbolSize: 7,
          data: rows.map(function (row) { return Number(row.reviews) || 0; }),
          areaStyle: { opacity: .12 }
        },
        {
          name: "新增用户",
          type: "line",
          smooth: true,
          symbolSize: 7,
          data: rows.map(function (row) { return Number(row.users) || 0; }),
          areaStyle: { opacity: .08 }
        }
      ]
    }, true);
  }

  function xuRenderCategoryChart(rows) {
    if (!rows || !rows.length) {
      xuChartEmpty("xuChartCategory", "暂无分类图书数据");
      return;
    }
    var chart = xuChartPrepare("xuChartCategory");
    if (!chart) {
      return;
    }
    chart.setOption({
      color: ["#2e7d5b", "#4a9c76", "#e07b39", "#8fbfa8", "#c9a227", "#6b8fbf", "#b06ab3", "#7a8b99"],
      tooltip: { trigger: "item", formatter: "{b}：{c} 本（{d}%）" },
      legend: {
        type: "scroll",
        orient: "vertical",
        right: 0,
        top: "middle",
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { color: "#666", fontSize: 12 }
      },
      series: [{
        type: "pie",
        radius: ["42%", "68%"],
        center: ["38%", "50%"],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: "#ffffff", borderWidth: 2 },
        label: { show: false },
        emphasis: { label: { show: true, fontWeight: 600, formatter: "{b}\n{c} 本" } },
        data: rows.map(function (row) {
          return { name: row.name, value: Number(row.value) || 0 };
        })
      }]
    }, true);
  }

  function xuRenderRatingChart(rows) {
    if (!rows || !rows.length) {
      xuChartEmpty("xuChartRating", "暂无评分数据");
      return;
    }
    var hasData = rows.some(function (row) { return Number(row.count) > 0; });
    if (!hasData) {
      xuChartEmpty("xuChartRating", "暂无评分数据");
      return;
    }
    var chart = xuChartPrepare("xuChartRating");
    if (!chart) {
      return;
    }
    chart.setOption({
      color: ["#2e7d5b"],
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
      grid: { left: 8, right: 16, top: 24, bottom: 6, containLabel: true },
      xAxis: {
        type: "category",
        data: rows.map(function (row) { return row.range; }),
        axisLine: { lineStyle: { color: "#dddddd" } },
        axisTick: { show: false },
        axisLabel: { color: "#999999" }
      },
      yAxis: {
        type: "value",
        minInterval: 1,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: "#f0f0f0" } },
        axisLabel: { color: "#999999" }
      },
      series: [{
        name: "图书数量",
        type: "bar",
        barWidth: "46%",
        itemStyle: { borderRadius: [4, 4, 0, 0] },
        data: rows.map(function (row) { return Number(row.count) || 0; })
      }]
    }, true);
  }

  function xuRenderTopViewed(rows) {
    var tbody = document.getElementById("xuTopViewedBody");
    if (!tbody) {
      return;
    }
    if (!rows || !rows.length) {
      tbody.innerHTML = xuEmptyRow(3, "暂无浏览数据");
      return;
    }
    tbody.innerHTML = rows.map(function (row, index) {
      return '<tr>' +
        '<td>' + (index + 1) + '</td>' +
        '<td><div class="xu_admin-cell-title">' + xuEsc(row.xu_title) + '</div></td>' +
        '<td>' + xuNum(row.xu_views).toLocaleString() + '</td>' +
        '</tr>';
    }).join("");
  }

  async function xuLoadDashboard() {
    var cards = { books: "-", categories: "-", users: "-", reviews: "-" };
    document.querySelectorAll("[data-card]").forEach(function (el) {
      el.textContent = cards[el.getAttribute("data-card")] || "-";
    });
    try {
      var data = await XU.api.get("/admin/stat/overview");
      console.log("[admin] 仪表盘统计：", data);
      var cardData = data.cards || {};
      document.querySelectorAll("[data-card]").forEach(function (el) {
        var key = el.getAttribute("data-card");
        el.textContent = xuNum(cardData[key]).toLocaleString();
      });
      xuRenderRecentChart(data.recent7 || []);
      xuRenderCategoryChart(data.categoryDist || []);
      xuRenderRatingChart(data.ratingDist || []);
      xuRenderTopViewed(data.topViewed || []);
    } catch (xu_err) {
      console.error("[admin] 仪表盘加载失败：", xu_err);
      xuChartEmpty("xuChartRecent", "统计数据加载失败");
      xuChartEmpty("xuChartCategory", "统计数据加载失败");
      xuChartEmpty("xuChartRating", "统计数据加载失败");
      xuRenderTopViewed([]);
      XU.toast((xu_err && xu_err.message) || "统计数据加载失败", "error");
    }
  }

  window.addEventListener("resize", function () {
    Object.keys(xu_charts).forEach(function (key) {
      if (xu_charts[key]) {
        xu_charts[key].resize();
      }
    });
  });

  function xuDashboardInit() {
    XU.admin._refresh = xuLoadDashboard;
    xuLoadDashboard();
  }

  /* ==================== 图书管理 ==================== */

  var xuBooksState = { page: 1, size: 8, kw: "", categoryId: "", list: [], total: 0 };
  var xuCategoryOptionsPromise = null;

  function xuFillCategoryOptions(select, list, placeholder) {
    if (!select) {
      return;
    }
    var current = select.value;
    var html = '<option value="">' + xuEsc(placeholder) + '</option>';
    html += (list || []).map(function (item) {
      return '<option value="' + xuEsc(item.id) + '">' + xuEsc(item.xu_name) + '</option>';
    }).join("");
    select.innerHTML = html;
    if (current) {
      select.value = current;
    }
  }

  async function xuLoadBookCategories() {
    if (xuCategoryOptionsPromise) {
      return xuCategoryOptionsPromise;
    }
    xuCategoryOptionsPromise = (async function () {
      try {
        var data = await XU.api.get("/categories/list");
        console.log("[admin] 分类选项：", data);
        var list = data.list || [];
        xuFillCategoryOptions(document.getElementById("xuBooksCategory"), list, "全部分类");
        xuFillCategoryOptions(document.getElementById("xuBookCategory"), list, "请选择分类");
      } catch (xu_err) {
        xuCategoryOptionsPromise = null;
        console.error("[admin] 分类选项加载失败：", xu_err);
      }
    })();
    return xuCategoryOptionsPromise;
  }

  async function xuLoadBooks() {
    var tbody = document.getElementById("xuBooksBody");
    var count = document.getElementById("xuBooksCount");
    if (!tbody) {
      return;
    }
    tbody.innerHTML = xuLoadingRow(9);
    xuSetCount(count, "加载中…");
    try {
      var response;
      if (xuBooksState.categoryId) {
        response = await XU.api.get("/admin/books", { page: 1, size: 50, kw: xuBooksState.kw });
        var filtered = (response.list || []).filter(function (book) {
          return String(book.xu_category_id) === String(xuBooksState.categoryId);
        });
        xuBooksState.total = filtered.length;
        var maxPage = Math.max(1, Math.ceil(filtered.length / xuBooksState.size));
        if (xuBooksState.page > maxPage) {
          xuBooksState.page = maxPage;
        }
        var start = (xuBooksState.page - 1) * xuBooksState.size;
        xuBooksState.list = filtered.slice(start, start + xuBooksState.size);
      } else {
        response = await XU.api.get("/admin/books", {
          page: xuBooksState.page,
          size: xuBooksState.size,
          kw: xuBooksState.kw
        });
        xuBooksState.total = xuNum(response.total);
        xuBooksState.list = response.list || [];
      }
      console.log("[admin] 图书列表：", response);
      xuRenderBooks();
    } catch (xu_err) {
      tbody.innerHTML = xuEmptyRow(9, "图书加载失败，请重试");
      xuSetCount(count, "");
      xuHandleError(xu_err);
    }
  }

  function xuRenderBooks() {
    var tbody = document.getElementById("xuBooksBody");
    var count = document.getElementById("xuBooksCount");
    var pager = document.getElementById("xuBooksPager");
    if (!tbody) {
      return;
    }
    if (!xuBooksState.list.length) {
      tbody.innerHTML = xuEmptyRow(9, "暂无符合条件的图书");
    } else {
      tbody.innerHTML = xuBooksState.list.map(function (book) {
        return '<tr>' +
          '<td><img class="xu_admin-thumb" src="' + XU.cover(book.xu_cover) + '" alt="' + xuEsc(book.xu_title) + '"></td>' +
          '<td>' +
          '<div class="xu_admin-cell-title">' + xuEsc(book.xu_title) + '</div>' +
          '<div class="xu_admin-cell-sub">' + xuEsc(book.xu_subtitle || "—") + '</div>' +
          '</td>' +
          '<td class="xu_admin-nowrap">' + xuEsc(book.xu_author) + '</td>' +
          '<td class="xu_admin-nowrap">' + xuEsc(book.xu_category_name || "未分类") + '</td>' +
          '<td><span class="xu_rating">' + XU.icon("star", "xu-icon--fill") +
          xuNum(book.xu_rating).toFixed(1) + '</span></td>' +
          '<td class="xu_admin-nowrap">' + XU.money(book.xu_price) + '</td>' +
          '<td>' + xuNum(book.xu_views).toLocaleString() + '</td>' +
          '<td>' + xuBookStatusBadge(book.xu_status) + '</td>' +
          '<td><div class="xu_admin-actions">' +
          '<button type="button" class="xu_admin-linkbtn" data-act="edit" data-id="' + xuEsc(book.id) + '">编辑</button>' +
          '<button type="button" class="xu_admin-linkbtn xu_admin-linkbtn--danger" data-act="del" data-id="' + xuEsc(book.id) + '">删除</button>' +
          '</div></td>' +
          '</tr>';
      }).join("");
    }
    xuSetCount(count, "共 " + xuBooksState.total + " 本图书");
    XU.layout.renderPager(pager, xuBooksState.total, xuBooksState.page, xuBooksState.size, function (page) {
      xuBooksState.page = page;
      xuLoadBooks();
    });
  }

  function xuOpenBookForm(book) {
    var form = document.getElementById("xuBookForm");
    var title = document.getElementById("xuBookModalTitle");
    if (!form) {
      return;
    }
    form.reset();
    xuClearErrors(form);
    form.setAttribute("data-id", book ? book.id : "");
    if (title) {
      title.textContent = book ? "编辑图书" : "新增图书";
    }
    var data = book || {
      xu_cover: "./images/books/xu_book_01.svg",
      xu_rating: 0,
      xu_rating_count: 0,
      xu_status: "on",
      xu_tags: []
    };
    var category = document.getElementById("xuBookCategory");
    if (category && category.options.length <= 1) {
      xuLoadBookCategories().then(function () {
        xuFillForm(form, data);
      });
    } else {
      xuFillForm(form, data);
    }
    xuOpenModal("xuBookModal");
  }

  async function xuSubmitBook(event) {
    event.preventDefault();
    var form = event.currentTarget;
    if (!xuValidate(form)) {
      XU.toast("请先完善表单必填项", "error");
      return;
    }
    var id = form.getAttribute("data-id");
    var payload = xuFormPayload(form);
    var submit = form.querySelector('[type="submit"]');
    if (submit) {
      submit.disabled = true;
    }
    try {
      if (id) {
        await XU.api.put("/admin/books/" + id, payload);
        XU.toast("保存成功", "success");
      } else {
        await XU.api.post("/admin/books", payload);
        XU.toast("新增成功", "success");
        xuBooksState.page = 1;
      }
      xuCloseModal("xuBookModal");
      xuLoadBooks();
    } catch (xu_err) {
      xuHandleError(xu_err);
    } finally {
      if (submit) {
        submit.disabled = false;
      }
    }
  }

  function xuFindById(list, id) {
    for (var i = 0; i < list.length; i += 1) {
      if (String(list[i].id) === String(id)) {
        return list[i];
      }
    }
    return null;
  }

  async function xuBooksTableClick(event) {
    var btn = event.target.closest("button[data-act]");
    if (!btn) {
      return;
    }
    var id = btn.getAttribute("data-id");
    var book = xuFindById(xuBooksState.list, id);
    if (btn.getAttribute("data-act") === "edit") {
      if (book) {
        xuOpenBookForm(book);
      }
      return;
    }
    var ok = await xuConfirm("删除图书", "确定删除《" + (book ? book.xu_title : "该图书") + "》吗？删除后不可恢复。");
    if (!ok) {
      return;
    }
    try {
      await XU.api.del("/admin/books/" + id);
      XU.toast("删除成功", "success");
      if (xuBooksState.list.length === 1 && xuBooksState.page > 1) {
        xuBooksState.page -= 1;
      }
      xuLoadBooks();
    } catch (xu_err) {
      xuHandleError(xu_err);
    }
  }

  function xuBooksInit() {
    var form = document.getElementById("xuBookForm");
    var tbody = document.getElementById("xuBooksBody");
    var kw = document.getElementById("xuBooksKw");
    var category = document.getElementById("xuBooksCategory");
    var add = document.getElementById("xuBookAdd");
    var timer = null;

    xuBindModalClose(document.getElementById("xuBookModal"));
    if (form) {
      form.addEventListener("submit", xuSubmitBook);
    }
    if (add) {
      add.addEventListener("click", function () { xuOpenBookForm(null); });
    }
    if (tbody) {
      tbody.addEventListener("click", xuBooksTableClick);
    }
    if (kw) {
      kw.addEventListener("input", function () {
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          xuBooksState.kw = kw.value.trim();
          xuBooksState.page = 1;
          xuLoadBooks();
        }, 300);
      });
    }
    if (category) {
      category.addEventListener("change", function () {
        xuBooksState.categoryId = category.value;
        xuBooksState.page = 1;
        xuLoadBooks();
      });
    }

    XU.admin._refresh = xuLoadBooks;
    xuLoadBookCategories();
    xuLoadBooks();
  }

  /* ==================== 分类管理 ==================== */

  var xuCategoriesState = { page: 1, size: 8, kw: "", list: [], total: 0 };

  async function xuLoadCategories() {
    var tbody = document.getElementById("xuCategoriesBody");
    var count = document.getElementById("xuCategoriesCount");
    if (!tbody) {
      return;
    }
    tbody.innerHTML = xuLoadingRow(7);
    xuSetCount(count, "加载中…");
    try {
      var response = await XU.api.get("/admin/categories", {
        page: xuCategoriesState.page,
        size: xuCategoriesState.size,
        kw: xuCategoriesState.kw
      });
      console.log("[admin] 分类列表：", response);
      xuCategoriesState.total = xuNum(response.total);
      xuCategoriesState.list = response.list || [];
      xuRenderCategories();
    } catch (xu_err) {
      tbody.innerHTML = xuEmptyRow(7, "分类加载失败，请重试");
      xuSetCount(count, "");
      xuHandleError(xu_err);
    }
  }

  function xuRenderCategories() {
    var tbody = document.getElementById("xuCategoriesBody");
    var count = document.getElementById("xuCategoriesCount");
    var pager = document.getElementById("xuCategoriesPager");
    if (!tbody) {
      return;
    }
    if (!xuCategoriesState.list.length) {
      tbody.innerHTML = xuEmptyRow(7, "暂无分类，先新增一个吧");
    } else {
      tbody.innerHTML = xuCategoriesState.list.map(function (item) {
        return '<tr>' +
          '<td><div class="xu_admin-cell-title">' + xuEsc(item.xu_name) + '</div></td>' +
          '<td class="xu_admin-nowrap"><code>' + xuEsc(item.xu_slug) + '</code></td>' +
          '<td><div class="xu_admin-cell-clip">' + xuEsc(item.xu_desc || "—") + '</div></td>' +
          '<td>' + xuNum(item.xu_sort) + '</td>' +
          '<td>' + xuNum(item.xu_book_count) + '</td>' +
          '<td class="xu_admin-nowrap">' + xuDateTime(item.xu_created_at) + '</td>' +
          '<td><div class="xu_admin-actions">' +
          '<button type="button" class="xu_admin-linkbtn" data-act="edit" data-id="' + xuEsc(item.id) + '">编辑</button>' +
          '<button type="button" class="xu_admin-linkbtn xu_admin-linkbtn--danger" data-act="del" data-id="' + xuEsc(item.id) + '">删除</button>' +
          '</div></td>' +
          '</tr>';
      }).join("");
    }
    xuSetCount(count, "共 " + xuCategoriesState.total + " 个分类");
    XU.layout.renderPager(pager, xuCategoriesState.total, xuCategoriesState.page, xuCategoriesState.size, function (page) {
      xuCategoriesState.page = page;
      xuLoadCategories();
    });
  }

  function xuOpenCategoryForm(item) {
    var form = document.getElementById("xuCategoryForm");
    var title = document.getElementById("xuCategoryModalTitle");
    if (!form) {
      return;
    }
    form.reset();
    xuClearErrors(form);
    form.setAttribute("data-id", item ? item.id : "");
    if (title) {
      title.textContent = item ? "编辑分类" : "新增分类";
    }
    xuFillForm(form, item || { xu_sort: 0 });
    xuOpenModal("xuCategoryModal");
  }

  async function xuSubmitCategory(event) {
    event.preventDefault();
    var form = event.currentTarget;
    if (!xuValidate(form)) {
      XU.toast("请先完善表单必填项", "error");
      return;
    }
    var id = form.getAttribute("data-id");
    var payload = xuFormPayload(form);
    var submit = form.querySelector('[type="submit"]');
    if (submit) {
      submit.disabled = true;
    }
    try {
      if (id) {
        await XU.api.put("/admin/categories/" + id, payload);
        XU.toast("保存成功", "success");
      } else {
        await XU.api.post("/admin/categories", payload);
        XU.toast("新增成功", "success");
        xuCategoriesState.page = 1;
      }
      xuCloseModal("xuCategoryModal");
      xuLoadCategories();
    } catch (xu_err) {
      xuHandleError(xu_err);
    } finally {
      if (submit) {
        submit.disabled = false;
      }
    }
  }

  async function xuCategoriesTableClick(event) {
    var btn = event.target.closest("button[data-act]");
    if (!btn) {
      return;
    }
    var id = btn.getAttribute("data-id");
    var item = xuFindById(xuCategoriesState.list, id);
    if (btn.getAttribute("data-act") === "edit") {
      if (item) {
        xuOpenCategoryForm(item);
      }
      return;
    }
    var tip = item && xuNum(item.xu_book_count) > 0
      ? "该分类下还有 " + item.xu_book_count + " 本图书，删除可能失败，确定继续吗？"
      : "确定删除该分类吗？删除后不可恢复。";
    var ok = await xuConfirm("删除分类", tip);
    if (!ok) {
      return;
    }
    try {
      await XU.api.del("/admin/categories/" + id);
      XU.toast("删除成功", "success");
      if (xuCategoriesState.list.length === 1 && xuCategoriesState.page > 1) {
        xuCategoriesState.page -= 1;
      }
      xuLoadCategories();
    } catch (xu_err) {
      xuHandleError(xu_err);
    }
  }

  function xuCategoriesInit() {
    var form = document.getElementById("xuCategoryForm");
    var tbody = document.getElementById("xuCategoriesBody");
    var kw = document.getElementById("xuCategoriesKw");
    var add = document.getElementById("xuCategoryAdd");
    var timer = null;

    xuBindModalClose(document.getElementById("xuCategoryModal"));
    if (form) {
      form.addEventListener("submit", xuSubmitCategory);
    }
    if (add) {
      add.addEventListener("click", function () { xuOpenCategoryForm(null); });
    }
    if (tbody) {
      tbody.addEventListener("click", xuCategoriesTableClick);
    }
    if (kw) {
      kw.addEventListener("input", function () {
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          xuCategoriesState.kw = kw.value.trim();
          xuCategoriesState.page = 1;
          xuLoadCategories();
        }, 300);
      });
    }

    XU.admin._refresh = xuLoadCategories;
    xuLoadCategories();
  }

  /* ==================== 书评管理 ==================== */

  var xuReviewsState = { page: 1, size: 10, kw: "", status: "", list: [], total: 0 };
  var xuReviewOptionsPromise = null;

  async function xuLoadReviewOptions() {
    if (xuReviewOptionsPromise) {
      return xuReviewOptionsPromise;
    }
    xuReviewOptionsPromise = (async function () {
      try {
        var result = await Promise.all([
          XU.api.get("/admin/books", { page: 1, size: 50 }),
          XU.api.get("/admin/users", { page: 1, size: 50 })
        ]);
        console.log("[admin] 书评表单选项：", result);
        var bookSelect = document.getElementById("xuReviewBook");
        var userSelect = document.getElementById("xuReviewUser");
        if (bookSelect) {
          bookSelect.innerHTML = '<option value="">请选择图书</option>' +
            (result[0].list || []).map(function (book) {
              return '<option value="' + xuEsc(book.id) + '">' + xuEsc(book.xu_title) + '</option>';
            }).join("");
        }
        if (userSelect) {
          userSelect.innerHTML = '<option value="">请选择用户</option>' +
            (result[1].list || []).map(function (user) {
              return '<option value="' + xuEsc(user.id) + '">' + xuEsc(user.xu_nickname) + '</option>';
            }).join("");
        }
      } catch (xu_err) {
        xuReviewOptionsPromise = null;
        console.error("[admin] 书评表单选项加载失败：", xu_err);
      }
    })();
    return xuReviewOptionsPromise;
  }

  async function xuLoadReviews() {
    var tbody = document.getElementById("xuReviewsBody");
    var count = document.getElementById("xuReviewsCount");
    if (!tbody) {
      return;
    }
    tbody.innerHTML = xuLoadingRow(8);
    xuSetCount(count, "加载中…");
    try {
      var response;
      if (xuReviewsState.status) {
        response = await XU.api.get("/admin/reviews", { page: 1, size: 50, kw: xuReviewsState.kw });
        var filtered = (response.list || []).filter(function (review) {
          return review.xu_status === xuReviewsState.status;
        });
        xuReviewsState.total = filtered.length;
        var maxPage = Math.max(1, Math.ceil(filtered.length / xuReviewsState.size));
        if (xuReviewsState.page > maxPage) {
          xuReviewsState.page = maxPage;
        }
        var start = (xuReviewsState.page - 1) * xuReviewsState.size;
        xuReviewsState.list = filtered.slice(start, start + xuReviewsState.size);
      } else {
        response = await XU.api.get("/admin/reviews", {
          page: xuReviewsState.page,
          size: xuReviewsState.size,
          kw: xuReviewsState.kw
        });
        xuReviewsState.total = xuNum(response.total);
        xuReviewsState.list = response.list || [];
      }
      console.log("[admin] 书评列表：", response);
      xuRenderReviews();
    } catch (xu_err) {
      tbody.innerHTML = xuEmptyRow(8, "书评加载失败，请重试");
      xuSetCount(count, "");
      xuHandleError(xu_err);
    }
  }

  function xuRenderReviews() {
    var tbody = document.getElementById("xuReviewsBody");
    var count = document.getElementById("xuReviewsCount");
    var pager = document.getElementById("xuReviewsPager");
    if (!tbody) {
      return;
    }
    if (!xuReviewsState.list.length) {
      tbody.innerHTML = xuEmptyRow(8, "暂无符合条件的书评");
    } else {
      tbody.innerHTML = xuReviewsState.list.map(function (review) {
        var content = review.xu_content || "";
        var short = content.length > 60 ? content.slice(0, 60) + "…" : content;
        return '<tr>' +
          '<td class="xu_admin-nowrap">' + xuEsc(review.xu_book_title || "未知图书") + '</td>' +
          '<td class="xu_admin-nowrap">' + xuEsc(review.xu_nickname || "匿名用户") + '</td>' +
          '<td>' + xuNum(review.xu_rating).toFixed(1) + '</td>' +
          '<td><div class="xu_admin-cell-clip" title="' + xuEsc(content) + '">' + xuEsc(short) + '</div>' +
          '<button type="button" class="xu_admin-linkbtn" data-act="view" data-id="' + xuEsc(review.id) + '">查看全文</button></td>' +
          '<td>' + xuNum(review.xu_likes) + '</td>' +
          '<td>' + xuReviewStatusBadge(review.xu_status) + '</td>' +
          '<td class="xu_admin-nowrap">' + xuDateTime(review.xu_created_at) + '</td>' +
          '<td><div class="xu_admin-actions">' +
          '<button type="button" class="xu_admin-linkbtn" data-act="edit" data-id="' + xuEsc(review.id) + '">编辑</button>' +
          '<button type="button" class="xu_admin-linkbtn xu_admin-linkbtn--danger" data-act="del" data-id="' + xuEsc(review.id) + '">删除</button>' +
          '</div></td>' +
          '</tr>';
      }).join("");
    }
    xuSetCount(count, "共 " + xuReviewsState.total + " 条书评");
    XU.layout.renderPager(pager, xuReviewsState.total, xuReviewsState.page, xuReviewsState.size, function (page) {
      xuReviewsState.page = page;
      xuLoadReviews();
    });
  }

  function xuOpenReviewForm(review) {
    var form = document.getElementById("xuReviewForm");
    var title = document.getElementById("xuReviewModalTitle");
    if (!form) {
      return;
    }
    form.reset();
    xuClearErrors(form);
    form.setAttribute("data-id", review ? review.id : "");
    if (title) {
      title.textContent = review ? "编辑书评" : "新增书评";
    }
    var data = review || {
      xu_rating: 8,
      xu_likes: 0,
      xu_status: "published"
    };
    var bookSelect = document.getElementById("xuReviewBook");
    var userSelect = document.getElementById("xuReviewUser");
    var needOptions = (bookSelect && bookSelect.options.length <= 1) ||
      (userSelect && userSelect.options.length <= 1);
    if (needOptions) {
      xuLoadReviewOptions().then(function () {
        xuFillForm(form, data);
      });
    } else {
      xuFillForm(form, data);
    }
    xuOpenModal("xuReviewModal");
  }

  async function xuSubmitReview(event) {
    event.preventDefault();
    var form = event.currentTarget;
    if (!xuValidate(form)) {
      XU.toast("请先完善表单必填项", "error");
      return;
    }
    var id = form.getAttribute("data-id");
    var payload = xuFormPayload(form);
    var submit = form.querySelector('[type="submit"]');
    if (submit) {
      submit.disabled = true;
    }
    try {
      if (id) {
        await XU.api.put("/admin/reviews/" + id, payload);
        XU.toast("保存成功", "success");
      } else {
        await XU.api.post("/admin/reviews", payload);
        XU.toast("新增成功", "success");
        xuReviewsState.page = 1;
      }
      xuCloseModal("xuReviewModal");
      xuLoadReviews();
    } catch (xu_err) {
      xuHandleError(xu_err);
    } finally {
      if (submit) {
        submit.disabled = false;
      }
    }
  }

  function xuOpenReviewView(review) {
    var meta = document.getElementById("xuReviewViewMeta");
    var content = document.getElementById("xuReviewViewContent");
    if (meta) {
      meta.innerHTML =
        '<span>图书：' + xuEsc(review.xu_book_title || "未知图书") + '</span>' +
        '<span>用户：' + xuEsc(review.xu_nickname || "匿名用户") + '</span>' +
        '<span>评分：' + xuNum(review.xu_rating).toFixed(1) + '</span>' +
        '<span>点赞：' + xuNum(review.xu_likes) + '</span>' +
        '<span>时间：' + xuDateTime(review.xu_created_at) + '</span>';
    }
    if (content) {
      content.textContent = review.xu_content || "";
    }
    xuOpenModal("xuReviewViewModal");
  }

  async function xuReviewsTableClick(event) {
    var btn = event.target.closest("button[data-act]");
    if (!btn) {
      return;
    }
    var id = btn.getAttribute("data-id");
    var review = xuFindById(xuReviewsState.list, id);
    var act = btn.getAttribute("data-act");
    if (act === "edit") {
      if (review) {
        xuOpenReviewForm(review);
      }
      return;
    }
    if (act === "view") {
      if (review) {
        xuOpenReviewView(review);
      }
      return;
    }
    var ok = await xuConfirm("删除书评", "确定删除这条书评吗？删除后不可恢复。");
    if (!ok) {
      return;
    }
    try {
      await XU.api.del("/admin/reviews/" + id);
      XU.toast("删除成功", "success");
      if (xuReviewsState.list.length === 1 && xuReviewsState.page > 1) {
        xuReviewsState.page -= 1;
      }
      xuLoadReviews();
    } catch (xu_err) {
      xuHandleError(xu_err);
    }
  }

  function xuReviewsInit() {
    var form = document.getElementById("xuReviewForm");
    var tbody = document.getElementById("xuReviewsBody");
    var kw = document.getElementById("xuReviewsKw");
    var status = document.getElementById("xuReviewsStatus");
    var add = document.getElementById("xuReviewAdd");
    var timer = null;

    xuBindModalClose(document.getElementById("xuReviewModal"));
    xuBindModalClose(document.getElementById("xuReviewViewModal"));
    if (form) {
      form.addEventListener("submit", xuSubmitReview);
    }
    if (add) {
      add.addEventListener("click", function () { xuOpenReviewForm(null); });
    }
    if (tbody) {
      tbody.addEventListener("click", xuReviewsTableClick);
    }
    if (kw) {
      kw.addEventListener("input", function () {
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          xuReviewsState.kw = kw.value.trim();
          xuReviewsState.page = 1;
          xuLoadReviews();
        }, 300);
      });
    }
    if (status) {
      status.addEventListener("change", function () {
        xuReviewsState.status = status.value;
        xuReviewsState.page = 1;
        xuLoadReviews();
      });
    }

    XU.admin._refresh = xuLoadReviews;
    xuLoadReviewOptions();
    xuLoadReviews();
  }

  /* ==================== 用户管理 ==================== */

  var xuUsersState = { page: 1, size: 8, kw: "", list: [], total: 0 };

  function xuIsSelf(id) {
    var user = XU.auth.user();
    return !!user && String(user.id) === String(id);
  }

  async function xuLoadUsers() {
    var tbody = document.getElementById("xuUsersBody");
    var count = document.getElementById("xuUsersCount");
    if (!tbody) {
      return;
    }
    tbody.innerHTML = xuLoadingRow(7);
    xuSetCount(count, "加载中…");
    try {
      var response = await XU.api.get("/admin/users", {
        page: xuUsersState.page,
        size: xuUsersState.size,
        kw: xuUsersState.kw
      });
      console.log("[admin] 用户列表：", response);
      xuUsersState.total = xuNum(response.total);
      xuUsersState.list = response.list || [];
      xuRenderUsers();
    } catch (xu_err) {
      tbody.innerHTML = xuEmptyRow(7, "用户加载失败，请重试");
      xuSetCount(count, "");
      xuHandleError(xu_err);
    }
  }

  function xuRenderUsers() {
    var tbody = document.getElementById("xuUsersBody");
    var count = document.getElementById("xuUsersCount");
    var pager = document.getElementById("xuUsersPager");
    if (!tbody) {
      return;
    }
    if (!xuUsersState.list.length) {
      tbody.innerHTML = xuEmptyRow(7, "暂无符合条件的用户");
    } else {
      tbody.innerHTML = xuUsersState.list.map(function (user) {
        var self = xuIsSelf(user.id);
        return '<tr>' +
          '<td><img class="xu_admin-avatar" src="' + XU.cover(user.xu_avatar) + '" alt="' + xuEsc(user.xu_nickname) + '"></td>' +
          '<td><div class="xu_admin-cell-title">' + xuEsc(user.xu_nickname) + '</div></td>' +
          '<td class="xu_admin-nowrap">' + xuEsc(user.xu_email) + '</td>' +
          '<td>' + xuRoleBadge(user.xu_role) + '</td>' +
          '<td>' + xuUserStatusBadge(user.xu_status) + '</td>' +
          '<td class="xu_admin-nowrap">' + xuDateTime(user.xu_created_at) + '</td>' +
          '<td><div class="xu_admin-actions">' +
          '<button type="button" class="xu_admin-linkbtn" data-act="edit" data-id="' + xuEsc(user.id) + '">编辑</button>' +
          '<button type="button" class="xu_admin-linkbtn xu_admin-linkbtn--danger" data-act="del" data-id="' + xuEsc(user.id) + '"' +
          (self ? ' disabled title="不能删除当前登录管理员"' : '') + '>删除</button>' +
          '</div></td>' +
          '</tr>';
      }).join("");
    }
    xuSetCount(count, "共 " + xuUsersState.total + " 位用户");
    XU.layout.renderPager(pager, xuUsersState.total, xuUsersState.page, xuUsersState.size, function (page) {
      xuUsersState.page = page;
      xuLoadUsers();
    });
  }

  function xuOpenUserForm(user) {
    var form = document.getElementById("xuUserForm");
    var title = document.getElementById("xuUserModalTitle");
    var email = document.getElementById("xuUserEmail");
    var role = document.getElementById("xuUserRole");
    if (!form) {
      return;
    }
    form.reset();
    xuClearErrors(form);
    form.setAttribute("data-id", user.id);
    if (title) {
      title.textContent = "编辑用户";
    }
    if (email) {
      email.textContent = user.xu_email || "—";
    }
    xuFillForm(form, user);
    if (role) {
      role.disabled = xuIsSelf(user.id);
      role.title = role.disabled ? "不能修改当前登录管理员的角色" : "";
    }
    xuOpenModal("xuUserModal");
  }

  async function xuSubmitUser(event) {
    event.preventDefault();
    var form = event.currentTarget;
    if (!xuValidate(form)) {
      XU.toast("请先完善表单必填项", "error");
      return;
    }
    var id = form.getAttribute("data-id");
    var payload = xuFormPayload(form);
    var submit = form.querySelector('[type="submit"]');
    if (submit) {
      submit.disabled = true;
    }
    try {
      await XU.api.put("/admin/users/" + id, payload);
      XU.toast("保存成功", "success");
      xuCloseModal("xuUserModal");
      xuLoadUsers();
    } catch (xu_err) {
      xuHandleError(xu_err);
    } finally {
      if (submit) {
        submit.disabled = false;
      }
    }
  }

  async function xuUsersTableClick(event) {
    var btn = event.target.closest("button[data-act]");
    if (!btn || btn.disabled) {
      return;
    }
    var id = btn.getAttribute("data-id");
    var user = xuFindById(xuUsersState.list, id);
    if (btn.getAttribute("data-act") === "edit") {
      if (user) {
        xuOpenUserForm(user);
      }
      return;
    }
    if (xuIsSelf(id)) {
      XU.toast("不能删除当前登录的管理员", "error");
      return;
    }
    var ok = await xuConfirm("删除用户", "确定删除用户「" + (user ? user.xu_nickname : "该用户") + "」吗？删除后不可恢复。");
    if (!ok) {
      return;
    }
    try {
      await XU.api.del("/admin/users/" + id);
      XU.toast("删除成功", "success");
      if (xuUsersState.list.length === 1 && xuUsersState.page > 1) {
        xuUsersState.page -= 1;
      }
      xuLoadUsers();
    } catch (xu_err) {
      xuHandleError(xu_err);
    }
  }

  function xuUsersInit() {
    var form = document.getElementById("xuUserForm");
    var tbody = document.getElementById("xuUsersBody");
    var kw = document.getElementById("xuUsersKw");
    var timer = null;

    xuBindModalClose(document.getElementById("xuUserModal"));
    if (form) {
      form.addEventListener("submit", xuSubmitUser);
    }
    if (tbody) {
      tbody.addEventListener("click", xuUsersTableClick);
    }
    if (kw) {
      kw.addEventListener("input", function () {
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          xuUsersState.kw = kw.value.trim();
          xuUsersState.page = 1;
          xuLoadUsers();
        }, 300);
      });
    }

    XU.admin._refresh = xuLoadUsers;
    xuLoadUsers();
  }

  /* ==================== 启动 ==================== */

  var xuPageInits = {
    dashboard: xuDashboardInit,
    books: xuBooksInit,
    categories: xuCategoriesInit,
    reviews: xuReviewsInit,
    users: xuUsersInit
  };

  async function xuBoot() {
    var ok = await XU.auth.requireAdmin();
    if (!ok) {
      return;
    }
    xuMountSidebar();
    xuMountTopbar();
    xuRenderIconSlots();
    var shell = document.querySelector(".xu_admin");
    if (shell) {
      shell.classList.add("xu_is-ready");
    }
    var init = xuPageInits[xu_pageKey] || xuPageInits.dashboard;
    init();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", xuBoot);
  } else {
    xuBoot();
  }
})();
