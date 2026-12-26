import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = "https://pedosyqqzobxxjkeoigg.supabase.co";
const SUPABASE_KEY = "sb_publishable_7mTtCMbqGwEmhotK5pYIIg_PI2e7fz0";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const app = document.getElementById("app");

let currentUser = null;
let currentProfile = null;
let activeConversation = null;
let realtimeChannel = null;
let searchTimer = null;
let searchSequence = 0;
let messageSequence = 0;
let openingChat = false;
let demoCode = "";

let voiceRecorder = null;
let voiceStream = null;
let voiceStreamPromise = null;
let voiceChunks = [];
let voiceStartedAt = 0;
let voiceBlob = null;
let voicePreviewUrl = null;
let voiceDuration = 0;
let voiceTargetConversation = null;
let discardRecording = false;

const APP_VERSION = "1.2.0";

if (!app) throw new Error("Не найден элемент #app");

const style = document.createElement("style");
style.textContent = `
:root{
  color-scheme:dark;
  --bg:#0b0913;
  --panel:#151122;
  --line:#302744;
  --purple:#8b5cf6;
  --muted:#a59bb8;
  --text:#f7f3ff;
  --safe:env(safe-area-inset-bottom,0px)
}
*{box-sizing:border-box}
html,body{
  margin:0;min-height:100%;
  background:var(--bg);color:var(--text);
  font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif
}
body{min-height:100dvh}
button,input{font:inherit}
button{cursor:pointer}
#app{min-height:100dvh}
.loading,.auth-wrap{
  min-height:100svh;display:flex;align-items:center;
  justify-content:center;padding:28px 20px calc(28px + var(--safe))
}
.loading{flex-direction:column;text-align:center}
.logo{
  width:76px;height:76px;border-radius:25px;
  background:linear-gradient(145deg,#a78bfa,#6d28d9);
  display:grid;place-items:center;font-size:43px;
  font-weight:850;box-shadow:0 15px 50px #7c3aed55;margin-bottom:16px
}
.loading h1,.auth-brand h1{
  font-size:35px;line-height:1.05;letter-spacing:-1.5px;
  margin:0;font-weight:850
}
.loading p,.auth-brand p{margin:8px 0 0;color:#b9a9d8;font-size:14px}
.auth-wrap{flex-direction:column;gap:24px}
.auth-brand{display:flex;flex-direction:column;align-items:center;text-align:center}
.auth-card{
  width:min(100%,410px);background:linear-gradient(160deg,#1b1630,#12101c);
  border:1px solid var(--line);border-radius:25px;padding:25px;
  box-shadow:0 20px 70px #0006
}
.auth-card h2{margin:0 0 8px;font-size:22px}
.muted{color:var(--muted);font-size:13px;line-height:1.5}
.field{
  display:block;width:100%;height:51px;border-radius:14px;
  border:1px solid #403455;background:#100d19;color:white;
  padding:0 15px;outline:none;margin-top:12px
}
.field:focus,.search:focus{
  border-color:var(--purple);box-shadow:0 0 0 3px #8b5cf622
}
.primary,.secondary,.icon-btn{
  border:0;border-radius:14px;min-height:48px;
  padding:0 17px;color:white;font-weight:700
}
.primary{
  width:100%;margin-top:14px;
  background:linear-gradient(110deg,#8b5cf6,#6d28d9);
  box-shadow:0 8px 24px #7c3aed35
}
.primary:disabled{opacity:.55;cursor:wait}
.secondary{background:#2a2140;border:1px solid #493765}
.notice{
  margin-top:13px;padding:11px 13px;border-radius:12px;
  background:#211a32;color:#d9c9ff;font-size:13px;
  line-height:1.45;overflow-wrap:anywhere
}
.notice.error{background:#351c2a;color:#ffb8ca}
.hidden{display:none!important}

.app-shell{
  height:100dvh;min-height:560px;
  display:grid;grid-template-columns:350px minmax(0,1fr);
  background:var(--bg);overflow:hidden
}
.sidebar{
  min-width:0;background:#100d19;border-right:1px solid var(--line);
  display:flex;flex-direction:column
}
.side-head{padding:21px 19px 14px}
.brand-row{display:flex;align-items:center;justify-content:space-between}
.brand{display:flex;align-items:center;gap:11px}
.brand-mark{
  width:40px;height:40px;border-radius:14px;
  background:linear-gradient(145deg,#a78bfa,#6d28d9);
  display:grid;place-items:center;font-size:23px;font-weight:900
}
.brand-name{font-size:22px;font-weight:850;letter-spacing:-.7px}
.brand-sub{font-size:11px;color:var(--muted);margin-top:2px}
.icon-btn{
  width:42px;height:42px;min-height:42px;padding:0;
  background:#211a32;font-size:22px;border:1px solid #3a2d50
}
.search{
  width:100%;height:45px;margin-top:19px;border-radius:14px;
  background:#1a1526;border:1px solid #342944;
  color:white;padding:0 14px;outline:none
}
.tabs{display:flex;gap:6px;padding:0 18px 13px}
.tab{
  flex:1;border:0;border-radius:11px;background:transparent;
  color:var(--muted);padding:10px 5px;font-size:13px;font-weight:700
}
.tab.active{background:#2b2042;color:#d8c8ff}
.side-list{overflow:auto;flex:1;padding:3px 9px 12px}
.section-label{
  padding:10px;color:#8f84a2;font-size:11px;font-weight:800;
  text-transform:uppercase;letter-spacing:1px
}
.person-row{
  width:100%;display:flex;align-items:center;gap:12px;
  padding:11px;border:0;border-radius:15px;
  background:transparent;color:var(--text);text-align:left
}
.person-row:hover{background:#211a32}
.avatar{
  width:47px;height:47px;flex:0 0 47px;border-radius:50%;
  display:grid;place-items:center;background:linear-gradient(145deg,#8b5cf6,#4c1d95);
  font-size:18px;font-weight:800;overflow:hidden
}
.avatar img{width:100%;height:100%;object-fit:cover}
.person-meta{min-width:0;flex:1}
.person-name{
  font-weight:750;font-size:14px;white-space:nowrap;
  overflow:hidden;text-overflow:ellipsis
}
.person-last{
  font-size:12px;color:var(--muted);white-space:nowrap;
  overflow:hidden;text-overflow:ellipsis;margin-top:5px
}
.person-time{font-size:10px;color:#8e83a0;align-self:flex-start;padding-top:4px}
.sidebar-bottom{
  padding:12px 14px 8px;border-top:1px solid var(--line);
  display:flex;gap:7px
}
.nav-btn{
  flex:1;border:0;background:transparent;color:var(--muted);
  border-radius:12px;padding:10px 4px;font-size:11px
}
.nav-btn.active{background:#2b2042;color:#d8c8ff}
.app-version{
  padding:3px 12px calc(10px + var(--safe));
  text-align:center;color:#82758f;font-size:11px
}
.main-panel{
  min-width:0;min-height:0;display:flex;flex-direction:column;
  background:radial-gradient(ellipse at 50% 0%,#211735 0%,#100d19 55%)
}
.welcome-panel{
  flex:1;display:flex;align-items:center;justify-content:center;
  text-align:center;padding:30px
}
.welcome-inner{max-width:390px}
.welcome-logo{
  width:88px;height:88px;border-radius:29px;margin:0 auto 20px;
  background:linear-gradient(145deg,#a78bfa,#6d28d9);
  display:grid;place-items:center;font-size:48px;font-weight:900;
  box-shadow:0 15px 55px #7c3aed44
}
.welcome-panel h2{font-size:27px;margin:0 0 9px}
.welcome-panel p{color:var(--muted);line-height:1.6;margin:0}
.chat-view{
  height:100%;min-height:0;min-width:0;
  display:flex;flex-direction:column;overflow:hidden
}
.chat-header{
  height:76px;flex:0 0 76px;border-bottom:1px solid var(--line);
  display:flex;align-items:center;gap:12px;padding:0 22px;
  background:#100d19aa
}
.chat-header .avatar{width:43px;height:43px;flex-basis:43px}
.chat-title{font-weight:800}
.chat-subtitle{font-size:12px;color:var(--muted);margin-top:4px}
.mobile-back{
  display:none;width:35px;height:38px;border:0;
  background:transparent;color:white;font-size:25px
}

/* Сообщения */
.messages{
  flex:1 1 auto;min-height:0;min-width:0;width:100%;
  overflow-y:auto;overflow-x:hidden;padding:16px 13px;
  display:flex;flex-direction:column;align-items:flex-start;
  gap:8px;scroll-behavior:smooth;overscroll-behavior:contain;
  -webkit-overflow-scrolling:touch
}
.message{
  display:grid;grid-template-columns:minmax(0,1fr);
  flex:0 0 auto;align-self:flex-start;width:max-content;
  min-width:0;max-width:min(84%,560px);
  padding:8px 11px 6px;border-radius:16px 16px 16px 5px;
  background:#241d34;color:#f5f2ff;overflow:visible;
  overflow-wrap:anywhere;word-break:break-word;
  box-sizing:border-box;line-height:1.4;box-shadow:0 2px 8px #0002
}
.message.mine{
  align-self:flex-end;background:linear-gradient(130deg,#7545d1,#5b2ab1);
  border-radius:16px 16px 5px 16px
}
.message-text{
  display:block;min-width:0;font-size:14px;line-height:1.45;
  white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;text-align:left
}
.message-time{
  justify-self:end;margin-top:3px;font-size:10px;line-height:1.2;
  color:#cbbce5;white-space:nowrap;opacity:.85
}
.message.mine .message-time{color:#e5d8ff}

/* Новый голосовой плеер */
.voice-player{
  display:flex;align-items:center;gap:11px;
  width:min(285px,68vw);min-width:0;padding:5px 1px
}
.voice-play{
  width:43px;height:43px;flex:0 0 43px;border:0;
  border-radius:50%;background:#a78bfa;color:#211333;
  font-size:17px;font-weight:900;display:grid;place-items:center;
  box-shadow:0 4px 15px #0003
}
.message.mine .voice-play{background:#eee3ff}
.voice-player-body{min-width:0;flex:1}
.voice-wave{
  height:35px;display:flex;align-items:center;
  justify-content:space-between;gap:2px;cursor:pointer;
  touch-action:pan-y;padding:3px 0
}
.voice-bar{
  flex:1;min-width:2px;max-width:5px;border-radius:5px;
  height:var(--h);background:#8c7caa;opacity:.85
}
.voice-bar.played{background:#c4a5ff;opacity:1}
.message.mine .voice-bar{background:#bca2e8}
.message.mine .voice-bar.played{background:#fff}
.voice-player-bottom{
  display:flex;align-items:center;justify-content:space-between;
  gap:8px;margin-top:3px;font-size:10px;color:#c5b6dd
}
.message.mine .voice-player-bottom{color:#eee2ff}
.voice-hidden-audio{display:none}
.voice-label{font-size:11px;color:#d9c9ff;margin-bottom:4px}
.voice-error{font-size:12px;color:#ffc2d0}
.send-area{
  flex:0 0 auto;display:flex;gap:9px;align-items:center;
  padding:13px 20px calc(13px + var(--safe));
  border-top:1px solid var(--line);background:#100d19
}
.send-area input{
  flex:1;min-width:0;height:48px;border-radius:15px;
  border:1px solid #3b2e50;background:#1a1526;
  color:white;padding:0 15px;outline:none
}
.send-area input:focus{border-color:var(--purple)}
.send-area button{
  width:49px;flex:0 0 49px;border:0;border-radius:15px;
  background:var(--purple);color:white;font-size:20px
}
.send-area button:disabled{opacity:.5}
.voice-btn{
  width:47px!important;flex:0 0 47px!important;
  height:48px;background:#2a2140!important;
  border:1px solid #493765!important;font-size:21px!important
}
.voice-btn.recording{
  background:#a82d50!important;border-color:#e35b7e!important;
  animation:voicePulse 1.2s infinite
}
@keyframes voicePulse{50%{box-shadow:0 0 0 6px #e35b7e22}}
.voice-preview{
  display:flex;flex-direction:column;gap:9px;
  padding:12px 15px;border-top:1px solid var(--line);
  background:#171224
}
.voice-preview .voice-player{width:100%;max-width:420px}
.voice-preview-actions{display:flex;gap:9px}
.voice-preview-actions button{
  flex:1;min-height:42px;border:0;border-radius:12px;
  color:white;font-weight:700;background:#302544
}
.voice-preview-actions .voice-send{
  background:linear-gradient(110deg,#8b5cf6,#6d28d9)
}
.recording-status{
  color:#ff9ab3;font-size:12px;font-weight:700;
  padding:0 13px 5px;white-space:nowrap
}
.empty{padding:25px 14px;text-align:center;color:var(--muted);font-size:13px;line-height:1.5}

/* Профиль */
.profile-view{
  width:100%;max-width:680px;margin:0 auto;
  padding:22px 22px 35px;overflow-y:auto;min-height:0
}
.profile-topbar{display:flex;align-items:center;gap:13px;margin-bottom:22px}
.profile-back{
  width:42px;height:42px;border-radius:13px;
  border:1px solid #403455;background:#211a32;color:white;font-size:23px
}
.profile-top-title{font-size:20px;font-weight:800}
.profile-hero{
  position:relative;overflow:hidden;
  background:linear-gradient(145deg,#30204e,#191426 70%);
  border:1px solid #493765;border-radius:25px;
  padding:27px 20px;text-align:center;box-shadow:0 15px 45px #0003
}
.profile-hero:before{
  content:"";position:absolute;width:190px;height:190px;
  border-radius:50%;background:#8b5cf622;top:-110px;right:-50px
}
.profile-avatar-wrap{position:relative;width:94px;margin:0 auto 14px}
.profile-avatar{
  width:94px;height:94px;flex-basis:94px;
  border:4px solid #ffffff20;font-size:34px;box-shadow:0 8px 25px #0005
}
.profile-hero h2{
  position:relative;margin:0;font-size:23px;font-weight:850;overflow-wrap:anywhere
}
.profile-username{position:relative;margin-top:6px;color:#c2b2df;font-size:14px}
.profile-status{
  position:relative;display:inline-flex;align-items:center;gap:7px;
  margin-top:15px;padding:7px 12px;border-radius:30px;
  background:#1c3b302b;border:1px solid #55bd8b55;color:#9be0b9;font-size:11px
}
.status-dot{width:7px;height:7px;border-radius:50%;background:#58cf91}
.profile-actions-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:15px}
.profile-action{
  min-height:48px;border:1px solid #493765;border-radius:14px;
  background:#211a32;color:#eee5ff;font-size:13px;font-weight:700;padding:10px
}
.profile-action.primary-action{
  background:linear-gradient(110deg,#8b5cf6,#6d28d9);border:0
}
.profile-section-title{
  margin:23px 4px 10px;color:#9b8eae;font-size:11px;
  font-weight:800;text-transform:uppercase;letter-spacing:1px
}
.profile-info-card{
  border:1px solid var(--line);border-radius:18px;background:#191426;overflow:hidden
}
.profile-info-row{
  display:flex;align-items:center;gap:13px;padding:15px;
  border-bottom:1px solid #302744
}
.profile-info-row:last-child{border-bottom:0}
.profile-info-icon{
  width:39px;height:39px;flex:0 0 39px;border-radius:12px;
  background:#2b2042;display:grid;place-items:center;font-size:17px
}
.profile-info-meta{min-width:0;flex:1}
.profile-info-label{font-size:11px;color:#a99bbf}
.profile-info-value{margin-top:4px;font-size:14px;font-weight:650;overflow-wrap:anywhere}
.profile-info-side{font-size:12px;color:#bca5ed}
.profile-danger{
  width:100%;min-height:48px;margin-top:18px;
  border:1px solid #71344a;border-radius:14px;
  background:#351c2a;color:#ffb8ca;font-weight:750;font-size:14px
}
.profile-version{margin-top:17px;text-align:center;color:#82758f;font-size:11px}

@media(max-width:720px){
  .app-shell{display:block;height:100dvh;min-height:0}
  .sidebar{height:100%;width:100%;border:0}
  .main-panel{display:none;height:100%;width:100%;min-height:0}
  .app-shell.mobile-chat .sidebar{display:none}
  .app-shell.mobile-chat .main-panel{display:flex}
  .side-head{padding-top:calc(16px + env(safe-area-inset-top,0px))}
  .chat-header{padding:0 13px;height:68px;flex-basis:68px}
  .mobile-back{display:block}
  .messages{min-height:0;padding:14px 12px;gap:8px}
  .message{max-width:84%;padding:8px 10px 6px}
  .message-text{font-size:14px}
  .send-area{padding-left:12px;padding-right:12px;gap:7px}
  .send-area input{padding:0 11px;font-size:14px}
  .voice-player{width:min(270px,68vw)}
  .profile-view{
    padding:calc(13px + env(safe-area-inset-top,0px)) 14px
      calc(25px + var(--safe))
  }
  .profile-hero{padding:23px 15px}
  .profile-topbar{margin-bottom:16px}
}
`;
document.head.appendChild(style);

