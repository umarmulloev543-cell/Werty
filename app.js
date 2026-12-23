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
let searchTimer = null;
let searchSequence = 0;
let messageLoadSequence = 0;

const styles = `
:root{color-scheme:dark;--bg:#0b0912;--panel:#171523;--panel2:#211d32;--line:#302a45;--text:#f7f4ff;--muted:#9b94ad;--purple:#9672ff;--purple2:#6741d4}
*{box-sizing:border-box}
html,body{margin:0;min-height:100%;background:var(--bg);color:var(--text);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
body{min-height:100vh;min-height:100dvh}
button,input{font:inherit}button{cursor:pointer;border:0}button:disabled{opacity:.55;cursor:wait}[hidden]{display:none!important}
#app{min-height:100vh;min-height:100dvh}
.shell{min-height:100vh;min-height:100dvh;padding-bottom:calc(82px + env(safe-area-inset-bottom));background:radial-gradient(ellipse at 85% -12%,#56349a36,transparent 42%),var(--bg)}
.topbar{height:68px;position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:0 18px;background:#13111eee;border-bottom:1px solid var(--line);backdrop-filter:blur(18px)}
.brand-wrap{display:flex;align-items:center;gap:11px}.logo{width:40px;height:40px;display:grid;place-items:center;border-radius:14px;background:linear-gradient(145deg,#b79dff,#6941d5);box-shadow:0 7px 22px #7950db55;font-size:24px;font-weight:900}.brand{font-size:23px;font-weight:850;letter-spacing:-.8px}
.top-actions{display:flex;gap:9px}.icon-btn{width:41px;height:41px;border-radius:14px;background:#29233d;color:#e5dcff;font-size:21px}
.content{width:100%;max-width:760px;margin:0 auto;padding:21px 16px 30px}
.welcome{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:3px 0 20px}.welcome h1{font-size:27px;line-height:1.15;margin:5px 0;letter-spacing:-1px}.muted{color:var(--muted);font-size:13px}.username{color:#bca8ff;font-size:13px}
.search-wrap{height:53px;display:flex;align-items:center;gap:11px;padding:0 15px;margin-bottom:22px;border:1px solid #39314f;border-radius:17px;background:#191727}.search-icon{font-size:21px;color:#bba5ff}.search-wrap input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:white;font-size:15px}.search-wrap input::placeholder{color:#77718c}
.search-label{font-size:12px;color:#a89cbe;margin:0 0 8px 4px}.results{margin:-10px 0 20px}.result-row{display:flex;align-items:center;gap:11px;padding:11px 3px;border-bottom:1px solid var(--line)}.result-row:last-child{border:0}.result-info{flex:1;min-width:0}.result-info strong{display:block;font-size:14px}.result-info small{color:var(--muted)}
.section-head{display:flex;align-items:center;justify-content:space-between;margin:0 2px 11px}.section-head h2{font-size:20px;margin:0;letter-spacing:-.5px}.section-sub{font-size:12px;color:#89839d;margin-top:5px}.count{font-size:11px;color:#cbbaff;background:#302548;border:1px solid #493866;padding:6px 10px;border-radius:30px}
.chat-list{overflow:hidden;padding:4px 13px;border:1px solid #2c2740;border-radius:21px;background:linear-gradient(150deg,#1b1929,#14121e)}
.chat-row{width:100%;display:flex;align-items:center;gap:12px;padding:13px 1px;border-bottom:1px solid #2b263c;background:transparent;color:inherit;text-align:left}.chat-row:last-child{border-bottom:0}.chat-row:active{opacity:.72}
.avatar{width:51px;height:51px;flex:0 0 51px;display:grid;place-items:center;overflow:hidden;border-radius:18px;background:linear-gradient(145deg,#a080f4,#493087);color:#fff;font-size:19px;font-weight:800}.avatar img{width:100%;height:100%;object-fit:cover}
.row-main{flex:1;min-width:0}.row-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.person-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px;font-weight:750}.row-time{color:#837c98;font-size:11px;white-space:nowrap}.preview{overflow:hidden;margin-top:6px;color:#9c96ad;font-size:13px;text-overflow:ellipsis;white-space:nowrap}
.empty{padding:27px 14px;text-align:center;color:#918aa5;font-size:13px;line-height:1.55}.notice{min-height:17px;margin:12px 2px 0;color:#c7b6ff;font-size:12px;white-space:pre-wrap}
.primary{min-height:46px;padding:11px 18px;border-radius:14px;background:linear-gradient(135deg,#a184ff,#7046e4);color:white;font-size:14px;font-weight:750;box-shadow:0 6px 18px #7046e444}.secondary{min-height:40px;padding:9px 14px;border:1px solid #4a4065;border-radius:13px;background:#29243e;color:#ded3ff;font-size:13px;font-weight:650;white-space:nowrap}
.bottom-nav{position:fixed;z-index:8;left:0;right:0;bottom:0;display:flex;justify-content:center;gap:8px;height:calc(74px + env(safe-area-inset-bottom));padding:8px 12px calc(8px + env(safe-area-inset-bottom));border-top:1px solid #302b43;background:#151321ed;backdrop-filter:blur(18px)}
.nav-btn{flex:1;max-width:180px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border-radius:14px;background:transparent;color:#817b96;font-size:11px}.nav-btn .nav-icon{font-size:20px;line-height:1}.nav-btn.active{background:#2b2244;color:#cbbaff}
.auth{min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:22px;background:radial-gradient(ellipse at 50% 5%,#5534a655,transparent 48%),#090811}.auth-wrap{width:100%;max-width:400px}.auth-brand{text-align:center;margin-bottom:24px}.auth-brand .logo{width:76px;height:76px;border-radius:25px;margin:0 auto 13px;font-size:43px}.auth-brand h1{font-size:36px;margin:0;letter-spacing:-1px}.tagline{color:#a29bb4;font-size:13px;margin:7px 0}.auth-card{padding:25px 21px;border:1px solid #ffffff15;border-radius:25px;background:#1a1828;box-shadow:0 20px 65px #0007}.auth-card h2{font-size:21px;margin:0 0 8px}.auth-card p{color:#a29bb4;font-size:13px;line-height:1.5}.field{width:100%;height:49px;margin:8px 0;padding:0 14px;border:1px solid #3b3650;border-radius:13px;outline:none;background:#100f19;color:white}.field:focus{border-color:#9b7bff;box-shadow:0 0 0 3px #8b63f622}.auth-card .primary{width:100%;margin-top:10px}
.profile-card{margin-top:20px;padding:26px 20px;border:1px solid var(--line);border-radius:22px;background:linear-gradient(145deg,#211c35,#151321);text-align:center}.profile-card .avatar{width:84px;height:84px;margin:0 auto 14px;border-radius:28px;font-size:31px}.profile-card h2{margin:0 0 5px;font-size:22px}.profile-actions{display:grid;gap:10px;margin-top:18px}
.chat-screen{height:100vh;height:100dvh;display:flex;flex-direction:column;background:radial-gradient(ellipse at 50% 0%,#37245b2a,transparent 40%),var(--bg)}.chat-top{height:68px;flex:0 0 68px;display:flex;align-items:center;gap:11px;padding:0 13px;border-bottom:1px solid var(--line);background:#151321}.back{width:40px;height:40px;border-radius:13px;background:#29243f;color:white;font-size:24px}.chat-head{display:flex;align-items:center;gap:10px;min-width:0}.chat-head .avatar{width:42px;height:42px;flex-basis:42px;border-radius:15px}.chat-head-info{min-width:0}.chat-head-info strong{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}.chat-head-info small{display:block;margin-top:3px;color:#a69abf;font-size:11px}
.messages{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:9px;width:100%;max-width:760px;margin:0 auto;padding:18px 14px 22px}.bubble{max-width:82%;align-self:flex-start;padding:11px 13px;border-radius:17px 17px 17px 5px;background:#28253a;color:#f5f2ff;font-size:14px;line-height:1.45;overflow-wrap:anywhere;white-space:pre-wrap}.bubble.mine{align-self:flex-end;border-radius:17px 17px 5px 17px;background:linear-gradient(135deg,#805ce1,#5e3bc0)}.bubble-time{margin-top:5px;color:#d0c4ed;font-size:10px;text-align:right}
.send-area{padding:10px 12px calc(11px + env(safe-area-inset-bottom));border-top:1px solid var(--line);background:#151321}.send-row{display:flex;gap:9px;max-width:760px;margin:auto}.send-row input{height:48px;flex:1;min-width:0;padding:0 15px;border:1px solid #39334f;border-radius:16px;outline:none;background:#242137;color:white}.send-row button{width:49px;border-radius:15px;background:linear-gradient(135deg,#9878ff,#7044ed);color:white;font-size:20px}
@media(min-width:700px){.content{padding:28px 25px}.chat-screen{max-width:900px;margin:auto;border-right:1px solid var(--line);border-left:1px solid var(--line)}}
`;
const style = document.createElement("style");
style.textContent = styles;
document.head.appendChild(style);

