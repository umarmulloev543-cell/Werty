import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = "https://pedosyqqzobxxjkeoigg.supabase.co";
const SUPABASE_KEY = "sb_publishable_7mTtCMbqGwEmhotK5pYIIg_PI2e7fz0";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const app = document.getElementById("app");

let currentUser = null;
let currentProfile = null;
let activeConversation = null;
let activePerson = null;
let realtimeChannel = null;
let currentView = "chats";
let searchTimer = null;
let searchSequence = 0;
let messageSequence = 0;
let chatCache = [];

const style = document.createElement("style");
style.textContent = `
:root{color-scheme:dark;--bg:#090811;--panel:#13111f;--panel2:#1b1929;--panel3:#252139;--line:#302b43;--text:#f7f5ff;--muted:#9891aa;--purple:#9673ff;--purple2:#6943d1;--safe:env(safe-area-inset-bottom,0px)}
*{box-sizing:border-box}html,body,#app{margin:0;width:100%;min-height:100%;background:var(--bg);color:var(--text);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}body{min-height:100vh;min-height:100dvh}button,input{font:inherit}button{border:0;cursor:pointer}button:disabled{opacity:.55;cursor:wait}[hidden]{display:none!important}button:focus-visible,input:focus-visible{outline:2px solid #b49aff;outline-offset:2px}
.auth-screen{min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:22px;background:radial-gradient(ellipse at 50% 0%,#50318b55,transparent 48%),var(--bg)}.auth-wrap{width:100%;max-width:410px}.auth-brand{text-align:center;margin-bottom:25px}.logo{width:58px;height:58px;display:grid;place-items:center;margin:auto;border-radius:20px;background:linear-gradient(145deg,#b79cff,#7044dc);box-shadow:0 10px 30px #8054e64a;color:white;font-size:32px;font-weight:900}.auth-brand h1{font-size:37px;letter-spacing:-1.5px;margin:12px 0 4px}.tagline{font-size:13px;color:var(--muted);margin:0}.auth-card{padding:25px 22px;border:1px solid #ffffff17;border-radius:25px;background:#191727;box-shadow:0 25px 70px #0008}.auth-card h2{margin:0 0 8px;font-size:22px}.muted{color:var(--muted)}.small{font-size:13px;line-height:1.5}.field{width:100%;height:50px;padding:0 14px;margin:8px 0;border-radius:13px;border:1px solid #3b3650;background:#100f19;color:white;outline:0}.field:focus{border-color:var(--purple);box-shadow:0 0 0 3px #9673ff22}.primary{min-height:46px;padding:11px 18px;border-radius:14px;background:linear-gradient(135deg,#a487ff,#7046df);color:white;font-weight:750;box-shadow:0 7px 20px #7046df35}.auth-card .primary{width:100%;margin-top:10px}.secondary{min-height:39px;padding:9px 14px;border:1px solid #494064;border-radius:13px;background:#29243f;color:#dfd4ff;font-size:13px;font-weight:650}.notice{min-height:18px;margin:12px 2px 0;color:#c7b6ff;font-size:12px;white-space:pre-wrap;line-height:1.5}
.app-shell{height:100vh;height:100dvh;min-height:500px;display:flex;overflow:hidden;background:radial-gradient(ellipse at 90% -20%,#56378b2b,transparent 45%),var(--bg)}.sidebar{width:365px;max-width:42vw;flex:0 0 365px;display:flex;flex-direction:column;border-right:1px solid var(--line);background:#11101b;min-height:0}.sidebar-top{padding:17px 18px 13px;border-bottom:1px solid #29253a}.brand-row{display:flex;align-items:center;gap:12px}.brand-row .logo{width:42px;height:42px;border-radius:15px;font-size:24px;margin:0}.brand-name{font-size:23px;font-weight:850;letter-spacing:-.8px}.brand-sub{font-size:11px;color:#928aa8;margin-top:2px}.top-actions{margin-left:auto;display:flex;gap:8px}.icon-btn{width:40px;height:40px;border-radius:13px;background:#252139;color:#e3d9ff;font-size:21px}.sidebar-tools{padding:14px 15px 10px}.search-box{height:46px;display:flex;align-items:center;gap:10px;padding:0 13px;border:1px solid #342e4d;border-radius:14px;background:#1a1828}.search-box span{font-size:19px;color:#bba5ff}.search-box input{width:100%;min-width:0;border:0;outline:0;background:transparent;color:#fff;font-size:14px}.search-box input::placeholder{color:#79728d}.tabs{display:flex;gap:5px;padding:0 15px 12px}.tab{flex:1;padding:10px 6px;border-radius:11px;background:transparent;color:#8f88a3;font-size:12px;font-weight:650}.tab.active{background:#2b2244;color:#d0bdff}.list-scroll{flex:1;overflow-y:auto;padding:0 10px 12px}.list-caption{padding:7px 9px 9px;color:#827b96;font-size:11px;text-transform:uppercase;letter-spacing:1px;font-weight:750}.person-row{width:100%;display:flex;align-items:center;gap:11px;padding:11px 9px;margin:2px 0;border-radius:15px;background:transparent;color:inherit;text-align:left}.person-row:hover,.person-row.selected{background:#27223a}.avatar{width:48px;height:48px;flex:0 0 48px;display:grid;place-items:center;border-radius:17px;background:linear-gradient(145deg,#a184ed,#4e348c);color:#fff;font-size:18px;font-weight:800;overflow:hidden}.avatar img{width:100%;height:100%;object-fit:cover}.person-main{flex:1;min-width:0}.person-line{display:flex;align-items:center;justify-content:space-between;gap:8px}.person-name{font-size:14px;font-weight:750;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.person-time{font-size:10px;color:#827b96;white-space:nowrap}.person-preview{font-size:12px;color:#9690a6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:5px}.empty{padding:28px 15px;text-align:center;color:#8f89a2;font-size:13px;line-height:1.6}.sidebar-bottom{padding:10px 12px calc(10px + var(--safe));border-top:1px solid var(--line);display:flex;gap:7px;background:#151321}.nav-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;border-radius:13px;background:transparent;color:#817b96;font-size:10px}.nav-item .nav-icon{font-size:19px}.nav-item.active{background:#2b2244;color:#cbbaff}
.main-panel{flex:1;min-width:0;display:flex;flex-direction:column;position:relative;background:radial-gradient(ellipse at 50% 0%,#39275a22,transparent 45%),#0c0b14}.welcome-panel{flex:1;display:flex;align-items:center;justify-content:center;text-align:center;padding:30px}.welcome-inner{max-width:420px}.welcome-mark{width:92px;height:92px;border-radius:31px;display:grid;place-items:center;margin:0 auto 22px;background:linear-gradient(145deg,#a98aff,#5d39bd);font-size:48px;font-weight:900;box-shadow:0 15px 50px #7046df44}.welcome-panel h1{font-size:29px;letter-spacing:-1px;margin:0 0 10px}.welcome-panel p{font-size:14px;color:#938ba6;line-height:1.7;margin:0}.chat-view{height:100%;min-height:0;display:flex;flex-direction:column}.chat-header{height:72px;flex:0 0 72px;display:flex;align-items:center;gap:12px;padding:0 20px;border-bottom:1px solid var(--line);background:#151321d9}.chat-header .avatar{width:43px;height:43px;flex-basis:43px;border-radius:15px}.chat-header-info{min-width:0}.chat-header-info strong{display:block;font-size:14px}.chat-header-info small{display:block;color:#a49bb7;font-size:11px;margin-top:4px}.chat-header-actions{margin-left:auto;display:flex;gap:8px}.messages{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:9px;padding:20px max(16px,calc((100% - 760px)/2))}.bubble{max-width:min(78%,520px);align-self:flex-start;padding:11px 14px;border-radius:17px 17px 17px 5px;background:#28253a;color:#f5f2ff;font-size:14px;line-height:1.45;overflow-wrap:anywhere;white-space:pre-wrap}.bubble.mine{align-self:flex-end;border-radius:17px 17px 5px 17px;background:linear-gradient(135deg,#805ce1,#5e3bc0)}.bubble-time{font-size:10px;color:#cfc3e9;text-align:right;margin-top:5px}.send-area{padding:12px 16px calc(13px + var(--safe));border-top:1px solid var(--line);background:#151321}.send-row{display:flex;gap:9px;max-width:790px;margin:auto}.send-row input{height:48px;flex:1;min-width:0;padding:0 15px;border:1px solid #39334f;border-radius:16px;background:#242137;color:white;outline:none}.send-row button{width:50px;border-radius:15px;background:linear-gradient(135deg,#9878ff,#7044ed);color:white;font-size:20px}.profile-view{width:100%;max-width:650px;margin:auto;padding:28px 22px}.profile-hero{padding:28px 20px;text-align:center;border:1px solid var(--line);border-radius:24px;background:linear-gradient(145deg,#211c35,#151321)}.profile-hero .avatar{width:88px;height:88px;border-radius:29px;margin:0 auto 15px;font-size:32px}.profile-hero h2{font-size:23px;margin:0 0 5px}.profile-hero p{margin:0;color:#b39cf0;font-size:13px}.profile-detail{margin-top:15px;padding:17px;border-radius:17px;background:#191727;border:1px solid #2d2841}.detail-label{font-size:11px;color:#8e87a1;text-transform:uppercase;letter-spacing:.8px}.detail-value{font-size:14px;margin-top:6px}.profile-actions{display:flex;gap:9px;margin-top:15px;flex-wrap:wrap}.mobile-back{display:none}.mobile-only{display:none}
@media(max-width:720px){.app-shell{min-height:100dvh}.sidebar{width:100%;max-width:none;flex:1;border:0}.main-panel{display:none}.app-shell.mobile-chat .sidebar{display:none}.app-shell.mobile-chat .main-panel{display:flex;width:100%}.mobile-back{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:#29243f;color:white;font-size:22px}.sidebar-top{padding-top:calc(13px + env(safe-area-inset-top))}.sidebar-bottom{padding-bottom:calc(8px + var(--safe))}.messages{padding:15px 13px}.chat-header{padding:0 12px}.profile-view{padding:20px 15px}}
@media(min-width:721px){.sidebar-bottom{padding-bottom:12px}}
`;
document.head.appendChild(style);

