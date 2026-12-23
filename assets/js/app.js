/* ============================================================
 * 斑马英语 · 应用逻辑
 * ============================================================ */

/* ---------- 状态 ---------- */
const STORAGE_KEY = 'zebra_english_v1';
function defaultState(){
  return { stars:0, completed:{}, streak:0, lastCheckin:null, name:'小斑马', rate:0.85, words:0, videoDone:false, _t:0 };
}
// 本机存档可能是旧版本或被手动改坏的数据：逐字段白名单 + 数字兜底，
// 否则 stars 一旦变成字符串，后面 `state.stars += 2` 会变成字符串拼接。
function normalizeState(raw){
  const d=defaultState(), s=(raw&&typeof raw==='object')?raw:{};
  const src=(s.completed&&typeof s.completed==='object')?s.completed:{};
  const completed={};
  Object.keys(src).forEach(id=>{
    const v=src[id];
    if(!v) return;
    if(v===true) completed[id]={ score:0, stars:0, date:'' };
    else if(typeof v==='object') completed[id]=v;
  });
  return Object.assign(d,{
    stars:Math.max(0,Number(s.stars)||0),
    completed,
    streak:Math.max(0,Number(s.streak)||0),
    lastCheckin:typeof s.lastCheckin==='string'?s.lastCheckin:null,
    name:typeof s.name==='string'&&s.name.trim()?s.name.trim().slice(0,8):d.name,
    rate:Number(s.rate)===1?1:0.85,
    words:Math.max(0,Number(s.words)||0),
    _t:Number(s._t)||0
  });
}
function loadState(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(raw) return normalizeState(JSON.parse(raw));
  }catch(e){}
  return defaultState();
}
function saveState(){
  state._t = Date.now();
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }catch(e){}
}
let state = loadState();

/* ---------- 进度码：不用登录，靠一串码在设备间搬运进度 ---------- */
const CODE_PREFIX='ZEBRA1';
function codeChecksum(s){
  let h=2166136261;
  for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; }
  return (h%1679616).toString(36).padStart(4,'0');
}
function makeProgressCode(){
  const doneIds=UNITS.filter(u=>state.completed[u.id]).map(u=>u.id);
  const packed={ s:state.stars, d:doneIds, k:state.streak, t:state.lastCheckin, n:state.name, r:state.rate };
  let json=JSON.stringify(packed);
  // UTF-8 -> base64（兼容中文昵称），再转 URL 安全字符
  let b64=btoa(unescape(encodeURIComponent(json)));
  b64=b64.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  return CODE_PREFIX+'.'+b64+'.'+codeChecksum(b64);
}
function parseProgressCode(code){
  try{
    code=String(code||'').trim().replace(/\s+/g,'');
    const parts=code.split('.');
    if(parts.length!==3 || parts[0]!==CODE_PREFIX) return null;
    const b64=parts[1], ck=parts[2];
    if(codeChecksum(b64)!==ck) return null;
    let b=b64.replace(/-/g,'+').replace(/_/g,'/');
    while(b.length%4) b+='=';
    const json=decodeURIComponent(escape(atob(b)));
    const p=JSON.parse(json);
    if(!p || typeof p!=='object' || !Array.isArray(p.d)) return null;
    return p;
  }catch(e){ return null; }
}
function applyProgressCode(p){
  const valid=new Set(UNITS.map(u=>u.id));
  const completed={};
  p.d.forEach(id=>{ if(valid.has(id)) completed[id]=true; });
  state.stars=Math.max(0, Number(p.s)||0);
  state.completed=completed;
  state.streak=Math.max(0, Number(p.k)||0);
  state.lastCheckin=typeof p.t==='string'?p.t:null;
  state.name=typeof p.n==='string'&&p.n.trim()?p.n.trim().slice(0,8):state.name;
  state.rate=Number(p.r)===1?1:0.85;
  saveState();
}

/* ---------- 账号登录 + 云端同步：进度按登录用户(user_id)关联 ---------- */
// 登录会话持久化到 localStorage（效果等同于 cookie）：首次打开必须登录；
// 之后刷新/重开页面自动恢复登录态，只要令牌没过期（或能用 refresh_token 续期）
// 就保持当前登录人，无需重复输入密码。退出登录会清除会话并回到登录页。
const AUTH_KEY='zebra_auth_session';
function loadAuthSession(){
  try{
    const raw=localStorage.getItem(AUTH_KEY);
    if(raw){
      const s=JSON.parse(raw);
      if(s && s.access_token) return s;
    }
  }catch(e){}
  return null;
}
let authSession=loadAuthSession();
function saveAuthSession(s){
  authSession=s||null;
  try{
    if(s) localStorage.setItem(AUTH_KEY, JSON.stringify(s));
    else localStorage.removeItem(AUTH_KEY);
  }catch(e){}
}
function authValid(){ return !!(authSession && authSession.access_token && (authSession.expires_at||0)>Date.now()+30000); }
function authEmail(){ return (authSession&&authSession.user&&authSession.user.email)||''; }
function cloudApiBase(){ return String(window.ZEBRA_SUPABASE_URL||'').trim().replace(/\/+$/,''); }
function cloudApiKey(){ return String(window.ZEBRA_SUPABASE_KEY||'').trim(); }
function cloudEnabled(){ return !!cloudApiBase() && !!cloudApiKey(); }