const $ = id => document.getElementById(id);
const str = value => String(value ?? "");
const esc = value => str(value).replace(/[&<>"']/g, c => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));

const firstLetter = value =>
  str(value).trim().charAt(0).toUpperCase() || "?";

const avatarHTML = (person, extraClass = "") => `
  <div class="avatar ${extraClass}">
    ${person?.avatar_url
      ? `<img src="${esc(person.avatar_url)}" alt="">`
      : esc(firstLetter(person?.display_name || person?.username))}
  </div>`;

const clock = value => value
  ? new Date(value).toLocaleTimeString("ru-RU",{
      hour:"2-digit",minute:"2-digit"
    })
  : "";

const registrationDate = value => {
  if (!value) return "Не указана";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Не указана";
  return date.toLocaleDateString("ru-RU",{
    day:"numeric",month:"long",year:"numeric"
  });
};

function notice(message, error = false) {
  const node = $("notice");
  if (!node) return alert(message);
  node.textContent = message;
  node.className = "notice" + (error ? " error" : "");
}

function removeRealtime() {
  if (realtimeChannel) supabase.removeChannel(realtimeChannel);
  realtimeChannel = null;
}

function mobileChat(enabled) {
  $("app-shell")?.classList.toggle("mobile-chat", enabled);
}

function renderLoading() {
  app.innerHTML = `
    <div class="loading">
      <div class="logo">W</div>
      <h1>Werty</h1>
      <p>Твой мир. Твоё общение.</p>
    </div>`;
}

/* Микрофон: один поток на всё время работы приложения */

async function getVoiceStream() {
  if (
    voiceStream &&
    voiceStream.active &&
    voiceStream.getAudioTracks().some(track => track.readyState === "live")
  ) {
    return voiceStream;
  }

  if (voiceStreamPromise) return voiceStreamPromise;

  voiceStreamPromise = navigator.mediaDevices.getUserMedia({audio:true})
    .then(stream => {
      voiceStream = stream;

      stream.getAudioTracks().forEach(track => {
        track.enabled = false;
        track.addEventListener("ended", () => {
          if (voiceStream === stream) {
            voiceStream = null;
            voiceStreamPromise = null;
          }
        });
      });

      return stream;
    })
    .catch(error => {
      voiceStream = null;
      voiceStreamPromise = null;
      throw error;
    });

  return voiceStreamPromise;
}

function stopVoiceStream() {
  if (voiceStream) {
    voiceStream.getTracks().forEach(track => track.stop());
  }
  voiceStream = null;
  voiceStreamPromise = null;
}

function clearVoicePreview() {
  if (voicePreviewUrl) {
    URL.revokeObjectURL(voicePreviewUrl);
    voicePreviewUrl = null;
  }
  voiceBlob = null;
  voiceDuration = 0;
  voiceTargetConversation = null;
  $("voice-preview")?.remove();
}

function resetVoiceState() {
  discardRecording = true;

  if (voiceRecorder && voiceRecorder.state !== "inactive") {
    try { voiceRecorder.stop(); } catch {}
  }

  voiceRecorder = null;
  voiceChunks = [];
  voiceStartedAt = 0;
  clearVoicePreview();

  if (voiceStream) {
    voiceStream.getAudioTracks().forEach(track => {
      if (track.readyState === "live") track.enabled = false;
    });
  }

  const mic = $("voice-record");
  if (mic) {
    mic.classList.remove("recording");
    mic.textContent = "🎙";
    mic.disabled = false;
  }

  const status = $("recording-status");
  if (status) status.textContent = "";
}

function formatDuration(seconds) {
  const value = Math.max(0, Math.floor(Number(seconds) || 0));
  const minutes = Math.floor(value / 60);
  const rest = value % 60;
  return `${minutes}:${String(rest).padStart(2,"0")}`;
}

function supportedAudioMime() {
  if (!window.MediaRecorder ||
      typeof MediaRecorder.isTypeSupported !== "function") return "";

  const options = [
    "audio/mp4",
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/ogg"
  ];

  return options.find(type => MediaRecorder.isTypeSupported(type)) || "";
}

async function startVoiceRecording() {
  if (!activeConversation) return;

  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    alert("Запись голосовых не поддерживается этим браузером. Открой Werty в Safari или Chrome.");
    return;
  }

  if (!window.isSecureContext) {
    alert("Для доступа к микрофону нужен защищённый HTTPS-сайт.");
    return;
  }

  const mic = $("voice-record");
  if (mic) mic.disabled = true;

  try {
    resetVoiceState();
    discardRecording = false;

    const conversationAtStart = activeConversation;
    const stream = await getVoiceStream();

    if (activeConversation !== conversationAtStart) {
      stream.getAudioTracks().forEach(track => track.enabled = false);
      return;
    }

    stream.getAudioTracks().forEach(track => track.enabled = true);

    voiceChunks = [];
    voiceStartedAt = Date.now();
    voiceTargetConversation = conversationAtStart;

    const mimeType = supportedAudioMime();
    voiceRecorder = mimeType
      ? new MediaRecorder(stream,{mimeType})
      : new MediaRecorder(stream);

    voiceRecorder.ondataavailable = event => {
      if (event.data && event.data.size > 0) {
        voiceChunks.push(event.data);
      }
    };

    voiceRecorder.onerror = event => {
      console.error("MediaRecorder:",event.error);
      alert("Ошибка записи голосового сообщения.");
      resetVoiceState();
    };

    voiceRecorder.onstop = () => {
      stream.getAudioTracks().forEach(track => {
        if (track.readyState === "live") track.enabled = false;
      });

      if (discardRecording) {
        voiceChunks = [];
        voiceRecorder = null;
        return;
      }

      const actualType = voiceRecorder?.mimeType ||
        voiceChunks[0]?.type || "audio/webm";

      voiceBlob = new Blob(voiceChunks,{type:actualType});
      voiceDuration = Math.max(1,Math.round((Date.now()-voiceStartedAt)/1000));
      voiceChunks = [];
      voiceRecorder = null;

      if (!voiceBlob.size) {
        alert("Запись получилась пустой. Попробуй ещё раз.");
        clearVoicePreview();
        return;
      }

      if (activeConversation !== voiceTargetConversation) {
        clearVoicePreview();
        return;
      }

      showVoicePreview();
    };

    voiceRecorder.start();

    if (mic) {
      mic.disabled = false;
      mic.classList.add("recording");
      mic.textContent = "■";
    }

    const status = $("recording-status");
    if (status) status.textContent = "Идёт запись… нажми ■ для остановки";
  } catch (error) {
    console.error(error);

    if (voiceStream) {
      voiceStream.getAudioTracks().forEach(track => track.enabled = false);
    }

    voiceRecorder = null;

    if (mic) {
      mic.disabled = false;
      mic.classList.remove("recording");
      mic.textContent = "🎙";
    }

    alert(
      error.name === "NotAllowedError" || error.name === "PermissionDeniedError"
        ? "Нет доступа к микрофону. Разреши микрофон для Safari в настройках iPhone."
        : "Не удалось начать запись: " + (error.message || error)
    );
  }
}

function stopVoiceRecording() {
  if (voiceRecorder && voiceRecorder.state !== "inactive") {
    const status = $("recording-status");
    if (status) status.textContent = "Обрабатываем запись…";
    try { voiceRecorder.stop(); }
    catch (error) {
      console.error(error);
      resetVoiceState();
    }
  }
}

/* Кастомный голосовой плеер */

function voicePlayerHTML(id,url,duration) {
  const bars = Array.from({length: thirtyBars()},(_,index) => {
    const height = 20 + ((index * 17 + 13) % 70);
    return `<span class="voice-bar" style="--h:${height}%"></span>`;
  }).join("");

  return `
    <div class="voice-player" data-voice-player="${esc(id)}">
      <button class="voice-play" type="button" aria-label="Воспроизвести">▶</button>
      <div class="voice-player-body">
        <div class="voice-wave" role="slider" tabindex="0"
          aria-label="Перемотка голосового сообщения">
          ${bars}
        </div>
        <div class="voice-player-bottom">
          <span class="voice-current">0:00</span>
          <span class="voice-total">${formatDuration(duration)}</span>
        </div>
      </div>
      <audio class="voice-hidden-audio" preload="none" playsinline
        src="${esc(url)}"></audio>
    </div>`;
}

function thirtyBars() {
  return 30;
}

function bindVoicePlayers(container) {
  if (!container) return;

  container.querySelectorAll("[data-voice-player]").forEach(player => {
    if (player.dataset.bound === "1") return;
    player.dataset.bound = "1";

    const audio = player.querySelector("audio");
    const button = player.querySelector(".voice-play");
    const wave = player.querySelector(".voice-wave");
    const current = player.querySelector(".voice-current");
    const total = player.querySelector(".voice-total");
    const bars = [...player.querySelectorAll(".voice-bar")];

    if (!audio || !button || !wave) return;

    const update = () => {
      const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      const progress = duration > 0 ? audio.currentTime / duration : 0;
      const played = Math.floor(progress * bars.length);

      bars.forEach((bar,index) => {
        bar.classList.toggle("played",index < played);
      });

      current.textContent = formatDuration(audio.currentTime);
      if (duration > 0) total.textContent = formatDuration(duration);

      button.textContent = audio.paused ? "▶" : "Ⅱ";
    };

    button.addEventListener("click",async () => {
      if (audio.paused) {
        document.querySelectorAll(".voice-hidden-audio").forEach(other => {
          if (other !== audio) {
            other.pause();
            other.currentTime = 0;
          }
        });

        try {
          await audio.play();
        } catch (error) {
          console.error("Audio playback:",error);
          alert("Не удалось воспроизвести голосовое сообщение.");
        }
      } else {
        audio.pause();
      }
      update();
    });

    audio.addEventListener("timeupdate",update);
    audio.addEventListener("loadedmetadata",update);
    audio.addEventListener("durationchange",update);
    audio.addEventListener("play",update);
    audio.addEventListener("pause",update);
    audio.addEventListener("ended",() => {
      audio.currentTime = 0;
      update();
    });

    const seek = event => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      const rect = wave.getBoundingClientRect();
      const position = Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width));
      audio.currentTime = position * audio.duration;
      update();
    };

    wave.addEventListener("click",seek);

    wave.addEventListener("keydown",event => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        audio.currentTime = Math.min(audio.duration,audio.currentTime+5);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        audio.currentTime = Math.max(0,audio.currentTime-5);
      }
      update();
    });

    update();
  });
}