const $ = id => document.getElementById(id);
const text = value => String(value ?? "");
const esc = value => text(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const firstLetter = name => esc(text(name).trim().charAt(0).toUpperCase() || "?");
const avatarHTML = person => `<div class="avatar">${person?.avatar_url ? `<img src="${esc(person.avatar_url)}" alt="">` : firstLetter(person?.display_name)}</div>`;
const clock = value => value ? new Date(value).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) : "";

function notice(value) { const node = $("notice"); if (node) node.textContent = value || ""; }
function removeRealtime() { if (realtimeChannel) { supabase.removeChannel(realtimeChannel); realtimeChannel = null; } }
function setMobileChat(value) { $("app-shell")?.classList.toggle("mobile-chat", !!value); }
function showFatal(error) {
  app.innerHTML = `<section class="auth-screen"><div class="auth-wrap"><div class="auth-card"><h2>Werty не смог загрузиться</h2><p class="small muted" id="fatal-text"></p><button class="primary" id="retry" style="width:100%">Повторить</button></div></div></section>`;
  $("fatal-text").textContent = error?.message || String(error);
  $("retry").onclick = start;
}

function renderAuth() {
  removeRealtime();
  app.innerHTML = `<section class="auth-screen"><div class="auth-wrap"><div class="auth-brand"><div class="logo">W</div><h1>Werty</h1><p class="tagline">Твой мир. Твоё общение.</p></div><div class="auth-card"><h2>Добро пожаловать</h2><p class="small muted">Введи номер телефона для тестовой регистрации.</p><input class="field" id="phone" type="tel" placeholder="+7 999 123-45-67" autocomplete="tel"><button class="primary" id="get-code">Получить код</button><div id="code-area" hidden><input class="field" id="code-input" inputmode="numeric" maxlength="6" placeholder="Код из 6 цифр"><p class="notice" id="code-display"></p><button class="primary" id="verify">Подтвердить</button></div><p class="notice" id="notice"></p></div></div></section>`;
  let generatedCode = "";
  $("get-code").onclick = () => {
    if ($("phone").value.replace(/\D/g, "").length < 7) return notice("Проверь номер телефона.");
    generatedCode = String(Math.floor(100000 + Math.random() * 900000));
    $("code-area").hidden = false;
    $("code-display").textContent = "ТЕСТОВЫЙ КОД: " + generatedCode;
    notice("Это демонстрационный код. SMS пока не отправляется.");
  };
  $("verify").onclick = async () => {
    if (!generatedCode || $("code-input").value.trim() !== generatedCode) return notice("Неверный код.");
    const button = $("verify"); button.disabled = true; button.textContent = "Создаём аккаунт...";
    try {
      const {data,error} = await supabase.auth.signInAnonymously();
      if (error) throw error;
      currentUser = data.user;
      await checkProfile();
    } catch (error) { notice("Ошибка: " + error.message); button.disabled = false; button.textContent = "Подтвердить"; }
  };
}