function byId(id){return document.getElementById(id);}
function clean(value){return String(value ?? "");}
function escapeHTML(value){return clean(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function initial(name){return escapeHTML(clean(name).trim().charAt(0).toUpperCase() || "?");}
function avatarHTML(profile,sizeClass=""){const letter=initial(profile?.display_name || profile?.username);const url=profile?.avatar_url;if(url)return `<div class="avatar ${sizeClass}"><img src="${escapeHTML(url)}" alt=""></div>`;return `<div class="avatar ${sizeClass}">${letter}</div>`;}
function notice(text){const node=byId("notice");if(node)node.textContent=text||"";}
function formatTime(value){if(!value)return "";const date=new Date(value);if(Number.isNaN(date.getTime()))return "";const today=new Date();if(date.toDateString()===today.toDateString())return date.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});return date.toLocaleDateString([],{day:"2-digit",month:"2-digit"});}
function showFatal(error){app.innerHTML=`<div class="auth"><div class="auth-card" style="width:100%;max-width:420px"><h2>Werty не смог загрузиться</h2><p id="fatal-text"></p><button class="primary" id="retry" style="width:100%">Повторить</button></div></div>`;byId("fatal-text").textContent=error?.message||String(error);byId("retry").onclick=start;}
async function closeRealtime(){if(realtimeChannel){await supabase.removeChannel(realtimeChannel);realtimeChannel=null;}}
function header(){return `<header class="topbar"><div class="brand-wrap"><div class="logo">W</div><div class="brand">Werty</div></div><div class="top-actions"><button class="icon-btn" id="new-chat" aria-label="Новый чат">＋</button><button class="icon-btn" id="open-profile" aria-label="Профиль">♙</button></div></header>`;}
async function logout(){await closeRealtime();await supabase.auth.signOut();currentUser=null;currentProfile=null;activeConversation=null;renderAuth();}

