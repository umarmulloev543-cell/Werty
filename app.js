 
const app = document.getElementById("app");

app.innerHTML = `
<style>
.auth {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  font-family: Arial, sans-serif;
  color: white;
  background: #11111b;
}
.logo {
  width: 70px;
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 22px;
  background: #7657ff;
  font-size: 40px;
  font-weight: bold;
  margin-bottom: 15px;
}
.auth-box {
  width: 100%;
  max-width: 360px;
  padding: 25px;
  margin-top: 25px;
  border-radius: 22px;
  background: #1d1d2b;
}
.auth-box input {
  width: 100%;
  padding: 15px;
  margin: 9px 0;
  border: 1px solid #38384b;
  border-radius: 12px;
  background: #11111b;
  color: white;
  font-size: 16px;
}
.auth-box button {
  width: 100%;
  padding: 15px;
  margin-top: 12px;
  border: 0;
  border-radius: 12px;
  background: #7657ff;
  color: white;
  font-size: 16px;
  font-weight: bold;
}
#code-display {
  margin-top: 18px;
  color: #b6a8ff;
  text-align: center;
  font-size: 20px;
  letter-spacing: 4px;
}
#message {
  margin-top: 15px;
  text-align: center;
  color: #b6a8ff;
}
</style>

<div class="auth">
  <div class="logo">W</div>
  <h1>Werty</h1>
  <p>Твой мир общения</p>

  <div class="auth-box">
    <h2>Создать аккаунт</h2>

    <input id="phone" type="tel"
      placeholder="+7 999 123-45-67">

    <button id="get-code">Получить код</button>

    <div id="code-area" style="display:none">
      <input id="code-input" inputmode="numeric"
        maxlength="6" placeholder="Введите код">

      <div id="code-display"></div>

      <button id="verify">Подтвердить</button>
    </div>

    <p id="message"></p>
  </div>
</div>
`;

let generatedCode = "";

document.getElementById("get-code").onclick = () => {
  const phone = document.getElementById("phone").value.trim();
  const message = document.getElementById("message");

  if (phone.length < 7) {
    message.textContent = "Введите правильный номер телефона.";
    return;
  }

  generatedCode = String(
    Math.floor(100000 + Math.random() * 900000)
  );

  document.getElementById("code-area").style.display = "block";
  document.getElementById("code-display").textContent =
    "Тестовый код: " + generatedCode;

  message.textContent = "Введите тестовый код.";
};

document.getElementById("verify").onclick = () => {
  const enteredCode =
    document.getElementById("code-input").value.trim();

  const message = document.getElementById("message");

  if (enteredCode === generatedCode && generatedCode !== "") {
    message.textContent = "Номер подтверждён! (демо)";
  } else {
    message.textContent = "Неверный код. Попробуйте ещё раз.";
  }
};

console.log("Werty test phone registration loaded");