function renderCreateProfile() {
  app.innerHTML = `<section class="auth-screen"><div class="auth-wrap"><div class="auth-brand"><div class="logo">W</div><h1>Werty</h1><p class="tagline">Настроим твой профиль</p></div><div class="auth-card"><h2>Как тебя зовут?</h2><p class="small muted">Имя увидят люди, с которыми ты общаешься.</p><input class="field" id="first" placeholder="Имя" maxlength="35"><input class="field" id="last" placeholder="Фамилия" maxlength="35"><input class="field" id="username" placeholder="Уникальный username" maxlength="24" autocapitalize="none"><button class="primary" id="save-profile">Продолжить</button><p class="notice" id="notice"></p></div></div></section>`;
  $("save-profile").onclick = async () => {
    const first = $("first").value.trim(), last = $("last").value.trim();
    const username = $("username").value.trim().toLowerCase().replace(/^@/, "");
    if (!first || !last || !/^[a-z0-9_]{3,24}$/.test(username)) return notice("Заполни имя и фамилию. Username: 3–24 символа, латиница, цифры и _.");
    const button = $("save-profile"); button.disabled = true;
    try {
      const {error} = await supabase.from("profiles").upsert({id:currentUser.id,username,display_name:first+" "+last},{onConflict:"id"});
      if (error) throw error;
      await checkProfile();
    } catch (error) { notice("Не удалось сохранить: " + error.message); button.disabled = false; }
  };
}