/* 云端进度只接受已知字段，防止脏数据 */
function sanitizeCloudState(s){
  if(!s || typeof s!=='object') return null;
  const valid=new Set(UNITS.map(u=>u.id));
  const completed={};
  const src=s.completed||{};
  Object.keys(src).forEach(id=>{ if(valid.has(id)&&src[id]) completed[id]=true; });
  return Object.assign(defaultState(),{
    stars:Math.max(0,Number(s.stars)||0),
    completed,
    streak:Math.max(0,Number(s.streak)||0),
    lastCheckin:typeof s.lastCheckin==='string'?s.lastCheckin:null,
    name:typeof s.name==='string'&&s.name.trim()?s.name.trim().slice(0,8):'小斑马',
    rate:Number(s.rate)===1?1:0.85,
    words:Math.max(0,Number(s.words)||0),
    videoDone:false,
    _t:Number(s._t)||0
  });
}
let cloudStatus='off';   // off | syncing | ok | error
let cloudLastSync=0;
let _pushTimer=null, _pushing=false, _suppressSync=false;
function updateCloudStatus(st, msg){
  if(st) cloudStatus=st;
  const el=$('#cloud-status');
  if(!el) return;
  const label={off:'未登录',syncing:'同步中…',ok:'已同步 ☁️',error:'同步失败'}[cloudStatus]||cloudStatus;
  el.textContent=msg||label;
}
function authFetch(path, opts, token){
  const base=cloudApiBase(), key=cloudApiKey();
  if(!base || !key) return Promise.reject(new Error('云同步未配置'));
  const headers=Object.assign({'Content-Type':'application/json','apikey':key}, (opts&&opts.headers)||{});
  if(token) headers['Authorization']='Bearer '+token;
  return fetch(base+path, Object.assign({cache:'no-store'},opts||{},{headers}));
}
function authApi(path, payload, token){
  const opts={method:'POST', body:JSON.stringify(payload||{})};
  return authFetch(path, opts, token).then(r=>r.json().then(j=>({ok:r.ok,status:r.status,data:j})));
}
/* 把技术错误翻译成对用户友好的中文提示，不暴露数据库报错 */
function friendlyAuthError(res, mode){
  const d=res.data||{};
  const code=d.error_code||d.code||'';
  const raw=(d.msg||d.message||d.error_description||d.error||'').toLowerCase();
  if(mode==='signup'){
    if(code==='email_exists'||raw.indexOf('already registered')>=0) return '这个邮箱已经注册过了，请直接登录';
    if(code==='email_address_invalid'||raw.indexOf('invalid')>=0&&raw.indexOf('email')>=0) return '邮箱地址格式不正确，请检查后重试';
    if(code==='weak_password'||raw.indexOf('password')>=0) return '密码太短了，请至少设置 6 位';
    if(code==='over_email_send_rate_limit') return '操作太频繁，请稍后再试';
    return '注册失败，请稍后重试';
  }
  // 登录：无论是账号不存在还是密码错，统一提示，避免暴露账号信息
  return '用户名或密码错误';
}
function authSignIn(email,password){
  return authApi('/auth/v1/token?grant_type=password',{email,password})
    .then(res=>{ if(!res.ok||!res.data.access_token) throw new Error(friendlyAuthError(res,'signin')); return saveSessionFromAuth(res.data); });
}
function authSignUp(email,password){
  return authApi('/auth/v1/signup',{email,password})
    .then(res=>{
      if(!res.ok) throw new Error(friendlyAuthError(res,'signup'));
      if(res.data.access_token) return saveSessionFromAuth(res.data);
      return {needConfirm:true};
    });
}
function saveSessionFromAuth(d){
  const exp=(d.expires_in||3600)*1000+Date.now();
  const s={access_token:d.access_token, refresh_token:d.refresh_token, expires_at:exp, user:d.user||{email:''}};
  saveAuthSession(s);
  return s;
}
function authRefresh(){
  if(!authSession||!authSession.refresh_token) return Promise.reject(new Error('无刷新令牌'));
  return authApi('/auth/v1/token?grant_type=refresh_token',{refresh_token:authSession.refresh_token}).then(res=>{
    if(!res.ok||!res.data.access_token) throw new Error('会话已过期');
    return saveSessionFromAuth(res.data);
  });
}
function authSignOut(){
  const token=authSession&&authSession.access_token;
  const p=token?authFetch('/auth/v1/logout',{method:'POST'},token).catch(()=>{}):Promise.resolve();
  return p.then(()=>{ saveAuthSession(null); cloudStatus='off'; scheduleCloudPush(); });
}
function ensureToken(){
  if(authValid()) return Promise.resolve(authSession.access_token);
  if(authSession&&authSession.refresh_token) return authRefresh().then(s=>s.access_token);
  return Promise.reject(new Error('未登录'));
}
function cloudFetch(rpcName, payload){
  return ensureToken().then(token=>authFetch('/rest/v1/rpc/'+rpcName,{
    method:'POST', body:JSON.stringify(payload||{})
  },token));
}
function pushCloud(force){
  if(!cloudEnabled()||!authSession) return Promise.resolve(false);
  if(_pushing && !force) return Promise.resolve(false);
  _pushing=true; updateCloudStatus('syncing');
  return cloudFetch('zebra_save_progress',{p_state:state})
    .then(r=>{ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
    .then(j=>{ if(!j||j.ok!==true) throw new Error('bad response'); cloudLastSync=Date.now(); updateCloudStatus('ok'); return true; })
    .catch(()=>{ updateCloudStatus('error'); return false; })
    .finally(()=>{ _pushing=false; });
}
function scheduleCloudPush(){
  if(!cloudEnabled()||!authSession||_suppressSync) return;
  clearTimeout(_pushTimer);
  _pushTimer=setTimeout(()=>{ pushCloud(); }, 900);
}
function pullCloud(opts){
  opts=opts||{};
  if(!cloudEnabled()||!authSession) return Promise.resolve({ok:false,reason:'not logged in'});
  updateCloudStatus('syncing');
  return cloudFetch('zebra_get_progress',{})
    .then(r=>{ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
    .then(j=>{
      if(j===null || j===undefined){ updateCloudStatus('ok'); return {ok:true,found:false}; }
      if(!j||typeof j!=='object'||!j.state){ updateCloudStatus('error'); return {ok:false,reason:'bad response'}; }
      const clean=sanitizeCloudState(j.state);
      if(!clean){ updateCloudStatus('error'); return {ok:false,reason:'bad state'}; }
      const localT=Number(state._t)||0;
      if(clean._t>localT || opts.force){
        _suppressSync=true;
        state=clean;
        try{ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }catch(e){}
        _suppressSync=false;
        cloudLastSync=Date.now(); updateCloudStatus('ok');
        return {ok:true,found:true,applied:true};
      }
      cloudLastSync=Date.now(); updateCloudStatus('ok');
      return {ok:true,found:true,applied:false};
    })
    .catch(()=>{ updateCloudStatus('error'); return {ok:false,reason:'network'}; });
}
function afterLogin(){
  // 一律以账号进度为准：账号有记录就恢复；账号没有记录（新用户）就从 0 开始。
  // 注意：绝不能把本机 localStorage 的残留进度自动上传到新账号——那会让新用户
  // 继承上一个账号/之前测试留下的进度。上传只应发生在用户主动点「同步进度」时。
  return pullCloud({force:true}).then(res=>{
    if(res.ok && !res.found){
      state=defaultState();
      try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }catch(e){}
      return Object.assign({}, res, {fresh:true});
    }
    return res;
  });
}
function showAuthModal(force){
  if(!cloudEnabled()){ toast('请先在 sync-config.js 配置 Supabase'); return; }
  const email=authEmail();
  overlay.innerHTML=`<div class="code-modal" id="auth-modal">
    <div class="code-card">
      ${force?'':`<button class="icon-btn code-close" data-act="code-close">${icon('ico-back')}</button>`}
      <div class="code-emoji">🔐</div>
      <h3>账号登录</h3>
      <p>${authSession?'当前账号：'+email+'<br>点「同步进度」把现在学到的地方保存到账号，下次登录就能接着学。':'登录后，换任何设备登录同一个账号，都会从账号保存的进度接着学。'}</p>
      ${authSession?'':`<input class="code-box" id="auth-email" style="min-height:auto" type="email" placeholder="邮箱" autocomplete="username">
      <input class="code-box" id="auth-pass" style="min-height:auto" type="password" placeholder="密码" autocomplete="current-password">
      <div id="auth-error" style="color:#d03050;font-size:13px;font-weight:600;min-height:18px;margin-top:6px;text-align:left"></div>`}
      <div class="code-actions">
        ${authSession?`<button class="big-btn" data-act="auth-sync">同步进度</button><button class="big-btn ghost" data-act="auth-logout">退出登录</button>`:`<button class="big-btn" data-act="auth-signin">登录</button><button class="big-btn ghost" data-act="auth-signup">注册新账号</button>`}
      </div>
    </div>
  </div>`;
}
function doAuth(mode){
  const em=($('#auth-email')||{}).value, pw=($('#auth-pass')||{}).value;
  const errEl=$('#auth-error');
  if(errEl) errEl.textContent='';
  if(!em||!pw){ if(errEl) errEl.textContent='请填写邮箱和密码'; else toast('请填写邮箱和密码'); return; }
  toast(mode==='signup'?'正在注册…':'正在登录…');
  const p=mode==='signup'?authSignUp(em.trim(),pw):authSignIn(em.trim(),pw);
  p.then(res=>{
    if(res&&res.needConfirm){ if(errEl) errEl.textContent='注册成功，请先去邮箱点击确认链接，再回来登录'; else toast('注册成功，请先去邮箱确认'); return; }
    closeCodeModal(); render(); toast('登录成功，正在同步进度…');
    afterLogin().then(r=>{ render(); toast(!r.ok?'已登录，云端暂时连不上':(r.fresh?'新账号，从 0 开始学习 🌱':(r.applied?'已恢复账号进度 ☁️':'账号进度已同步 ☁️'))); });
  }).catch(e=>{
    const raw=(e&&e.message)||'';
    const m=/failed to fetch|network|timeout|load failed/i.test(raw)
      ? '网络异常，请检查网络后重试'
      : (raw||'操作失败，请重试');
    if(errEl){ errEl.textContent=m; toast(m); } else toast(m);
  });
}

/* ---------- 工具 ---------- */
const $ = (sel, root) => (root||document).querySelector(sel);
const $$ = (sel, root) => Array.from((root||document).querySelectorAll(sel));
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function todayStr(){ const d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
function yesterdayStr(){ const d=new Date(); d.setDate(d.getDate()-1); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
function icon(id, cls){ return '<svg'+(cls?' class="'+cls+'"':'')+'><use href="#'+id+'"/></svg>'; }

function allUnits(){
  const arr=[];
  COURSE_DATA.forEach(l=>l.units.forEach(u=>arr.push(Object.assign({level:l},u))));
  return arr;
}
function allWords(){
  const arr=[];
  COURSE_DATA.forEach(l=>l.units.forEach(u=>u.words.forEach(w=>arr.push(w))));
  return arr;
}
const UNITS = allUnits();
function unitIndex(id){ return UNITS.findIndex(u=>u.id===id); }
// 全部课程直接开放；改为 false 则恢复"完成上一个才解锁下一个"的逐级模式
const UNLOCK_ALL = true;
function isUnlocked(id){
  if(UNLOCK_ALL) return true;
  const i=unitIndex(id);
  return i<=0 || !!state.completed[UNITS[i-1].id];
}
function currentUnit(){
  return UNITS.find(u=>!state.completed[u.id] && isUnlocked(u.id)) || UNITS[UNITS.length-1];
}
function completedCount(){ return Object.keys(state.completed).length; }
function badgeEarned(b){
  const m = b.metric==='units' ? completedCount() : b.metric==='stars' ? state.stars : state.streak;
  return m >= b.target;
}

/* ---------- 音效 / 语音 ---------- */
let actx=null;
function tone(freq,dur,type,vol){
  try{
    actx = actx || new (window.AudioContext||window.webkitAudioContext)();
    const o=actx.createOscillator(), g=actx.createGain();
    o.type=type||'sine'; o.frequency.value=freq;
    g.gain.setValueAtTime(vol||0.12, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime+dur);
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime+dur);
  }catch(e){}
}
function sfx(kind){
  if(kind==='right'){ tone(660,.14); setTimeout(()=>tone(880,.22),110); }
  else if(kind==='wrong'){ tone(220,.24,'triangle'); }
  else if(kind==='star'){ tone(880,.12); setTimeout(()=>tone(1175,.2),90); }
}
/* ---- 口语化语音引擎：真人录音优先，自然语音引擎回退 ---- */
let voiceList=[], enVoice=null, zhVoice=null;
const PREFER_EN=['Samantha','Google US English','Natural','Premium','Enhanced','Neural','Daniel','Alex','Ava','Allison','Karen','Moira','Tessa'];
const PREFER_ZH=['Ting-Ting','Tingting','Google 普通话','Xiaoxiao','Yaoyao','Huihui','Siri','Meijia'];
function pickVoices(){
  if(!('speechSynthesis' in window)) return;
  voiceList = window.speechSynthesis.getVoices() || [];
  const en = voiceList.filter(v=>/^en/i.test(v.lang));
  const zh = voiceList.filter(v=>/^zh/i.test(v.lang));
  enVoice = PREFER_EN.map(k=>en.find(v=>v.name.indexOf(k)>=0)).find(Boolean) || en[0] || null;
  zhVoice = PREFER_ZH.map(k=>zh.find(v=>v.name.indexOf(k)>=0)).find(Boolean) || zh[0] || null;
}
if('speechSynthesis' in window){
  pickVoices();
  try{ window.speechSynthesis.onvoiceschanged=pickVoices; }catch(e){}
}

// 系统 TTS（挑选最自然的语音，语速放慢、音调略高，更童趣）
function tts(text, lang, rate, pitch){
  if(!('speechSynthesis' in window) || !text) return;
  try{
    window.speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    u.lang=lang||'en-US';
    u.rate=rate||0.86; u.pitch=pitch||1.1; u.volume=1;
    const voice=(lang&&lang.indexOf('zh')===0)?zhVoice:enVoice;
    if(voice) u.voice=voice;
    window.speechSynthesis.speak(u);
  }catch(e){}
}

// 真人录音（有道），支持英文/中文，失败或超时自动回退系统语音
let _curAudio=null, _audioToken=0;
function playRealAudio(text, opts, onFail){
  opts=opts||{};
  const lang=opts.lang||'en';
  const slow=!!opts.slow;
  const token=++_audioToken;
  if(_curAudio){ try{_curAudio.pause();}catch(e){} _curAudio=null; }
  let a;
  try{ a=new Audio(); }catch(e){ onFail&&onFail(); return; }
  _curAudio=a;
  a.src = lang==='zh'
    ? 'https://dict.youdao.com/dictvoice?audio='+encodeURIComponent(text)+'&le=zh'
    : 'https://dict.youdao.com/dictvoice?audio='+encodeURIComponent(text)+'&type=2';
  a.playbackRate=slow?0.8:0.95;
  let started=false, done=false;
  const fail=()=>{ if(done)return; done=true; if(token===_audioToken) onFail&&onFail(); };
  a.onerror=fail;
  a.onended=()=>{ done=true; };
  const timer=setTimeout(()=>{ if(!started) fail(); },1600);
  a.onplaying=()=>{ started=true; clearTimeout(timer); };
  try{
    const p=a.play();
    if(p && typeof p.catch==='function') p.catch(fail);
  }catch(e){ clearTimeout(timer); fail(); }
}

// 英文发音（兼容旧调用：speak(text) / speak(text,'0.65')）
function speakEN(text, opts){
  if(!text) return;
  opts=opts||{};
  const slow=!!opts.slow;
  try{ window.speechSynthesis && window.speechSynthesis.cancel(); }catch(e){}
  playRealAudio(text, {lang:'en', slow:slow}, ()=>{
    tts(text,'en-US', slow?0.72:(opts.rate||state.rate||0.86), 1.12);
  });
}
function speak(text, rate){
  speakEN(text, { slow:(rate==='0.65'||rate===0.65) });
}

// 中文朗读（真人录音优先，更自然清楚；失败回退到最自然的系统中文语音）
function sayZh(text){
  if(!text) return;
  try{ window.speechSynthesis && window.speechSynthesis.cancel(); }catch(e){}
  playRealAudio(text, {lang:'zh'}, ()=>{ tts(text,'zh-CN',0.9,1.0); });
}

// 学单词：先读英文（真人音）→ 停顿 → 直接读对应中文（纯翻译）
// 测验等场景不传 zh，则只读英文
let _sayTimer=null;
function autoSay(en, zh){
  try{ window.speechSynthesis && window.speechSynthesis.cancel(); }catch(e){}
  clearTimeout(_sayTimer);
  if(en) speakEN(en);
  if(zh){
    _sayTimer=setTimeout(()=>{ sayZh(zh); }, en?1700:100);
  }
}

// 英文鼓励/提示，用真人音朗读
function cheerEN(text){ speakEN(text); }

/* ---------- 提示 ---------- */
let toastTimer=null;
function toast(msg){
  const el=$('#toast'); if(!el) return;
  el.textContent=msg; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove('show'),1900);
}

/* ---------- 页面渲染 ---------- */
const app=$('#app'), tabbar=$('#tabbar'), overlay=$('#overlay-root');
let currentTab='home';

function render(){
  app.innerHTML = currentTab==='home' ? homeHTML() : currentTab==='course' ? courseHTML() : profileHTML();
  tabbar.classList.remove('hidden');
  $$('.tab-item').forEach(t=>t.classList.toggle('active', t.dataset.tab===currentTab));
  app.scrollTop=0;
}
function switchTab(tab){ currentTab=tab; render(); }

function homeHTML(){
  const u=currentUnit();
  const lv=u.level;
  const done=completedCount();
  const total=UNITS.length;
  const checked = state.lastCheckin===todayStr();
  const wordsLearned = done*6;
  return `
  <div class="page home-page">
    <header class="home-header">
      <div class="header-top">
        <div class="brand">
          <svg class="zebra"><use href="#zebra-face"/></svg>
          <div><h1>斑马英语妞妞的英语学习网站</h1><p>每天进步一点点</p></div>
        </div>
        <div class="star-pill" data-action="profile">${icon('ico-star')}<span>${state.stars}</span></div>
      </div>
      <div class="hero">
        <div class="hero-text">
          <h2>Hi，${state.name}！</h2>
          <p>今天也要开心学英语哦~</p>
          <button class="voice-hint" data-action="home-guide" style="margin-top:8px">${icon('ico-sound')} 点我听说明</button>
        </div>
        <svg class="hero-mascot"><use href="#zebra-face"/></svg>
      </div>
    </header>

    <div class="home-body">
      <div class="checkin-bar">
        <div class="checkin-ico">📅</div>
        <div class="checkin-info">
          <b>${checked?'今日已签到':'每日签到'}</b>
          <small>连续签到 ${state.streak} 天 · +${CHECKIN_STARS} ⭐</small>
        </div>
        <button class="checkin-btn ${checked?'done':''}" data-action="checkin">${checked?'已签到':'签到'}</button>
      </div>

      <div class="continue-card">
        <div class="continue-emoji" style="--c:${lv.color}33">${u.emoji}</div>
        <div class="continue-info">
          <span class="tag">${lv.name} · ${lv.subtitle}</span>
          <h3>${u.zh}</h3>
          <p>${u.name} · ${u.words.length} 个单词</p>
          <div class="mini-progress"><i style="width:${Math.round(done/total*100)}%"></i></div>
        </div>
        <button class="play-btn" data-action="start" data-id="${u.id}">${icon('ico-play')}</button>
      </div>

      <h2 class="section-title">开始学习 <span>🚀</span></h2>
      <div class="feature-grid">
        <button class="feature-card" style="background:linear-gradient(135deg,#FF9F43,#FF7A45)" data-action="start" data-id="${u.id}">
          <h4>单词学习</h4><p>看图识词 · 纯正发音</p><span class="f-emoji">🃏</span>
        </button>
        <button class="feature-card" style="background:linear-gradient(135deg,#FF6B81,#EE5A6F)" data-action="repeat" data-id="${u.id}">
          <h4>跟读练习</h4><p>开口说 · 大胆读</p><span class="f-emoji">🎤</span>
        </button>
        <button class="feature-card" style="background:linear-gradient(135deg,#A29BFE,#8E7CE8)" data-action="quiz" data-id="${u.id}">
          <h4>闯关测验</h4><p>趣味答题 · 赢星星</p><span class="f-emoji">🏆</span>
        </button>
        <button class="feature-card" style="background:linear-gradient(135deg,#26DE81,#20BF6B)" data-action="story">
          <h4>绘本阅读</h4><p>听故事 · 磨耳朵</p><span class="f-emoji">📚</span>
        </button>
      </div>

      <h2 class="section-title">学习进度 <span>📈</span><span class="more">${done}/${total} 单元</span></h2>
      <div class="progress-card">
        <div class="progress-row">
          <div class="p-ico" style="background:#FFF0E2">📖</div>
          <span class="p-label">已学单词</span>
          <div class="p-bar"><i style="width:${Math.min(100,wordsLearned/allWords().length*100)}%"></i></div>
          <span class="p-num">${wordsLearned}</span>
        </div>
        <div class="progress-row">
          <div class="p-ico" style="background:#EDE7FF">✅</div>
          <span class="p-label">完成单元</span>
          <div class="p-bar"><i style="width:${done/total*100}%"></i></div>
          <span class="p-num">${done}</span>
        </div>
        <div class="progress-row">
          <div class="p-ico" style="background:#FFE8EC">🔥</div>
          <span class="p-label">连续签到</span>
          <div class="p-bar"><i style="width:${Math.min(100,state.streak/7*100)}%"></i></div>
          <span class="p-num">${state.streak}天</span>
        </div>
      </div>
    </div>
  </div>`;
}

function courseHTML(){
  const levelsHTML = COURSE_DATA.map((lv,li)=>{
    const firstUnit=lv.units[0];
    const levelLocked=!isUnlocked(firstUnit.id);
    const lvDone=lv.units.filter(u=>state.completed[u.id]).length;
    const status = lvDone===lv.units.length ? '<span class="level-status done">已完成</span>'
      : levelLocked ? '<span class="level-status lock">'+icon('ico-lock')+'未解锁</span>'
      : '<span class="level-status">进行中</span>';
    const unitsHTML=lv.units.map(u=>{
      const unlocked=isUnlocked(u.id);
      const done=!!state.completed[u.id];
      return `<button class="unit-card ${unlocked?'':'is-lock'}" style="--c:${u.theme}22" ${unlocked?'data-action="start" data-id="'+u.id+'"':''}>
        ${done?'<span class="u-check">'+icon('ico-check')+'</span>':''}
        <span class="u-emoji">${u.emoji}</span>
        <span class="u-name">${u.name}</span>
        <span class="u-zh">${u.zh}</span>
      </button>`;
    }).join('');
    return `<div class="level-card ${levelLocked?'locked':''}">
      <div class="level-head">
        <div class="level-badge" style="--c:${lv.color}33">${lv.emoji}</div>
        <div class="level-meta"><h3>${lv.name} · ${lv.subtitle}</h3><p>${lv.desc}</p></div>
        ${status}
      </div>
      <div class="unit-list">${unitsHTML}</div>
    </div>`;
  }).join('');
  return `<div class="page">
    <div class="page-head">
      <h2>分级课程 📚</h2>
      <p>选一个喜欢的图片，开始学习吧</p>
      <button class="voice-hint" data-action="course-guide" style="margin-top:8px">${icon('ico-sound')} 点我听说明</button>
    </div>
    <div class="course-body">${levelsHTML}</div>
  </div>`;
}

function profileHTML(){
  const done=completedCount();
  const badgesHTML=BADGES.map(b=>{
    const earned=badgeEarned(b);
    return `<div class="badge-card ${earned?'earned':''}"><div class="b-emoji">${b.emoji}</div><b>${b.name}</b><span>${b.desc}</span></div>`;
  }).join('');
  return `<div class="page">
    <div class="profile-hero">
      <div class="avatar">🦓</div>
      <div class="who"><h2>${state.name}</h2><p>已连续学习 ${state.streak} 天 · 加油！</p></div>
    </div>
    <div class="profile-body">
      <div class="stat-grid">
        <div class="stat-card"><b>${state.stars}</b><span>获得星星</span></div>
        <div class="stat-card"><b>${done}</b><span>完成单元</span></div>
        <div class="stat-card"><b>${done*6}</b><span>学会单词</span></div>
      </div>

      <h2 class="section-title">我的成就 <span>🏅</span></h2>
      <div class="badge-grid">${badgesHTML}</div>

      <h2 class="section-title">设置 <span>⚙️</span></h2>
      <div class="settings-list">
        <div class="setting-row" data-action="cloud"><div class="s-ico">🔐</div><span>账号与云同步</span><span class="s-tail" id="cloud-status">${!cloudEnabled()?'未配置':(authSession?(authEmail()||'已登录'):'未登录')}</span></div>
        <div class="setting-row" data-action="export-code"><div class="s-ico">🔑</div><span>备份进度码</span><span class="s-tail">复制给另一台设备 ›</span></div>
        <div class="setting-row" data-action="import-code"><div class="s-ico">📥</div><span>恢复进度码</span><span class="s-tail">粘贴进度码恢复 ›</span></div>
        <div class="setting-row" data-action="rate"><div class="s-ico">🔊</div><span>发音语速</span><span class="s-tail">${state.rate<1?'慢速':'正常'} ›</span></div>
        <div class="setting-row" data-action="name"><div class="s-ico">✏️</div><span>修改昵称</span><span class="s-tail">${state.name} ›</span></div>
        <div class="setting-row" data-action="about"><div class="s-ico">ℹ️</div><span>关于斑马英语</span><span class="s-tail">v1.0 ›</span></div>
        <div class="setting-row danger-text" data-action="reset"><div class="s-ico">🗑️</div><span>重置学习进度</span><span class="s-tail">›</span></div>
      </div>
    </div>
  </div>`;
}

/* ---------- 签到 / 设置 ---------- */
function checkin(){
  const t=todayStr();
  if(state.lastCheckin===t){ toast('今天已经签到过啦~'); return; }
  state.streak = state.lastCheckin===yesterdayStr() ? state.streak+1 : 1;
  state.lastCheckin=t;
  state.stars+=CHECKIN_STARS;
  saveState(); sfx('star'); toast('签到成功！+'+CHECKIN_STARS+' 颗星 ⭐');
  render();
}

/* ---------- 进度码弹窗 ---------- */
function closeCodeModal(){ overlay.innerHTML=''; }
function showExportCode(){
  const code=makeProgressCode();
  overlay.innerHTML=`<div class="code-modal">
    <div class="code-card">
      <button class="icon-btn code-close" data-act="code-close">${icon('ico-back')}</button>
      <div class="code-emoji">🔑</div>
      <h3>学习进度码</h3>
      <p>把这串码复制下来，在另一台设备上点「恢复进度码」粘贴进去，就能从上次的地方继续学。</p>
      <textarea class="code-box" id="export-code-text" readonly>${code}</textarea>
      <div class="code-actions">
        <button class="big-btn" data-act="code-copy">复制进度码</button>
      </div>
    </div>
  </div>`;
}
function showImportCode(){
  overlay.innerHTML=`<div class="code-modal">
    <div class="code-card">
      <button class="icon-btn code-close" data-act="code-close">${icon('ico-back')}</button>
      <div class="code-emoji">📥</div>
      <h3>恢复进度码</h3>
      <p>粘贴另一台设备上复制的进度码，恢复后就能接着上次学到的地方继续。</p>
      <textarea class="code-box" id="import-code-text" placeholder="在这里粘贴进度码"></textarea>
      <div class="code-actions">
        <button class="big-btn" data-act="code-apply">恢复进度</button>
      </div>
    </div>
  </div>`;
}
function copyProgressCode(){
  const ta=$('#export-code-text'); if(!ta) return;
  const text=ta.value;
  const done=()=>toast('进度码已复制，去另一台设备粘贴吧 🔑');
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done).catch(()=>fallbackCopy(ta,done));
  }else fallbackCopy(ta,done);
}
function fallbackCopy(ta, done){
  try{ ta.select(); ta.setSelectionRange(0,ta.value.length); document.execCommand('copy'); done(); }
  catch(e){ toast('请长按进度码手动复制'); }
}
function applyImportedCode(){
  const ta=$('#import-code-text');
  const p=ta?parseProgressCode(ta.value):null;
  if(!p){ toast('进度码不正确，请检查后重试'); return; }
  applyProgressCode(p);
  closeCodeModal();
  render();
  toast('恢复成功！接着上次继续学 🎉');
}

/* ---------- 学习流程 ---------- */
let lesson=null, mediaRecorder=null, audioChunks=[], confettiTimer=null;
// 学习层里的延时任务：退出时必须清掉，否则回调会摸到已置空的 lesson
let _answerTimer=null, _autoSayTimer=null;
function clearLessonTimers(){
  clearTimeout(_answerTimer); _answerTimer=null;
  clearTimeout(_autoSayTimer); _autoSayTimer=null;
}
// 跟读录音的 blob URL 需要显式释放，否则每换一个词就漏一块内存
function releaseRecording(){
  if(lesson && lesson.repeat && lesson.repeat.audioUrl){
    try{ URL.revokeObjectURL(lesson.repeat.audioUrl); }catch(e){}
    lesson.repeat.audioUrl=null;
  }
}

function startLesson(unitId, step){
  const u=UNITS.find(x=>x.id===unitId);
  if(!u) return;
  if(!isUnlocked(u.id)){ toast('先完成上一个单元哦~'); return; }
  clearLessonTimers();
  releaseRecording();
  window.speechSynthesis && window.speechSynthesis.cancel();
  lesson={
    unit:u, level:u.level, step:step||'learn',
    learn:{index:0, flipped:false},
    repeat:{index:0, recording:false, audioUrl:null},
    quiz:{questions:[], idx:0, correct:0, answered:false, options:[]},
    earned:0
  };
  if(lesson.step==='quiz') prepareQuiz();
  tabbar.classList.add('hidden');
  renderLesson();
}
function exitLesson(){
  clearLessonTimers();
  if(lesson && lesson.repeat.recording) stopRecord();
  releaseRecording();
  window.speechSynthesis && window.speechSynthesis.cancel();
  lesson=null; overlay.innerHTML=''; render();
}

function lessonHeader(stepLabel, progress){
  return `<div class="lesson-top">
    <button class="icon-btn" data-act="exit">${icon('ico-back')}</button>
    <div class="lesson-progress"><i style="width:${progress*100}%"></i></div>
    <span class="lesson-step">${stepLabel}</span>
  </div>`;
}

function renderLesson(){
  if(!lesson) return;
  if(lesson.step==='learn') renderLearn();
  else if(lesson.step==='repeat') renderRepeat();
  else if(lesson.step==='quiz') renderQuiz();
  else if(lesson.step==='done') renderDone();
}

/* --- 步骤 1：单词学习（低龄版：大图 + 语音引导，无音标） --- */
function renderLearn(){
  const words=lesson.unit.words;
  const w=words[lesson.learn.index];
  const flipped=lesson.learn.flipped;
  const last=lesson.learn.index===words.length-1;
  overlay.innerHTML=`<div class="lesson">
    ${lessonHeader('学单词 1/3', (lesson.learn.index+1)/words.length)}
    <div class="lesson-body">
      <p class="step-caption">👆 点一点图片，听一听</p>
      <div class="word-card kid-card" data-act="flip">
        <div class="word-emoji">${w.emoji}</div>
        <div class="word-text">${w.word}</div>
        <div class="word-zh">${flipped?w.zh:''}</div>
      </div>
      <button class="sound-btn" data-act="speak" data-text="${w.word}">${icon('ico-sound')}</button>
      <p class="flip-tip">🔊 点图片或喇叭，听单词</p>
      <button class="big-btn" data-act="learn-next">${last?'去跟读 →':'下一个 →'}</button>
    </div>
  </div>`;
  // 进入卡片：先读英文，停顿后直接读中文翻译
  autoSay(w.word, w.zh);
}

/* --- 步骤 2：跟读练习 --- */
function renderRepeat(){
  const words=lesson.unit.words;
  const w=words[lesson.repeat.index];
  const last=lesson.repeat.index===words.length-1;
  releaseRecording();
  overlay.innerHTML=`<div class="lesson">
    ${lessonHeader('跟读 2/3', (lesson.repeat.index+1)/words.length)}
    <div class="lesson-body">
      <div class="repeat-box">
        <div class="repeat-emoji">${w.emoji}</div>
        <div class="repeat-word">${w.word}</div>
        <div class="audio-controls">
          <button class="audio-chip" data-act="speak" data-text="${w.word}">${icon('ico-sound')} 听一听</button>
          <button class="audio-chip" data-act="speak" data-text="${w.word}" data-slow="1">${icon('ico-sound')} 慢一点</button>
        </div>
        <button class="mic-btn" data-act="record">${icon('ico-mic')}</button>
        <p class="mic-hint" id="mic-hint">🎤 点一下，跟着说</p>
        <div class="audio-controls">
          <button class="audio-chip" id="play-mine" data-act="playmine" disabled>${icon('ico-play')} 听我说</button>
        </div>
      </div>
      <button class="big-btn ghost" data-act="quiz">跳过，去玩游戏</button>
      <button class="big-btn" data-act="repeat-next">${last?'去测验 →':'下一个 →'}</button>
    </div>
  </div>`;
  autoSay(w.word, w.zh);
}

function updateRepeatUI(){
  const btn=$('[data-act="record"]'), hint=$('#mic-hint'), play=$('#play-mine');
  if(!btn) return;
  if(lesson.repeat.recording){
    btn.classList.add('recording');
    hint.textContent='正在录音… 说完再点一下';
  }else{
    btn.classList.remove('recording');
    hint.textContent = lesson.repeat.audioUrl ? '录好啦！听听自己的发音吧' : '点一下开始录音，再点一下结束';
  }
  if(play) play.disabled=!lesson.repeat.audioUrl;
}
async function toggleRecord(){
  if(lesson.repeat.recording){ stopRecord(); return; }
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    audioChunks=[];
    mediaRecorder=new MediaRecorder(stream);
    mediaRecorder.ondataavailable=e=>{ if(e.data.size) audioChunks.push(e.data); };
    mediaRecorder.onstop=()=>{
      if(audioChunks.length){
        lesson.repeat.audioUrl=URL.createObjectURL(new Blob(audioChunks,{type:mediaRecorder.mimeType||'audio/webm'}));
      }
      stream.getTracks().forEach(t=>t.stop());
      updateRepeatUI();
    };
    mediaRecorder.start();
    lesson.repeat.recording=true;
    updateRepeatUI();
  }catch(e){
    toast('无法使用麦克风，可跳过跟读');
  }
}
function stopRecord(){
  if(mediaRecorder && mediaRecorder.state!=='inactive') mediaRecorder.stop();
  lesson.repeat.recording=false;
  updateRepeatUI();
}