function showVoicePreview() {
  $("voice-preview")?.remove();

  const preview = document.createElement("div");
  preview.id = "voice-preview";
  preview.className = "voice-preview";

  voicePreviewUrl = URL.createObjectURL(voiceBlob);

  preview.innerHTML = `
    <div class="voice-label">🎙️ Голосовое сообщение · ${formatDuration(voiceDuration)}</div>
    ${voicePlayerHTML("preview-"+Date.now(),voicePreviewUrl,voiceDuration)}
    <div class="voice-preview-actions">
      <button type="button" id="cancel-voice">Отмена</button>
      <button type="button" class="voice-send" id="send-voice">Отправить</button>
    </div>`;

  const chat = document.querySelector(".chat-view");
  const form = $("send-form");
  if (chat && form) chat.insertBefore(preview,form);

  bindVoicePlayers(preview);

  $("cancel-voice").onclick = () => {
    clearVoicePreview();
    const status = $("recording-status");
    if (status) status.textContent = "";
  };

  $("send-voice").onclick = sendVoiceMessage;

  const status = $("recording-status");
  if (status) status.textContent = "";
}

async function sendVoiceMessage() {
  if (!voiceBlob || !activeConversation ||
      voiceTargetConversation !== activeConversation) return;

  const conversationId = activeConversation;
  const blob = voiceBlob;
  const duration = voiceDuration;

  const sendButton = $("send-voice");
  if (sendButton) {
    sendButton.disabled = true;
    sendButton.textContent = "Отправляем…";
  }

  const mime = (blob.type || "audio/webm").split(";")[0].toLowerCase();

  let extension = "webm";
  if (mime === "audio/mp4" || mime === "audio/x-m4a") extension = "mp4";
  else if (mime === "audio/ogg") extension = "ogg";
  else if (mime === "audio/mpeg") extension = "mp3";
  else if (mime !== "audio/webm") {
    alert("Неподдерживаемый формат записи: " + mime);
    if (sendButton) {
      sendButton.disabled = false;
      sendButton.textContent = "Отправить";
    }
    return;
  }

  const randomName = globalThis.crypto?.randomUUID
    ? crypto.randomUUID()
    : Date.now() + "-" + Math.random().toString(36).slice(2);

  const path = `${currentUser.id}/${conversationId}/${randomName}.${extension}`;
  let uploaded = false;

  try {
    const {error:uploadError} = await supabase.storage
      .from("voice-messages")
      .upload(path,blob,{
        contentType:mime,
        upsert:false
      });

    if (uploadError) throw uploadError;
    uploaded = true;

    const {error:insertError} = await supabase.from("messages").insert({
      conversation_id:conversationId,
      sender_id:currentUser.id,
      body:"",
      message_type:"voice",
      voice_path:path,
      voice_duration:duration
    });

    if (insertError) throw insertError;

    clearVoicePreview();
    await loadMessages();
  } catch (error) {
    console.error(error);

    if (uploaded) {
      await supabase.storage.from("voice-messages").remove([path]);
    }

    alert("Не удалось отправить голосовое: " + (error.message || error));

    if (sendButton) {
      sendButton.disabled = false;
      sendButton.textContent = "Отправить";
    }
  }
}