async function checkProfile() {
  const {data,error} = await supabase.from("profiles").select("id,username,display_name,avatar_url").eq("id",currentUser.id).maybeSingle();
  if (error) throw error;
  if (!data?.username) return renderCreateProfile();
  currentProfile = data;
  renderApp();
}

function renderApp() {
  removeRealtime(); activeConversation = null; activePerson = null; currentView = "chats";
  app.innerHTML = `<div class="app-shell" id="app-shell"><aside class="sidebar"><div class="sidebar-top"><div class="brand-row"><div class="logo">W</div><div><div class="brand-name">Werty</div><div class="brand-sub">Твой мир общения</div></div><div class="top-actions"><button class="icon-btn" id="new-chat" aria-label="Новый чат" title="Новый чат">＋</button><button class="icon-btn" id="top-profile" aria-label="Профиль" title="Профиль">♙</button></div></div></div><div class="sidebar-tools"><label class="search-box"><span>⌕</span><input id="search" placeholder="Поиск людей по username..." autocomplete="off"></label></div><div class="tabs"><button class="tab active" id="tab-chats">Чаты</button><button class="tab" id="tab-contacts">Контакты</button></div><div class="list-scroll" id="side-list"><div class="empty">Загружаем чаты...</div></div><nav class="sidebar-bottom"><button class="nav-item active" id="nav-chats"><span class="nav-icon">▣</span>Чаты</button><button class="nav-item" id="nav-contacts"><span class="nav-icon">♧</span>Контакты</button><button class="nav-item" id="nav-profile"><span class="nav-icon">♙</span>Профиль</button></nav></aside><main class="main-panel" id="main-panel"><section class="welcome-panel"><div class="welcome-inner"><div class="welcome-mark">W</div><h1>Добро пожаловать в Werty</h1><p>Выбери диалог слева или нажми «＋», чтобы найти человека и начать общение.</p></div></section></main></div>`;
  $("new-chat").onclick = () => { setView("contacts"); $("search").focus(); };
  $("top-profile").onclick = () => setView("profile");
  $("nav-chats").onclick = () => setView("chats");
  $("nav-contacts").onclick = () => setView("contacts");
  $("nav-profile").onclick = () => setView("profile");
  $("tab-chats").onclick = () => setView("chats");
  $("tab-contacts").onclick = () => setView("contacts");
  $("search").addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => searchUsers($("search").value.trim()), 280);
  });
  loadChats();
}

