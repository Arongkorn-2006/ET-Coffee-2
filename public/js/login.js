(function () {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const tabLoginBtn = document.getElementById("tabLoginBtn");
  const tabRegisterBtn = document.getElementById("tabRegisterBtn");
  const errorAlert = document.getElementById("authErrorAlert");

  function showError(msg) {
    if (!errorAlert) return;
    errorAlert.textContent = msg;
    errorAlert.classList.remove("d-none");
  }

  function clearError() {
    if (!errorAlert) return;
    errorAlert.textContent = "";
    errorAlert.classList.add("d-none");
  }

  function getSafeRedirectUrl(user) {
    const params = new URLSearchParams(window.location.search);
    const redirect = params.get("redirect");
    if (redirect && redirect.startsWith("/") && !redirect.startsWith("//")) {
      return redirect;
    }
    if (user && user.role === "admin") {
      return "/admin.html";
    }
    return "/menu.html";
  }

  function switchTab(mode) {
    clearError();
    const isLogin = mode === "login";
    tabLoginBtn.classList.toggle("active", isLogin);
    tabRegisterBtn.classList.toggle("active", !isLogin);
    loginForm.classList.toggle("d-none", !isLogin);
    registerForm.classList.toggle("d-none", isLogin);
  }

  tabLoginBtn?.addEventListener("click", () => switchTab("login"));
  tabRegisterBtn?.addEventListener("click", () => switchTab("register"));

  document.getElementById("fillCustomerDemoBtn")?.addEventListener("click", () => {
    switchTab("login");
    document.getElementById("loginEmail").value = "customer@etcoffee.com";
    document.getElementById("loginPassword").value = "customer123";
  });

  document.getElementById("fillAdminDemoBtn")?.addEventListener("click", () => {
    switchTab("login");
    document.getElementById("loginEmail").value = "admin@etcoffee.com";
    document.getElementById("loginPassword").value = "admin123";
  });

  loginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const submitBtn = document.getElementById("loginSubmitBtn");

    if (submitBtn) submitBtn.disabled = true;
    try {
      const data = await window.ETCoffee.apiFetch("/api/auth/login", {
        method: "POST",
        body: { email, password },
      });
      window.ETCoffee.showToast("เข้าสู่ระบบสำเร็จ");
      window.location.href = getSafeRedirectUrl(data.user);
    } catch (err) {
      showError(err.message || "เข้าสู่ระบบไม่สำเร็จ");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  registerForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const phone = document.getElementById("regPhone").value.trim();
    const password = document.getElementById("regPassword").value;
    const confirmPassword = document.getElementById("regConfirmPassword").value;

    if (password !== confirmPassword) {
      showError("รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }

    const submitBtn = document.getElementById("registerSubmitBtn");
    if (submitBtn) submitBtn.disabled = true;
    try {
      const data = await window.ETCoffee.apiFetch("/api/auth/register", {
        method: "POST",
        body: { name, email, phone, password },
      });
      window.ETCoffee.showToast("สมัครสมาชิกสำเร็จ");
      window.location.href = getSafeRedirectUrl(data.user);
    } catch (err) {
      showError(err.message || "สมัครสมาชิกไม่สำเร็จ");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  window.ETCoffee.onAuthReady((user) => {
    if (user) {
      window.location.href = getSafeRedirectUrl(user);
    }
  });
})();