async function getVoiceUrl(path) {
  const {data,error} = await supabase.storage
    .from("voice-messages")
    .createSignedUrl(path,3600);

  if (error) throw error;
  return data.signedUrl;
}

/* Авторизация */

function renderAuth() {
  resetVoiceState();
  stopVoiceStream();
  removeRealtime();

  app.innerHTML = `
    <section class="auth-wrap">
      <div class="auth-brand">
        <div class="logo">W</div>
        <h1>Werty</h1>
        <p>Твой мир. Твоё общение.</p>
      </div>
      <div class="auth-card">
        <h2>Вход в Werty</h2>
        <p class="muted">Введи номер телефона, чтобы продолжить.</p>
        <input class="field" id="phone" type="tel"
          inputmode="tel" placeholder="+7 999 123-45-67">
        <button class="primary" id="get-code">Получить код</button>
        <div id="code-area" class="hidden">
          <div class="notice" id="demo-code"></div>
          <input class="field" id="code-input" inputmode="numeric"
            maxlength="6" placeholder="6-значный код">
          <button class="primary" id="verify">Подтвердить</button>
        </div>
        <div id="notice" class="notice hidden"></div>
        <p class="muted" style="margin-top:15px">
          Пока используется демонстрационная проверка. SMS не отправляется.
        </p>
      </div>
    </section>`;

  $("get-code").onclick = () => {
    const digits = $("phone").value.replace(/\D/g, "");
    if (digits.length < 7)
      return notice("Введи корректный номер телефона.", true);

    demoCode = String(Math.floor(100000 + Math.random() * 900000));
    $("code-area").classList.remove("hidden");
    $("demo-code").textContent = "ТЕСТОВЫЙ КОД: " + demoCode;
    $("code-input").focus();
  };

  $("verify").onclick = async () => {
    if ($("code-input").value.trim() !== demoCode || !demoCode)
      return notice("Код введён неправильно.", true);

    const button = $("verify");
    button.disabled = true;
    button.textContent = "Входим...";

    try {
      const {data,error} = await supabase.auth.signInAnonymously();
      if (error) throw error;
      currentUser = data.user;
      await checkProfile();
    } catch (error) {
      notice(error.message || "Не удалось войти.", true);
      button.disabled = false;
      button.textContent = "Подтвердить";
    }
  };
}

