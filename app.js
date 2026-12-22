.  
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = "https://pedosyqqzobxxjkeoigg.supabase.co";
const SUPABASE_KEY = "sb_publishable_7mTtCMbqGwEmhotK5pYIIg_PI2e7fz0";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const app = document.getElementById("app");

let currentUser = null;
let currentProfile = null;
let activeConversation = null;
let realtimeChannel = null;

const style = document.createElement("style");
style.textContent = `
*{box-sizing:border-box}
body{margin:0;background:#0b0b14;color:#fff;font-family:Arial,sans-serif}
button,input{font:inherit}
button{cursor:pointer;border:0}
.shell{min-height:100vh;min-height:100dvh;background:#0b0b14}
.top{height:72px;padding:0 20px;display:flex;align-items:center;gap:12px;border-bottom:1px solid #252337;background:#11101c}
.logo{width:42px;height:42px;border-radius:14px;background:linear-gradient(140deg,#a18aff,#6036db);display:grid;place-items:center;font-size:25px;font-weight:bold}
.brand{font-size:23px;font-weight:bold}
.content{max-width:760px;margin:auto;padding:20px}
.panel{background:#171625;border:1px solid #29263d;border-radius:20px;padding:20px;margin-bottom:16px}
h2{font-size:21px;margin:0 0 15px}
.muted{color:#9996ae;font-size:13px}
input{width:100%;padding:15px;background:#0e0d18;color:white;border:1px solid #39354d;border-radius:12px;outline:none;margin:8px 0}
input:focus{border-color:#947aff}

.primary{
  width:auto;
  min-width:140px;
  min-height:44px;
  padding:11px 20px;
  background:linear-gradient(135deg,#9878ff,#7044ed);
  color:#fff;
  border-radius:14px;
  font-size:14px;
  font-weight:650;
  margin-top:10px;
  box-shadow:0 4px 14px #7044ed35;
  transition:transform .2s,filter .2s;
}

.auth-box .primary{
  width:100%;
}

.secondary{
  min-height:40px;
  padding:9px 16px;
  background:#29243f;
  color:#d5c8ff;
  border:1px solid #494064;
  border-radius:13px;
  font-size:14px;
  font-weight:600;
  white-space:nowrap;
  transition:transform .2s,background .2s;
}

.primary:active,.secondary:active{
  transform:scale(.96);
  filter:brightness(1.15);
}

button:disabled{
  opacity:.55;
  cursor:wait;
}


.primary:active,.secondary:active{
  transform:scale(.97);
  filter:brightness(1.12);
}

button:disabled{
  opacity:.55;
  cursor:wait;
}
.item{display:flex;align-items:center;gap:13px;padding:13px 4px;border-bottom:1px solid #29263d;cursor:pointer}
.item:last-child{border:0}
.avatar{width:46px;height:46px;border-radius:50%;background:#34265d;display:grid;place-items:center;font-size:18px;font-weight:bold;flex-shrink:0;color:#d4c8ff}
.item-info{flex:1;min-width:0}
.item-name{font-weight:bold;margin-bottom:5px}
.item-sub{font-size:13px;color:#9996ae;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.row{display:flex;align-items:center;justify-content:space-between;gap:10px}
.chat-head{display:flex;align-items:center;gap:12px;margin-bottom:15px}
.back{background:#29243f;color:white;padding:11px 14px;border-radius:10px}
.messages{height:52vh;min-height:260px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:10px 0}
.bubble{max-width:82%;padding:12px 15px;border-radius:16px;background:#252338;overflow-wrap:anywhere;align-self:flex-start}
.bubble.mine{align-self:flex-end;background:#6945d8}
.time{font-size:10px;color:#c3b9df;margin-top:5px}
.send{display:flex;gap:8px}
.send input{margin:0;min-width:0}
.send button{background:#8058ed;color:white;border-radius:12px;padding:0 18px}
.notice{color:#c1b2ff;font-size:13px;margin-top:12px;white-space:pre-wrap}
.empty{text-align:center;color:#9996ae;padding:25px 10px}
.auth{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;background:radial-gradient(ellipse at 50% 5%,#482b9b55,transparent 48%),#090912}
.auth-box{width:100%;max-width:390px;background:#1b1929;border:1px solid #ffffff15;border-radius:25px;padding:26px 22px}
.auth-brand{text-align:center;margin-bottom:25px}
.auth-brand .logo{width:76px;height:76px;margin:0 auto 15px;font-size:43px;border-radius:25px}
.auth-brand h1{font-size:35px;margin:0}
[hidden]{display:none!important}
`;
document.head.appendChild(style);