function renderAuth(){
  app.innerHTML=`<div class="auth"><div class="auth-wrap"><div class="auth-brand"><div class="logo">W</div><h1>Werty</h1><p class="tagline">Твой мир. Твоё общение.</p></div><div class="auth-card"><h2>Начнём общаться?</h2><p>Введи номер телефона для тестовой регистрации.</p><input class="field" id="phone" type="tel" autocomplete="tel" placeholder="+7 999 123-45-67"><button class="primary" id="get-code">Получить код</button><div id="code-area" hidden><input class="field" id="code-input" inputmode="numeric" maxlength="6" placeholder="Код из 6 цифр"><p class="notice" id="code-display"></p><button class="primary" id="verify">Подтвердить</button></div><p class="notice" id="notice"></p></div></div></div>`;
  let code="";
  byId("get-code").onclick=()=>{const phone=byId("phone").value.trim();if(phone.replace(/\D/g,"").length<7){notice("Проверь номер телефона.");return;}code=String(Math.floor(100000+Math.random()*900000));byId("code-area").hidden=false;byId("code-display").textContent="ДЕМО-КОД: "+code;notice("Это тестовая регистрация. SMS пока не отправляется.");};
  byId("verify").onclick=async()=>{if(byId("code-input").value.trim()!==code){notice("Неверный код.");return;}const button=byId("verify");button.disabled=true;button.textContent="Создаём аккаунт...";try{const {data,error}=await supabase.auth.signInAnonymously();if(error)throw error;currentUser=data.user;await checkProfile();}catch(error){notice("Ошибка: "+error.message);button.disabled=false;button.textContent="Подтвердить";}};
}

