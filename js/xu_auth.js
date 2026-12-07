/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

/**
 * 登录 / 注册共用脚本：按页面元素是否存在分别初始化。
 * 包含品牌区 Canvas 粒子动画、Canvas 图形验证码、表单校验与接口提交。
 */
(function (window, document) {
  "use strict";

  var xu_re_email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var xu_captcha_chars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz";
  var xu_captcha_code = "";
  var xu_remember_key = "xu_remember_email";

  function xu_el(xu_id) {
    return document.getElementById(xu_id);
  }

  function xu_set_error(xu_input, xu_error_el, xu_message) {
    if (xu_error_el) {
      xu_error_el.textContent = xu_message || "";
    }
    if (xu_input) {
      xu_input.classList.toggle("is_error", !!xu_message);
    }
  }

  function xu_storage_get(xu_key) {
    try {
      return window.localStorage.getItem(xu_key) || "";
    } catch (xu_err) {
      console.error("[xu_auth] 读取本地存储失败：", xu_err);
      return "";
    }
  }

  function xu_storage_set(xu_key, xu_value) {
    try {
      window.localStorage.setItem(xu_key, xu_value);
    } catch (xu_err) {
      console.error("[xu_auth] 写入本地存储失败：", xu_err);
    }
  }

  function xu_storage_remove(xu_key) {
    try {
      window.localStorage.removeItem(xu_key);
    } catch (xu_err) {
      console.error("[xu_auth] 删除本地存储失败：", xu_err);
    }
  }

  function xu_email_error(xu_value) {
    var xu_email = String(xu_value || "").trim();
    if (!xu_email) {
      return "请输入邮箱";
    }
    if (!xu_re_email.test(xu_email)) {
      return "邮箱格式不正确";
    }
    return "";
  }

  function xu_password_error(xu_value) {
    var xu_pwd = String(xu_value || "");
    if (!xu_pwd) {
      return "请输入密码";
    }
    if (xu_pwd.length < 8 || xu_pwd.length > 20) {
      return "密码长度需为 8-20 位";
    }
    if (!/[A-Za-z]/.test(xu_pwd) || !/\d/.test(xu_pwd)) {
      return "密码需同时包含字母和数字";
    }
    return "";
  }

  function xu_safe_redirect() {
    var xu_raw = window.xu_param ? window.xu_param("redirect") : "";
    if (!xu_raw) {
      return "./index.html";
    }
    if (/^[A-Za-z0-9_./-]+$/.test(xu_raw) && xu_raw.charAt(0) !== "/" && !/^https?:/i.test(xu_raw)) {
      return xu_raw;
    }
    console.warn("[xu_auth] 非法跳转地址已拦截：", xu_raw);
    return "./index.html";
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

  /* ---------- 品牌区 Canvas 粒子动画 ---------- */
  function xu_init_brand_canvas(xu_canvas) {
    var xu_ctx = xu_canvas.getContext("2d");
    if (!xu_ctx) {
      return;
    }
    var xu_width = xu_canvas.width;
    var xu_height = xu_canvas.height;
    var xu_dots = [];
    var xu_index;

    for (xu_index = 0; xu_index < 46; xu_index += 1) {
      xu_dots.push({
        x: Math.random() * xu_width,
        y: Math.random() * xu_height,
        r: Math.random() * 1.8 + 0.6,
        s: Math.random() * 0.36 + 0.12,
        a: Math.random() * 0.5 + 0.18
      });
    }

    function xu_frame() {
      xu_ctx.clearRect(0, 0, xu_width, xu_height);

      var xu_i;
      var xu_j;
      for (xu_i = 0; xu_i < xu_dots.length; xu_i += 1) {
        var xu_dot = xu_dots[xu_i];
        xu_dot.y -= xu_dot.s;
        if (xu_dot.y < -6) {
          xu_dot.y = xu_height + 6;
          xu_dot.x = Math.random() * xu_width;
        }
        xu_ctx.beginPath();
        xu_ctx.arc(xu_dot.x, xu_dot.y, xu_dot.r, 0, Math.PI * 2);
        xu_ctx.fillStyle = "rgba(255,255,255," + xu_dot.a.toFixed(2) + ")";
        xu_ctx.fill();
      }

      for (xu_i = 0; xu_i < xu_dots.length; xu_i += 1) {
        for (xu_j = xu_i + 1; xu_j < xu_dots.length; xu_j += 1) {
          var xu_dx = xu_dots[xu_i].x - xu_dots[xu_j].x;
          var xu_dy = xu_dots[xu_i].y - xu_dots[xu_j].y;
          var xu_dist = Math.sqrt(xu_dx * xu_dx + xu_dy * xu_dy);
          if (xu_dist < 56) {
            xu_ctx.beginPath();
            xu_ctx.moveTo(xu_dots[xu_i].x, xu_dots[xu_i].y);
            xu_ctx.lineTo(xu_dots[xu_j].x, xu_dots[xu_j].y);
            xu_ctx.strokeStyle = "rgba(255,255,255," + ((1 - xu_dist / 56) * 0.16).toFixed(2) + ")";
            xu_ctx.lineWidth = 0.6;
            xu_ctx.stroke();
          }
        }
      }

      window.requestAnimationFrame(xu_frame);
    }

    xu_frame();
  }

  /* ---------- Canvas 图形验证码 ---------- */
  function xu_draw_captcha(xu_canvas) {
    if (!xu_canvas) {
      return "";
    }
    var xu_ctx = xu_canvas.getContext("2d");
    if (!xu_ctx) {
      return "";
    }
    var xu_width = xu_canvas.width;
    var xu_height = xu_canvas.height;
    var xu_colors = ["#0b4d2c", "#2f8a3d", "#33627a", "#8a5a2b"];
    var xu_index;

    xu_captcha_code = "";
    for (xu_index = 0; xu_index < 4; xu_index += 1) {
      xu_captcha_code += xu_captcha_chars.charAt(Math.floor(Math.random() * xu_captcha_chars.length));
    }

    xu_ctx.clearRect(0, 0, xu_width, xu_height);
    xu_ctx.fillStyle = "#f4f8f3";
    xu_ctx.fillRect(0, 0, xu_width, xu_height);

    for (xu_index = 0; xu_index < 42; xu_index += 1) {
      xu_ctx.beginPath();
      xu_ctx.arc(Math.random() * xu_width, Math.random() * xu_height, Math.random() * 1.4 + 0.4, 0, Math.PI * 2);
      xu_ctx.fillStyle = "rgba(47,138,61," + (Math.random() * 0.28 + 0.1).toFixed(2) + ")";
      xu_ctx.fill();
    }

    for (xu_index = 0; xu_index < 3; xu_index += 1) {
      xu_ctx.beginPath();
      xu_ctx.moveTo(Math.random() * xu_width, Math.random() * xu_height);
      xu_ctx.lineTo(Math.random() * xu_width, Math.random() * xu_height);
      xu_ctx.strokeStyle = "rgba(47,138,61,.32)";
      xu_ctx.lineWidth = 1;
      xu_ctx.stroke();
    }

    for (xu_index = 0; xu_index < 4; xu_index += 1) {
      var xu_char = xu_captcha_code.charAt(xu_index);
      var xu_size = 23 + Math.random() * 4;
      xu_ctx.save();
      xu_ctx.translate(17 + xu_index * 28 + Math.random() * 4, xu_height / 2 + 8 + (Math.random() * 6 - 3));
      xu_ctx.rotate((Math.random() - 0.5) * 0.46);
      xu_ctx.font = "bold " + xu_size.toFixed(0) + "px 'Microsoft YaHei', Arial, sans-serif";
      xu_ctx.fillStyle = xu_colors[xu_index % xu_colors.length];
      xu_ctx.fillText(xu_char, 0, 0);
      xu_ctx.restore();
    }

    return xu_captcha_code;
  }

  /* ---------- 登录页 ---------- */
  function xu_init_login() {
    var xu_form = xu_el("xuLoginForm");
    var xu_email = xu_el("xuLoginEmail");
    var xu_email_error_el = xu_el("xuLoginEmailError");
    var xu_pwd = xu_el("xuLoginPassword");
    var xu_pwd_error_el = xu_el("xuLoginPasswordError");
    var xu_captcha_input = xu_el("xuLoginCaptcha");
    var xu_captcha_error_el = xu_el("xuLoginCaptchaError");
    var xu_captcha_canvas = xu_el("xuLoginCaptchaCanvas");
    var xu_captcha_refresh = xu_el("xuLoginCaptchaRefresh");
    var xu_eye = xu_el("xuLoginEye");
    var xu_remember = xu_el("xuLoginRemember");
    var xu_submit = xu_el("xuLoginSubmit");
    var xu_form_error = xu_el("xuLoginFormError");
    var xu_logged_tip = xu_el("xuLoginLoggedTip");
    var xu_logged_name = xu_el("xuLoginLoggedName");

    /* 已登录提示：表单仍可用，方便切换账号 */
    var xu_user = window.xu_get_user ? window.xu_get_user() : null;
    if (xu_user && xu_logged_tip && xu_logged_name) {
      xu_logged_name.textContent = xu_user.xu_nickname || xu_user.nickname || xu_user.xu_email || "书友";
      xu_logged_tip.hidden = false;
    }

    var xu_saved_email = xu_storage_get(xu_remember_key);
    if (xu_saved_email) {
      xu_email.value = xu_saved_email;
      xu_remember.checked = true;
    }

    xu_draw_captcha(xu_captcha_canvas);

    function xu_hide_form_error() {
      if (!xu_form_error) {
        return;
      }
      xu_form_error.hidden = true;
      xu_form_error.textContent = "";
    }

    function xu_show_form_error(xu_message) {
      if (!xu_form_error) {
        return;
      }
      xu_form_error.textContent = xu_message;
      xu_form_error.hidden = false;
    }

    function xu_reset_captcha() {
      xu_draw_captcha(xu_captcha_canvas);
      if (xu_captcha_input) {
        xu_captcha_input.value = "";
      }
      xu_set_error(xu_captcha_input, xu_captcha_error_el, "");
    }

    xu_email.addEventListener("blur", function () {
      xu_set_error(xu_email, xu_email_error_el, xu_email_error(xu_email.value));
    });

    xu_email.addEventListener("input", function () {
      xu_hide_form_error();
      if (xu_email.classList.contains("is_error")) {
        xu_set_error(xu_email, xu_email_error_el, xu_email_error(xu_email.value));
      }
    });

    xu_pwd.addEventListener("blur", function () {
      xu_set_error(xu_pwd, xu_pwd_error_el, xu_password_error(xu_pwd.value));
    });

    xu_pwd.addEventListener("input", function () {
      xu_hide_form_error();
      if (xu_pwd.classList.contains("is_error")) {
        xu_set_error(xu_pwd, xu_pwd_error_el, xu_password_error(xu_pwd.value));
      }
    });

    xu_captcha_input.addEventListener("input", function () {
      xu_hide_form_error();
      if (xu_captcha_input.classList.contains("is_error")) {
        xu_set_error(xu_captcha_input, xu_captcha_error_el, "");
      }
    });

    if (xu_eye) {
      xu_eye.addEventListener("click", function () {
        var xu_visible = xu_pwd.type === "text";
        xu_pwd.type = xu_visible ? "password" : "text";
        xu_eye.classList.toggle("is_active", !xu_visible);
        xu_eye.title = xu_visible ? "显示密码" : "隐藏密码";
        xu_eye.setAttribute("aria-label", xu_eye.title);
        xu_pwd.focus();
      });
    }

    if (xu_captcha_canvas) {
      xu_captcha_canvas.addEventListener("click", xu_reset_captcha);
    }
    if (xu_captcha_refresh) {
      xu_captcha_refresh.addEventListener("click", xu_reset_captcha);
    }

    xu_form.addEventListener("submit", function (xu_event) {
      xu_event.preventDefault();
      xu_hide_form_error();

      var xu_email_message = xu_email_error(xu_email.value);
      var xu_pwd_message = xu_password_error(xu_pwd.value);
      var xu_captcha_value = xu_captcha_input.value.trim();
      var xu_captcha_message = "";

      if (!xu_captcha_value) {
        xu_captcha_message = "请输入验证码";
      } else if (xu_captcha_value.toLowerCase() !== xu_captcha_code.toLowerCase()) {
        xu_captcha_message = "验证码不正确，请重新输入";
      }

      xu_set_error(xu_email, xu_email_error_el, xu_email_message);
      xu_set_error(xu_pwd, xu_pwd_error_el, xu_pwd_message);
      xu_set_error(xu_captcha_input, xu_captcha_error_el, xu_captcha_message);

      if (xu_email_message || xu_pwd_message || xu_captcha_message) {
        if (xu_captcha_message) {
          xu_draw_captcha(xu_captcha_canvas);
          xu_captcha_input.value = "";
          xu_set_error(xu_captcha_input, xu_captcha_error_el, xu_captcha_message);
        }
        return;
      }

      var xu_btn_text = xu_submit.textContent;
      xu_set_loading(xu_submit, true, "登录中…");

      window.xu_post("/auth/login", {
        xu_email: xu_email.value.trim(),
        xu_password: xu_pwd.value
      }).then(function (xu_res) {
        xu_set_loading(xu_submit, false, xu_btn_text);
        console.log("[xu_auth] 登录返回：", xu_res);

        if (xu_res.code === 0) {
          var xu_data = xu_res.data || {};
          window.xu_set_session({
            access_token: xu_data.access_token || "",
            user: xu_data.user || null
          });
          if (xu_remember.checked) {
            xu_storage_set(xu_remember_key, xu_email.value.trim());
          } else {
            xu_storage_remove(xu_remember_key);
          }
          window.xu_toast("登录成功，欢迎回来", "success");
          window.setTimeout(function () {
            window.location.href = xu_safe_redirect();
          }, 600);
        } else {
          xu_show_form_error(xu_res.message || "登录失败，请稍后重试");
          window.xu_toast(xu_res.message || "登录失败", "error");
          xu_reset_captcha();
        }
      }).catch(function (xu_err) {
        console.error("[xu_auth] 登录请求异常：", xu_err);
        xu_set_loading(xu_submit, false, xu_btn_text);
        xu_show_form_error("网络异常，请稍后重试");
      });
    });
  }

  /* ---------- 注册页 ---------- */
  function xu_init_register() {
    var xu_form = xu_el("xuRegisterForm");
    var xu_nick = xu_el("xuRegisterNickname");
    var xu_nick_error_el = xu_el("xuRegisterNicknameError");
    var xu_email = xu_el("xuRegisterEmail");
    var xu_email_error_el = xu_el("xuRegisterEmailError");
    var xu_pwd = xu_el("xuRegisterPassword");
    var xu_pwd_error_el = xu_el("xuRegisterPasswordError");
    var xu_confirm = xu_el("xuRegisterConfirm");
    var xu_confirm_error_el = xu_el("xuRegisterConfirmError");
    var xu_strength = xu_el("xuRegisterStrength");
    var xu_strength_text = xu_el("xuRegisterStrengthText");
    var xu_terms = xu_el("xuRegisterTerms");
    var xu_terms_hint = xu_el("xuRegisterTermsHint");
    var xu_submit = xu_el("xuRegisterSubmit");
    var xu_form_error = xu_el("xuRegisterFormError");

    var xu_touched = { nick: false, email: false, pwd: false, confirm: false };

    function xu_nickname_error() {
      var xu_value = xu_nick.value.trim();
      if (!xu_value) {
        return "请输入昵称";
      }
      if (xu_value.length < 2 || xu_value.length > 20) {
        return "昵称需为 2-20 个字符";
      }
      return "";
    }

    function xu_confirm_error() {
      var xu_value = xu_confirm.value;
      if (!xu_value) {
        return "请再次输入密码";
      }
      if (xu_value !== xu_pwd.value) {
        return "两次输入的密码不一致";
      }
      return "";
    }

    function xu_hide_form_error() {
      if (!xu_form_error) {
        return;
      }
      xu_form_error.hidden = true;
      xu_form_error.textContent = "";
    }

    function xu_show_form_error(xu_message) {
      if (!xu_form_error) {
        return;
      }
      xu_form_error.textContent = xu_message;
      xu_form_error.hidden = false;
    }

    function xu_update_strength() {
      var xu_value = xu_pwd.value;
      if (!xu_value) {
        xu_strength.className = "xu_auth_strength is_empty";
        xu_strength_text.textContent = "";
        return;
      }
      var xu_score = 0;
      if (xu_value.length >= 8) {
        xu_score += 1;
      }
      if (/[A-Za-z]/.test(xu_value)) {
        xu_score += 1;
      }
      if (/\d/.test(xu_value)) {
        xu_score += 1;
      }
      if (/[^A-Za-z0-9]/.test(xu_value)) {
        xu_score += 1;
      }
      if (xu_value.length >= 12) {
        xu_score += 1;
      }
      var xu_level = xu_score <= 2 ? "weak" : (xu_score <= 3 ? "mid" : "strong");
      xu_strength.className = "xu_auth_strength is_" + xu_level;
      xu_strength_text.textContent = xu_level === "weak" ? "弱" : (xu_level === "mid" ? "中" : "强");
    }

    function xu_sync_terms() {
      var xu_checked = !!xu_terms.checked;
      xu_submit.disabled = !xu_checked;
      if (xu_checked) {
        xu_terms_hint.textContent = "已同意用户条款";
        xu_terms_hint.classList.remove("is_error");
      } else {
        xu_terms_hint.textContent = "勾选同意条款后即可注册";
        xu_terms_hint.classList.remove("is_error");
      }
    }

    xu_nick.addEventListener("blur", function () {
      xu_touched.nick = true;
      xu_set_error(xu_nick, xu_nick_error_el, xu_nickname_error());
    });
    xu_nick.addEventListener("input", function () {
      xu_hide_form_error();
      if (xu_touched.nick) {
        xu_set_error(xu_nick, xu_nick_error_el, xu_nickname_error());
      }
    });

    xu_email.addEventListener("blur", function () {
      xu_touched.email = true;
      xu_set_error(xu_email, xu_email_error_el, xu_email_error(xu_email.value));
    });
    xu_email.addEventListener("input", function () {
      xu_hide_form_error();
      if (xu_touched.email) {
        xu_set_error(xu_email, xu_email_error_el, xu_email_error(xu_email.value));
      }
    });

    xu_pwd.addEventListener("input", function () {
      xu_hide_form_error();
      xu_update_strength();
      if (xu_touched.pwd) {
        xu_set_error(xu_pwd, xu_pwd_error_el, xu_password_error(xu_pwd.value));
      }
      if (xu_confirm.value && xu_touched.confirm) {
        xu_set_error(xu_confirm, xu_confirm_error_el, xu_confirm_error());
      }
    });
    xu_pwd.addEventListener("blur", function () {
      xu_touched.pwd = true;
      xu_update_strength();
      xu_set_error(xu_pwd, xu_pwd_error_el, xu_password_error(xu_pwd.value));
    });

    xu_confirm.addEventListener("blur", function () {
      xu_touched.confirm = true;
      xu_set_error(xu_confirm, xu_confirm_error_el, xu_confirm_error());
    });
    xu_confirm.addEventListener("input", function () {
      xu_hide_form_error();
      if (xu_touched.confirm) {
        xu_set_error(xu_confirm, xu_confirm_error_el, xu_confirm_error());
      }
    });

    xu_terms.addEventListener("change", xu_sync_terms);
    xu_sync_terms();

    xu_form.addEventListener("submit", function (xu_event) {
      xu_event.preventDefault();
      xu_hide_form_error();

      var xu_nick_message = xu_nickname_error();
      var xu_email_message = xu_email_error(xu_email.value);
      var xu_pwd_message = xu_password_error(xu_pwd.value);
      var xu_confirm_message = xu_confirm_error();

      xu_touched.nick = true;
      xu_touched.email = true;
      xu_touched.pwd = true;
      xu_touched.confirm = true;

      xu_set_error(xu_nick, xu_nick_error_el, xu_nick_message);
      xu_set_error(xu_email, xu_email_error_el, xu_email_message);
      xu_set_error(xu_pwd, xu_pwd_error_el, xu_pwd_message);
      xu_set_error(xu_confirm, xu_confirm_error_el, xu_confirm_message);

      if (!xu_terms.checked) {
        xu_terms_hint.textContent = "请先勾选同意用户条款";
        xu_terms_hint.classList.add("is_error");
      }

      if (xu_nick_message || xu_email_message || xu_pwd_message || xu_confirm_message || !xu_terms.checked) {
        return;
      }

      var xu_btn_text = xu_submit.textContent;
      xu_set_loading(xu_submit, true, "注册中…");

      window.xu_post("/auth/register", {
        xu_nickname: xu_nick.value.trim(),
        xu_email: xu_email.value.trim(),
        xu_password: xu_pwd.value
      }).then(function (xu_res) {
        xu_set_loading(xu_submit, false, xu_btn_text);
        console.log("[xu_auth] 注册返回：", xu_res);

        if (xu_res.code === 0) {
          var xu_data = xu_res.data || {};
          if (xu_data.access_token) {
            window.xu_set_session({
              access_token: xu_data.access_token,
              user: xu_data.user || null
            });
            window.xu_toast("注册成功，已自动登录", "success");
            window.setTimeout(function () {
              window.location.href = "./index.html";
            }, 800);
          } else {
            window.xu_toast("注册成功，请登录", "success");
            window.setTimeout(function () {
              window.location.href = "./xu_login.html";
            }, 800);
          }
        } else {
          xu_show_form_error(xu_res.message || "注册失败，请稍后重试");
          window.xu_toast(xu_res.message || "注册失败", "error");
        }
      }).catch(function (xu_err) {
        console.error("[xu_auth] 注册请求异常：", xu_err);
        xu_set_loading(xu_submit, false, xu_btn_text);
        xu_show_form_error("网络异常，请稍后重试");
      });
    });
  }

  function xu_init() {
    var xu_brand_canvas = xu_el("xuBrandCanvas");
    if (xu_brand_canvas) {
      xu_init_brand_canvas(xu_brand_canvas);
    }
    if (xu_el("xuLoginForm")) {
      xu_init_login();
    }
    if (xu_el("xuRegisterForm")) {
      xu_init_register();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", xu_init);
  } else {
    xu_init();
  }
})(window, document);
