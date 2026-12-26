
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = "https://pedosyqqzobxxjkeoigg.supabase.co";
const SUPABASE_KEY = "sb_publishable_7mTtCMbqGwEmhotK5pYIIg_PI2e7fz0";
const OWNER_ID = "c45db0d1-4f5f-4a77-aeb1-8583fecaa91f";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const $ = (selector) => document.querySelector(selector);

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

const styles = document.createElement("style");
styles.textContent = `
.admin-open {
  grid-column:1/-1;
  width:100%;
  min-height:48px;
  margin-top:10px;
  border:1px solid #7652bd;
  border-radius:14px;
  background:linear-gradient(110deg,#8b5cf6,#54249d);
  color:white;
  font-weight:800;
  font-size:14px;
}
.admin-screen {
  width:100%;
  height:100%;
  min-height:0;
  overflow:auto;
  padding:22px;
  color:#f7f3ff;
}
.admin-inner {
  width:100%;
  max-width:850px;
  margin:auto;
}
.admin-heading {
  display:flex;
  align-items:center;
  gap:12px;
  margin-bottom:22px;
}
.admin-back {
  width:43px;
  height:43px;
  border:1px solid #493765;
  border-radius:13px;
  background:#211a32;
  color:white;
  font-size:24px;
}
.admin-heading h2 {
  margin:0;
  font-size:22px;
}
.admin-subtitle {
  color:#a59bb8;
  font-size:12px;
  margin-top:5px;
}
.admin-stats {
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:11px;
}
.admin-stat {
  padding:18px;
  border:1px solid #302744;
  border-radius:17px;
  background:#191426;
}
.admin-stat-label {
  color:#a59bb8;
  font-size:12px;
}
.admin-stat-value {
  margin-top:8px;
  font-size:27px;
  font-weight:850;
}
.admin-section {
  margin-top:25px;
  font-size:16px;
  font-weight:800;
}
.admin-search {
  width:100%;
  height:47px;
  margin-top:13px;
  padding:0 14px;
  border:1px solid #403455;
  border-radius:13px;
  outline:none;
  background:#100d19;
  color:white;
  font-size:14px;
}
.admin-users {
  margin-top:12px;
  display:flex;
  flex-direction:column;
  gap:9px;
}
.admin-user {
  display:flex;
  align-items:center;
  gap:10px;
  padding:13px;
  border:1px solid #302744;
  border-radius:14px;
  background:#191426;
  min-width:0;
}
.admin-user-info {
  flex:1;
  min-width:0;
}
.admin-user-name {
  font-size:14px;
  font-weight:750;
  overflow-wrap:anywhere;
}
.admin-user-username {
  margin-top:4px;
  color:#a59bb8;
  font-size:12px;
}
.admin-user-id {
  margin-top:5px;
  color:#82758f;
  font-size:10px;
  overflow-wrap:anywhere;
}
.admin-copy {
  flex:0 0 auto;
  padding:9px 11px;
  border:1px solid #493765;
  border-radius:10px;
  background:#2a2140;
  color:white;
  font-size:12px;
}
.admin-message {
  padding:18px;
  color:#a59bb8;
  text-align:center;
  font-size:13px;
  line-height:1.5;
}
@media(max-width:720px) {
  .admin-screen {
    padding:calc(16px + env(safe-area-inset-top,0px)) 14px 30px;
  }
}
`;
document.head.appendChild(styles);

let allUsers = [];
let observerStarted = false;

async function verifyOwner() {
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError) throw sessionError;

  const user = sessionData.session?.user;

  if (!user || user.id !== OWNER_ID) {
    throw new Error("Доступ запрещён.");
  }

  const { data, error } = await supabase.rpc("is_werty_owner");

  if (error) throw error;
  if (data !== true) throw new Error("Доступ запрещён.");

  return user;
}

function addAdminButton() {
  const profile = $(".profile-view");
  const actions = $(".profile-actions-grid");

  if (!profile || !actions || $("#open-admin")) return;

  const button = document.createElement("button");
  button.id = "open-admin";
  button.className = "admin-open";
  button.textContent = "🛡 Админ-панель";

  button.addEventListener("click", openAdmin);
  actions.appendChild(button);
}

