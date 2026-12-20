 
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = https://pedosyqqzobxxjkeoigg.supabase.co/rest/v1/
const SUPABASE_KEY = sb_publishable_7mTtCMbqGwEmhotK5pYIIg_PI2e7fz0 publish

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const app = document.getElementById("app");

app.innerHTML = `
  <div class="auth">
    <div class="logo">W</div>
    <h1>Werty</h1>
    <p>Твой мир общения</p>

    <div class="auth-box">
      <h2 id="form-title">Создать аккаунт</h2>

      <input id="email" type="email" placeholder="Электронная почта">
      <input id="password" type="password" placeholder="Пароль">

      <button id="submit-btn">Зарегистрироваться</button>

      <p id="switch-text">
        Уже есть аккаунт?
        <span id="switch-mode">Войти</span>
      </p>

      <p id="message"></p>
    </div>
  </div>
`;

let isLogin = false;

const message = document.getElementById("message");
const button = document.getElementById("submit-btn");

document.getElementById("switch-mode").onclick = () => {
  isLogin = !isLogin;

  document.getElementById("form-title").textContent =
    isLogin ? "Вход в аккаунт" : "Создать аккаунт";

  button.textContent =
    isLogin ? "Войти" : "Зарегистрироваться";

  document.getElementById("switch-text").innerHTML =
    isLogin
      ? 'Нет аккаунта? <span id="switch-mode">Регистрация</span>'
      : 'Уже есть аккаунт? <span id="switch-mode">Войти</span>';

  document.getElementById("switch-mode").onclick =
    document.getElementById("switch-mode").onclick;
};

button.onclick = async () => {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  message.textContent = "";

  if (!email || !password) {
    message.textContent = "Заполни оба поля.";
    return;
  }

  button.disabled = true;
  button.textContent = "Подожди...";

  try {
    const { data, error } = isLogin
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });

    if (error) throw error;

    message.textContent = isLogin
      ? "Вход выполнен!"
      : data.session
        ? "Аккаунт создан!"
        : "Проверь почту и подтверди регистрацию.";
  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = isLogin ? "Войти" : "Зарегистрироваться";
  }
};

console.log("Werty + Supabase подключены");