function message(text) {
  const el = document.getElementById("notice");
  if (el) el.textContent = text;
}

function safeText(value) {
  return String(value || "");
}

function avatar(name) {
  return safeText(name).trim().charAt(0).toUpperCase() || "?";
}

function header() {
  return `
    <div class="top">
      <div class="logo">W</div>
      <div class="brand">Werty</div>
    </div>`;
}

function renderAuth() {
  app.innerHTML = `
    <div class="auth">
      <div style="width:100%;max-width:390px">
        <div class="auth-brand">
          <div class="logo">W</div>
          <h1>Werty</h1>
          <p class="muted">Твой мир. Твоё общение.</p>
        </div>
        <div class="auth-box">
          <h2>Начнём общаться?</h2>
          <p class="muted">Введи номер телефона для тестовой регистрации.</p>
          <input id="phone" type="tel" placeholder="+7 999 123-45-67">
          <button class="primary" id="get-code">Получить код</button>
          <div id="code-area" hidden>
            <input id="code-input" inputmode="numeric" maxlength="6" placeholder="Код из 6 цифр">
            <p class="notice" id="code-display"></p>
            <button class="primary" id="verify">Подтвердить</button>
          </div>
          <p class="notice" id="notice"></p>
        </div>
      </div>
    </div>`;

  let generatedCode = "";

  document.getElementById("get-code").onclick = () => {
    const phone = document.getElementById("phone").value.trim();
    if (phone.replace(/\\D/g, "").length < 7) {
      message("Проверь номер телефона.");
      return;
    }

    generatedCode = String(Math.floor(100000 + Math.random() * 900000));
    document.getElementById("code-area").hidden = false;
    document.getElementById("code-display").textContent =
      "ТЕСТОВЫЙ КОД: " + generatedCode;
    message("Это демонстрационный код, SMS не отправляется.");
  };

  document.getElementById("verify").onclick = async () => {
    if (document.getElementById("code-input").value.trim() !== generatedCode) {
      message("Неверный код.");
      return;
    }

    const button = document.getElementById("verify");
    button.disabled = true;
    button.textContent = "Создаём аккаунт...";

    try {
      const { data, error } = await supabase.auth.signInAnonymously();
      if (error) throw error;
      currentUser = data.user;
      await checkProfile();
    } catch (e) {
      message("Ошибка: " + e.message);
      button.disabled = false;
      button.textContent = "Подтвердить";
    }
  };
}

function renderProfile() {
  app.innerHTML = `
    <div class="auth">
      <div class="auth-box">
        <div class="auth-brand">
          <div class="logo">W</div>
          <h1>Werty</h1>
        </div>
        <h2>Создай профиль</h2>
        <input id="first" placeholder="Имя">
        <input id="last" placeholder="Фамилия">
        <input id="username" placeholder="Уникальный username">
        <button class="primary" id="save">Продолжить</button>
        <p class="notice" id="notice"></p>
      </div>
    </div>`;

  document.getElementById("save").onclick = async () => {
    const first = document.getElementById("first").value.trim();
    const last = document.getElementById("last").value.trim();
    const username = document.getElementById("username").value
      .trim().toLowerCase().replace(/^@/, "");

    if (!first || !last || !/^[a-z0-9_]{3,24}$/.test(username)) {
      message("Заполни все поля. Username: 3–24 символа, латиница, цифры и _.");
      return;
    }

    const button = document.getElementById("save");
    button.disabled = true;

    try {
      const { error } = await supabase.from("profiles").upsert({
        id: currentUser.id,
        username,
        display_name: first + " " + last
      }, { onConflict: "id" });

      if (error) throw error;
      await checkProfile();
    } catch (e) {
      message("Ошибка сохранения: " + e.message);
      button.disabled = false;
    }
  };
}

async function checkProfile() {
  const { data, error } = await supabase
    .from("profiles")
    .select("id,username,display_name,avatar_url")
    .eq("id", currentUser.id)
    .maybeSingle();

  if (error) throw error;

  if (!data || !data.username) {
    renderProfile();
    return;
  }

  currentProfile = data;
  await renderHome();
}