function setView(view) {
  currentView = view;
  $("nav-chats")?.classList.toggle("active",view==="chats");
  $("nav-contacts")?.classList.toggle("active",view==="contacts");
  $("nav-profile")?.classList.toggle("active",view==="profile");
  $("tab-chats")?.classList.toggle("active",view==="chats");
  $("tab-contacts")?.classList.toggle("active",view==="contacts");
  if (view === "chats") { setMobileChat(false); loadChats(); }
  if (view === "contacts") { setMobileChat(false); renderContacts(); }
  if (view === "profile") { setMobileChat(true); renderProfileView(); }
}

function renderProfileView() {
  const panel = $("main-panel");
  panel.innerHTML = `<section class="profile-view"><header class="chat-header"><button class="mobile-back" id="profile-back" aria-label="Назад">‹</button><div class="chat-header-info"><strong>Мой профиль</strong><small>Настройки аккаунта</small></div></header><div class="profile-hero">${avatarHTML(currentProfile)}<h2>${esc(currentProfile.display_name)}</h2><p>@${esc(currentProfile.username)}</p></div><div class="profile-detail"><div class="detail-label">Имя профиля</div><div class="detail-value">${esc(currentProfile.display_name)}</div></div><div class="profile-detail"><div class="detail-label">Имя пользователя</div><div class="detail-value">@${esc(currentProfile.username)}</div></div><div class="profile-actions"><button class="secondary" id="edit-profile">Изменить имя</button><button class="secondary" id="logout">Выйти из аккаунта</button></div><p class="notice" id="notice"></p></section>`;
  $("profile-back").onclick = () => setView("chats");
  $("edit-profile").onclick = async () => {
    const value = prompt("Новое отображаемое имя:", currentProfile.display_name);
    if (value === null) return;
    const name = value.trim(); if (!name) return notice("Имя не может быть пустым.");
    const button = $("edit-profile"); button.disabled = true;
    const {error} = await supabase.from("profiles").update({display_name:name}).eq("id",currentUser.id);
    if (error) { notice("Ошибка: " + error.message); button.disabled = false; return; }
    currentProfile.display_name = name; renderProfileView();
  };
  $("logout").onclick = logout;
}

async function logout() {
  removeRealtime();
  const {error} = await supabase.auth.signOut();
  if (error) return notice("Не удалось выйти: " + error.message);
  currentUser = null; currentProfile = null; renderAuth();
}

