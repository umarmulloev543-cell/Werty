 import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = "https://pedosyqqzobxxjkeoigg.supabase.co";
const SUPABASE_KEY = "sb_publishable_7mTtCMbqGwEmhotK5pYIIg_PI2e7fz0";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const app = document.getElementById("app");

app.innerHTML = `
<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: #090912;
  color: #fff;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.auth {
  min-height: 100vh;
  min-height: 100dvh;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px 22px;
  background:
    radial-gradient(ellipse at 50% 5%, #482b9b55, transparent 48%),
    radial-gradient(ellipse at 100% 100%, #38206a33, transparent 45%),
    #090912;
}

.glow {
  position: absolute;
  width: 240px;
  height: 240px;
  background: #7546ff;
  filter: blur(130px);
  opacity: .2;
  top: 10%;
  left: -100px;
  pointer-events: none;
}

.brand {
  text-align: center;
  position: relative;
  z-index: 1;
  margin-bottom: 30px;
}

.logo {
  width: 76px;
  height: 76px;
  margin: 0 auto 17px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 25px;
  background: linear-gradient(145deg, #a18aff, #7045f5 60%, #5128c7);
  box-shadow: 0 12px 45px #774aff55,
              inset 0 1px 1px #ffffff66;
  font-size: 43px;
  font-weight: 850;
  letter-spacing: -3px;
}

.brand h1 {
  font-size: 35px;
  letter-spacing: -1.5px;
  margin: 0;
  font-weight: 800;
}

.brand p {
  margin: 8px 0 0;
  color: #9996ae;
  font-size: 14px;
}

.auth-box {
  width: 100%;
  max-width: 390px;
  position: relative;
  z-index: 1;
  padding: 27px 23px;
  border: 1px solid #ffffff12;
  border-radius: 25px;
  background: linear-gradient(145deg, #1d1b2b, #151421);
  box-shadow: 0 25px 80px #00000066;
}

.eyebrow {
  color: #a995ff;
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 2px;
  margin-bottom: 12px;
}

.auth-box h2 {
  font-size: 25px;
  letter-spacing: -.7px;
  margin: 0 0 9px;
}

.description {
  color: #9997aa;
  font-size: 13px;
  line-height: 1.5;
  margin: 0 0 25px;
}

.field-label {
  display: block;
  font-size: 12px;
  color: #c7c3d6;
  margin-bottom: 9px;
  font-weight: 600;
}

.input-wrap {
  display: flex;
  align-items: center;
  border: 1px solid #373347;
  border-radius: 14px;
  background: #11101c;
  transition: .2s;
  overflow: hidden;
}

.input-wrap:focus-within {
  border-color: #947aff;
  box-shadow: 0 0 0 3px #8c6bff1c;
}

.phone-icon {
  padding-left: 15px;
  font-size: 18px;
}

.auth-box input {
  min-width: 0;
  width: 100%;
  padding: 16px 13px;
  color: white;
  font-size: 15px;
  border: none;
  outline: none;
  background: transparent;
}

.auth-box input::placeholder {
  color: #686579;
}

.main-button {
  width: 100%;
  border: none;
  border-radius: 14px;
  padding: 16px;
  margin-top: 17px;
  color: white;
  font-size: 15px;
  font-weight: 750;
  background: linear-gradient(110deg, #936fff, #7044ed);
  box-shadow: 0 8px 25px #754cff40;
  cursor: pointer;
  transition: transform .2s, filter .2s;
}

.main-button:active {
  transform: scale(.98);
  filter: brightness(1.15);
}

.code-area {
  display: none;
  margin-top: 22px;
  padding-top: 20px;
  border-top: 1px solid #ffffff12;
}

.code-display {
  padding: 13px;
  margin-top: 12px;
  text-align: center;
  border-radius: 12px;
  background: #7657ff18;
  border: 1px dashed #8d75ff66;
  color: #c1b2ff;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 2px;
}

#message {
  min-height: 18px;
  margin: 15px 0 0;
  text-align: center;
  font-size: 12px;
  color: #b7a8ff;
  line-height: 1.5;
}

.footer {
  position: relative;
  z-index: 1;
  color: #777487;
  font-size: 11px;
  text-align: center;
  margin-top: 23px;
}

.footer span {
  color: #aa96ff;
}

@media (max-width: 380px) {
  .auth-box {
    padding: 23px 18px;
  }
  .brand h1 {
    font-size: 31px;
  }
}
</style>

<div class="auth">
  <div class="glow"></div>

  <div class="brand">
    <div class="logo">W</div>
    <h1>Werty</h1>
    <p>Твой мир. Твоё общение.</p>
  </div>

  <div class="auth-box">
    <div class="eyebrow">WELCOME TO WERTY</div>
    <h2>Начнём общаться?</h2>
    <p class="description">
      Введи номер телефона, чтобы продолжить.
    </p>

    <label class="field-label" for="phone">
      Номер телефона
    </label>

    <div class="input-wrap">
      <span class="phone-icon">☎</span>
      <input id="phone" type="tel"
        placeholder="+7 999 123-45-67"
        autocomplete="tel">
    </div>

    <button class="main-button" id="get-code">
      Получить код
    </button>

    <div class="code-area" id="code-area">
      <label class="field-label" for="code-input">
        Код подтверждения
      </label>

      <div class="input-wrap">
        <input id="code-input" inputmode="numeric"
          maxlength="6" placeholder="000000">
      </div>

      <div class="code-display" id="code-display"></div>

      <button class="main-button" id="verify">
        Подтвердить номер
      </button>
    </div>

    <p id="message"></p>
  </div>

  <div class="footer">
    Создано для общения. <span>Werty © 2026</span>
  </div>
</div>
`;

let generatedCode = "";

document.getElementById("get-code").onclick = () => {
  const phone = document.getElementById("phone").value.trim();
  const message = document.getElementById("message");

  if (phone.replace(/\D/g, "").length < 7) {
    message.textContent = "Проверь номер телефона.";
    return;
  }

  generatedCode = String(
    Math.floor(100000 + Math.random() * 900000)
  );

  document.getElementById("code-area").style.display = "block";
  document.getElementById("code-display").textContent =
    "ТЕСТОВЫЙ КОД: " + generatedCode;

  message.textContent = "Код создан. Введи его выше.";
};

document.getElementById("verify").onclick = async () => {
  const enteredCode =
    document.getElementById("code-input").value.trim();

  const message = document.getElementById("message");
  const button = document.getElementById("verify");

  if (enteredCode !== generatedCode || !generatedCode) {
    message.textContent = "Неверный код.";
    return;
  }

  button.disabled = true;
  button.textContent = "Создаём аккаунт...";

  try {
    const { data, error } =
      await supabase.auth.signInAnonymously();

    if (error) throw error;

    message.textContent = "Аккаунт создан! Добро пожаловать в Werty.";

    console.log("Werty user:", data.user.id);

  } catch (error) {
    message.textContent = "Ошибка: " + error.message;
  } finally {
    button.disabled = false;
    button.textContent = "Подтвердить номер";
  }
};
  const enteredCode =
    document.getElementById("code-input").value.trim();

  const message = document.getElementById("message");

  if (enteredCode === generatedCode && generatedCode !== "") {
    message.textContent = "Номер подтверждён! Это демоверсия.";
  } else {
    message.textContent = "Неверный код. Попробуй ещё раз.";
  }
};