function renderProfileSetup(){
  app.innerHTML=`<div class="auth"><div class="auth-wrap"><div class="auth-brand"><div class="logo">W</div><h1>Werty</h1><p class="tagline">Твой мир. Твоё общение.</p></div><div class="auth-card"><h2>Создай профиль</h2><p>Имя и username будут видны другим пользователям.</p><input class="field" id="first" autocomplete="given-name" placeholder="Имя"><input class="field" id="last" autocomplete="family-name" placeholder="Фамилия"><input class="field" id="username" autocomplete="username" placeholder="Username, например umar_07"><button class="primary" id="save-profile">Продолжить</button><p class="notice" id="notice"></p></div></div></div>`;
  byId("save-profile").onclick=async()=>{const first=byId("first").value.trim();const last=byId("last").value.trim();const username=byId("username").value.trim().toLowerCase().replace(/^@/,"");if(!first||!last||!/^[a-z0-9_]{3,24}$/.test(username)){notice("Заполни имя и фамилию. Username: 3–24 символа, латиница, цифры и _.");return;}const button=byId("save-profile");button.disabled=true;try{const {error}=await supabase.from("profiles").upsert({id:currentUser.id,username,display_name:`${first} ${last}`},{onConflict:"id"});if(error)throw error;await checkProfile();}catch(error){notice("Не удалось сохранить профиль: "+error.message);button.disabled=false;}};
}

async function checkProfile(){
  const {data,error}=await supabase.from("profiles").select("id,username,display_name,avatar_url").eq("id",currentUser.id).maybeSingle();
  if(error)throw error;if(!data?.username){renderProfileSetup();return;}currentProfile=data;await renderHome();
}

async function renderHome(){
  activeConversation=null;activePerson=null;await closeRealtime();
  app.innerHTML=`<div class="shell">${header()}<main class="content"><section class="welcome"><div><div class="muted">Твой мир общения</div><h1>${escapeHTML(currentProfile.display_name||"Пользователь")}</h1><div class="username">@${escapeHTML(currentProfile.username)}</div></div><button class="secondary" id="logout">Выйти</button></section><div class="search-wrap"><span class="search-icon">⌕</span><input id="search" autocomplete="off" placeholder="Найти человека по username"></div><div id="search-results" class="results"></div><section><div class="section-head"><div><h2>Сообщения</h2><div class="section-sub">Твои личные переписки</div></div><span class="count">Werty</span></div><div class="chat-list" id="chat-list"><div class="empty">Загружаем чаты...</div></div></section><p class="notice" id="notice"></p></main><nav class="bottom-nav"><button class="nav-btn active" id="nav-chats"><span class="nav-icon">▣</span><span>Чаты</span></button><button class="nav-btn" id="nav-contacts"><span class="nav-icon">♧</span><span>Контакты</span></button><button class="nav-btn" id="nav-profile"><span class="nav-icon">♙</span><span>Профиль</span></button></nav></div>`;
  byId("logout").onclick=logout;byId("open-profile").onclick=renderMyProfile;byId("new-chat").onclick=()=>byId("search").focus();
  byId("nav-chats").onclick=()=>byId("chat-list").scrollIntoView({behavior:"smooth",block:"start"});
  byId("nav-contacts").onclick=()=>{byId("search").focus();byId("search").scrollIntoView({behavior:"smooth",block:"center"});};
  byId("nav-profile").onclick=renderMyProfile;
  byId("search").addEventListener("input",event=>{clearTimeout(searchTimer);const query=event.target.value.trim().toLowerCase().replace(/^@/,"");searchTimer=setTimeout(()=>searchUsers(query),250);});
  await loadChats();
}

async function renderMyProfile(){
  if(!currentProfile)return;await closeRealtime();
  app.innerHTML=`<div class="shell">${header()}<main class="content"><button class="secondary" id="back-home">← Назад к чатам</button><div class="profile-card">${avatarHTML(currentProfile)}<h2>${escapeHTML(currentProfile.display_name)}</h2><p class="username">@${escapeHTML(currentProfile.username)}</p><p class="muted">Профиль Werty</p></div><div class="profile-actions"><button class="secondary" id="logout" style="width:100%">Выйти из аккаунта</button></div></main><nav class="bottom-nav"><button class="nav-btn" id="nav-chats"><span class="nav-icon">▣</span><span>Чаты</span></button><button class="nav-btn" id="nav-contacts"><span class="nav-icon">♧</span><span>Контакты</span></button><button class="nav-btn active" id="nav-profile"><span class="nav-icon">♙</span><span>Профиль</span></button></nav></div>`;
  byId("back-home").onclick=renderHome;byId("logout").onclick=logout;byId("open-profile").onclick=renderMyProfile;byId("new-chat").onclick=renderHome;byId("nav-chats").onclick=renderHome;byId("nav-contacts").onclick=renderHome;byId("nav-profile").onclick=renderMyProfile;
}