function renderContacts() {
  $("side-list").innerHTML = `<div class="list-caption">Контакты</div><div class="empty">Найди человека по username в строке поиска выше.<br>Нажми «Написать», чтобы открыть личный чат.</div>`;
  $("main-panel").innerHTML = `<section class="welcome-panel"><div class="welcome-inner"><div class="welcome-mark">♧</div><h1>Контакты</h1><p>Введи username в поиске слева. Найденный человек появится здесь.</p></div></section>`;
  const query = $("search").value.trim();
  if (query.length >= 2) searchUsers(query);
}

async function searchUsers(rawQuery) {
  const query = rawQuery.toLowerCase().replace(/^@/, "").trim();
  const request = ++searchSequence;
  if (currentView === "chats" && query.length < 2) { loadChats(); return; }
  if (query.length < 2) {
    if (currentView === "contacts") $("side-list").innerHTML = `<div class="list-caption">Контакты</div><div class="empty">Введи минимум 2 символа username.</div>`;
    return;
  }
  const list = $("side-list");
  if (!list) return;
  list.innerHTML = `<div class="empty">Ищем людей...</div>`;
  const {data,error} = await supabase.from("profiles").select("id,username,display_name,avatar_url").ilike("username",query+"%").neq("id",currentUser.id).limit(20);
  if (request !== searchSequence || !$("side-list")) return;
  if (error) { list.innerHTML = `<div class="empty">Ошибка поиска: ${esc(error.message)}</div>`; return; }
  list.innerHTML = `<div class="list-caption">Результаты поиска</div>`;
  if (!data?.length) { list.innerHTML += `<div class="empty">Никого не нашли. Проверь username.</div>`; return; }
  data.forEach(person => {
    const row = document.createElement("button"); row.className = "person-row";
    row.innerHTML = `${avatarHTML(person)}<span class="person-main"><span class="person-line"><span class="person-name">${esc(person.display_name)}</span></span><span class="person-preview">@${esc(person.username)}</span></span><span class="secondary">Написать</span>`;
    row.onclick = () => openDirectChat(person);
    list.append(row);
  });
}

async function loadChats() {
  const list = $("side-list");
  if (!list || currentView !== "chats") return;
  list.innerHTML = `<div class="empty">Загружаем переписки...</div>`;
  const {data:memberships,error} = await supabase.from("conversation_members").select("conversation_id").eq("user_id",currentUser.id);
  if (error) { list.innerHTML = `<div class="empty">Ошибка загрузки: ${esc(error.message)}</div>`; return; }
  const ids = [...new Set((memberships || []).map(x => x.conversation_id))];
  if (!ids.length) { list.innerHTML = `<div class="list-caption">Сообщения</div><div class="empty">Пока нет переписок.<br>Нажми ＋ и найди первого собеседника.</div>`; return; }
  const [{data:members,error:membersError},{data:messages,error:messagesError}] = await Promise.all([
    supabase.from("conversation_members").select("conversation_id,user_id").in("conversation_id",ids),
    supabase.from("messages").select("conversation_id,body,created_at,sender_id").in("conversation_id",ids).order("created_at",{ascending:false}).limit(Math.min(ids.length*4,400))
  ]);
  if (membersError || messagesError) { list.innerHTML = `<div class="empty">Не удалось загрузить список: ${esc((membersError || messagesError).message)}</div>`; return; }
  const otherIds = [...new Set((members || []).filter(m => m.user_id !== currentUser.id).map(m => m.user_id))];
  if (!otherIds.length) { list.innerHTML = `<div class="empty">Переписок пока нет.</div>`; return; }
  const {data:profiles,error:profileError} = await supabase.from("profiles").select("id,username,display_name,avatar_url").in("id",otherIds);
  if (profileError) { list.innerHTML = `<div class="empty">Ошибка профилей: ${esc(profileError.message)}</div>`; return; }
  const profileMap = new Map((profiles || []).map(p => [p.id,p]));
  const lastMap = new Map();
  (messages || []).forEach(msg => { if (!lastMap.has(msg.conversation_id)) lastMap.set(msg.conversation_id,msg); });
  chatCache = ids.map(id => {
    const member = (members || []).find(m => m.conversation_id === id && m.user_id !== currentUser.id);
    const person = member ? profileMap.get(member.user_id) : null;
    return person ? {id,person,last:lastMap.get(id)} : null;
  }).filter(Boolean).sort((a,b) => new Date(b.last?.created_at || 0)-new Date(a.last?.created_at || 0));
  list.innerHTML = `<div class="list-caption">Твои переписки</div>`;
  if (!chatCache.length) { list.innerHTML += `<div class="empty">Пока нет переписок.</div>`; return; }
  chatCache.forEach(chat => {
    const row = document.createElement("button"); row.className = "person-row";
    const preview = chat.last ? (chat.last.sender_id === currentUser.id ? "Вы: " : "") + chat.last.body : "Начни общение";
    row.innerHTML = `${avatarHTML(chat.person)}<span class="person-main"><span class="person-line"><span class="person-name">${esc(chat.person.display_name)}</span><span class="person-time">${esc(clock(chat.last?.created_at))}</span></span><span class="person-preview">${esc(preview)}</span></span>`;
    row.onclick = () => openChat(chat.id,chat.person);
    list.append(row);
  });
}

