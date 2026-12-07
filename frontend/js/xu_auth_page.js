/*
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

(function () {
  "use strict";

  var xu_emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var xu_nicknamePattern = /^[\u4e00-\u9fa5A-Za-z0-9_]{2,20}$/;
  var xu_rememberKey = "xu_login_email";

  function xu_$(xu_id) {
    return document.getElementById(xu_id);
  }

  function xu_setError(xu_id, xu_message) {
    var xu_box = xu_$(xu_id);
    if (xu_box) {
      xu_box.textContent = xu_message || "";
    }
  }

  function xu_showAlert(xu_box, xu_message) {
    if (!xu_box) {
      return;
    }
    xu_box.textContent = xu_message || "";
    xu_box.classList.add("xu_is-show");
  }

  function xu_hideAlert(xu_box) {
    if (!xu_box) {
      return;
    }
    xu_box.textContent = "";
    xu_box.classList.remove("xu_is-show");
  }

  function xu_setLoading(xu_button, xu_loading, xu_loadingText) {
    if (!xu_button) {
      return;
    }
    if (xu_loading) {
      xu_button.disabled = true;
      xu_button.textContent = xu_loadingText;
    } else {
      xu_button.disabled = false;
      xu_button.textContent = xu_button.getAttribute("data-xu-label") || "提交";
    }
  }

  function xu_isValidEmail(xu_value) {
    return xu_emailPattern.test(xu_value);
  }

  function xu_safeRedirect(xu_value) {
    if (!xu_value) {
      return "";
    }
    var xu_lower = xu_value.toLowerCase();
    if (xu_lower.indexOf("http://") === 0 || xu_lower.indexOf("https://") === 0 || xu_value.indexOf("//") === 0) {
      return "";
    }
    return xu_value;
  }

  function xu_bindPasswordToggle(xu_input, xu_button) {
    if (!xu_input || !xu_button) {
      return;
    }
    xu_button.addEventListener("click", function () {
      var xu_show = xu_input.type === "password";
      xu_input.type = xu_show ? "text" : "password";
      xu_button.classList.toggle("xu_is-active", xu_show);
      xu_button.setAttribute("aria-label", xu_show ? "隐藏密码" : "显示密码");
      xu_button.setAttribute("title", xu_show ? "隐藏密码" : "显示密码");
      xu_input.focus();
    });
  }

  function xu_strengthInfo(xu_value) {
    if (!xu_value) {
      return { level: "", text: "", width: "0%", color: "#ececec" };
    }
    var xu_score = 0;
    if (xu_value.length >= 8) {
      xu_score += 1;
    }
    if (/[A-Za-z]/.test(xu_value) && /\d/.test(xu_value)) {
      xu_score += 1;
    }
    if (xu_value.length >= 12 || /[^A-Za-z0-9]/.test(xu_value)) {
      xu_score += 1;
    }
    if (xu_score <= 1) {
      return { level: "weak", text: "弱", width: "33%", color: "#c0392b" };
    }
    if (xu_score === 2) {
      return { level: "medium", text: "中", width: "66%", color: "#e07b39" };
    }
    return { level: "strong", text: "强", width: "100%", color: "#2e7d5b" };
  }

  /* ---------- 登录页 ---------- */
  function xu_initLogin() {
    var xu_form = xu_$("xuLoginForm");
    if (!xu_form) {
      return;
    }
    var xu_email = xu_$("xuEmail");
    var xu_password = xu_$("xuPassword");
    var xu_remember = xu_$("xuRemember");
    var xu_button = xu_$("xuLoginBtn");
    var xu_alert = xu_$("xuLoginAlert");

    xu_bindPasswordToggle(xu_password, xu_$("xuTogglePassword"));

    var xu_savedEmail = window.localStorage.getItem(xu_rememberKey) || "";
    if (xu_savedEmail) {
      xu_email.value = xu_savedEmail;
      xu_remember.checked = true;
    }

    xu_remember.addEventListener("change", function () {
      if (!xu_remember.checked) {
        window.localStorage.removeItem(xu_rememberKey);
      }
    });
    xu_email.addEventListener("input", function () {
      xu_setError("xuEmailError", "");
    });
    xu_password.addEventListener("input", function () {
      xu_setError("xuPasswordError", "");
    });

    xu_form.addEventListener("submit", async function (xu_event) {
      xu_event.preventDefault();
      xu_hideAlert(xu_alert);

      var xu_emailValue = xu_email.value.trim();
      var xu_passwordValue = xu_password.value;
      var xu_valid = true;

      if (!xu_emailValue) {
        xu_setError("xuEmailError", "请输入邮箱");
        xu_valid = false;
      } else if (!xu_isValidEmail(xu_emailValue)) {
        xu_setError("xuEmailError", "邮箱格式不正确，请检查后重试");
        xu_valid = false;
      } else {
        xu_setError("xuEmailError", "");
      }

      if (!xu_passwordValue) {
        xu_setError("xuPasswordError", "请输入密码");
        xu_valid = false;
      } else {
        xu_setError("xuPasswordError", "");
      }

      if (!xu_valid) {
        return;
      }

      xu_setLoading(xu_button, true, "登录中…");
      try {
        var xu_user = await XU.auth.login(xu_emailValue, xu_passwordValue);
        console.log("[xu-login] 登录成功：", xu_user);

        if (xu_remember.checked) {
          window.localStorage.setItem(xu_rememberKey, xu_emailValue);
        } else {
          window.localStorage.removeItem(xu_rememberKey);
        }

        XU.toast("登录成功", "success");
        var xu_redirect = xu_safeRedirect(XU.getQuery("redirect"));
        var xu_target = xu_redirect ||
          (xu_user && xu_user.xu_role === "admin" ? "./admin/index.html" : "./profile.html");
        window.setTimeout(function () {
          window.location.href = xu_target;
        }, 300);
      } catch (xu_err) {
        console.error("[xu-login] 登录失败：", xu_err);
        xu_showAlert(xu_alert, xu_err.message || "登录失败，请稍后重试");
        xu_setLoading(xu_button, false);
      }
    });
  }

  /* ---------- 注册页 ---------- */
  function xu_initRegister() {
    var xu_form = xu_$("xuRegisterForm");
    if (!xu_form) {
      return;
    }
    var xu_nickname = xu_$("xuNickname");
    var xu_email = xu_$("xuRegEmail");
    var xu_password = xu_$("xuRegPassword");
    var xu_confirm = xu_$("xuConfirmPassword");
    var xu_agree = xu_$("xuAgree");
    var xu_button = xu_$("xuRegisterBtn");
    var xu_alert = xu_$("xuRegisterAlert");
    var xu_bar = xu_$("xuStrengthBar");
    var xu_label = xu_$("xuStrengthLabel");

    xu_bindPasswordToggle(xu_password, xu_$("xuRegTogglePassword"));

    function xu_updateStrength() {
      var xu_info = xu_strengthInfo(xu_password.value);
      xu_bar.style.width = xu_info.width;
      xu_bar.style.background = xu_info.color;
      xu_label.textContent = xu_info.text;
      xu_label.className = "xu_strength__label" + (xu_info.level ? " xu_is-" + xu_info.level : "");
    }

    xu_password.addEventListener("input", function () {
      xu_setError("xuRegPasswordError", "");
      xu_updateStrength();
    });
    xu_nickname.addEventListener("input", function () {
      xu_setError("xuNicknameError", "");
    });
    xu_email.addEventListener("input", function () {
      xu_setError("xuRegEmailError", "");
    });
    xu_confirm.addEventListener("input", function () {
      xu_setError("xuConfirmError", "");
    });
    xu_agree.addEventListener("change", function () {
      xu_setError("xuAgreeError", "");
    });

    xu_form.addEventListener("submit", async function (xu_event) {
      xu_event.preventDefault();
      xu_hideAlert(xu_alert);

      var xu_nicknameValue = xu_nickname.value.trim();
      var xu_emailValue = xu_email.value.trim();
      var xu_passwordValue = xu_password.value;
      var xu_confirmValue = xu_confirm.value;
      var xu_valid = true;

      if (!xu_nicknameValue) {
        xu_setError("xuNicknameError", "请输入昵称");
        xu_valid = false;
      } else if (!xu_nicknamePattern.test(xu_nicknameValue)) {
        xu_setError("xuNicknameError", "昵称为 2–20 个字，仅支持中英文、数字和下划线");
        xu_valid = false;
      } else {
        xu_setError("xuNicknameError", "");
      }

      if (!xu_emailValue) {
        xu_setError("xuRegEmailError", "请输入邮箱");
        xu_valid = false;
      } else if (!xu_isValidEmail(xu_emailValue)) {
        xu_setError("xuRegEmailError", "邮箱格式不正确，请检查后重试");
        xu_valid = false;
      } else {
        xu_setError("xuRegEmailError", "");
      }

      if (!xu_passwordValue) {
        xu_setError("xuRegPasswordError", "请输入密码");
        xu_valid = false;
      } else if (xu_passwordValue.length < 8 || !/[A-Za-z]/.test(xu_passwordValue) || !/\d/.test(xu_passwordValue)) {
        xu_setError("xuRegPasswordError", "密码至少 8 位，且需包含字母和数字");
        xu_valid = false;
      } else {
        xu_setError("xuRegPasswordError", "");
      }

      if (!xu_confirmValue) {
        xu_setError("xuConfirmError", "请再次输入密码");
        xu_valid = false;
      } else if (xu_confirmValue !== xu_passwordValue) {
        xu_setError("xuConfirmError", "两次输入的密码不一致");
        xu_valid = false;
      } else {
        xu_setError("xuConfirmError", "");
      }

      if (!xu_agree.checked) {
        xu_setError("xuAgreeError", "请先阅读并同意《社区服务条款》");
        xu_valid = false;
      } else {
        xu_setError("xuAgreeError", "");
      }

      if (!xu_valid) {
        return;
      }

      xu_setLoading(xu_button, true, "注册中…");
      try {
        var xu_user = await XU.auth.register({
          xu_nickname: xu_nicknameValue,
          xu_email: xu_emailValue,
          xu_password: xu_passwordValue
        });
        console.log("[xu-register] 注册成功：", xu_user);
        XU.toast("注册成功，正在进入个人中心", "success");
        window.setTimeout(function () {
          window.location.href = "./profile.html";
        }, 500);
      } catch (xu_err) {
        console.error("[xu-register] 注册失败：", xu_err);
        xu_showAlert(xu_alert, xu_err.message || "注册失败，请稍后重试");
        xu_setLoading(xu_button, false);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var xu_page = document.body.getAttribute("data-xu-page");
    if (xu_page === "login") {
      xu_initLogin();
    } else if (xu_page === "register") {
      xu_initRegister();
    }
  });
})();