async function renderHome() {
  activeConversation = null;
  if (realtimeChannel) {
    await supabase.removeChannel(realtimeChannel);
    realtimeChannel = null;
  }

  
app.innerHTML = `
  <div class="shell">
    ${header()}
    <div class="content">

      <div class="row" style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:20px">
        <div>
          <div class="muted" style="font-size:13px">Добро пожаловать</div>
          <h2 style="margin:3px 0">${safeText(currentProfile.display_name)}</h2>
          <div class="muted">@${safeText(currentProfile.username)}</div>
        </div>
        <button class="secondary" id="logout">Выйти</button>
      </div>

      <div style="margin-bottom:22px">
        <input id="search" placeholder="Поиск людей и username" style="width:100%;box-sizing:border-box">
        <div id="search-results"></div>
      </div>

      <div style="margin-bottom:12px">
        <h2 style="margin:0">Мои чаты</h2>
        <div class="muted" style="font-size:13px;margin-top:4px">Твои личные переписки</div>
      </div>

      <div id="chat-list">
        <div class="empty">Загружаем чаты...</div>
      </div>

      <p class="notice" id="notice"></p>
    </div>
  </div>`;


  document.getElementById("logout").onclick = async () => {
    await supabase.auth.signOut();
    currentUser = null;
    currentProfile = null;
    renderAuth();
  };

  let searchTimer;
  document.getElementById("search").addEventListener("input", (e) => {
    clearTimeout(searchTimer);
    const query = e.target.value.trim().toLowerCase().replace(/^@/, "");
    searchTimer = setTimeout(() => searchUsers(query), 300);
  });

  await loadChats();
}