async function openDirectChat(person) {
  if (!person?.id || person.id === currentUser?.id) return;

  const newButton = $("new-chat");
  if (newButton) newButton.disabled = true;

  try {
    // Проверяем реальную авторизацию, а не старую переменную
    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    if (!sessionData.session) {
      throw new Error("Сессия закончилась. Войди в аккаунт заново.");
    }

    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError) throw userError;

    const authUser = userData.user;

    if (!authUser) {
      throw new Error("Supabase не подтвердил пользователя.");
    }

    // Используем только подтверждённый ID
    currentUser = authUser;

    const { data: mine, error: mineError } =
      await supabase
        .from("conversation_members")
        .select("conversation_id")
        .eq("user_id", authUser.id);

    if (mineError) throw mineError;

    const ids = [...new Set(
      (mine || []).map(item => item.conversation_id)
    )];

    // Проверяем, существует ли уже общий чат
    if (ids.length) {
      const { data: shared, error: sharedError } =
        await supabase
          .from("conversation_members")
          .select("conversation_id")
          .eq("user_id", person.id)
          .in("conversation_id", ids)
          .limit(1);

      if (sharedError) throw sharedError;

      if (shared?.length) {
        await openChat(shared[0].conversation_id, person);
        return;
      }
    }

    // Создаём новую переписку
    const { data: conversation, error: conversationError } =
      await supabase
        .from("conversations")
        .insert({ created_by: authUser.id })
        .select("id")
        .single();

    if (conversationError) {
      throw new Error(
        "Ошибка создания переписки.\n" +
        conversationError.message +
        "\n\nID авторизованного пользователя: " + authUser.id
      );
    }

    // Добавляем себя
    const { error: firstError } =
      await supabase
        .from("conversation_members")
        .insert({
          conversation_id: conversation.id,
          user_id: authUser.id
        });

    if (firstError) {
      throw new Error("Ошибка добавления первого участника: " + firstError.message);
    }

    // Добавляем собеседника
    const { error: secondError } =
      await supabase
        .from("conversation_members")
        .insert({
          conversation_id: conversation.id,
          user_id: person.id
        });

    if (secondError) {
      throw new Error("Ошибка добавления второго участника: " + secondError.message);
    }

    await openChat(conversation.id, person);

  } catch (error) {
    const list = $("side-list");

    if (list) {
      const message = document.createElement("div");
      message.className = "notice";
      message.textContent = "Не удалось открыть чат: " + error.message;
      list.prepend(message);
    }

    console.error("Werty chat error:", error);

  } finally {
    if (newButton) newButton.disabled = false;
  }
}



