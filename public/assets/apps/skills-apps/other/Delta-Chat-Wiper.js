/*
 * ============================================================================
 *  GROUP ERASER  —  Soroush+ / web.splus.ir  (v6 — parallel range walkers)
 * ============================================================================
 *  Proven wiring (unchanged):
 *    read   : px("fetchMessages",{chat,offsetId,addOffset,limit,threadId:-1})
 *    delete : px("deleteMessages",{chat,messageIds,shouldDeleteForAll:true})
 *  Speed: id-space sliced into K disjoint ranges -> K parallel fetch walkers,
 *  shared delete pool (D slots) with backpressure. K=D=speed (1/3/6/Max).
 * ============================================================================
 */
(async () => {
  'use strict';
  const VERSION = 'ge-splus-v6';

  if (window.__groupEraser && window.__groupEraser.__installed && window.__groupEraser.__version === VERSION) { window.__groupEraser.toggle(); return; }
  try { if (window.__groupEraser && typeof window.__groupEraser.hide === 'function') window.__groupEraser.hide(); } catch (e) {}
  try { const o = document.getElementById('group-eraser-host'); if (o) o.remove(); } catch (e) {}

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fmtNum = (n) => { if (n == null) return ''; if (n >= 1e6) return (n/1e6).toFixed(n>=1e7?0:1)+'M'; if (n >= 1e3) return (n/1e3).toFixed(n>=1e4?0:1)+'K'; return String(n); };
  const escapeHtml = (s) => String(s==null?'':s).replace(/[&<>"']/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const errMsg = (e) => (e && (e.message || e.errorMessage || e.text || e.description)) || String(e);
  const parseFloodWait = (m) => { const a=/(\d+)\s*(?:seconds?|sec)/i.exec(m||''); if(a)return parseInt(a[1],10); const b=/FLOOD_WAIT_(\d+)/i.exec(m||''); if(b)return parseInt(b[1],10); return 0; };

  /* ---------- webpack + modules ---------- */
  function acquireReq() {
    const names = new Set();
    const collect = (o) => { if(!o)return; try{ for(const k of Object.getOwnPropertyNames(o)){ try{ if(k.toLowerCase().startsWith('webpackchunk') && Array.isArray(o[k])) names.add(k); }catch(e){} } }catch(e){} };
    collect(window); if (typeof self!=='undefined' && self!==window) collect(self);
    if (!names.size) throw new Error('No webpackChunk array found — app fully loaded?');
    let last=null;
    for (const name of names) {
      try {
        const arr = (typeof window!=='undefined'&&window[name]) || (typeof self!=='undefined'&&self[name]);
        if (!arr || typeof arr.push!=='function') continue;
        let req=null; arr.push([['__ge_'+Math.random().toString(36).slice(2)+Date.now().toString(36)], Object.create(null), (r)=>{req=r;}]);
        if (typeof req==='function') return req;
      } catch (e) { last=e; }
    }
    throw new Error('Could not capture webpack require'+(last?': '+last:''));
  }
  const tryMod = (__r,id) => { try { return __r(id); } catch(e){ return null; } };

  let __r=null, callApi=null, getGlobal=null, getActions=null, chatHelpers={}, MAIN_THREAD=-1;
  try {
    __r = acquireReq();
    const sm = tryMod(__r,13439);
    if (sm) { try { if (typeof sm.mS==='function'){ sm.mS(); getGlobal=sm.mS; } } catch(e){} try { if (typeof sm.ko==='function') getActions=sm.ko; } catch(e){} }
    const am = tryMod(__r,4875); if (am && typeof am.px==='function') callApi=am.px;
    const tm = tryMod(__r,23174); if (tm && typeof tm.l3==='number') MAIN_THREAD=tm.l3;
    const hm = tryMod(__r,6713) || tryMod(__r,62214);
    if (hm) chatHelpers = { isChannel:hm.WX, isSuperGroup:hm.Vs, hasAdminRight:hm.ub };
  } catch (e) { console.warn('[GroupEraser] bootstrap:', e); }
  window.__groupEraserDebug = { version:VERSION, __r, callApi, getGlobal, getActions, chatHelpers, MAIN_THREAD };

  /* ---------- UI ---------- */
  const host = document.createElement('div');
  host.id='group-eraser-host';
  host.style.cssText='all:initial;position:fixed;z-index:2147483647;top:0;left:0;width:0;height:0;';
  (document.body||document.documentElement).appendChild(host);
  const shadow = host.attachShadow({ mode:'open' });
  shadow.innerHTML = `
  <style>
    :host,*{box-sizing:border-box;}
    .ge-root{--bg:#0f1115;--bg-2:#161a21;--bg-3:#1d222b;--bg-4:#232a35;--border:#2c333e;--txt:#e8ecf2;--txt-dim:#9aa4b2;--txt-mute:#6b7484;--accent:#2dd4a7;--accent-d:#1fa884;--danger:#f0506e;--danger-d:#c43b57;--warn:#f5a623;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Vazirmatn",Tahoma,sans-serif;color:var(--txt);position:fixed;width:450px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);top:16px;right:16px;background:var(--bg);border:1px solid var(--border);border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.55),0 2px 8px rgba(0,0,0,.4);display:flex;flex-direction:column;overflow:hidden;font-size:14px;line-height:1.4;animation:ge-pop .18s ease-out;}
    @keyframes ge-pop{from{opacity:0;transform:translateY(-8px) scale(.98);}to{opacity:1;transform:none;}}
    .ge-head{display:flex;align-items:center;gap:10px;padding:12px 14px;background:linear-gradient(180deg,var(--bg-2),var(--bg));border-bottom:1px solid var(--border);cursor:move;touch-action:none;user-select:none;}
    .ge-logo{width:30px;height:30px;border-radius:9px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--accent),var(--accent-d));font-size:17px;}
    .ge-title{flex:1 1 auto;font-weight:700;letter-spacing:.2px;}
    .ge-title small{display:block;font-weight:500;font-size:11px;color:var(--txt-mute);margin-top:1px;}
    .ge-hbtn{flex:0 0 auto;width:30px;height:30px;border-radius:8px;border:1px solid var(--border);background:var(--bg-3);color:var(--txt-dim);cursor:pointer;font-size:15px;line-height:1;display:flex;align-items:center;justify-content:center;transition:.15s;}
    .ge-hbtn:hover{background:var(--bg-4);color:var(--txt);}
    .ge-hbtn.close:hover{background:var(--danger-d);color:#fff;border-color:var(--danger);}
    .ge-tools{display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid var(--border);background:var(--bg-2);flex-wrap:wrap;}
    .ge-search{flex:1 1 140px;min-width:120px;position:relative;}
    .ge-search input{width:100%;padding:8px 10px 8px 30px;border-radius:9px;border:1px solid var(--border);background:var(--bg-3);color:var(--txt);font-size:13px;outline:none;}
    .ge-search input:focus{border-color:var(--accent);}
    .ge-search .ico{position:absolute;left:9px;top:50%;transform:translateY(-50%);color:var(--txt-mute);font-size:13px;}
    .ge-btn{padding:8px 11px;border-radius:9px;border:1px solid var(--border);background:var(--bg-3);color:var(--txt-dim);cursor:pointer;font-size:12.5px;font-weight:600;transition:.15s;white-space:nowrap;}
    .ge-btn:hover{background:var(--bg-4);color:var(--txt);}
    .ge-btn:active{transform:translateY(1px);}
    .ge-btn:disabled{opacity:.45;cursor:not-allowed;}
    .ge-btn.accent{background:var(--bg-4);color:var(--accent);border-color:var(--accent-d);}
    .ge-btn.accent:hover{background:rgba(45,212,167,.12);}
    .ge-spd{display:flex;align-items:center;gap:4px;}
    .ge-spd .lbl{color:var(--txt-mute);font-size:12px;margin-right:1px;}
    .ge-spd button{padding:6px 8px;border-radius:7px;border:1px solid var(--border);background:var(--bg-3);color:var(--txt-dim);cursor:pointer;font-size:11.5px;font-weight:700;transition:.12s;}
    .ge-spd button:hover{background:var(--bg-4);color:var(--txt);}
    .ge-spd button.on{background:var(--accent);color:#06231b;border-color:var(--accent);}
    .ge-spd button:disabled{opacity:.4;cursor:not-allowed;}
    .ge-list{flex:1 1 auto;overflow-y:auto;max-height:42vh;min-height:90px;padding:6px;scrollbar-width:thin;scrollbar-color:var(--bg-4) transparent;}
    .ge-list::-webkit-scrollbar{width:9px;}.ge-list::-webkit-scrollbar-thumb{background:var(--bg-4);border-radius:6px;border:2px solid var(--bg);}.ge-list::-webkit-scrollbar-track{background:transparent;}
    .ge-row{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:10px;cursor:pointer;transition:background .12s;margin-bottom:2px;}
    .ge-row:hover{background:var(--bg-2);}
    .ge-row.sel{background:rgba(45,212,167,.08);}
    .ge-check{flex:0 0 auto;width:20px;height:20px;border-radius:6px;border:2px solid var(--txt-mute);display:flex;align-items:center;justify-content:center;transition:.12s;background:var(--bg);}
    .ge-row.sel .ge-check{background:var(--accent);border-color:var(--accent);}
    .ge-check svg{width:12px;height:12px;opacity:0;transition:.1s;}
    .ge-row.sel .ge-check svg{opacity:1;}
    .ge-av{flex:0 0 auto;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;color:#fff;font-weight:700;background:linear-gradient(135deg,#4b5563,#374151);overflow:hidden;}
    .ge-meta{flex:1 1 auto;min-width:0;}
    .ge-name{font-weight:600;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:flex;align-items:center;gap:6px;}
    .ge-tag{font-size:9.5px;font-weight:700;padding:1px 6px;border-radius:6px;letter-spacing:.4px;vertical-align:middle;}
    .ge-tag.sg{background:rgba(45,212,167,.16);color:var(--accent);}
    .ge-tag.ch{background:rgba(96,165,250,0);color:var(--txt-dim);border:1px solid var(--border);}
    .ge-sub{font-size:11.5px;color:var(--txt-mute);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
    .ge-empty{padding:30px 16px;text-align:center;color:var(--txt-mute);font-size:13px;}
    .ge-empty .big{font-size:30px;display:block;margin-bottom:8px;opacity:.5;}
    .ge-empty .hint{font-size:11px;margin-top:8px;color:var(--txt-mute);}
    .ge-foot{border-top:1px solid var(--border);background:var(--bg-2);padding:11px 12px;display:flex;align-items:center;gap:10px;}
    .ge-count{flex:1 1 auto;font-size:12.5px;color:var(--txt-dim);}
    .ge-count b{color:var(--txt);}
    .ge-erase{flex:0 0 auto;padding:10px 16px;border-radius:10px;border:1px solid var(--danger);background:var(--danger);color:#fff;font-weight:700;font-size:13px;cursor:pointer;transition:.15s;white-space:nowrap;}
    .ge-erase:hover{background:var(--danger-d);}
    .ge-erase:active{transform:translateY(1px);}
    .ge-erase:disabled{opacity:.5;cursor:not-allowed;}
    .ge-erase.busy{background:var(--warn);border-color:var(--warn);color:#2a1c00;cursor:pointer;}
    .ge-log{max-height:180px;overflow-y:auto;padding:9px 12px;border-top:1px solid var(--border);background:#0b0d11;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;color:var(--txt-dim);display:none;scrollbar-width:thin;scrollbar-color:var(--bg-4) transparent;}
    .ge-log::-webkit-scrollbar{width:8px;}.ge-log::-webkit-scrollbar-thumb{background:var(--bg-4);border-radius:5px;}
    .ge-log.show{display:block;}
    .ge-log .ln{padding:1px 0;word-break:break-word;}
    .ge-log .ln.ok{color:var(--accent);}.ge-log .ln.err{color:var(--danger);}.ge-log .ln.warn{color:var(--warn);}.ge-log .ln.dim{color:var(--txt-mute);}
    .ge-prog{height:3px;background:var(--bg-3);display:none;}
    .ge-prog.show{display:block;}
    .ge-prog .bar{height:100%;width:0%;background:linear-gradient(90deg,var(--accent),var(--accent-d));transition:width .25s;}
    .ge-root.collapsed .ge-tools,.ge-root.collapsed .ge-list,.ge-root.collapsed .ge-foot,.ge-root.collapsed .ge-log,.ge-root.collapsed .ge-prog{display:none;}
    .ge-root.collapsed{width:auto;}
    @media (max-width:600px){.ge-root{top:auto!important;bottom:0!important;left:0!important;right:0!important;width:100vw!important;max-width:100vw!important;max-height:88vh!important;border-radius:16px 16px 0 0;}.ge-list{max-height:36vh;}.ge-head{cursor:default;}}
  </style>
  <div class="ge-root" id="geRoot">
    <div class="ge-head" id="geHead">
      <div class="ge-logo">🧹</div>
      <div class="ge-title">Group Eraser<small>v6 · parallel range walkers</small></div>
      <button class="ge-hbtn" id="geMin" title="Collapse">–</button>
      <button class="ge-hbtn close" id="geClose" title="Close">×</button>
    </div>
    <div class="ge-prog" id="geProg"><div class="bar" id="geBar"></div></div>
    <div class="ge-tools">
      <div class="ge-search"><span class="ico">🔍</span><input id="geSearch" type="text" placeholder="Filter chats…" autocomplete="off" /></div>
      <button class="ge-btn" id="geAll" title="Select all visible">All</button>
      <button class="ge-btn" id="geNone" title="Clear selection">None</button>
      <button class="ge-btn accent" id="geScan" title="Re-read chat list">↻ Scan</button>
      <span class="ge-spd" id="geSpd"><span class="lbl">⚡</span></span>
    </div>
    <div class="ge-list" id="geList"></div>
    <div class="ge-foot">
      <div class="ge-count" id="geCount">No chats selected</div>
      <button class="ge-erase" id="geErase">⚡ Erase Selected</button>
    </div>
    <div class="ge-log" id="geLog"></div>
  </div>`;

  const $ = (id) => shadow.getElementById(id);
  const root=$('geRoot'), listEl=$('geList'), countEl=$('geCount'), eraseBtn=$('geErase'), logEl=$('geLog'), progEl=$('geProg'), barEl=$('geBar'), searchEl=$('geSearch'), spdEl=$('geSpd');

  let allChats=[], selected=new Set(), filterText='', busy=false, cancelFlag=false;

  /* speed presets: K parallel walkers = D delete slots */
  const SPEEDS=[{k:1,label:'1×'},{k:3,label:'3×'},{k:6,label:'6×'},{k:10,label:'Max'}];
  let speedIdx=2;
  function buildSpeed(){
    SPEEDS.forEach((s,i)=>{ const b=document.createElement('button'); b.textContent=s.label; b.dataset.i=i; if(i===speedIdx)b.classList.add('on');
      b.addEventListener('click',()=>{ if(busy)return; speedIdx=i; [...spdEl.querySelectorAll('button')].forEach(x=>x.classList.toggle('on',+x.dataset.i===i)); });
      spdEl.appendChild(b); });
  }
  buildSpeed();
  function setSpeedDisabled(d){ spdEl.querySelectorAll('button').forEach(b=>b.disabled=d); }

  function log(msg, cls){ const ln=document.createElement('div'); ln.className='ln'+(cls?' '+cls:''); const t=new Date(); const p=(x)=>String(x).padStart(2,'0'); ln.textContent=`[${p(t.getHours())}:${p(t.getMinutes())}:${p(t.getSeconds())}] ${msg}`; logEl.appendChild(ln); logEl.classList.add('show'); logEl.scrollTop=logEl.scrollHeight; }
  function setProgress(p){ if(p==null){progEl.classList.remove('show');barEl.style.width='0%';return;} progEl.classList.add('show'); barEl.style.width=Math.max(0,Math.min(100,p))+'%'; }
  function setStatus(html){ countEl.innerHTML=html; }
  function toast(msg,kind){ let t=shadow.getElementById('geToast'); if(!t){ t=document.createElement('div'); t.id='geToast'; t.style.cssText='position:absolute;left:50%;top:12px;transform:translateX(-50%);padding:9px 16px;border-radius:10px;font-size:12.5px;font-weight:600;pointer-events:none;z-index:5;box-shadow:0 6px 20px rgba(0,0,0,.4);opacity:0;transition:opacity .2s,transform .2s;'; root.appendChild(t);} const c={err:'background:#f0506e;color:#fff;',ok:'background:#2dd4a7;color:#06231b;',warn:'background:#f5a623;color:#2a1c00;'}; t.style.cssText+=c[kind]||c.warn; t.textContent=msg; requestAnimationFrame(()=>{t.style.opacity='1';t.style.transform='translateX(-50%) translateY(0)';}); clearTimeout(t.__h); t.__h=setTimeout(()=>{t.style.opacity='0';t.style.transform='translateX(-50%) translateY(-6px)';},2600); }

  /* ---------- eligibility / render ---------- */
  const safeH = (fn,chat,fb) => { try { return typeof fn==='function'?fn(chat):fb; } catch(e){ return fb; } };
  function canFullyWipe(c){
    if(!c||!c.id||c.isDeleted||c.isLeft) return false;
    const isS=safeH(chatHelpers.isSuperGroup,c,c.type==='chatTypeSuperGroup');
    const isC=safeH(chatHelpers.isChannel,c,c.type==='chatTypeChannel');
    if(!isS&&!isC) return false;
    if(c.accessHash==null) return false;
    if(c.isCreator) return true;
    if(typeof chatHelpers.hasAdminRight==='function'){ try{ return !!chatHelpers.hasAdminRight(c,'deleteMessages'); }catch(e){} }
    const r=c.adminRights||c.admin_rights; return !!(r&&(r.deleteMessages||r.delete_messages));
  }
  function buildEligibleList(){
    if(!getGlobal) return [];
    let g; try{ g=getGlobal(); }catch(e){ return []; }
    const byId=(g&&g.chats&&g.chats.byId)||{}; const out=[];
    for(const id of Object.keys(byId)){ const c=byId[id]; if(canFullyWipe(c)) out.push(c); }
    out.sort((a,b)=>(a.title||'').localeCompare(b.title||'')); return out;
  }
  const avatarFor=(c)=>escapeHtml(((c.title||'?').trim()[0]||'?').toUpperCase());
  const typeBadge=(c)=>c.type==='chatTypeChannel'?'<span class="ge-tag ch">CHANNEL</span>':'<span class="ge-tag sg">SUPERGROUP</span>';
  function subLine(c){ const p=[]; if(c.isCreator)p.push('👑 Owner'); else if(c.adminRights||c.admin_rights)p.push('🛡 Admin · delete'); if(c.membersCount)p.push(fmtNum(c.membersCount)+' members'); if(c.isArchived)p.push('📦 archived'); if(c.isForum)p.push('🧵 forum'); return escapeHtml(p.join('  ·  ')); }
  function render(){
    listEl.innerHTML='';
    const f=filterText.trim().toLowerCase();
    const vis=allChats.filter((c)=>!f||(c.title||'').toLowerCase().includes(f)||(c.id||'').toLowerCase().includes(f));
    if(!allChats.length){ listEl.innerHTML='<div class="ge-empty"><span class="big">🛡</span>No chats where you can fully erase history.<div class="hint">Only super-groups / channels where you are owner or an admin with the <b>delete messages</b> right are listed. Open the chat first if its info isn\'t loaded, then click ↻ Scan.</div></div>'; updateCount(); return; }
    if(!vis.length){ listEl.innerHTML='<div class="ge-empty">No chats match your filter.</div>'; updateCount(); return; }
    const frag=document.createDocumentFragment();
    for(const c of vis){
      const sel=selected.has(c.id);
      const row=document.createElement('div'); row.className='ge-row'+(sel?' sel':''); row.dataset.id=c.id;
      row.innerHTML='<div class="ge-check"><svg viewBox="0 0 24 24" fill="none" stroke="#06231b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></div><div class="ge-av">'+avatarFor(c)+'</div><div class="ge-meta"><div class="ge-name">'+escapeHtml(c.title||'(no title)')+' '+typeBadge(c)+'</div><div class="ge-sub">'+subLine(c)+'</div></div>';
      row.addEventListener('click',()=>{ if(busy)return; if(selected.has(c.id))selected.delete(c.id); else selected.add(c.id); row.classList.toggle('sel'); updateCount(); });
      frag.appendChild(row);
    }
    listEl.appendChild(frag); updateCount();
  }
  function updateCount(){ if(busy)return; const n=selected.size; countEl.innerHTML=n?`<b>${n}</b> chat${n>1?'s':''} selected`:'No chats selected'; }

  /* ---------- API engine ---------- */
  let floodUntil=0, fetchLimit=100;
  function classify(e){ const m=errMsg(e), lo=m.toLowerCase(), fw=parseFloodWait(m); return { message:m, cancelled:/cancel/i.test(m), flood:fw, unsupported:/not a constructor|not a function|unknown method|method_invalid|unsupported|does not exist|unexpected token|a\[e\] is not/i.test(lo), perm:/admin_required|forbidden|not allowed|chat_write_forbidden|user_banned|channel_private|chat_admin_required|delete_forbidden|message_delete_forbidden|message_author_required/i.test(lo), limit:/limit_invalid|message_ids_invalid|too many|too much/i.test(lo), transient:/timeout|network|connection|temporarily|etoomany|rpc_connect/i.test(lo) }; }
  async function api(name,args,label,maxRetries){
    maxRetries=maxRetries||4; let last=null;
    for(let a=1;a<=maxRetries;a++){
      if(cancelFlag) throw Object.assign(new Error('Cancelled'),{cancelled:true});
      if(floodUntil>Date.now()) await sleep(Math.max(0,floodUntil-Date.now()+50));
      try { return await callApi(name,args); }
      catch(e){
        const c=classify(e); last=c;
        if(c.cancelled) throw Object.assign(new Error(c.message),c);
        if(c.flood>0){ floodUntil=Math.max(floodUntil,Date.now()+c.flood*1000); await sleep(c.flood*1000+500+Math.random()*300); continue; }
        if(c.unsupported||c.perm||c.limit) throw Object.assign(new Error(c.message),c);
        if(c.transient||a<maxRetries){ await sleep(700*a); continue; }
        throw Object.assign(new Error(c.message),c);
      }
    }
    throw Object.assign(new Error((last&&last.message)||'retry exhausted'), last||{});
  }
  const extractIds = (res) => {
    if(!res) return [];
    let m=null;
    if(Array.isArray(res)) m=res;
    else if(Array.isArray(res.messages)) m=res.messages;
    else if(res.messages&&Array.isArray(res.messages.messages)) m=res.messages.messages;
    else return [];
    const ids=[]; for(const x of m){ if(!x)continue; const id=x.id!=null?x.id:x.messageId; if(id!=null)ids.push(Number(id)); }
    return ids;
  };
  async function fetchPage(chat, threadId, offsetId, addOffset){
    for(;;){
      try { return extractIds(await api('fetchMessages', { chat, offsetId, addOffset, limit:fetchLimit, threadId }, 'f', 3)); }
      catch(e){ if(e.limit && fetchLimit>25){ fetchLimit=Math.max(25, fetchLimit>>1); continue; } throw e; }
    }
  }
  const DEL_BATCH=100;
  async function deleteBatch(chat, ids){
    if(!ids.length) return;
    try { await api('deleteMessages', { chat, messageIds:ids, shouldDeleteForAll:true }, 'd', 3); }
    catch(e){
      if(e.cancelled||e.perm) throw e;
      if(ids.length>1){ const h=ids.length>>1; await deleteBatch(chat, ids.slice(0,h)); await deleteBatch(chat, ids.slice(h)); return; }
    }
  }

  /* delete pool with cancel-aware drain + backpressure counter */
  let activePool=null, queued=0, CAP=120;
  function makePool(n){
    let active=0; const wait=[];
    const kick=()=>{ while(wait.length && active<n){ const job=wait.shift(); if(cancelFlag){ job.res(); continue; } active++; Promise.resolve().then(job.fn).then(job.res, job.rej).finally(()=>{active--; kick();}); } };
    const pool={
      run(fn){ return new Promise((res,rej)=>{ if(cancelFlag){ res(); return; } wait.push({fn,res,rej}); kick(); }); },
      drain(){ while(wait.length){ wait.shift().res(); } }
    };
    return pool;
  }
  function enqueueDelete(pool, chat, chunk, stats){
    queued++;
    pool.run(()=> deleteBatch(chat, chunk).then(()=>{ stats.deleted+=chunk.length; })).finally(()=>{ queued--; });
  }
  async function backpressure(){ while(queued>CAP){ if(cancelFlag) return; await sleep(12); } }

  /* ---------- walkers ---------- */
  const MAX_PAGES=400000;

  // parallel range walker over id slice [L,H]
  async function rangeWalker(idx, chat, threadId, L, H, pool, stats, prog){
    let cursor=H+1, pages=0, buf=[], prev=cursor;
    const span=(H+1)-L;
    while(pages<MAX_PAGES && !cancelFlag){
      let raw;
      try { raw = await fetchPage(chat, threadId, cursor, 0); }
      catch(e){ if(e.cancelled) throw e; break; }
      pages++;
      if(!raw.length) break;
      let pageMax=-1; for(const id of raw){ if(id>pageMax)pageMax=id; }
      if(pageMax < L) break;                 // walked below our slice
      for(const id of raw){ if(id>=L && id<=H) buf.push(id); }
      if(buf.length>=DEL_BATCH){ const chunk=buf; buf=[]; await backpressure(); if(cancelFlag) break; enqueueDelete(pool, chat, chunk, stats); }
      let minKept=cursor; for(const id of raw){ if(id>=L && id<minKept) minKept=id; }
      if(minKept>=cursor){ // no progress (shouldn't happen); nudge
        if(raw.length<fetchLimit) break;
        minKept=cursor-1;
      }
      cursor=minKept;
      prog[idx]=span>0 ? Math.max(0,Math.min(100,((H+1-cursor)/span)*100)) : 100;
      if(cursor<=L) break;
      if(cursor>=prev) break; prev=cursor;
    }
    if(buf.length && !cancelFlag){ await backpressure(); enqueueDelete(pool, chat, buf, stats); }
    prog[idx]=100;
    return pages;
  }

  // single-cursor chain walker (forums / small chats / fallback)
  async function chainWalker(idx, chat, threadId, lastId, pool, stats, prog){
    let cursor=0, first=true, pages=0, buf=[], globalMin=Infinity;
    while(pages<MAX_PAGES && !cancelFlag){
      let raw;
      try { raw = first ? await fetchPage(chat, threadId, 0, 0) : await fetchPage(chat, threadId, cursor, -1); }
      catch(e){ if(e.cancelled) throw e; break; }
      first=false; pages++;
      if(!raw.length) break;
      for(const id of raw){ buf.push(id); if(id<globalMin)globalMin=id; }
      if(buf.length>=DEL_BATCH){ const chunk=buf; buf=[]; await backpressure(); if(cancelFlag) break; enqueueDelete(pool, chat, chunk, stats); }
      const min=globalMin;
      prog[idx]=lastId>0 ? Math.max(0,Math.min(100,(1-min/lastId)*100)) : (raw.length<fetchLimit?100:prog[idx]||0);
      if(min<=1) break;
      cursor=min;
      if(raw.length<fetchLimit && buf.length===0) break;
    }
    if(buf.length && !cancelFlag){ await backpressure(); enqueueDelete(pool, chat, buf, stats); }
    prog[idx]=100;
    return pages;
  }

  function threadIdsFor(chat){
    if(chat.isForum){ const t=[1]; try{ if(chat.topics&&typeof chat.topics==='object') for(const k of Object.keys(chat.topics)){ const id=Number(k); if(id&&!t.includes(id))t.push(id); } }catch(e){} return t; }
    return [MAIN_THREAD];
  }

  let liveProg=[], liveStats={deleted:0}, gBase=0, gSpan=1, rateTimer=null, lastD=0, lastT=0;
  function startMeter(){ lastD=0; lastT=performance.now(); rateTimer=setInterval(()=>{
    const now=performance.now(), d=liveStats.deleted, dt=(now-lastT)/1000; const rate=dt>0?Math.round((d-lastD)/dt):0; lastD=d; lastT=now;
    const p=liveProg.length? liveProg.reduce((a,b)=>a+(b||0),0)/liveProg.length : 0;
    setProgress((gBase+gSpan*p/100)*100);
    setStatus(`🧹 <b>${fmtNum(d)}</b> deleted · <b>${fmtNum(rate)}</b>/s · ${liveProg.length}×`);
  },700); }
  function stopMeter(){ if(rateTimer){clearInterval(rateTimer);rateTimer=null;} }

  async function verifyEmpty(chat, threadId){ try{ const r=await fetchPage(chat, threadId, 0, 0); return r.length; }catch(e){ return -1; } }

  async function eraseOneChat(chat){
    const threads=threadIdsFor(chat);
    const lastId=(chat.lastMessage && chat.lastMessage.id!=null)? Number(chat.lastMessage.id):0;
    const K=SPEEDS[speedIdx].k;
    const useSplit = !chat.isForum && lastId > K*300;
    const workers = useSplit ? K : threads.length;
    log(`▶ "${chat.title}" (${chat.id}) · ${useSplit?K+' parallel ranges':'threads '+threads.join(',')} · lastId ${lastId||'?'}`, 'dim');

    const pool=makePool(K); activePool=pool;
    const stats={deleted:0};
    liveStats=stats; liveProg=new Array(workers).fill(0);
    let total=0;

    if(useSplit){
      const rangeSize=Math.ceil(lastId/K);
      const promises=[];
      for(let i=0;i<K;i++){ const L=i*rangeSize+1, H=Math.min(lastId,(i+1)*rangeSize); if(L>lastId) break; promises.push(rangeWalker(i, chat, MAIN_THREAD, L, H, pool, stats, liveProg)); }
      const res=await Promise.all(promises);
      total=res.reduce((a,b)=>a+b,0);
    } else {
      const promises=[];
      for(let i=0;i<threads.length;i++){ promises.push(chainWalker(i, chat, threads[i], lastId, pool, stats, liveProg)); }
      const res=await Promise.all(promises);
      total=res.reduce((a,b)=>a+b,0);
    }

    // drain remaining deletes
    while(queued>0 && !cancelFlag){ await sleep(20); }
    activePool=null;

    // verify
    let rem=0; const vThreads = useSplit?[MAIN_THREAD]:threads;
    for(const th of vThreads){ const v=await verifyEmpty(chat, th); if(v>0) rem+=v; }
    if(rem>0) log(`  ⚠ ${rem} msg(s) remain (undeletable service msgs / new arrivals).`, 'warn');
    else log(`  ✓ verified empty`, 'ok');
    log(`  ✓ "${chat.title}": ~${stats.deleted} deleted in ${total} fetch-pages`, 'ok');
    try{ const a=getActions&&getActions(); if(a&&a.requestChatUpdate) a.requestChatUpdate({chatId:chat.id}); }catch(e){}
    return stats.deleted;
  }

  async function eraseSelected(){
    if(busy){ cancelFlag=true; if(activePool) activePool.drain(); log('■ Stop requested — draining…', 'warn'); return; }
    if(!callApi){ toast('API bridge unavailable','err'); return; }
    if(!getGlobal){ toast('State unavailable','err'); return; }
    if(!selected.size){ toast('Select chats first','err'); return; }
    let g; try{ g=getGlobal(); }catch(e){ toast('State unavailable','err'); return; }
    const byId=(g&&g.chats&&g.chats.byId)||{};
    const targets=[]; for(const id of selected){ const c=byId[id]; if(c&&canFullyWipe(c)) targets.push(c); }
    if(!targets.length){ toast('Selected chats no longer eligible','err'); return; }
    const names=targets.map((c)=>'• '+(c.title||c.id)).join('\n');
    const K=SPEEDS[speedIdx].k;
    if(!confirm(`ERASE ALL MESSAGES in ${targets.length} chat${targets.length>1?'s':''} at ${K}× parallel?\n\n${names}\n\nDeletes the ENTIRE history (sent + received) for everyone. CANNOT be undone.\n\nProceed?`)){ log('Cancelled.','warn'); return; }

    busy=true; cancelFlag=false; fetchLimit=100; floodUntil=0; queued=0; CAP=K*24;
    eraseBtn.classList.add('busy'); eraseBtn.textContent='■ Stop';
    $('geScan').disabled=true; $('geAll').disabled=true; $('geNone').disabled=true; setSpeedDisabled(true);
    setProgress(0); startMeter();
    log(`═══ ERASE START · ${targets.length} chat(s) · ${K}× parallel · page ${fetchLimit} · delete slots ${K} ═══`, 'dim');

    let done=0; const total=targets.length;
    for(const chat of targets){
      gBase=done/total; gSpan=1/total;
      try { await eraseOneChat(chat); }
      catch(e){ if(/cancel/i.test(errMsg(e))){ log('■ Stopped.','warn'); done++; break; } log(`✗ FAILED "${chat.title}": ${errMsg(e)}`, 'err'); }
      done++; setProgress((done/total)*100);
      if(cancelFlag) break;
    }
    stopMeter(); setProgress(100);
    setStatus(`✓ done · <b>${fmtNum(liveStats.deleted)}</b> deleted`);
    log(`═══ ERASE COMPLETE · ${done}/${total} processed · ~${liveStats.deleted} msgs ═══`, 'ok');
    toast(`Done. ~${fmtNum(liveStats.deleted)} messages.`, 'ok');
    setTimeout(()=>setProgress(null),1500);
    busy=false; cancelFlag=false; activePool=null;
    eraseBtn.classList.remove('busy'); eraseBtn.textContent='⚡ Erase Selected';
    $('geScan').disabled=false; $('geAll').disabled=false; $('geNone').disabled=false; setSpeedDisabled(false);
    updateCount();
  }

  /* ---------- scan / select / wiring ---------- */
  function doScan(){ if(busy)return; if(!getGlobal){toast('State unavailable','err');return;} log('Scanning…','dim'); allChats=buildEligibleList(); const ids=new Set(allChats.map(c=>c.id)); for(const id of [...selected]) if(!ids.has(id))selected.delete(id); render(); log(`Scan complete: ${allChats.length} eligible chat(s).`,'ok'); }
  function selectAllVisible(){ if(busy)return; const f=filterText.trim().toLowerCase(); for(const c of allChats) if(!f||(c.title||'').toLowerCase().includes(f)||(c.id||'').toLowerCase().includes(f)) selected.add(c.id); render(); }
  function selectNone(){ if(!busy){selected.clear();render();} }

  $('geClose').addEventListener('click',()=>hide());
  $('geMin').addEventListener('click',()=>{ root.classList.toggle('collapsed'); $('geMin').textContent=root.classList.contains('collapsed')?'+':'–'; });
  $('geScan').addEventListener('click',doScan);
  $('geAll').addEventListener('click',selectAllVisible);
  $('geNone').addEventListener('click',selectNone);
  eraseBtn.addEventListener('click',eraseSelected);
  searchEl.addEventListener('input',()=>{ filterText=searchEl.value||''; render(); });

  (function drag(){ const head=$('geHead'); let d=false,sx=0,sy=0,ox=0,oy=0;
    head.addEventListener('pointerdown',(e)=>{ if(e.target.closest('.ge-hbtn'))return; if(window.matchMedia('(max-width:600px)').matches)return; d=true; sx=e.clientX; sy=e.clientY; const r=root.getBoundingClientRect(); ox=r.left; oy=r.top; head.setPointerCapture(e.pointerId); root.style.transition='none'; });
    head.addEventListener('pointermove',(e)=>{ if(!d)return; const r=root.getBoundingClientRect(); let nx=ox+e.clientX-sx, ny=oy+e.clientY-sy; nx=Math.max(6,Math.min(window.innerWidth-r.width-6,nx)); ny=Math.max(6,Math.min(window.innerHeight-40,ny)); root.style.left=nx+'px'; root.style.top=ny+'px'; root.style.right='auto'; });
    const end=(e)=>{ if(!d)return; d=false; try{head.releasePointerCapture(e.pointerId);}catch(_){} root.style.transition=''; };
    head.addEventListener('pointerup',end); head.addEventListener('pointercancel',end);
  })();

  function show(){ host.style.display=''; doScan(); }
  function hide(){ host.style.display='none'; }
  function toggle(){ if(host.style.display==='none')show(); else hide(); }

  if(!callApi){ log('API bridge (4875.px) missing — reload & retry.','err'); toast('API bridge unavailable','err'); } else log('API bridge ✓','ok');
  if(!getGlobal){ log('State (13439.mS) missing.','err'); toast('State unavailable','err'); } else { log(`State ✓ · thread=${MAIN_THREAD}`,'ok'); try{ const g=getGlobal(); log(`chats in state: ${Object.keys((g&&g.chats&&g.chats.byId)||{}).length}`,'dim'); }catch(e){} }

  show();
  window.__groupEraser={ __installed:true, __version:VERSION, toggle, show, hide, scan:doScan };
  log('Group Eraser v6 ready. Pick ⚡ speed (default 6×), tick chats, Erase. ■ Stop to cancel.','dim');
})();