async function searchUsers(query){
  const results=byId("search-results");if(!results)return;const request=++searchSequence;
  if(query.length<2){results.innerHTML="";return;}
  results.innerHTML='<div class="empty">Ищем пользователей...</div>';
  const {data,error}=await supabase.from("profiles").select("id,username,display_name,avatar_url").ilike("username",query+"%").neq("id",currentUser.id).limit(15);
  if(request!==searchSequence||!byId("search-results"))return;
  if(error){results.textContent="Ошибка поиска: "+error.message;return;}
  if(!data?.length){results.innerHTML='<div class="empty">Никого не нашли. Проверь username.</div>';return;}
  const box=document.createElement("div");box.className="chat-list";
  data.forEach(person=>{const row=document.createElement("div");row.className="result-row";row.innerHTML=avatarHTML(person);const info=document.createElement("div");info.className="result-info";const name=document.createElement("strong");name.textContent=person.display_name||person.username;const handle=document.createElement("small");handle.textContent="@"+person.username;info.append(name,handle);const button=document.createElement("button");button.className="secondary";button.textContent="Написать";button.onclick=()=>openDirectChat(person);row.append(info,button);row.insertBefore(row.querySelector(".avatar"),info);box.append(row);});
  results.innerHTML="";results.append(box);
}

async function loadChats(){
  const list=byId("chat-list");if(!list||!currentUser)return;list.innerHTML='<div class="empty">Загружаем чаты...</div>';
  try{
    const {data:memberships,error}=await supabase.from("conversation_members").select("conversation_id").eq("user_id",currentUser.id);
    if(error)throw error;const ids=[...new Set((memberships||[]).map(item=>item.conversation_id))];
    if(!ids.length){list.innerHTML='<div class="empty">Пока нет переписок.<br>Найди человека через поиск выше.</div>';return;}
    const {data:members,error:membersError}=await supabase.from("conversation_members").select("conversation_id,user_id").in("conversation_id",ids);
    if(membersError)throw membersError;
    const otherIds=[...new Set((members||[]).filter(item=>item.user_id!==currentUser.id).map(item=>item.user_id))];
    if(!otherIds.length){list.innerHTML='<div class="empty">Пока нет личных переписок.</div>';return;}
    const {data:profiles,error:profilesError}=await supabase.from("profiles").select("id,username,display_name,avatar_url").in("id",otherIds);
    if(profilesError)throw profilesError;
    const {data:recentMessages,error:messagesError}=await supabase.from("messages").select("conversation_id,body,created_at").in("conversation_id",ids).order("created_at",{ascending:false}).limit(500);
    if(messagesError)throw messagesError;
    const latestByConversation=new Map();
    (recentMessages||[]).forEach(item=>{if(!latestByConversation.has(item.conversation_id))latestByConversation.set(item.conversation_id,item);});
    const rows=ids.map(id=>{const member=members.find(item=>item.conversation_id===id&&item.user_id!==currentUser.id);if(!member)return null;const person=profiles.find(profile=>profile.id===member.user_id);if(!person)return null;const last=latestByConversation.get(id);return {id,person,preview:last?.body||"Начни общение",time:last?.created_at||""};});
    const chats=rows.filter(Boolean).sort((a,b)=>new Date(b.time||0)-new Date(a.time||0));list.innerHTML="";
    chats.forEach(chat=>{const row=document.createElement("button");row.className="chat-row";row.type="button";row.innerHTML=avatarHTML(chat.person);const main=document.createElement("div");main.className="row-main";const top=document.createElement("div");top.className="row-top";const name=document.createElement("div");name.className="person-name";name.textContent=chat.person.display_name||chat.person.username;const time=document.createElement("div");time.className="row-time";time.textContent=formatTime(chat.time);top.append(name,time);const preview=document.createElement("div");preview.className="preview";preview.textContent=chat.preview;main.append(top,preview);row.append(main);row.onclick=()=>openChat(chat.id,chat.person);list.append(row);});
    if(!chats.length)list.innerHTML='<div class="empty">Пока нет переписок.</div>';
  }catch(error){list.innerHTML="";const err=document.createElement("div");err.className="empty";err.textContent="Не удалось загрузить чаты: "+error.message;list.append(err);}
}

