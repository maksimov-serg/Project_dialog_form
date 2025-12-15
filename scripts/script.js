const openModalBtn = document.getElementById("openModalBtn");
const overlay = document.getElementById("overlay");
const form = document.getElementById("registerForm");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelBtn");
const submitBtn = document.getElementById("submitBtn");
const formMessage = document.getElementById("formMessage");

const btnText = submitBtn.querySelector(".btnText");

const fields = {
  username: form.elements.username,
  email: form.elements.email,
  password: form.elements.password,
  confirmPassword: form.elements.confirmPassword,
  firstName: form.elements.firstName,
  lastName: form.elements.lastName,
  age: form.elements.age,
  terms: form.elements.terms,
};

function setFormMessage(type, text) {
  formMessage.classList.remove("isError", "isSuccess");
  if (!text) {
    formMessage.style.display = "none";
    formMessage.textContent = "";
    return;
  }
  formMessage.style.display = "block";
  formMessage.classList.add(type === "success" ? "isSuccess" : "isError");
  formMessage.textContent = text;
}

function getErrorEl(name) {
  return form.querySelector(`[data-error-for="${name}"]`);
}

function showFieldError(name, message) {
  const errEl = getErrorEl(name);
  if (errEl) errEl.textContent = message || "";
  const input = fields[name];
  if (input && input.type !== "checkbox") input.classList.add("isInvalid");
}
function clearFieldError(name) {
  const errEl = getErrorEl(name);
  if (errEl) errEl.textContent = "";
  const input = fields[name];
  if (input && input.type !== "checkbox") input.classList.remove("isInvalid");
}

function isEmailValid(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function validateField(name) {
  const v = fields[name];
  if (name === "terms") {
    if (!v.checked) return "Нужно согласиться с условиями";
    return "";
  }

  const value = String(v.value ?? "").trim();

  if (
    [
      "username",
      "email",
      "password",
      "confirmPassword",
      "firstName",
      "lastName",
      "age",
    ].includes(name)
  ) {
    if (!value) return "Поле обязательно";
  }

  if (name === "email" && value) {
    if (!isEmailValid(value)) return "Некорректный email";
  }

  if (name === "password" && value) {
    if (value.length < 6) return "Минимум 6 символов";
  }

  if (name === "confirmPassword" && value) {
    if (value !== String(fields.password.value || ""))
      return "Пароли не совпадают";
  }

  if (name === "age" && value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return "Возраст должен быть числом";
    if (num < 18 || num > 100) return "Возраст от 18 до 100";
  }

  return "";
}

function validateAll() {
  let isValid = true;
  const order = [
    "username",
    "email",
    "password",
    "confirmPassword",
    "firstName",
    "lastName",
    "age",
    "terms",
  ];

  for (const name of order) {
    const message = validateField(name);
    if (message) {
      showFieldError(name, message);
      isValid = false;
    } else {
      clearFieldError(name);
    }
  }

  return isValid;
}

function updateSubmitState() {
  const ok = validateAll();
  submitBtn.disabled = !ok || submitBtn.classList.contains("isLoading");
}

function openModal() {
  overlay.classList.add("isOpen");
  form.classList.add("isOpen");
  overlay.setAttribute("aria-hidden", "false");
  form.setAttribute("aria-hidden", "false");

  setFormMessage("", "");
  form.reset();
  [
    "username",
    "email",
    "password",
    "confirmPassword",
    "firstName",
    "lastName",
    "age",
  ].forEach(clearFieldError);
  getErrorEl("terms").textContent = "";
  submitBtn.disabled = true;
  fields.username.focus();
}

function closeModal() {
  overlay.classList.remove("isOpen");
  form.classList.remove("isOpen");
  overlay.setAttribute("aria-hidden", "true");
  form.setAttribute("aria-hidden", "true");

  setFormMessage("", "");
}

function setLoading(isLoading) {
  if (isLoading) {
    submitBtn.classList.add("isLoading");
    submitBtn.disabled = true;
    btnText.textContent = "Отправка...";
    // блокируем поля во время отправки
    Array.from(form.elements).forEach((el) => (el.disabled = true));
  } else {
    submitBtn.classList.remove("isLoading");
    btnText.textContent = "Submit";
    Array.from(form.elements).forEach((el) => (el.disabled = false));
    updateSubmitState();
  }
}

openModalBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);

overlay.addEventListener("click", () => {
  // клик вне модалки
  closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && form.classList.contains("isOpen")) {
    closeModal();
  }
});

cancelBtn.addEventListener("click", () => {
  closeModal();
});

form.addEventListener("input", (e) => {
  setFormMessage("", "");
  const name = e.target.name;
  if (!name) return;

  if (name in fields) {
    const msg = validateField(name);
    if (msg) showFieldError(name, msg);
    else clearFieldError(name);
  }

  // если меняется password — нужно перевалидировать confirmPassword
  if (name === "password" || name === "confirmPassword") {
    const msg = validateField("confirmPassword");
    if (msg) showFieldError("confirmPassword", msg);
    else clearFieldError("confirmPassword");
  }

  updateSubmitState();
});

form.addEventListener(
  "blur",
  (e) => {
    const name = e.target.name;
    if (!name || !(name in fields)) return;
    const msg = validateField(name);
    if (msg) showFieldError(name, msg);
    else clearFieldError(name);
    updateSubmitState();
  },
  true
);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  setFormMessage("", "");

  const ok = validateAll();
  if (!ok) {
    updateSubmitState();
    return;
  }

  setLoading(true);

  const payload = {
    username: fields.username.value.trim(),
    email: fields.email.value.trim(),
    password: fields.password.value,
    firstName: fields.firstName.value.trim(),
    lastName: fields.lastName.value.trim(),
    age: Number(fields.age.value),
  };

  try {
    const res = await fetch("https://dummyjson.com/users/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setFormMessage("error", data?.message || "Ошибка регистрации");

      if (Array.isArray(data?.errors)) {
        for (const err of data.errors) {
          if (err?.field && err?.message && fields[err.field]) {
            showFieldError(err.field, err.message);
          }
        }
      }

      setLoading(false);
      return;
    }

    setFormMessage(
      "success",
      "Регистрация успешна! Окно закроется автоматически…"
    );
    console.log("Registered user:", data);

    // закроем через 2 секунды
    setTimeout(() => {
      setLoading(false);
      closeModal();
    }, 2000);
  } catch (err) {
    setFormMessage(
      "error",
      "Сетевая ошибка: не удалось подключиться к серверу"
    );
    setLoading(false);
  }
});