/* --- 步骤 3：测验 --- */
function prepareQuiz(){
  const pool=shuffle(lesson.unit.words.slice());
  // 低龄版统一为"听音选图"：听发音 → 点大图片。孩子不认字，全部用图片选项。
  // 干扰项只从本单元已学单词里选，四个选项都是刚见过的图，必须靠听音分辨，而不是靠"哪个没见过"。
  lesson.quiz.questions=pool.slice(0,5).map((w)=>{
    const distract=shuffle(lesson.unit.words.filter(x=>x.word!==w.word && x.emoji!==w.emoji));
    const opts=shuffle([w, ...distract.slice(0,3)]);
    return { type:'listen2pic', answer:w, options:opts };
  });
  shuffle(lesson.quiz.questions);
  lesson.quiz.idx=0; lesson.quiz.correct=0; lesson.quiz.answered=false;
}
function renderQuiz(){
  const q=lesson.quiz.questions[lesson.quiz.idx];
  // 题目：一个大喇叭（点一下反复听），配中文语音引导
  const qHTML=`<button class="q-audio" data-act="speak" data-text="${q.answer.word}">${icon('ico-sound')} 点我听</button>
    <div class="q-hint">👂 听一听，选出图片</div>`;
  // 选项：全部大图片（emoji），不加文字
  const optionsHTML=q.options.map((o,i)=>{
    return `<button class="option option-pic" data-act="answer" data-i="${i}"><span class="o-emoji">${o.emoji}</span></button>`;
  }).join('');
  overlay.innerHTML=`<div class="lesson">
    ${lessonHeader('玩游戏 3/3', lesson.quiz.idx/lesson.quiz.questions.length)}
    <div class="lesson-body">
      <p class="step-caption">第 ${lesson.quiz.idx+1} / ${lesson.quiz.questions.length} 题 · 答对得星星</p>
      <div class="quiz-question">${qHTML}</div>
      <div class="options">${optionsHTML}</div>
    </div>
  </div>`;
  // 进入题目自动读一遍英文单词
  clearTimeout(_autoSayTimer);
  _autoSayTimer=setTimeout(()=>{ if(lesson) autoSay(q.answer.word); }, 350);
}
function answerQuestion(i){
  if(lesson.quiz.answered) return;
  const q=lesson.quiz.questions[lesson.quiz.idx];
  const chosen=q.options[i];
  const right=chosen.word===q.answer.word;

  if(right){
    // 答对：锁定、表扬、短暂延迟后进入下一题
    lesson.quiz.answered=true;
    lesson.quiz.correct++; sfx('right');
    const praise=['Great job!','Wonderful!','Good for you!','Yes! You got it!'][Math.floor(Math.random()*4)];
    cheerEN(praise);
    $$('.option').forEach((btn,idx)=>{
      btn.classList.add(idx===i?'right':'dim');
    });
    clearTimeout(_answerTimer);
    _answerTimer=setTimeout(()=>{
      _answerTimer=null;
      if(!lesson) return;
      if(lesson.quiz.idx+1>=lesson.quiz.questions.length){
        lesson.step='done'; finishLesson(); renderLesson();
      }else{
        lesson.quiz.idx++; lesson.quiz.answered=false; renderQuiz();
      }
    }, 900);
  }else{
    // 答错：完整读完 Try again!（不再重读单词，避免打断发音），
    // 红闪后恢复，停在当前题让孩子重选（不跳题、不揭示答案）
    sfx('wrong'); cheerEN('Try again!');
    const btn=$$('.option')[i];
    if(btn){
      btn.classList.add('wrong');
      setTimeout(()=>{ btn.classList.remove('wrong'); }, 600);
    }
    // 不推进题目，answered 保持 false
  }
}