async function openDirectChat(person){
  notice("Открываем диалог...");
  try{
    const {data:mine,error:mineError}=await supabase.from("conversation_members").select("conversation_id").eq("user_id",currentUser.id);
    if(mineError)throw mineError;const ids=[...new Set((mine||[]).map(item=>item.conversation_id))];
    if(ids.length){const {data:shared,error}=await supabase.from("conversation_members").select("conversation_id").eq("user_id",person.id).in("conversation_id",ids).limit(1);if(error)throw error;if(shared?.length){await openChat(shared[0].conversation_id,person);return;}}
    const {data:conversation,error:conversationError}=await supabase.from("conversations").insert({created_by:currentUser.id}).select("id").single();if(conversationError)throw conversationError;
    const {error:firstMemberError}=await supabase.from("conversation_members").insert({conversation_id:conversation.id,user_id:currentUser.id});if(firstMemberError)throw firstMemberError;
    const {error:secondMemberError}=await supabase.from("conversation_members").insert({conversation_id:conversation.id,user_id:person.id});if(secondMemberError)throw secondMemberError;
    await openChat(conversation.id,person);
  }catch(error){notice("Не удалось открыть диалог: "+error.message);}
}

async function openChat(conversationId,person){
  activeConversation=conversationId;activePerson=person;await closeRealtime();
  app.innerHTML=`<div class="chat-screen"><header class="chat-top"><button class="back" id="back" aria-label="Назад">‹</button><div class="chat-head">${avatarHTML(person)}<div class="chat-head-info"><strong>${escapeHTML(person.display_name||person.username)}</strong><small>@${escapeHTML(person.username)}</small></div></div></header><div class="messages" id="messages"><div class="empty">Загружаем сообщения...</div></div><div class="send-area"><div class="send-row"><input id="message-input" placeholder="Написать сообщение..." autocomplete="off" maxlength="4000"><button id="send" aria-label="Отправить">➤</button></div><p class="notice" id="notice"></p></div></div>`;
  byId("back").onclick=renderHome;byId("send").onclick=sendMessage;byId("message-input").onkeydown=event=>{if(event.key==="Enter"&&!event.shiftKey){event.preventDefault();sendMessage();}};
  await loadMessages();
  realtimeChannel=supabase.channel("messages-"+conversationId).on("postgres_changes",{event:"INSERT",schema:"public",table:"messages",filter:"conversation_id=eq."+conversationId},payload=>{if(payload.new?.sender_id!==currentUser.id)loadMessages();}).subscribe();
}

async function loadMessages(){
  const box=byId("messages");if(!box||!activeConversation)return;const request=++messageLoadSequence;const conversationId=activeConversation;
  try{
    const {data,error}=await supabase.from("messages").select("id,sender_id,body,created_at").eq("conversation_id",conversationId).order("created_at",{ascending:true}).limit(300);
    if(error)throw error;if(request!==messageLoadSequence||!byId("messages")||activeConversation!==conversationId)return;box.innerHTML="";
    if(!data?.length){box.innerHTML='<div class="empty">Это начало вашей переписки.<br>Отправь первое сообщение.</div>';return;}
    data.forEach(msg=>{const bubble=document.createElement("div");bubble.className="bubble"+(msg.sender_id===currentUser.id?" mine":"");bubble.textContent=msg.body;const time=document.createElement("div");time.className="bubble-time";time.textContent=formatTime(msg.created_at);bubble.append(time);box.append(bubble);});
    box.scrollTop=box.scrollHeight;
  }catch(error){if(request===messageLoadSequence&&box)box.textContent="Ошибка загрузки сообщений: "+error.message;}
}

async function sendMessage(){
  const input=byId("message-input");const button=byId("send");if(!input||!button||!activeConversation)return;const body=input.value.trim();if(!body)return;
  button.disabled=true;input.disabled=true;
  try{const {error}=await supabase.from("messages").insert({conversation_id:activeConversation,sender_id:currentUser.id,body});if(error)throw error;input.value="";await loadMessages();}
  catch(error){notice("Не удалось отправить сообщение: "+error.message);}
  finally{button.disabled=false;input.disabled=false;input.focus();}
}

async function start(){
  try{const {data,error}=await supabase.auth.getSession();if(error)throw error;if(!data.session){renderAuth();return;}currentUser=data.session.user;await checkProfile();}
  catch(error){showFatal(error);}
}
start();