function renderCreateProfile() {
  app.innerHTML = `
    <section class="auth-wrap">
      <div class="auth-brand">
        <div class="logo">W</div>
        <h1>Werty</h1>
        <p>Твой мир. Твоё общение.</p>
      </div>
      <div class="auth-card">
        <h2>Создай профиль</h2>
        <p class="muted">Так тебя будут видеть другие пользователи.</p>
        <input class="field" id="display-name" maxlength="40" placeholder="Твоё имя">
        <input class="field" id="username" maxlength="24" placeholder="username">
        <button class="primary" id="save-profile">Продолжить</button>
        <div id="notice" class="notice hidden"></div>
      </div>
    </section>`;

  $("save-profile").onclick = async () => {
    const display_name = $("display-name").value.trim();
    const username = $("username").value.trim()
      .replace(/^@/, "").toLowerCase();

    if (display_name.length < 2)
      return notice("Имя должно содержать хотя бы 2 символа.", true);

    if (!/^[a-z0-9_]{3,24}$/.test(username))
      return notice("Username: 3–24 символа, латинские буквы, цифры и _.", true);

    const button = $("save-profile");
    button.disabled = true;

    try {
      const {data:existing,error:checkError} = await supabase
        .from("profiles")
        .select("id")
        .eq("username",username)
        .neq("id",currentUser.id)
        .maybeSingle();

      if (checkError) throw checkError;
      if (existing) throw new Error("Этот username уже занят.");

      const {error} = await supabase.from("profiles").upsert({
        id:currentUser.id,username,display_name
      },{onConflict:"id"});

      if (error) throw error;
      await checkProfile();
    } catch (error) {
      notice(error.message || "Не удалось сохранить профиль.",true);
      button.disabled = false;
    }
  };
}