/* --- 步骤 4：完成 --- */
function finishLesson(){
  const correct=lesson.quiz.correct;
  const stars=correct>=5?3:correct>=4?2:1;
  lesson.earned=stars;
  const id=lesson.unit.id;
  const prev=state.completed[id];
  if(!prev || prev.score<correct){
    state.completed[id]={ score:correct, stars:Math.max(stars,prev?prev.stars:0), date:todayStr() };
    if(!prev) state.stars+=DAILY_STARS;
  }
  state.words=Object.keys(state.completed).length*6;
  saveState(); sfx('star');
  // 完成章节是关键节点：自动把最新进度保存到账号（已登录时），不必再手动点同步。
  // pushCloud 内部会检查登录态，网络失败会静默重试于下次完成/手动同步。
  pushCloud();
}
function renderDone(){
  const correct=lesson.quiz.correct;
  const stars=lesson.earned;
  const perfect=correct===5;
  // 找到下一单元（扁平顺序），最后一章则没有
  const idx=unitIndex(lesson.unit.id);
  const nextUnit=UNITS[idx+1] || null;
  lesson.nextUnitId=nextUnit?nextUnit.id:null;
  const mainBtn=nextUnit
    ? `<button class="big-btn" data-act="next-unit">下一章：${nextUnit.zh} →</button>`
    : `<button class="big-btn" data-act="exit">全部学完啦，返回首页 🏆</button>`;
  overlay.innerHTML=`<div class="lesson">
    <div class="lesson-body">
      <div class="celebration">
        <div id="confetti-box"></div>
        <div class="big-emoji">${perfect?'🎉':'👏'}</div>
        <h2>${perfect?'太棒啦！':'完成啦！'}</h2>
        <p>答对 ${correct} 题 · ${lesson.unit.zh} 学习完成</p>
        <div class="stars-earned">
          ${[0,1,2].map(i=>'<svg style="fill:'+(i<stars?'var(--yellow)':'#E8DFD0')+'"><use href="#ico-star"/></svg>').join('')}
        </div>
        <p style="margin-top:6px">获得 <b style="color:var(--orange)">+${stars}</b> 颗星星奖励</p>
        ${mainBtn}
        <button class="big-btn ghost" data-act="again">再学一次</button>
        ${nextUnit?'<button class="big-btn ghost" data-act="exit">返回首页</button>':''}
      </div>
    </div>
  </div>`;
  launchConfetti();
  cheerEN(perfect?'Amazing! You got them all right!':'Well done! Great job!');
}
function launchConfetti(){
  const box=$('#confetti-box'); if(!box) return;
  const colors=['#FFC800','#FF6B81','#A29BFE','#26DE81','#FF8A3D','#74B9FF'];
  for(let i=0;i<26;i++){
    const c=document.createElement('div');
    c.className='confetti';
    c.style.left=(Math.random()*100)+'%';
    c.style.background=colors[i%colors.length];
    c.style.animationDuration=(1.8+Math.random()*1.5)+'s';
    c.style.animationDelay=(Math.random()*0.6)+'s';
    box.appendChild(c);
  }
}

