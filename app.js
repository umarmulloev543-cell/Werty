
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
:root{color-scheme:dark}
body{margin:0;background:#0b0a13;color:#fff;font-family:Arial,sans-serif}
button,input{font:inherit}
button{cursor:pointer;border:0}
[hidden]{display:none!important}
.shell{min-height:100vh;min-height:100dvh;background:#0b0a13;padding-bottom:82px}
.top{height:72px;padding:0 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #252137;background:#11101c;position:sticky;top:0;z-index:5}
.brand-wrap{display:flex;align-items:center;gap:11px}
.logo{width:43px;height:43px;border-radius:15px;background:linear-gradient(140deg,#ad91ff,#6338dc);display:grid;place-items:center;font-size:25px;font-weight:bold;box-shadow:0 5px 20px #8155ed45}
.brand{font-size:23px;font-weight:800;letter-spacing:-.7px}
.top-actions{display:flex;gap:10px}
.icon-btn{width:42px;height:42px;border-radius:14px;background:#211d32;color:#d9ceff;font-size:20px}
.content{width:100%;max-width:760px;margin:auto;padding:20px 18px}
.welcome{display:flex;align-items:center;justify-content:space-between;margin:5px 0 22px}
.welcome h1{font-size:25px;margin:4px 0 5px;letter-spacing:-.6px}
.muted{color:#9995ae;font-size:13px}
.username{color:#ad9be8;font-size:13px}
.section-title{font-size:20px;font-weight:750;letter-spacing:-.4px}
.section-sub{font-size:12px;color:#8f8aa4;margin-top:5px}
.search-wrap{height:52px;background:#191727;border:1px solid #302b45;border-radius:17px;display:flex;align-items:center;padding:0 15px;gap:10px;margin-bottom:25px}
.search-icon{font-size:19px;color:#a994ef}
.search-wrap input{width:100%;border:0!important;background:transparent!important;outline:none;color:white;padding:12px 0;margin:0!important}
.search-wrap input::placeholder{color:#827d96}
.chat-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:9px}
.chat-count{font-size:12px;color:#9a8acb;background:#28213d;padding:6px 10px;border-radius:20px}
.chat-list{background:#151421;border:1px solid #27243a;border-radius:21px;padding:5px 13px}
.item{display:flex;align-items:center;gap:12px;padding:14px 2px;border-bottom:1px solid #29263a;cursor:pointer;min-width:0}
.item:last-child{border-bottom:0}
.item:active{opacity:.7}
.avatar{width:51px;height:51px;border-radius:18px;background:linear-gradient(145deg,#7654c9,#39265f);display:grid;place-items:center;font-size:19px;font-weight:bold;flex-shrink:0;color:#eee8ff}
.item-info{flex:1;min-width:0}
.item-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.item-name{font-weight:700;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.item-time{font-size:11px;color:#88839d;white-space:nowrap}
.item-sub{font-size:13px;color:#9995ae;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:6px}
.chat-right{display:flex;flex-direction:column;align-items:flex-end;gap:7px}
.unread{background:#8158ed;color:white;min-width:19px;height:19px;border-radius:20px;display:grid;place-items:center;font-size:11px;padding:0 5px}
.empty{text-align:center;color:#9996ae;padding:30px 12px;font-size:14px;line-height:1.5}
.notice{color:#c1b2ff;font-size:13px;margin-top:12px;white-space:pre-wrap}
.primary{min-height:45px;padding:11px 20px;background:linear-gradient(135deg,#9878ff,#7044ed);color:#fff;border-radius:14px;font-size:14px;font-weight:700;box-shadow:0 4px 14px #7044ed35}
.secondary{min-height:39px;padding:9px 14px;background:#29243f;color:#d5c8ff;border:1px solid #494064;border-radius:13px;font-size:13px;font-weight:600;white-space:nowrap}
button:disabled{opacity:.55;cursor:wait}
.bottom-nav{position:fixed;bottom:0;left:0;right:0;height:72px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:#151321ed;border-top:1px solid #302b43;display:flex;justify-content:center;gap:8px;z-index:10;backdrop-filter:blur(16px)}
.nav-btn{flex:1;max-width:180px;background:transparent;color:#817b96;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:11px}
.nav-btn span:first-child{font-size:21px}
.nav-btn.active{background:#2b2244;color:#c5afff}
.auth{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;background:radial-gradient(ellipse at 50% 5%,#482b9b55,transparent 48%),#090912}
.auth-box{width:100%;max-width:390px;background:#1b1929;border:1px solid #ffffff15;border-radius:25px;padding:26px 22px}
.auth-brand{text-align:center;margin-bottom:25px}
.auth-brand .logo{width:76px;height:76px;margin:0 auto 15px;font-size:43px;border-radius:25px}
.auth-brand h1{font-size:35px;margin:0}
.auth-box h2{font-size:21px;margin:0 0 10px}
.auth-box input{width:100%;padding:15px;background:#0e0d18;color:white;border:1px solid #39354d;border-radius:12px;outline:none;margin:8px 0}
.auth-box input:focus{border-color:#947aff}
.auth-box .primary{width:100%;margin-top:10px}
.profile-card{background:#171625;border:1px solid #29263d;border-radius:20px;padding:22px;text-align:center;margin-top:20px}
.profile-card .avatar{width:80px;height:80px;border-radius:27px;margin:0 auto 14px;font-size:30px}
.chat-shell{min-height:100vh;min-height:100dvh;background:#0b0a13;display:flex;flex-direction:column}
.chat-top{height:70px;padding:0 15px;display:flex;align-items:center;gap:12px;background:#151321;border-bottom:1px solid #302b43;position:sticky;top:0;z-index:3}
.back{width:40px;height:40px;background:#29243f;color:white;border-radius:13px;font-size:21px}
.chat-person{display:flex;align-items:center;gap:10px;min-width:0}
.chat-person .avatar{width:42px;height:42px;border-radius:15px}
.chat-person-info{min-width:0}
.chat-person-info .item-name{font-size:15px}
.chat-person-info .item-sub{margin-top:3px}
.messages{flex:1;min-height:250px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:18px 15px;max-width:760px;width:100%;margin:0 auto}
.bubble{max-width:82%;padding:12px 15px;border-radius:17px;background:#252338;overflow-wrap:anywhere;align-self:flex-start;font-size:14px;line-height:1.4}
.bubble.mine{align-self:flex-end;background:linear-gradient(135deg,#7954df,#5935bd);border-bottom-right-radius:5px}
.bubble:not(.mine){border-bottom-left-radius:5px}
.time{font-size:10px;color:#d0c4ed;margin-top:5px;text-align:right}
.send-area{padding:10px 13px calc(12px + env(safe-area-inset-bottom));background:#151321;border-top:1px solid #302b43}
.send{display:flex;gap:9px;max-width:760px;margin:auto}
.send input{flex:1;min-width:0;margin:0;background:#242137;color:white;border:1px solid #39334f;border-radius:16px;padding:14px;outline:none}
.send button{width:49px;border-radius:15px;background:linear-gradient(135deg,#9878ff,#7044ed);color:white;font-size:20px}
@media(min-width:700px){
 .content{padding:28px 25px}
 .chat-shell{max-width:900px;margin:auto;border-left:1px solid #27243a;border-right:1px solid #27243a}
}
`;
document.head.appendChild(style);

function message(text) {
  const el = document.getElementById("notice");
  if (el) el.textContent = text;
}

function safeText(value) {
  return String(value || "");
}

function escapeHTML(value) {
  return safeText(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[char]);
}

function avatar(name) {
  return escapeHTML(safeText(name).trim().charAt(0).toUpperCase() || "?");
}

function header() {
  return `
    <header class="top">
      <div class="brand-wrap">
        <div class="logo">W</div>
        <div class="brand">Werty</div>
      </div>
      <div class="top-actions">
        <button class="icon-btn" id="new-chat" aria-label="Новый чат">＋</button>
        <button class="icon-btn" id="open-profile" aria-label="Профиль">♙</button>
      </div>
    </header>`;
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
    if (phone.replace(/\D/g, "").length < 7) {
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
      <main class="content">
        <section class="welcome">
          <div>
            <div class="muted">Добро пожаловать</div>
            <h1>${escapeHTML(currentProfile.display_name)}</h1>
            <div class="username">@${escapeHTML(currentProfile.username)}</div>
          </div>
          <button class="secondary" id="logout">Выйти</button>
        </section>

        <div class="search-wrap">
          <span class="search-icon">⌕</span>
          <input id="search" placeholder="Поиск людей и сообщений" autocomplete="off">
        </div>
        <div id="search-results"></div>

        <section>
          <div class="chat-heading">
            <div>
              <div class="section-title">Сообщения</div>
              <div class="section-sub">Твои личные переписки</div>
            </div>
            <span class="chat-count">Все чаты</span>
          </div>
          <div class="chat-list" id="chat-list">
            <div class="empty">Загружаем чаты...</div>
          </div>
        </section>
        <p class="notice" id="notice"></p>
      </main>

      <nav class="bottom-nav">
        <button class="nav-btn active" id="nav-chats"><span>▣</span><span>Чаты</span></button>
        <button class="nav-btn" id="nav-contacts"><span>♧</span><span>Контакты</span></button>
        <button class="nav-btn" id="nav-profile"><span>♙</span><span>Профиль</span></button>
      </nav>
    </div>`;

  document.getElementById("logout").onclick = async () => {
    await supabase.auth.signOut();
    currentUser = null;
    currentProfile = null;
    renderAuth();
  };

  document.getElementById("open-profile").onclick = renderMyProfile;
  document.getElementById("new-chat").onclick = () =>
    document.getElementById("search").focus();

  document.getElementById("nav-chats").onclick = () =>
    document.getElementById("chat-list").scrollIntoView({ behavior:"smooth" });

  document.getElementById("nav-contacts").onclick = () =>
    document.getElementById("search").focus();

  document.getElementById("nav-profile").onclick = renderMyProfile;

  let searchTimer;
  document.getElementById("search").addEventListener("input", (e) => {
    clearTimeout(searchTimer);
    const query = e.target.value.trim().toLowerCase().replace(/^@/, "");
    searchTimer = setTimeout(() => searchUsers(query), 300);
  });

  await loadChats();
}

async function renderMyProfile() {
  if (!currentProfile) return;

  app.innerHTML = `
    <div class="shell">
      ${header()}
      <main class="content">
        <button class="secondary" id="back-home">← Назад</button>
        <div class="profile-card">
          <div class="avatar">${avatar(currentProfile.display_name)}</div>
          <h2>${escapeHTML(currentProfile.display_name)}</h2>
          <p class="username">@${escapeHTML(currentProfile.username)}</p>
          <p class="muted">Профиль Werty</p>
        </div>
        <p class="notice" id="notice"></p>
        <button class="secondary" id="logout" style="width:100%;margin-top:15px">Выйти из аккаунта</button>
      </main>
    </div>`;

  document.getElementById("back-home").onclick = renderHome;
  document.getElementById("open-profile").onclick = renderMyProfile;
  document.getElementById("new-chat").onclick = renderHome;

  document.getElementById("logout").onclick = async () => {
    await supabase.auth.signOut();
    currentUser = null;
    currentProfile = null;
    renderAuth();
  };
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

  const box = document.createElement("div");
  box.className = "chat-list";
  box.style.marginBottom = "20px";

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
    box.append(item);
  });

  results.append(box);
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
    list.innerHTML = '<div class="empty">Пока нет переписок.<br>Найди человека через поиск выше.</div>';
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
    const member = allMembers.find(x =>
      x.conversation_id === id && x.user_id !== currentUser.id
    );
    if (!member) continue;

    const person = profiles.find(x => x.id === member.user_id);
    if (!person) continue;

    let preview = "Начни общение";
    let time = "";

    const { data: lastMessages } = await supabase
      .from("messages")
      .select("body,created_at")
      .eq("conversation_id", id)
      .order("created_at", { ascending:false })
      .limit(1);

    if (lastMessages && lastMessages.length) {
      preview = lastMessages[0].body;
      time = new Date(lastMessages[0].created_at).toLocaleTimeString([], {
        hour:"2-digit", minute:"2-digit"
      });
    }

    const item = document.createElement("div");
    item.className = "item";

    const icon = document.createElement("div");
    icon.className = "avatar";
    icon.textContent = avatar(person.display_name);

    const info = document.createElement("div");
    info.className = "item-info";

    const top = document.createElement("div");
    top.className = "item-top";

    const name = document.createElement("div");
    name.className = "item-name";
    name.textContent = person.display_name;

    const clock = document.createElement("div");
    clock.className = "item-time";
    clock.textContent = time;

    top.append(name, clock);

    const sub = document.createElement("div");
    sub.className = "item-sub";
    sub.textContent = preview;

    info.append(top, sub);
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
    <div class="chat-shell">
      <header class="chat-top">
        <button class="back" id="back">‹</button>
        <div class="chat-person">
          <div class="avatar">${avatar(person.display_name)}</div>
          <div class="chat-person-info">
            <div class="item-name">${escapeHTML(person.display_name)}</div>
            <div class="item-sub">@${escapeHTML(person.username)}</div>
          </div>
        </div>
      </header>
      <div class="messages" id="messages">
        <div class="empty">Загружаем сообщения...</div>
      </div>
      <div class="send-area">
        <div class="send">
          <input id="message-input" placeholder="Написать сообщение..." autocomplete="off">
          <button id="send" aria-label="Отправить">➤</button>
        </div>
        <p class="notice" id="notice"></p>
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
    .order("created_at", { ascending:true })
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
    bubble.className = "bubble" + (
      msg.sender_id === currentUser.id ? " mine" : ""
    );
    bubble.textContent = msg.body;

    const time = document.createElement("div");
    time.className = "time";
    time.textContent = new Date(msg.created_at).toLocaleTimeString([], {
      hour:"2-digit", minute:"2-digit"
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
      <h2>Ошибка Werty</h2><p class="notice" id="error-text"></p>
      <button class="primary" id="retry">Повторить</button>
    </div></div>`;
    document.getElementById("error-text").textContent = e.message;
    document.getElementById("retry").onclick = start;
  }
}

start();