async function checkProfile() {
  const {data,error} = await supabase.from("profiles")
    .select("id,username,display_name,avatar_url,created_at")
    .eq("id",currentUser.id)
    .maybeSingle();

  if (error) throw error;
  if (!data || !data.username) return renderCreateProfile();

  currentProfile = data;
  renderApp();
}

/* Главный экран */

function renderApp() {
  resetVoiceState();
  mobileChat(false);

  app.innerHTML = `
    <div class="app-shell" id="app-shell">
      <aside class="sidebar">
        <div class="side-head">
          <div class="brand-row">
            <div class="brand">
              <div class="brand-mark">W</div>
              <div>
                <div class="brand-name">Werty</div>
                <div class="brand-sub">Твой мир общения</div>
              </div>
            </div>
            <button class="icon-btn" id="new-chat" title="Новый чат">＋</button>
          </div>
          <input class="search" id="search" placeholder="Поиск людей и чатов">
        </div>

        <div class="tabs">
          <button class="tab active" id="tab-chats">Чаты</button>
          <button class="tab" id="tab-contacts">Люди</button>
        </div>

        <div class="side-list" id="side-list">
          <div class="empty">Загружаем чаты...</div>
        </div>

        <div class="sidebar-bottom">
          <button class="nav-btn active" id="nav-chats">Чаты</button>
          <button class="nav-btn" id="nav-contacts">Найти людей</button>
          <button class="nav-btn" id="nav-profile">Профиль</button>
        </div>
        <div class="app-version">Werty · Версия ${APP_VERSION}</div>
      </aside>

      <main class="main-panel" id="main-panel">
        <div class="welcome-panel">
          <div class="welcome-inner">
            <div class="welcome-logo">W</div>
            <h2>Привет, ${esc(currentProfile.display_name)}!</h2>
            <p>Твой мир общения начинается здесь.<br>
            Выбери чат или найди новых людей.</p>
          </div>
        </div>
      </main>
    </div>`;

  $("new-chat").onclick = () => setView("contacts");
  $("tab-chats").onclick = () => setView("chats");
  $("tab-contacts").onclick = () => setView("contacts");
  $("nav-chats").onclick = () => setView("chats");
  $("nav-contacts").onclick = () => setView("contacts");
  $("nav-profile").onclick = renderProfileView;

  $("search").addEventListener("input",event => {
    clearTimeout(searchTimer);
    const value = event.target.value;

    searchTimer = setTimeout(() => {
      if ($("app-shell")?.dataset.view === "contacts" ||
          value.trim().length >= 2) {
        searchUsers(value);
      } else {
        loadChats();
      }
    },250);
  });

  $("app-shell").dataset.view = "chats";
  loadChats();
}

function setView(view) {
  if (!$("app-shell")) return;

  resetVoiceState();
  removeRealtime();
  activeConversation = null;

  $("app-shell").dataset.view = view;
  $("tab-chats").classList.toggle("active",view === "chats");
  $("tab-contacts").classList.toggle("active",view === "contacts");
  $("nav-chats").classList.toggle("active",view === "chats");
  $("nav-contacts").classList.toggle("active",view === "contacts");
  $("nav-profile").classList.remove("active");

  $("search").value = "";
  mobileChat(false);

  if (view === "contacts") {
    $("side-list").innerHTML =
      `<div class="empty">Найди человека по username.<br>Например: werty_user</div>`;
    $("search").placeholder = "Введи username";
    $("search").focus();
  } else {
    $("search").placeholder = "Поиск людей и чатов";
    loadChats();
  }
}

function personRow(person,subtitle = "",time = "") {
  return `
    <button class="person-row" data-person="${esc(person.id)}">
      ${avatarHTML(person)}
      <div class="person-meta">
        <div class="person-name">
          ${esc(person.display_name || person.username || "Пользователь")}
        </div>
        <div class="person-last">
          ${esc(subtitle || (person.username ? "@"+person.username : ""))}
        </div>
      </div>
      <div class="person-time">${esc(time)}</div>
    </button>`;
}

async function searchUsers(rawQuery) {
  const query = rawQuery.trim().replace(/^@/,"");
  const seq = ++searchSequence;

  if (query.length < 2) {
    if ($("app-shell")?.dataset.view === "contacts") {
      $("side-list").innerHTML =
        `<div class="empty">Введи хотя бы 2 символа для поиска.</div>`;
    } else {
      loadChats();
    }
    return;
  }

  if (!$("side-list")) return;
  $("side-list").innerHTML = `<div class="empty">Ищем людей...</div>`;

  try {
    const safeQuery = query.replace(/[,%()]/g,"");
    const {data,error} = await supabase.from("profiles")
      .select("id,username,display_name,avatar_url")
      .or(`username.ilike.${safeQuery}%,display_name.ilike.%${safeQuery}%`)
      .neq("id",currentUser.id)
      .limit(30);

    if (error) throw error;
    if (seq !== searchSequence || !$("side-list")) return;

    if (!data?.length) {
      $("side-list").innerHTML =
        `<div class="empty">Никого не нашли. Проверь username.</div>`;
      return;
    }

    $("side-list").innerHTML =
      `<div class="section-label">Результаты поиска</div>` +
      data.map(person => personRow(person,"@"+person.username)).join("");

    $("side-list").querySelectorAll("[data-person]").forEach(row => {
      row.onclick = () => {
        const person = data.find(item => item.id === row.dataset.person);
        if (person) openDirectChat(person);
      };
    });
  } catch (error) {
    $("side-list").innerHTML =
      `<div class="empty">${esc(error.message || "Ошибка поиска")}</div>`;
  }
}