/* ---------- 绘本阅读 ---------- */
let storyPage=0;
const STORY=[
  {emoji:'🌅',en:'Good morning!',zh:'早上好！'},
  {emoji:'🍳',en:'I eat eggs.',zh:'我吃鸡蛋。'},
  {emoji:'🎒',en:'I go to school.',zh:'我去上学。'},
  {emoji:'🌈',en:'I am happy.',zh:'我很开心。'},
  {emoji:'🌙',en:'Good night!',zh:'晚安！'}
];
function openStory(){
  storyPage=0;
  tabbar.classList.add('hidden');
  renderStory();
}
function renderStory(){
  const p=STORY[storyPage];
  const last=storyPage===STORY.length-1;
  overlay.innerHTML=`<div class="lesson">
    ${lessonHeader('绘本阅读 '+(storyPage+1)+'/'+STORY.length, (storyPage+1)/STORY.length)}
    <div class="lesson-body">
      <div class="celebration">
        <div class="big-emoji" style="font-size:120px">${p.emoji}</div>
        <h2 style="font-size:28px">${p.en}</h2>
        <p style="font-size:16px">${p.zh}</p>
        <button class="sound-btn" data-act="speak" data-text="${p.en}">${icon('ico-sound')}</button>
        <p class="flip-tip">点击喇叭听句子发音</p>
        <button class="big-btn" data-act="story-next">${last?'读完啦 ✓':'下一页 →'}</button>
        <button class="big-btn ghost" data-act="story-exit">退出绘本</button>
      </div>
    </div>
  </div>`;
  setTimeout(()=>speak(p.en), 300);
}
function storyNext(){
  if(storyPage===STORY.length-1){ toast('故事读完啦，真棒！'); sfx('star'); closeStory(); return; }
  storyPage++; renderStory();
}
function closeStory(){ overlay.innerHTML=''; tabbar.classList.remove('hidden'); }

