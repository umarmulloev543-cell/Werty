  
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

// ВСТАВЬ СВОИ ДАННЫЕ SUPABASE
const SUPABASE_URL = "https://pedosyqqzobxxjkeoigg.supabase.co";
const SUPABASE_KEY = "sb_publishable_7mTtCMbqGwEmhotK5pYIIg_PI2e7fz0";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const app = document.getElementById("app");

let generatedCode = "";

function showMessage(text) {
  const el = document.getElementById("message");
  if (el) el.textContent = text;
}

function renderAuth() {
  app.innerHTML = `
  <style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: #090912;
    color: white;
    font-family: Arial, sans-serif;
  }
  .auth {
    min-height: 100vh;
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 25px 20px;
    background:
      radial-gradient(ellipse at 50% 5%, #482b9b55, transparent 48%),
      #090912;
  }
  .brand { text-align: center; margin-bottom: 28px; }
  .logo {
    width: 76px;
    height: 76px;
    margin: auto auto 15px;
    display: grid;
    place-items: center;
    border-radius: 25px;
    background: linear-gradient(145deg,#a18aff,#7045f5,#5128c7);
    box-shadow: 0 12px 45px #774aff55;
    font-size: 43px;
    font-weight: 850;
  }
  .brand h1 { font-size: 35px; margin: 0; }
  .brand p { color: #9996ae; font-size: 14px; }
  .panel {
    width: 100%;
    max-width: 390px;
    padding: 26px 22px;
    border: 1px solid #ffffff15;
    border-radius: 25px;
    background: #1b1929;
    box-shadow: 0 25px 80px #0008;
  }
  .eyebrow {
    color: #aa96ff;
    font-size: 11px;
    letter-spacing: 2px;
    font-weight: bold;
  }
  h2 { font-size: 25px; margin: 12px 0 8px; }
  .desc { color: #9997aa; font-size: 13px; line-height: 1.5; }
  label {
    display: block;
    margin: 20px 0 9px;
    font-size: 13px;
    color: #c7c3d6;
  }
  input {
    width: 100%;
    padding: 16px;
    border: 1px solid #373347;
    border-radius: 13px;
    background: #11101c;
    color: white;
    font-size: 16px;
    outline: none;
  }
  input:focus { border-color: #947aff; }
  button {
    width: 100%;
    padding: 16px;
    margin-top: 16px;
    border: 0;
    border-radius: 13px;
    color: white;
    background: linear-gradient(110deg,#936fff,#7044ed);
    font-size: 15px;
    font-weight: bold;
    cursor: pointer;
  }
  button:disabled { opacity: .6; }
  #message {
    color: #c1b2ff;
    font-size: 13px;
    text-align: center;
    line-height: 1.5;
    margin-top: 16px;
  }
  .test-code {
    margin-top: 14px;
    padding: 13px;
    text-align: center;
    border: 1px dashed #8d75ff66;
    border-radius: 12px;
    color: #c1b2ff;
    letter-spacing: 2px;
  }
  .footer {
    color: #777487;
    font-size: 11px;
    margin-top: 22px;
  }
  </style>

  <div class="auth">
    <div class="brand">
      <div class="logo">W</div>
      <h1>Werty</h1>
      <p>Твой мир. Твоё общение.</p>
    </div>

    <div class="panel">
      <div class="eyebrow">WELCOME TO WERTY</div>
      <h2>Начнём общаться?</h2>
      <p class="desc">Введи номер телефона, чтобы продолжить.</p>

      <label for="phone">Номер телефона</label>
      <input id="phone" type="tel" placeholder="+7 999 123-45-67">

      <button id="get-code">Получить код</button>

      <div id="code-area" hidden>
        <label for="code-input">Код подтверждения</label>
        <input id="code-input" inputmode="numeric"
          maxlength="6" placeholder="000000">
        <div class="test-code" id="code-display"></div>
        <button id="verify">Подтвердить номер</button>
      </div>

      <p id="message"></p>
    </div>

    <div class="footer">Werty © 2026</div>
  </div>
  `;

  document.getElementById("get-code").onclick = () => {
    const phone = document.getElementById("phone").value.trim();

    if (phone.replace(/\D/g, "").length < 7) {
      showMessage("Проверь номер телефона.");
      return;
    }

    generatedCode = String(
      Math.floor(100000 + Math.random() * 900000)
    );

    document.getElementById("code-area").hidden = false;
    document.getElementById("code-display").textContent =
      "ТЕСТОВЫЙ КОД: " + generatedCode;

    showMessage("Введи тестовый код.");
  };

  document.getElementById("verify").onclick = async () => {
    const entered = document.getElementById("code-input").value.trim();
    const button = document.getElementById("verify");

    if (!generatedCode || entered !== generatedCode) {
      showMessage("Неверный код.");
      return;
    }

    button.disabled = true;
    button.textContent = "Создаём аккаунт...";

    try {
      const { data, error } = await supabase.auth.signInAnonymously();

      if (error) throw error;

      if (!data.user) throw new Error("Пользователь не создан.");

      renderProfile(data.user.id);

    } catch (error) {
      showMessage("Ошибка Supabase: " + error.message);
      button.disabled = false;
      button.textContent = "Подтвердить номер";
    }
  };
}

function renderProfile(userId) {
  app.innerHTML = `
    <div class="auth">
      <div class="brand">
        <div class="logo">W</div>
        <h1>Werty</h1>
        <p>Настрой свой профиль</p>
      </div>

      <div class="panel">
        <div class="eyebrow">YOUR PROFILE</div>
        <h2>Как тебя зовут?</h2>
        <p class="desc">Заполни данные своего профиля.</p>

        <label for="first-name">Имя</label>
        <input id="first-name" placeholder="Твоё имя">

        <label for="last-name">Фамилия</label>
        <input id="last-name" placeholder="Твоя фамилия">

        <label for="username">Уникальный username</label>
        <input id="username" placeholder="например umar123">

        <button id="save-profile">Создать профиль</button>
        <p id="message"></p>
      </div>
    </div>
  `;

  document.getElementById("save-profile").onclick = async () => {
    const first = document.getElementById("first-name").value.trim();
    const last = document.getElementById("last-name").value.trim();
    const username = document.getElementById("username")
      .value.trim().toLowerCase().replace(/^@/, "");

    if (!first || !last || !username) {
      showMessage("Заполни все поля.");
      return;
    }

    if (!/^[a-z0-9_]{3,24}$/.test(username)) {
      showMessage("Username: 3–24 символа, латиница, цифры и _.");
      return;
    }

    const button = document.getElementById("save-profile");
    button.disabled = true;
    button.textContent = "Сохраняем...";

    try {
      const { error } = await supabase
        .from("profiles")
        .upsert({
          id: userId,
          username: username,
          display_name: first + " " + last
        }, { onConflict: "id" });

      if (error) throw error;

      app.innerHTML = `
        <div class="auth">
          <div class="brand">
            <div class="logo">W</div>
            <h1>Добро пожаловать!</h1>
            <p>Профиль Werty создан.</p>
          </div>
          <div class="panel">
            <h2>${first} ${last}</h2>
            <p class="desc">@${username}</p>
            <p id="message">Следующий этап: поиск друзей и личные чаты.</p>
          </div>
        </div>
      `;

    } catch (error) {
      showMessage("Ошибка сохранения: " + error.message);
      button.disabled = false;
      button.textContent = "Создать профиль";
    }
  };
}

renderAuth();

  