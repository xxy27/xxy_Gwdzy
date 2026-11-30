/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

(function () {
  "use strict";

  var xu_storage_key = "xu_prompt_records";
  var xu_default_model = "DeepSeek-V4.1-Flash";
  var xu_records = [];
  var xu_confirm_action = null;
  var xu_toast_timer = null;

  var xu_el = {
    total: document.getElementById("xuTotal"),
    modelCount: document.getElementById("xuModelCount"),
    latest: document.getElementById("xuLatest"),
    form: document.getElementById("xuForm"),
    timeInput: document.getElementById("xuTimeInput"),
    modelInput: document.getElementById("xuModelInput"),
    promptInput: document.getElementById("xuPromptInput"),
    searchInput: document.getElementById("xuSearchInput"),
    list: document.getElementById("xuList"),
    empty: document.getElementById("xuEmpty"),
    modal: document.getElementById("xuModal"),
    modalTitle: document.getElementById("xuModalTitle"),
    modalText: document.getElementById("xuModalText"),
    modalCancel: document.getElementById("xuModalCancel"),
    modalOk: document.getElementById("xuModalOk"),
    toast: document.getElementById("xuToast")
  };

  /* ---------- 工具函数 ---------- */

  function xu_pad(num) {
    return num < 10 ? "0" + num : String(num);
  }

  function xu_now_local_input() {
    var xu_d = new Date();
    return (
      xu_d.getFullYear() + "-" + xu_pad(xu_d.getMonth() + 1) + "-" + xu_pad(xu_d.getDate()) +
      "T" + xu_pad(xu_d.getHours()) + ":" + xu_pad(xu_d.getMinutes())
    );
  }

  function xu_format_time(value) {
    if (!value) {
      return "未知时间";
    }
    return String(value).replace("T", " ").slice(0, 16);
  }

  function xu_escape_html(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function xu_show_toast(text) {
    xu_el.toast.textContent = text;
    xu_el.toast.hidden = false;
    if (xu_toast_timer) {
      clearTimeout(xu_toast_timer);
    }
    xu_toast_timer = setTimeout(function () {
      xu_el.toast.hidden = true;
    }, 1800);
  }

  function xu_open_modal(title, text, onOk) {
    xu_el.modalTitle.textContent = title;
    xu_el.modalText.textContent = text;
    xu_confirm_action = onOk || null;
    xu_el.modal.hidden = false;
  }

  function xu_close_modal() {
    xu_el.modal.hidden = true;
    xu_confirm_action = null;
  }

  /* ---------- 数据读写 ---------- */

  function xu_load_records() {
    var xu_raw = null;
    try {
      xu_raw = localStorage.getItem(xu_storage_key);
    } catch (xu_err) {
      console.error("读取本地记录失败：", xu_err);
    }

    if (!xu_raw) {
      xu_records = xu_seed_records();
      xu_save_records();
      console.log("初始化提示词记录，共 " + xu_records.length + " 条：", xu_records);
      return;
    }

    try {
      var xu_parsed = JSON.parse(xu_raw);
      xu_records = Array.isArray(xu_parsed) ? xu_parsed : [];
    } catch (xu_err) {
      console.error("解析本地记录失败，已重置：", xu_err);
      xu_records = xu_seed_records();
      xu_save_records();
    }
    console.log("已加载提示词记录，共 " + xu_records.length + " 条：", xu_records);
  }

  function xu_save_records() {
    try {
      localStorage.setItem(xu_storage_key, JSON.stringify(xu_records));
      console.log("提示词记录已保存，共 " + xu_records.length + " 条：", xu_records);
    } catch (xu_err) {
      console.error("保存提示词记录失败：", xu_err);
      xu_show_toast("保存失败，请检查浏览器存储");
    }
  }

  function xu_seed_records() {
    return [
      {
        id: "xu_202611301420",
        time: "2026-11-30T14:20",
        model: xu_default_model,
        prompt:
          "在当前项目根目录创建 AGENTS.md，写入以下规则：\n" +
          "1. 项目结构与技术栈：前端使用 frontend/ 目录，原生 HTML、CSS、JavaScript；frontend/ 下建 css/、js/、fonts/、images/ 子目录；fonts/ 存放 iconfont 图标文件；后台和数据库使用 supabase，CDN 下载到本地，每个表里有 20 条有意义的模拟数据；所有修改的文件都在 frontend 目录，使用 supabase mcp。\n" +
          "2. 命名与注释：CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 xu_ 开头；每个文件头部包含注释块（姓名、学号、时间、大模型）。\n" +
          "3. 记录文件一律追加写入：xuxinyu_prompt.md 记录 时间 | 提示词全文 | 大模型名称；xu_database.md 记录建表、改表、插入数据对应的 SQL。\n" +
          "4. 前端约定：服务器返回的数据和错误信息输出到浏览器控制台；新建 HTML 页面后在 frontend/index.html 中追加超链接入口，文件名包含 detail 的页面除外。"
      },
      {
        id: "xu_202611301423",
        time: "2026-11-30T14:23",
        model: xu_default_model,
        prompt: "写一个记录提示词的页面"
      }
    ];
  }

  /* ---------- 渲染 ---------- */

  function xu_get_filtered_records() {
    var xu_keyword = xu_el.searchInput.value.trim().toLowerCase();
    var xu_sorted = xu_records.slice().sort(function (a, b) {
      return String(b.time).localeCompare(String(a.time));
    });

    if (!xu_keyword) {
      return xu_sorted;
    }

    return xu_sorted.filter(function (item) {
      return (
        String(item.prompt).toLowerCase().indexOf(xu_keyword) !== -1 ||
        String(item.model).toLowerCase().indexOf(xu_keyword) !== -1 ||
        xu_format_time(item.time).indexOf(xu_keyword) !== -1
      );
    });
  }

  function xu_render_stats() {
    var xu_models = {};
    var xu_latest = "";
    xu_records.forEach(function (item) {
      xu_models[item.model] = true;
      if (String(item.time) > xu_latest) {
        xu_latest = String(item.time);
      }
    });

    xu_el.total.textContent = xu_records.length;
    xu_el.modelCount.textContent = Object.keys(xu_models).length;
    xu_el.latest.textContent = xu_latest ? xu_format_time(xu_latest) : "—";
  }

  function xu_render_list() {
    var xu_data = xu_get_filtered_records();
    var xu_html = "";

    xu_data.forEach(function (item, index) {
      xu_html +=
        '<article class="xu_item">' +
          '<div class="xu_item_head">' +
            '<span class="xu_item_index">' + (index + 1) + "</span>" +
            '<span class="xu_item_time">' + xu_escape_html(xu_format_time(item.time)) + "</span>" +
            '<span class="xu_badge">' + xu_escape_html(item.model || "未填写模型") + "</span>" +
            '<div class="xu_item_actions">' +
              '<button class="xu_mini_btn" type="button" data-action="copy" data-id="' + xu_escape_html(item.id) + '">复制</button>' +
              '<button class="xu_mini_btn xu_mini_btn_danger" type="button" data-action="delete" data-id="' + xu_escape_html(item.id) + '">删除</button>' +
            "</div>" +
          "</div>" +
          '<p class="xu_item_text">' + xu_escape_html(item.prompt) + "</p>" +
        "</article>";
    });

    xu_el.list.innerHTML = xu_html;
    xu_el.empty.hidden = xu_data.length > 0;
  }

  function xu_render_all() {
    xu_render_stats();
    xu_render_list();
  }

  /* ---------- 交互 ---------- */

  function xu_copy_text(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          xu_show_toast("已复制到剪贴板");
        },
        function (xu_err) {
          console.error("复制失败：", xu_err);
          xu_show_toast("复制失败，请手动选择文本");
        }
      );
      return;
    }

    var xu_area = document.createElement("textarea");
    xu_area.value = text;
    xu_area.style.position = "fixed";
    xu_area.style.opacity = "0";
    document.body.appendChild(xu_area);
    xu_area.select();
    try {
      document.execCommand("copy");
      xu_show_toast("已复制到剪贴板");
    } catch (xu_err) {
      console.error("复制失败：", xu_err);
      xu_show_toast("复制失败，请手动选择文本");
    }
    document.body.removeChild(xu_area);
  }

  function xu_add_record(event) {
    event.preventDefault();

    var xu_prompt = xu_el.promptInput.value.trim();
    var xu_model = xu_el.modelInput.value.trim() || xu_default_model;
    var xu_time = xu_el.timeInput.value || xu_now_local_input();

    if (!xu_prompt) {
      xu_show_toast("请先填写提示词全文");
      xu_el.promptInput.focus();
      return;
    }

    xu_records.push({
      id: "xu_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      time: xu_time,
      model: xu_model,
      prompt: xu_prompt
    });

    xu_save_records();
    xu_el.form.reset();
    xu_el.timeInput.value = xu_now_local_input();
    xu_el.modelInput.value = xu_default_model;
    xu_el.searchInput.value = "";
    xu_render_all();
    xu_show_toast("记录已保存");
  }

  function xu_delete_record(id) {
    var xu_index = -1;
    xu_records.forEach(function (item, i) {
      if (item.id === id) {
        xu_index = i;
      }
    });

    if (xu_index === -1) {
      console.error("未找到要删除的记录：", id);
      return;
    }

    xu_records.splice(xu_index, 1);
    xu_save_records();
    xu_render_all();
    xu_show_toast("记录已删除");
  }

  function xu_on_list_click(event) {
    var xu_btn = event.target.closest("button[data-action]");
    if (!xu_btn) {
      return;
    }

    var xu_id = xu_btn.getAttribute("data-id");
    var xu_action = xu_btn.getAttribute("data-action");
    var xu_record = xu_records.filter(function (item) {
      return item.id === xu_id;
    })[0];

    if (!xu_record) {
      console.error("未找到对应记录：", xu_id);
      return;
    }

    if (xu_action === "copy") {
      xu_copy_text(xu_record.prompt);
      return;
    }

    if (xu_action === "delete") {
      xu_open_modal("删除记录", "确定删除这条提示词记录吗？删除后不可恢复。", function () {
        xu_delete_record(xu_id);
      });
    }
  }

  function xu_init() {
    xu_el.timeInput.value = xu_now_local_input();
    xu_el.modelInput.value = xu_default_model;

    xu_load_records();
    xu_render_all();

    xu_el.form.addEventListener("submit", xu_add_record);
    xu_el.searchInput.addEventListener("input", xu_render_list);
    xu_el.list.addEventListener("click", xu_on_list_click);
    xu_el.modalCancel.addEventListener("click", xu_close_modal);
    xu_el.modalOk.addEventListener("click", function () {
      var xu_action = xu_confirm_action;
      xu_close_modal();
      if (typeof xu_action === "function") {
        xu_action();
      }
    });
    xu_el.modal.addEventListener("click", function (event) {
      if (event.target === xu_el.modal) {
        xu_close_modal();
      }
    });

    console.log("提示词记录页面初始化完成");
  }

  xu_init();
})();