async function loadChats() {
  if (!currentUser || !$("side-list")) return;

  try {
    $("side-list").innerHTML = `<div class="empty">Загружаем чаты...</div>`;

    const {data:memberships,error:memberError} = await supabase
      .from("conversation_members")
      .select("conversation_id")
      .eq("user_id",currentUser.id);

    if (memberError) throw memberError;

    const ids = [...new Set(
      (memberships || []).map(item => item.conversation_id)
    )];

    if (!ids.length) {
      $("side-list").innerHTML =
        `<div class="empty">Пока нет переписок.<br>Нажми ＋, чтобы найти человека.</div>`;
      return;
    }

    const {data:members,error:membersError} = await supabase
      .from("conversation_members")
      .select("conversation_id,user_id")
      .in("conversation_id",ids);

    if (membersError) throw membersError;

    const otherIds = [...new Set((members || [])
      .filter(item => item.user_id !== currentUser.id)
      .map(item => item.user_id))];

    if (!otherIds.length) {
      $("side-list").innerHTML =
        `<div class="empty">Здесь пока нет собеседников.</div>`;
      return;
    }

    const {data:people,error:peopleError} = await supabase
      .from("profiles")
      .select("id,username,display_name,avatar_url")
      .in("id",otherIds);

    if (peopleError) throw peopleError;

    const {data:messages,error:messagesError} = await supabase
      .from("messages")
      .select("conversation_id,body,created_at,sender_id,message_type")
      .in("conversation_id",ids)
      .order("created_at",{ascending:false})
      .limit(200);

    if (messagesError) throw messagesError;

    const chats = (people || []).map(person => {
      const conversationIds = (members || [])
        .filter(item => item.user_id === person.id)
        .map(item => item.conversation_id);

      const conversationId = conversationIds.find(id => ids.includes(id));
      const last = (messages || []).find(message =>
        message.conversation_id === conversationId
      );

      const lastText = last?.message_type === "voice"
        ? "🎙️ Голосовое сообщение"
        : last?.body || "@"+person.username;

      return {...person,conversation_id:conversationId,last,lastText};
    }).filter(person => person.conversation_id)
      .sort((a,b) =>
        new Date(b.last?.created_at || 0) -
        new Date(a.last?.created_at || 0)
      );

    if (!chats.length) {
      $("side-list").innerHTML = `<div class="empty">Пока нет переписок.</div>`;
      return;
    }

    $("side-list").innerHTML =
      `<div class="section-label">Мои чаты</div>` +
      chats.map(person => personRow(
        person,person.lastText,clock(person.last?.created_at)
      )).join("");

    $("side-list").querySelectorAll("[data-person]").forEach(row => {
      row.onclick = () => {
        const person = chats.find(item => item.id === row.dataset.person);
        if (person) openChat(person.conversation_id,person);
      };
    });
  } catch (error) {
    console.error(error);
    $("side-list").innerHTML =
      `<div class="empty">Не удалось загрузить чаты: ${esc(error.message)}</div>`;
  }
}

async function openDirectChat(person) {
  if (openingChat) return;
  openingChat = true;

  try {
    const {data:conversationId,error} = await supabase.rpc(
      "create_direct_conversation",
      {other_user_id:person.id}
    );

    if (error) throw error;
    if (!conversationId) throw new Error("Сервер не вернул ID переписки.");

    await openChat(conversationId,person);
  } catch (error) {
    console.error(error);
    alert("Не удалось открыть чат: " + (error.message || error));
  } finally {
    openingChat = false;
  }
}

async function openChat(conversationId,person) {
  resetVoiceState();
  removeRealtime();
  activeConversation = conversationId;
  mobileChat(true);

  $("main-panel").innerHTML = `
    <section class="chat-view">
      <header class="chat-header">
        <button class="mobile-back" id="back-chats">‹</button>
        ${avatarHTML(person)}
        <div>
          <div class="chat-title">${esc(person.display_name || person.username)}</div>
          <div class="chat-subtitle">@${esc(person.username || "")}</div>
        </div>
      </header>

      <div class="messages" id="messages">
        <div class="empty">Загружаем сообщения...</div>
      </div>

      <div class="send-area" id="send-form">
        <input id="message-input" maxlength="4000"
          autocomplete="off" placeholder="Напиши сообщение...">
        <button type="button" class="voice-btn" id="voice-record"
          aria-label="Записать голосовое">🎙</button>
        <button type="button" id="send-text" aria-label="Отправить">➤</button>
      </div>
      <div class="recording-status" id="recording-status"></div>
    </section>`;

  $("back-chats").onclick = () => {
    resetVoiceState();
    removeRealtime();
    activeConversation = null;
    mobileChat(false);
    loadChats();
  };

  $("send-text").onclick = sendMessage;

  $("message-input").onkeydown = event => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  $("voice-record").onclick = () => {
    if (voiceRecorder && voiceRecorder.state !== "inactive") {
      stopVoiceRecording();
    } else {
      startVoiceRecording();
    }
  };

  await loadMessages();

  if (activeConversation !== conversationId) return;

  realtimeChannel = supabase.channel("messages-" + conversationId)
    .on("postgres_changes",{
      event:"INSERT",
      schema:"public",
      table:"messages",
      filter:"conversation_id=eq." + conversationId
    },() => {
      if (activeConversation === conversationId) {
        loadMessages();
        loadChats();
      }
    })
    .subscribe();
}

async function loadMessages() {
  if (!activeConversation || !$("messages")) return;

  const conversationId = activeConversation;
  const seq = ++messageSequence;

  try {
    const {data,error} = await supabase.from("messages")
      .select("id,conversation_id,sender_id,body,created_at,message_type,voice_path,voice_duration")
      .eq("conversation_id",conversationId)
      .order("created_at",{ascending:true})
      .limit(200);

    if (error) throw error;

    if (seq !== messageSequence ||
        activeConversation !== conversationId ||
        !$("messages")) return;

    const box = $("messages");

    if (!data?.length) {
      box.innerHTML =
        `<div class="empty">Это начало вашей переписки. Напиши первое сообщение.</div>`;
      return;
    }

    const rendered = await Promise.all(data.map(async message => {
      const mine = message.sender_id === currentUser.id;
      let content = "";

      if (message.message_type === "voice" && message.voice_path) {
        try {
          const url = await getVoiceUrl(message.voice_path);
          content = voicePlayerHTML(
            "voice-"+message.id,
            url,
            message.voice_duration
          );
        } catch (error) {
          console.error("Voice playback URL:",error);
          content = `<div class="voice-error">Не удалось загрузить аудио</div>`;
        }
      } else {
        content = `<div class="message-text">${esc(message.body)}</div>`;
      }

      return `
        <div class="message${mine ? " mine" : ""}">
          ${content}
          <div class="message-time">${esc(clock(message.created_at))}</div>
        </div>`;
    }));

    if (seq !== messageSequence ||
        activeConversation !== conversationId ||
        !$("messages")) return;

    box.innerHTML = rendered.join("");
    bindVoicePlayers(box);
    box.scrollTop = box.scrollHeight;
  } catch (error) {
    if ($("messages")) {
      $("messages").innerHTML =
        `<div class="empty">Не удалось загрузить сообщения: ${esc(error.message)}</div>`;
    }
  }
}