/* ---------- 事件：基础页面 ---------- */
app.addEventListener('click', e=>{
  const el=e.target.closest('[data-action]'); if(!el) return;
  const a=el.dataset.action, id=el.dataset.id;
  if(a==='checkin') checkin();
  else if(a==='start') startLesson(id,'learn');
  else if(a==='repeat') startLesson(id,'repeat');
  else if(a==='quiz') startLesson(id,'quiz');
  else if(a==='story') openStory();
  else if(a==='home-guide') cheerEN('Hello! Let us learn English together. Watch, touch and play!');
  else if(a==='course-guide') cheerEN('Pick a picture you like and start learning!');
  else if(a==='profile') switchTab('profile');
  else if(a==='rate'){
    state.rate = state.rate<1 ? 1 : 0.85; saveState();
    toast('发音语速已切换为'+(state.rate<1?'慢速':'正常')); render();
  }
  else if(a==='name'){
    const v=window.prompt('给小朋友起个昵称吧', state.name);
    if(v && v.trim()){ state.name=v.trim().slice(0,8); saveState(); render(); }
  }
  else if(a==='about') toast('斑马英语 · 快乐学英语 v1.0');
  else if(a==='cloud') showAuthModal();
  else if(a==='export-code') showExportCode();
  else if(a==='import-code') showImportCode();
  else if(a==='reset'){
    if(!window.confirm('确定要清空本机的所有学习进度吗？此操作不可恢复。')) return;
    const signedIn=cloudEnabled()&&!!authSession;
    // 只清本机的话，下次登录会从云端把进度拉回来，所以让用户明确选一次
    const alsoCloud=signedIn&&window.confirm('账号云端还保存着一份进度。\n\n点「确定」：本机和云端一起清空\n点「取消」：只清本机（下次登录会从云端恢复）');
    localStorage.removeItem(STORAGE_KEY);
    state=defaultState(); saveState();
    if(alsoCloud){
      pushCloud(true).then(ok=>{
        switchTab('home');
        toast(ok?'本机和云端进度都已清空':'本机已清空，云端清空失败，请稍后重试');
      });
      return;
    }
    switchTab('home');
    toast(signedIn?'本机已重置，云端进度未删除':'已重置学习进度');
  }
});