async function searchUsers(query) {
  const results = document.getElementById("search-results");
  if (!results) return;

  if (query.length < 2) {
    results.innerHTML = "";
    return;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id,username,display_name")
    .ilike("username", query + "%")
    .neq("id", currentUser.id)
    .limit(15);

  if (error) {
    results.textContent = "Ошибка поиска: " + error.message;
    return;
  }

  results.innerHTML = "";

  if (!data.length) {
    results.innerHTML = '<div class="empty">Никого не нашли.</div>';
    return;
  }

  data.forEach((person) => {
    const item = document.createElement("div");
    item.className = "item";

    const icon = document.createElement("div");
    icon.className = "avatar";
    icon.textContent = avatar(person.display_name);

    const info = document.createElement("div");
    info.className = "item-info";

    const name = document.createElement("div");
    name.className = "item-name";
    name.textContent = person.display_name;

    const username = document.createElement("div");
    username.className = "item-sub";
    username.textContent = "@" + person.username;

    const button = document.createElement("button");
    button.className = "secondary";
    button.textContent = "Написать";
    button.onclick = () => openDirectChat(person);

    info.append(name, username);
    item.append(icon, info, button);
    results.append(item);
  });
}

async function loadChats() {
  const list = document.getElementById("chat-list");
  if (!list) return;

  const { data: memberships, error } = await supabase
    .from("conversation_members")
    .select("conversation_id")
    .eq("user_id", currentUser.id);

  if (error) {
    list.textContent = "Ошибка загрузки: " + error.message;
    return;
  }

  if (!memberships.length) {
    list.innerHTML = '<div class="empty">Пока нет переписок. Найди человека выше.</div>';
    return;
  }

  const ids = [...new Set(memberships.map(x => x.conversation_id))];

  const { data: allMembers, error: memberError } = await supabase
    .from("conversation_members")
    .select("conversation_id,user_id")
    .in("conversation_id", ids);

  if (memberError) {
    list.textContent = "Ошибка участников: " + memberError.message;
    return;
  }

  const otherIds = [...new Set(
    allMembers.filter(x => x.user_id !== currentUser.id).map(x => x.user_id)
  )];

  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("id,username,display_name")
    .in("id", otherIds);

  if (profileError) {
    list.textContent = "Ошибка профилей: " + profileError.message;
    return;
  }

  list.innerHTML = "";

  for (const id of ids) {
    const member = allMembers.find(x => x.conversation_id === id && x.user_id !== currentUser.id);
    if (!member) continue;

    const person = profiles.find(x => x.id === member.user_id);
    if (!person) continue;

    const item = document.createElement("div");
    item.className = "item";

    const icon = document.createElement("div");
    icon.className = "avatar";
    icon.textContent = avatar(person.display_name);

    const info = document.createElement("div");
    info.className = "item-info";

    const name = document.createElement("div");
    name.className = "item-name";
    name.textContent = person.display_name;

    const username = document.createElement("div");
    username.className = "item-sub";
    username.textContent = "@" + person.username;

    info.append(name, username);
    item.append(icon, info);
    item.onclick = () => openChat(id, person);
    list.append(item);
  }

  if (!list.children.length) {
    list.innerHTML = '<div class="empty">Пока нет переписок.</div>';
  }
}

async function openDirectChat(person) {
  message("Открываем диалог...");

  const { data: mine, error: mineError } = await supabase
    .from("conversation_members")
    .select("conversation_id")
    .eq("user_id", currentUser.id);

  if (mineError) {
    message("Ошибка: " + mineError.message);
    return;
  }

  const ids = mine.map(x => x.conversation_id);

  if (ids.length) {
    const { data: shared, error } = await supabase
      .from("conversation_members")
      .select("conversation_id")
      .eq("user_id", person.id)
      .in("conversation_id", ids)
      .limit(1);

    if (error) {
      message("Ошибка поиска диалога: " + error.message);
      return;
    }

    if (shared.length) {
      await openChat(shared[0].conversation_id, person);
      return;
    }
  }

  try {
    const { data: conversation, error: conversationError } = await supabase
      .from("conversations")
      .insert({ created_by: currentUser.id })
      .select("id")
      .single();

    if (conversationError) throw conversationError;

    const { error: firstMemberError } = await supabase
      .from("conversation_members")
      .insert({
        conversation_id: conversation.id,
        user_id: currentUser.id
      });

    if (firstMemberError) throw firstMemberError;

    const { error: secondMemberError } = await supabase
      .from("conversation_members")
      .insert({
        conversation_id: conversation.id,
        user_id: person.id
      });

    if (secondMemberError) throw secondMemberError;

    await openChat(conversation.id, person);
  } catch (e) {
    message("Не удалось создать диалог: " + e.message);
  }
}

async function openChat(conversationId, person) {
  activeConversation = conversationId;

  if (realtimeChannel) {
    await supabase.removeChannel(realtimeChannel);
    realtimeChannel = null;
  }

  app.innerHTML = `
    <div class="shell">
      ${header()}
      <div class="content">
        <div class="panel">
          <div class="chat-head">
            <button class="back" id="back">←</button>
            <div class="avatar">${avatar(person.display_name)}</div>
            <div>
              <div class="item-name">${safeText(person.display_name)}</div>
              <div class="item-sub">@${safeText(person.username)}</div>
            </div>
          </div>
          <div class="messages" id="messages">
            <div class="empty">Загружаем сообщения...</div>
          </div>
          <div class="send">
            <input id="message-input" placeholder="Написать сообщение...">
            <button id="send">➤</button>
          </div>
          <p class="notice" id="notice"></p>
        </div>
      </div>
    </div>`;

  document.getElementById("back").onclick = renderHome;
  document.getElementById("send").onclick = sendMessage;
  document.getElementById("message-input").onkeydown = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  await loadMessages();

  realtimeChannel = supabase
    .channel("messages-" + conversationId)
    .on("postgres_changes", {
      event: "*",
      schema: "public",
      table: "messages",
      filter: "conversation_id=eq." + conversationId
    }, () => loadMessages())
    .subscribe();
}

async function loadMessages() {
  const box = document.getElementById("messages");
  if (!box || !activeConversation) return;

  const { data, error } = await supabase
    .from("messages")
    .select("id,sender_id,body,created_at")
    .eq("conversation_id", activeConversation)
    .order("created_at", { ascending: true })
    .limit(200);

  if (error) {
    box.textContent = "Ошибка загрузки сообщений: " + error.message;
    return;
  }

  box.innerHTML = "";

  if (!data.length) {
    box.innerHTML = '<div class="empty">Напиши первое сообщение.</div>';
    return;
  }

  data.forEach((msg) => {
    const bubble = document.createElement("div");
    bubble.className = "bubble" + (msg.sender_id === currentUser.id ? " mine" : "");
    bubble.textContent = msg.body;

    const time = document.createElement("div");
    time.className = "time";
    time.textContent = new Date(msg.created_at).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });

    bubble.append(time);
    box.append(bubble);
  });

  box.scrollTop = box.scrollHeight;
}

async function sendMessage() {
  const input = document.getElementById("message-input");
  const button = document.getElementById("send");
  if (!input || !activeConversation) return;

  const body = input.value.trim();
  if (!body) return;

  button.disabled = true;

  const { error } = await supabase.from("messages").insert({
    conversation_id: activeConversation,
    sender_id: currentUser.id,
    body
  });

  button.disabled = false;

  if (error) {
    message("Ошибка отправки: " + error.message);
    return;
  }

  input.value = "";
  await loadMessages();
}

async function start() {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    renderAuth();
    return;
  }

  if (!data.session) {
    renderAuth();
    return;
  }

  currentUser = data.session.user;

  try {
    await checkProfile();
  } catch (e) {
    app.innerHTML = `<div class="auth"><div class="auth-box">
      <h2>Ошибка Werty</h2><p class="notice"></p>
      <button class="primary" id="retry">Повторить</button>
    </div></div>`;
    app.querySelector(".notice").textContent = e.message;
    document.getElementById("retry").onclick = start;
  }
}

start();