async function openAdmin() {
  const main = $("#main-panel");
  const profile = $(".profile-view");

  if (!main || !profile) return;

  try {
    await verifyOwner();
  } catch (error) {
    alert(error.message || "Нет доступа.");
    return;
  }

  profile.style.display = "none";

  const screen = document.createElement("section");
  screen.className = "admin-screen";
  screen.id = "werty-admin";

  screen.innerHTML = `
    <div class="admin-inner">
      <div class="admin-heading">
        <button class="admin-back" id="admin-back">‹</button>
        <div>
          <h2>Админ-панель</h2>
          <div class="admin-subtitle">Управление Werty</div>
        </div>
      </div>

      <div class="admin-stats" id="admin-stats">
        <div class="admin-message">Загружаем статистику...</div>
      </div>

      <div class="admin-section">Пользователи Werty</div>
      <input
        class="admin-search"
        id="admin-search"
        placeholder="Поиск по имени или username"
      >
      <div class="admin-users" id="admin-users">
        <div class="admin-message">Загружаем пользователей...</div>
      </div>
    </div>
  `;

  main.appendChild(screen);

  $("#admin-back").onclick = () => {
    screen.remove();
    profile.style.display = "";
  };

  $("#admin-search").addEventListener("input", renderUsers);

  loadAdminData();
}

async function loadAdminData() {
  const statsBox = $("#admin-stats");
  const usersBox = $("#admin-users");

  if (!statsBox || !usersBox) return;

  try {
    await verifyOwner();

    const [statsResult, usersResult] = await Promise.all([
      supabase.rpc("admin_get_stats"),
      supabase.rpc("admin_get_users")
    ]);

    if (statsResult.error) throw statsResult.error;
    if (usersResult.error) throw usersResult.error;

    const stats = statsResult.data || {};

    const cards = [
      ["Пользователи", stats.users],
      ["Чаты", stats.chats],
      ["Сообщения", stats.messages],
      ["Голосовые", stats.voice_messages]
    ];

    statsBox.innerHTML = cards.map(([label, value]) => `
      <div class="admin-stat">
        <div class="admin-stat-label">${label}</div>
        <div class="admin-stat-value">${Number(value || 0).toLocaleString("ru-RU")}</div>
      </div>
    `).join("");

    allUsers = usersResult.data || [];
    renderUsers();
  } catch (error) {
    statsBox.innerHTML = `
      <div class="admin-message">
        Ошибка загрузки: ${escapeHTML(error.message)}
      </div>
    `;
    usersBox.innerHTML = "";
  }
}

function renderUsers() {
  const box = $("#admin-users");
  const search = $("#admin-search");

  if (!box || !search) return;

  const query = search.value.trim().toLowerCase();

  const filtered = allUsers.filter(user => {
    const text = [
      user.username,
      user.display_name,
      user.id
    ].join(" ").toLowerCase();

    return text.includes(query);
  });

  if (!filtered.length) {
    box.innerHTML = `<div class="admin-message">Пользователи не найдены.</div>`;
    return;
  }

  box.innerHTML = filtered.map(user => `
    <div class="admin-user">
      <div class="admin-user-info">
        <div class="admin-user-name">
          ${escapeHTML(user.display_name || "Без имени")}
        </div>
        <div class="admin-user-username">
          @${escapeHTML(user.username || "без_username")}
        </div>
        <div class="admin-user-id">${escapeHTML(user.id)}</div>
      </div>
      <button class="admin-copy" data-copy="${escapeHTML(user.id)}">
        Копировать ID
      </button>
    </div>
  `).join("");

  box.querySelectorAll("[data-copy]").forEach(button => {
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = "Скопировано";
      } catch {
        alert("Не удалось скопировать ID.");
      }
    });
  });
}

function startObserver() {
  if (observerStarted) return;
  observerStarted = true;

  const observer = new MutationObserver(() => {
    addAdminButton();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  addAdminButton();
}

startObserver();