async function openChat(conversationId,person) {
  activeConversation = conversationId; activePerson = person; removeRealtime();
  const shell = $("app-shell");
  if (shell) {
    $("main-panel").innerHTML = `<section class="chat-view"><header class="chat-header"><button class="mobile-back" id="back" aria-label="Назад">‹</button>${avatarHTML(person)}<div class="chat-header-info"><strong>${esc(person.display_name)}</strong><small>@${esc(person.username)}</small></div><div class="chat-header-actions"><button class="icon-btn" id="chat-profile" title="Профиль собеседника">♙</button></div></header><div class="messages" id="messages"><div class="empty">Загружаем сообщения...</div></div><div class="send-area"><div class="send-row"><input id="message-input" placeholder="Написать сообщение..." autocomplete="off" maxlength="4000"><button id="send" aria-label="Отправить" title="Отправить">➤</button></div><p class="notice" id="notice"></p></div></section>`;
    setMobileChat(true);
  } else {
    app.innerHTML = `<div class="chat-view"><header class="chat-header"><button class="mobile-back" id="back">‹</button>${avatarHTML(person)}<div class="chat-header-info"><strong>${esc(person.display_name)}</strong><small>@${esc(person.username)}</small></div></header><div class="messages" id="messages"></div><div class="send-area"><div class="send-row"><input id="message-input" placeholder="Написать сообщение..." maxlength="4000"><button id="send">➤</button></div><p class="notice" id="notice"></p></div></div>`;
  }
  $("back").onclick = () => { activeConversation = null; activePerson = null; removeRealtime(); if ($("app-shell")) { setMobileChat(false); if (currentView === "chats") loadChats(); } else renderApp(); };
  $("chat-profile")?.addEventListener("click",() => alert(`${person.display_name}\n@${person.username}`));
  $("send").onclick = sendMessage;
  $("message-input").onkeydown = event => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } };
  await loadMessages();
  realtimeChannel = supabase.channel("messages-"+conversationId).on("postgres_changes",{event:"*",schema:"public",table:"messages",filter:"conversation_id=eq."+conversationId},() => loadMessages()).subscribe();
}

async function loadMessages() {
  const box = $("messages"); if (!box || !activeConversation) return;
  const token = ++messageSequence;
  const {data,error} = await supabase.from("messages").select("id,sender_id,body,created_at").eq("conversation_id",activeConversation).order("created_at",{ascending:true}).limit(200);
  if (token !== messageSequence || !$("messages")) return;
  if (error) { box.innerHTML = `<div class="empty">Ошибка загрузки сообщений: ${esc(error.message)}</div>`; return; }
  const wasNearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 100;
  box.innerHTML = "";
  if (!data?.length) { box.innerHTML = `<div class="empty">Напиши первое сообщение.</div>`; return; }
  data.forEach(msg => {
    const bubble = document.createElement("div"); bubble.className = "bubble" + (msg.sender_id === currentUser.id ? " mine" : "");
    bubble.textContent = msg.body;
    const time = document.createElement("div"); time.className = "bubble-time"; time.textContent = clock(msg.created_at);
    bubble.append(time); box.append(bubble);
  });
  if (wasNearBottom || token === 1) box.scrollTop = box.scrollHeight;
}

async function sendMessage() {
  const input = $("message-input"), button = $("send");
  if (!input || !activeConversation || !button) return;
  const body = input.value.trim(); if (!body) return;
  button.disabled = true;
  const {error} = await supabase.from("messages").insert({conversation_id:activeConversation,sender_id:currentUser.id,body});
  button.disabled = false;
  if (error) { notice("Ошибка отправки: " + error.message); return; }
  input.value = ""; input.focus();
  await loadMessages();
}

async function start() {
  try {
    const {data,error} = await supabase.auth.getSession();
    if (error) throw error;
    if (!data.session) return renderAuth();
    currentUser = data.session.user;
    await checkProfile();
  } catch (error) { showFatal(error); }
}

start();