$$('.tab-item').forEach(t=>t.addEventListener('click',()=>switchTab(t.dataset.tab)));

/* ---------- 事件：学习层 ---------- */
overlay.addEventListener('click', e=>{
  const el=e.target.closest('[data-act]'); if(!el) return;
  const a=el.dataset.act;
  if(a==='code-close') closeCodeModal();
  else if(a==='code-copy') copyProgressCode();
  else if(a==='code-apply') applyImportedCode();
  else if(a==='auth-signin') doAuth('signin');
  else if(a==='auth-signup') doAuth('signup');
  else if(a==='auth-logout') authSignOut().then(()=>{ render(); showAuthModal(true); toast('已退出登录'); });
  else if(a==='auth-sync') pushCloud(true).then(ok=>{ closeCodeModal(); render(); toast(ok?'进度已保存到账号，下次登录就能接着学 ☁️':'保存失败，请检查网络后重试'); });
  else if(a==='exit') exitLesson();
  else if(a==='speak') speak(el.dataset.text, el.dataset.slow?'0.65':undefined);
  else if(a==='flip'){
    const w=lesson.unit.words[lesson.learn.index];
    lesson.learn.flipped=true;
    $('.word-zh').textContent=w.zh;
    autoSay(w.word, w.zh);
  }
  else if(a==='learn-next'){
    if(lesson.learn.index+1>=lesson.unit.words.length){ lesson.step='repeat'; renderLesson(); }
    else{ lesson.learn.index++; lesson.learn.flipped=false; renderLearn(); }
  }
  else if(a==='record') toggleRecord();
  else if(a==='playmine'){ if(lesson.repeat.audioUrl) new Audio(lesson.repeat.audioUrl).play(); }
  else if(a==='repeat-next'){
    if(lesson.repeat.recording) stopRecord();
    if(lesson.repeat.index+1>=lesson.unit.words.length){ lesson.step='quiz'; prepareQuiz(); renderLesson(); }
    else{ lesson.repeat.index++; renderRepeat(); }
  }
  else if(a==='quiz'){ if(lesson.repeat.recording) stopRecord(); lesson.step='quiz'; prepareQuiz(); renderLesson(); }
  else if(a==='answer') answerQuestion(parseInt(el.dataset.i,10));
  else if(a==='again') startLesson(lesson.unit.id,'learn');
  else if(a==='next-unit'){
    if(lesson.nextUnitId) startLesson(lesson.nextUnitId,'learn');
    else exitLesson();
  }
  else if(a==='story-next') storyNext();
  else if(a==='story-exit') closeStory();
});