async function sendMessage() {
  const input = $("message-input");
  if (!input || !activeConversation) return;

  const body = input.value.trim();
  if (!body) return;

  const conversationId = activeConversation;
  const button = $("send-text");

  if (button) button.disabled = true;

  try {
    const {error} = await supabase.from("messages").insert({
      conversation_id:conversationId,
      sender_id:currentUser.id,
      body,
      message_type:"text"
    });

    if (error) throw error;

    input.value = "";
    await loadMessages();
    input.focus();
  } catch (error) {
    alert("Не удалось отправить сообщение: " + (error.message || error));
  } finally {
    if (button) button.disabled = false;
  }
}

/* Профиль */

function returnToChats() {
  resetVoiceState();
  activeConversation = null;
  removeRealtime();

  if (!$("app-shell")) return;

  $("app-shell").dataset.view = "chats";
  $("nav-profile").classList.remove("active");
  $("nav-chats").classList.add("active");
  $("nav-contacts").classList.remove("active");

  mobileChat(false);
  loadChats();

  $("main-panel").innerHTML = `
    <div class="welcome-panel">
      <div class="welcome-inner">
        <div class="welcome-logo">W</div>
        <h2>Привет, ${esc(currentProfile.display_name)}!</h2>
        <p>Твой мир общения начинается здесь.<br>
        Выбери чат или найди новых людей.</p>
      </div>
    </div>`;
}

async function copyUsername() {
  const username = "@" + currentProfile.username;

  try {
    await navigator.clipboard.writeText(username);
    alert("Username скопирован: " + username);
  } catch {
    const temp = document.createElement("textarea");
    temp.value = username;
    document.body.appendChild(temp);
    temp.select();
    const copied = document.execCommand("copy");
    temp.remove();
    alert(copied ? "Username скопирован: " + username :
      "Не удалось скопировать username.");
  }
}

function renderProfileView() {
  if (!$("main-panel")) return;

  resetVoiceState();
  removeRealtime();
  activeConversation = null;

  $("nav-profile").classList.add("active");
  $("nav-chats").classList.remove("active");
  $("nav-contacts").classList.remove("active");
  $("app-shell").dataset.view = "profile";
  mobileChat(true);

  $("main-panel").innerHTML = `
    <div class="profile-view">
      <div class="profile-topbar">
        <button class="profile-back" id="profile-back" aria-label="Назад">‹</button>
        <div class="profile-top-title">Мой профиль</div>
      </div>

      <section class="profile-hero">
        <div class="profile-avatar-wrap">
          ${avatarHTML(currentProfile,"profile-avatar")}
        </div>
        <h2>${esc(currentProfile.display_name || "Пользователь")}</h2>
        <div class="profile-username">@${esc(currentProfile.username)}</div>
        <div class="profile-status">
          <span class="status-dot"></span>
          Аккаунт активен
        </div>
      </section>

      <div class="profile-actions-grid">
        <button class="profile-action primary-action" id="edit-profile">✎ Изменить имя</button>
        <button class="profile-action" id="copy-username">▢ Скопировать username</button>
      </div>

      <div class="profile-section-title">Информация</div>
      <div class="profile-info-card">
        <div class="profile-info-row">
          <div class="profile-info-icon">👤</div>
          <div class="profile-info-meta">
            <div class="profile-info-label">Имя профиля</div>
            <div class="profile-info-value">${esc(currentProfile.display_name || "Не указано")}</div>
          </div>
        </div>
        <div class="profile-info-row">
          <div class="profile-info-icon">@</div>
          <div class="profile-info-meta">
            <div class="profile-info-label">Имя пользователя</div>
            <div class="profile-info-value">@${esc(currentProfile.username)}</div>
          </div>
        </div>
        <div class="profile-info-row">
          <div class="profile-info-icon">📅</div>
          <div class="profile-info-meta">
            <div class="profile-info-label">Дата регистрации</div>
            <div class="profile-info-value">${esc(registrationDate(currentProfile.created_at))}</div>
          </div>
        </div>
        <div class="profile-info-row">
          <div class="profile-info-icon">💜</div>
          <div class="profile-info-meta">
            <div class="profile-info-label">Приложение</div>
            <div class="profile-info-value">Werty</div>
          </div>
          <div class="profile-info-side">v${APP_VERSION}</div>
        </div>
      </div>

      <div class="profile-section-title">Аккаунт</div>
      <button class="profile-danger" id="logout">Выйти из аккаунта</button>
      <div class="profile-version">Werty · Твой мир. Твоё общение.</div>
    </div>`;

  $("profile-back").onclick = returnToChats;
  $("copy-username").onclick = copyUsername;

  $("edit-profile").onclick = async () => {
    const name = prompt("Как тебя показывать?",currentProfile.display_name);
    if (name === null) return;

    const clean = name.trim();
    if (clean.length < 2)
      return alert("Имя должно содержать хотя бы 2 символа.");

    if (clean.length > 40)
      return alert("Имя не должно быть длиннее 40 символов.");

    const button = $("edit-profile");
    button.disabled = true;
    button.textContent = "Сохраняем...";

    try {
      const {data,error} = await supabase.from("profiles")
        .update({display_name:clean})
        .eq("id",currentUser.id)
        .select("id,username,display_name,avatar_url,created_at")
        .single();

      if (error) throw error;

      currentProfile = data;
      renderProfileView();
    } catch (error) {
      alert("Не удалось обновить профиль: " + error.message);
      button.disabled = false;
      button.textContent = "✎ Изменить имя";
    }
  };

  $("logout").onclick = logout;
}

async function logout() {
  resetVoiceState();
  stopVoiceStream();
  removeRealtime();

  try {
    const {error} = await supabase.auth.signOut();
    if (error) throw error;

    currentUser = null;
    currentProfile = null;
    activeConversation = null;
    renderAuth();
  } catch (error) {
    alert("Не удалось выйти: " + error.message);
  }
}

/* Освобождаем микрофон при закрытии страницы */

window.addEventListener("pagehide",() => {
  if (voiceRecorder && voiceRecorder.state !== "inactive") {
    try { voiceRecorder.stop(); } catch {}
  }
  stopVoiceStream();
});

async function start() {
  renderLoading();

  try {
    const {data,error} = await supabase.auth.getSession();
    if (error) throw error;

    if (!data.session) return renderAuth();

    currentUser = data.session.user;
    await checkProfile();
  } catch (error) {
    console.error(error);

    app.innerHTML = `
      <div class="auth-wrap">
        <div class="auth-card">
          <h2>Не удалось запустить Werty</h2>
          <p class="muted">${esc(error.message || error)}</p>
          <button class="primary" id="reload-app">Перезагрузить</button>
        </div>
      </div>`;

    $("reload-app").onclick = () => location.reload();
  }
}

start();