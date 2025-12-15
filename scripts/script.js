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