/* ---------- 启动 ---------- */
render();

// 会话恢复：有保存的登录态就自动续期并恢复（无需重新输入密码）；
// 令牌过期且刷新失败、或从未登录，才弹出登录框。
if(cloudEnabled()){
  if(authSession){
    ensureToken().then(()=>{
      // 续期成功后以账号进度为准
      return pullCloud({force:true});
    }).then(res=>{ if(res && res.applied) render(); })
      .catch(()=>{ saveAuthSession(null); showAuthModal(true); });
  }else{
    showAuthModal(true);
  }
}

// iOS 需在用户手势中激活音频：首次触摸/点击时播放一段静音并预热语音引擎
let audioActivated=false;
function activateAudio(){
  if(audioActivated) return;
  audioActivated=true;
  try{
    const ctx=new (window.AudioContext||window.webkitAudioContext)();
    const o=ctx.createOscillator(), g=ctx.createGain();
    g.gain.value=0; o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime+0.01);
    ctx.resume && ctx.resume();
  }catch(e){}
  try{
    if('speechSynthesis' in window){ pickVoices(); const u=new SpeechSynthesisUtterance(' '); u.volume=0; window.speechSynthesis.speak(u); }
  }catch(e){}
  document.removeEventListener('touchstart',activateAudio);
  document.removeEventListener('click',activateAudio);
}
document.addEventListener('touchstart',activateAudio,{passive:true});
document.addEventListener('click',activateAudio);

/* 注册 Service Worker + 主动更新检查（保证桌面图标能拿到最新内容） */
if('serviceWorker' in navigator){
  window.addEventListener('load', ()=>{
    navigator.serviceWorker.register('./sw.js').then(reg=>{
      // 每次启动主动检查更新（不受浏览器默认 24h 限制）
      reg.update().catch(()=>{});
      // 检测到新版本已接管时，自动刷新一次加载新内容（用标记防止循环刷新）
      navigator.serviceWorker.addEventListener('controllerchange', ()=>{
        if(sessionStorage.getItem('zebra_reloaded')) return;
        sessionStorage.setItem('zebra_reloaded','1');
        window.location.reload();
      });
      // 定期（每 30 分钟）检查一次更新
      setInterval(()=>reg.update().catch(()=>{}), 30*60*1000);
    }).catch(()=>{});
  });
}
