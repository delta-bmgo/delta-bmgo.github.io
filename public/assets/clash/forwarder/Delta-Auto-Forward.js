/* =============================================================================
 *  AUTO-FORWARD TOOL  —  for Soroush+ (Telegram Web "a" fork)
 *  Injectable userscript. Paste into the DevTools console while the web app
 *  is open and logged in.
 *
 *  MODE: CONTINUOUS, PRECISION-RATE, FAN-OUT.
 *  Each selected message forwards to ALL of its targets SIMULTANEOUSLY, every
 *  tick, each target receiving EXACTLY the configured speed (msg/s). Speed is
 *  PER-TARGET: total throughput = speed x number-of-targets, independent of
 *  item count and network latency (each item runs on its own drift-corrected
 *  monotonic schedule; each target runs in its own async stream).
 *
 *  RESILIENCE LAYERS (built for weak machines, slow networks, multi-day runs):
 *   - Background-proof: pacing runs on a dedicated timer Worker (immune to
 *     hidden-tab throttling) + a Web Lock keeps the tab freeze-proof.
 *   - Auto-reconnect: watches the app's connectionState; injection pauses
 *     while offline (no dead-socket queueing), resumes burst-free, and an
 *     escalating nudge ladder (sync -> loadCurrentUser -> initApi) drives the
 *     app's own MTProto reconnection when it stalls.
 *   - AIMD congestion control: the global injection ceiling adapts TCP-style
 *     (+5 per 25 successes, x0.5 on flood-wait, x0.7 on network errors), so
 *     the tool finds the max sustainable rate on any network by itself.
 *   - Low-power profile: auto-enabled on weak devices / 2g-3g / sustained
 *     main-thread jank; sheds only cosmetic work — engine precision untouched.
 *   - Bounds everywhere: per-item in-flight cap (fan-out aware), bounded token
 *     bucket, per-target hard-fail cooldown, explicit teardown of everything.
 *
 *  HOW IT WORKS (reverse-engineered for this build):
 *   - Webpack 5: capture __webpack_require__ via a sentinel chunk; enumerate
 *     __r__.m and call __r__(id) to read cached exports.
 *   - The state container is found dynamically (a zero-arg exported function
 *     returning {getGlobal,setGlobal,getActions,addActionHandler}).
 *   - "forwardMessages" is a registered ACTION. Its handler reads
 *     {fromChatId,messageIds,toChatId,noAuthors,noCaptions} from the per-tab
 *     slice global.byTabId[tabId].forwardMessages, fires the MTProto call
 *     through the app's own library, and clears the slice SYNCHRONOUSLY on
 *     acceptance — acceptance is verifiable in the same JS tick (no poll).
 * ==========================================================================*/
(function () {
  'use strict';

  // idempotent reload
  if (window.__AUTOFWD__) {
    try { window.__AUTOFWD__.destroy(); } catch (_) {}
    delete window.__AUTOFWD__;
  }

  var AF = {};
  window.__AUTOFWD__ = AF;

  /* ----------------------------- 1. tiny utils ----------------------------- */
  var NS = 'afwd';
  function uid() { return Math.random().toString(36).slice(2, 10); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function now() { return Date.now(); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function debounce(fn, ms) {
    var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); };
  }
  var FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  function faNum(v) { return String(v).replace(/[0-9]/g, function (d) { return FA_DIGITS[+d]; }).replace(/\./g, '٫'); }
  var LOG = function () { var a = Array.prototype.slice.call(arguments); console.log('%c[AutoFwd]', 'color:#06b6d4;font-weight:700', a); };
  var ERR = function () { var a = Array.prototype.slice.call(arguments); console.error('%c[AutoFwd]', 'color:#ef4444;font-weight:700', a); };

  /* --------------------- 1.1 device profile & tuning --------------------- */
  var CORES = navigator.hardwareConcurrency || 4;
  var DEV_MEM = navigator.deviceMemory || 4;
  var NET_HINT = '';
  try { NET_HINT = (navigator.connection && navigator.connection.effectiveType) || ''; } catch (_) {}
  var WEAK_DEV = CORES <= 2 || DEV_MEM <= 2;
  var SLOW_NET = /(^|-)(slow-2g|2g|3g)$/.test(NET_HINT);

  var MIN_SPEED = 0.01;                 // per-item, per-target clamp, msg/s
  var MAX_SPEED = 100;                  // per-item, per-target clamp, msg/s
  var MAX_PENDING_PER_ITEM = 3;         // in-flight bound floor per item
  var HARD_FAIL_COOLDOWN = 30000;       // skip a hard-failing target for this long
  var PICKER_ROWS = (WEAK_DEV || SLOW_NET) ? 250 : 500;

  var TAG_FA = {
    'Voice': 'صوتی', 'Audio': 'آهنگ', 'Video msg': 'پیام ویدیویی', 'Video': 'ویدیو',
    'GIF': 'گیف', 'Sticker': 'استیکر', 'Photo': 'عکس', 'File': 'فایل',
    'Poll': 'نظرسنجی', 'Contact': 'مخاطب', 'Location': 'موقعیت', 'Link': 'پیوند',
    'Game': 'بازی', 'Service': 'سیستمی', 'Reply': 'پاسخ'
  };

  /* ---- 1.2 background-safe timing (immune to hidden-tab throttling) ---- */
  var _timerWorker = null;
  var _sleepSeq = 0;
  var _sleepPending = new Map();
  function timerWorker() {
    if (_timerWorker) return _timerWorker;
    try {
      var src = 'self.onmessage=function(e){var d=e.data;setTimeout(function(){self.postMessage(d.id)},d.ms);};';
      var url = URL.createObjectURL(new Blob([src], { type: 'application/javascript' }));
      _timerWorker = new Worker(url);
      _timerWorker.addEventListener('message', function (e) {
        var cb = _sleepPending.get(e.data);
        if (cb) cb();
      });
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 2000);
    } catch (e) { _timerWorker = null; }
    return _timerWorker;
  }
  function sleep(ms) {
    ms = Math.max(0, ms);
    return new Promise(function (resolve) {
      var id = ++_sleepSeq;
      var settled = false;
      var settle = function () {
        if (settled) return;
        settled = true;
        _sleepPending.delete(id);
        resolve();
      };
      var w = timerWorker();
      if (w) {
        _sleepPending.set(id, settle);
        try { w.postMessage({ id: id, ms: ms }); } catch (_) { _sleepPending.delete(id); }
      }
      setTimeout(settle, ms); // fallback; the worker normally wins (unthrottled)
    });
  }
  function preventPageFreeze() {
    try {
      if (navigator.locks && navigator.locks.request) {
        navigator.locks.request('afwd-keepalive', function () {
          return new Promise(function () {}); // never resolves -> lock held
        });
      }
    } catch (_) {}
  }

  /* ---- 1.3 AIMD congestion control + token-bucket injection limiter ---- */
  // The ceiling adapts TCP-style to real network conditions. With fan-out the
  // aggregate demand is speed x targets, so the cap starts generous and grows
  // quickly; it still collapses on flood-wait / network errors to protect the
  // single MTProto connection (and your ping).
  var rateCtl = {
    cap: WEAK_DEV ? 15 : (SLOW_NET ? 10 : 60),
    floor: 1,
    peak: 500,
    okStreak: 0
  };
  function rateUp() {
    if (++rateCtl.okStreak >= 25) {
      rateCtl.okStreak = 0;
      rateCtl.cap = Math.min(rateCtl.peak, rateCtl.cap + 5);
    }
  }
  function rateDown(factor) {
    rateCtl.okStreak = 0;
    rateCtl.cap = Math.max(rateCtl.floor, Math.round(rateCtl.cap * factor * 10) / 10);
  }

  var _bkTokens = 0;
  var _bkLast = now();
  var _bkQueue = [];
  var _bkPumping = false;
  function pumpBucket() {
    if (_bkPumping) return;
    _bkPumping = true;
    (function step() {
      var t = now();
      var burst = clamp(rateCtl.cap / 2, 5, 60);
      _bkTokens = Math.min(burst, _bkTokens + (t - _bkLast) * rateCtl.cap / 1000);
      _bkLast = t;
      while (_bkQueue.length && _bkTokens >= 1) {
        _bkTokens -= 1;
        var next = _bkQueue.shift();
        next();
      }
      if (_bkQueue.length) {
        var needMs = (1 - _bkTokens) * 1000 / Math.max(rateCtl.cap, 0.5);
        sleep(Math.max(2, needMs)).then(step);
      } else {
        _bkPumping = false;
      }
    })();
  }
  function acquireWindow() {
    return new Promise(function (resolve) {
      _bkQueue.push(resolve);
      pumpBucket();
    });
  }

  /* ---- 1.4 connection monitor + auto-reconnect ladder ---- */
  AF.conn = { state: '', ready: true, downSince: 0, lastNudgeAt: 0, lastReadyAt: now() };
  function connIsReady() { return AF.conn.ready; }
  function anyRunning() {
    for (var k in AF.state.items) { if (AF.state.items[k].running) return true; }
    return false;
  }
  function connCheck() {
    try {
      var g = AF.getGlobal();
      var s = g.connectionState || '';
      var ready = !s || /ready/i.test(String(s)); // unknown state => assume fine
      var t = now();
      if (ready !== AF.conn.ready) {
        if (ready) {
          AF.conn.lastReadyAt = t;
          AF.conn.downSince = 0;
          LOG('connection ready');
        } else {
          AF.conn.downSince = AF.conn.downSince || t;
          rateDown(0.6);
          LOG('connection not ready:', String(s));
        }
        AF.conn.ready = ready;
      }
      AF.conn.state = String(s);
      if (!ready) maybeNudge(t);
    } catch (_) {}
  }
  function maybeNudge(t) {
    if (!anyRunning()) return;
    if (t - AF.conn.lastNudgeAt < 25000) return;
    var down = (t - (AF.conn.downSince || t)) / 1000;
    var A; try { A = AF.getActions(); } catch (_) { return; }
    var act = null;
    if (down >= 75 && typeof A.initApi === 'function') act = 'initApi';
    else if (down >= 45 && typeof A.loadCurrentUser === 'function') act = 'loadCurrentUser';
    else if (down >= 20 && typeof A.sync === 'function') act = 'sync';
    if (act) {
      AF.conn.lastNudgeAt = t;
      LOG('reconnect nudge:', act, '(offline ' + Math.round(down) + 's)');
      try { A[act]({}); } catch (e) { ERR('nudge failed', act, e && e.message); }
    }
  }
  function onBrowserOnline() {
    AF.conn.lastNudgeAt = 0;
    connCheck();
    if (AF.root && !document.hidden) { flushDirty(); updateStatus(); }
  }
  function onLifecycleResume() {
    _bkLast = now();
    for (var k in AF.state.items) {
      var it = AF.state.items[k];
      if (it && it.running) it._lastTick = now();
    }
    connCheck();
  }

  /* ---- 1.5 low-power mode (weak devices / sustained jank) ---- */
  AF.lowPower = false;
  function enableLowPower(reason) {
    if (AF.lowPower) return;
    AF.lowPower = true;
    if (AF.root) AF.root.classList.add('lp');
    LOG('low-power UI mode enabled (' + reason + ') — engine precision unchanged');
  }
  var _jfLast = 0, _jfAcc = 0, _jfN = 0;
  function jankFrame(t) {
    if (!AF._jankOn) return;
    if (_jfLast) {
      _jfAcc += (t - _jfLast); _jfN++;
      if (_jfN >= 30) {
        if (_jfAcc / _jfN > 80) enableLowPower('sustained jank');
        _jfAcc = 0; _jfN = 0;
      }
    }
    _jfLast = t;
    if (AF._jankOn) requestAnimationFrame(jankFrame);
  }
  function jankMeter(on) {
    if (on && !AF._jankOn) { AF._jankOn = true; _jfLast = 0; requestAnimationFrame(jankFrame); }
    else if (!on && AF._jankOn) { AF._jankOn = false; }
  }

  /* ----------------------- 2. webpack module access ----------------------- */
  var __r__ = null;
  function grabWebpack() {
    var candidates = [
      'webpackChunkSoroushPlus',
      'webpackChunkTelegramWebA', 'webpackChunktelegram_web_a',
      'webpackChunkTelegramWeb', 'webpackChunkwebk'
    ];
    var arr = null;
    for (var i = 0; i < candidates.length; i++) {
      if (window[candidates[i]] && typeof window[candidates[i]].push === 'function') { arr = window[candidates[i]]; break; }
    }
    if (!arr) {
      for (var k in window) {
        if (k.indexOf('webpackChunk') === 0 && window[k] && typeof window[k].push === 'function') { arr = window[k]; break; }
      }
    }
    if (!arr) throw new Error('webpack chunk array not found — is the Soroush+ web app loaded?');
    var tag = '__afwd_' + now() + '_' + uid();
    arr.push([[tag], {}, function (r) { __r__ = r; }]);
    if (!__r__ || typeof __r__ !== 'function') throw new Error('webpack require capture failed (not a function)');
    if (!__r__.m || typeof __r__.m !== 'object') throw new Error('webpack require captured but .m (modules registry) missing');
    LOG('webpack runtime captured | registered modules:', Object.keys(__r__.m).length);
  }

  var _moduleExportsCache = Object.create(null);
  function moduleExports(id) {
    if (id in _moduleExportsCache) return _moduleExportsCache[id];
    var e;
    try { e = __r__(id); } catch (_) { e = undefined; }
    _moduleExportsCache[id] = e;
    return e;
  }

  /* --------------------- 3. resolve the app's core --------------------- */
  function resolveCore() {
    var container = null;
    var m = __r__.m;
    outer:
    for (var id in m) {
      if (!Object.prototype.hasOwnProperty.call(m, id)) continue;
      var e = moduleExports(id);
      if (!e || (typeof e !== 'object' && typeof e !== 'function')) continue;
      var keys;
      try { keys = Object.keys(e); } catch (_) { continue; }
      for (var i = 0; i < keys.length; i++) {
        var fn;
        try { fn = e[keys[i]]; } catch (_) { continue; }
        if (typeof fn !== 'function' || fn.length !== 0) continue;
        var res;
        try { res = fn(); } catch (_) { continue; }
        if (res &&
            typeof res.getGlobal === 'function' &&
            typeof res.setGlobal === 'function' &&
            typeof res.getActions === 'function' &&
            typeof res.addActionHandler === 'function') {
          container = res;
          break outer;
        }
      }
    }
    if (!container) throw new Error('state container (getGlobal/getActions) not found in webpack modules');

    AF.getGlobal = function () { return container.getGlobal(); };
    AF.setGlobal = function (g) { return container.setGlobal(g); };
    AF.getActions = function () { return container.getActions(); };

    var actions = AF.getActions();
    if (!actions || typeof actions.forwardMessages !== 'function') {
      throw new Error('forwardMessages action not registered');
    }
    LOG('core resolved: state container + forwardMessages action (' + Object.keys(actions).length + ' actions)');
  }

  /* ------------- 4. forward dispatch (the app's own recipe) ------------- */
  function pickTabId(g) {
    var tabs = (g && g.byTabId) || {};
    var first = null;
    for (var id in tabs) {
      if (!tabs[id]) continue;
      if (tabs[id].isMasterTab) return id;
      if (!first) first = id;
    }
    return first;
  }

  function updateTab(g, patch, tabId) {
    var tabs = g.byTabId || {};
    var cur = tabs[tabId] || {};
    var nextTab = {};
    var k;
    for (k in cur) nextTab[k] = cur[k];
    for (k in patch) nextTab[k] = patch[k];
    var nextTabs = {};
    for (k in tabs) nextTabs[k] = tabs[k];
    nextTabs[tabId] = nextTab;
    var ng = {};
    for (k in g) ng[k] = g[k];
    ng.byTabId = nextTabs;
    return ng;
  }

  AF.dispatchForward = function (fromChatId, messageIds, toChatId, opts) {
    if (!connIsReady()) return Promise.reject(new Error('Connection offline'));
    return acquireWindow().then(function () {
      if (!connIsReady()) throw new Error('Connection offline');
      var g = AF.getGlobal();
      var tabId = pickTabId(g);
      if (!tabId) throw new Error('No active tab in state');

      var byId = (g.chats && g.chats.byId) || {};
      if (!byId[fromChatId]) throw new Error('Source chat missing in state');
      if (!byId[toChatId]) throw new Error('Target chat missing in state');
      var bucket = g.messages && g.messages.byChatId ? g.messages.byChatId[fromChatId] : null;
      for (var i = 0; i < messageIds.length; i++) {
        if (!(bucket && bucket.byId && bucket.byId[messageIds[i]])) {
          throw new Error('Message ' + messageIds[i] + ' missing in state (scroll it into view first)');
        }
      }

      var slice = {
        fromChatId: fromChatId,
        messageIds: messageIds.slice(), // handler sorts in place — always hand it a copy
        toChatId: toChatId,
        noAuthors: !!(opts && opts.noAuthors),
        noCaptions: !!(opts && opts.noCaptions)
      };

      AF.setGlobal(updateTab(g, { forwardMessages: slice }, tabId));
      AF.getActions().forwardMessages({ isSilent: !!(opts && opts.isSilent), tabId: tabId });

      var gg = AF.getGlobal();
      var ts = gg.byTabId && gg.byTabId[tabId];
      var fm = ts && ts.forwardMessages;
      var cleared = !fm || !fm.messageIds || !fm.messageIds.length ||
                    String(fm.fromChatId) !== String(fromChatId) ||
                    String(fm.toChatId) !== String(toChatId);
      if (!cleared) throw new Error('Forward not accepted by app handler');
      return true;
    });
  };

  /* --------------------------- 5. state helpers --------------------------- */
  function G() { return AF.getGlobal(); }

  function getChatById(id) {
    var g = G();
    var chat = g.chats && g.chats.byId ? g.chats.byId[id] : null;
    if (!chat) return null;
    if (chat.accessHash == null && chat.type === 'chatTypePrivate') {
      var u = g.users && g.users.byId ? g.users.byId[id] : null;
      if (u && u.accessHash != null) chat.accessHash = u.accessHash;
    }
    return chat;
  }
  function getUserById(id) { var g = G(); return g.users && g.users.byId ? g.users.byId[id] : null; }
  function getMessage(chatId, msgId) {
    var g = G();
    var b = g.messages && g.messages.byChatId && g.messages.byChatId[chatId];
    return b && b.byId ? b.byId[msgId] : null;
  }
  function findMessageAnywhere(msgId) {
    var g = G();
    var byChatId = (g.messages && g.messages.byChatId) || {};
    for (var cid in byChatId) {
      var bucket = byChatId[cid];
      var m = bucket && bucket.byId ? bucket.byId[msgId] : null;
      if (m) { return { msg: m, chatId: cid }; }
    }
    return null;
  }
  function listChats() {
    var g = G();
    var byId = (g.chats && g.chats.byId) || {};
    var out = [];
    for (var id in byId) { if (byId[id]) out.push(byId[id]); }
    return out;
  }

  function chatTitle(chat) {
    if (!chat) return 'Unknown';
    if (chat.title) return chat.title;
    if (chat.type === 'chatTypePrivate') {
      var u = getUserById(chat.id);
      if (u) {
        var parts = [u.firstName, u.lastName].filter(Boolean);
        if (parts.length) return parts.join(' ');
        if (u.username) return '@' + u.username;
        if (u.phoneNumber) return '+' + u.phoneNumber;
      }
    }
    if (chat.username) return '@' + chat.username;
    return 'Chat ' + chat.id;
  }

  function chatAvailability(chat) {
    if (!chat) return { ok: false, reason: 'گفتگوی ناشناخته' };
    if (chat.isForbidden) return { ok: false, reason: 'بدون دسترسی' };
    if (chat.left) return { ok: false, reason: 'ترک‌شده' };
    if (chat.isRestricted) return { ok: false, reason: 'محدودشده' };
    var g = G();
    if (chat.type === 'chatTypePrivate') {
      var u = getUserById(chat.id);
      if (u && u.isDeleted) return { ok: false, reason: 'حساب حذف‌شده' };
      var blocked = (g.blocked && g.blocked.byId) || {};
      if (blocked[chat.id] || (u && (u.isBlocked || u.isBlockedByMe))) return { ok: false, reason: 'مسدود' };
    }
    if (chat.type === 'chatTypeChannel') {
      var canPost = chat.isCreator || chat.canPostMessages ||
        (chat.adminRights && (chat.adminRights.postMessages || chat.adminRights.broadcast));
      if (!canPost && chat.adminRights && !chat.isCreator) return { ok: false, reason: 'بدون اجازه ارسال' };
    }
    if (chat.isMuted) return { ok: false, reason: 'بی‌صدا' };
    if (chat.muteUntil && Number(chat.muteUntil) > now() / 1000) return { ok: false, reason: 'بی‌صدا' };
    var ms = chat.muteState;
    if (ms && typeof ms === 'object' && ms.until && ms.until > 0) {
      try { if (Number(ms.until) > now() / 1000) return { ok: false, reason: 'بی‌صدا' }; } catch (_) {}
    }
    return { ok: true };
  }

  /* --------------------- 6. message preview helpers --------------------- */
  function describeMessage(msg) {
    if (!msg) return { text: '', tag: null };
    var c = msg.content || {};
    var text = '';
    var tag = null;
    if (c.text && c.text.text) { text = c.text.text; }
    if (c.voice) { tag = 'Voice'; }
    else if (c.audio) { tag = 'Audio'; }
    else if (c.video && c.video.isRound) { tag = 'Video msg'; }
    else if (c.video) { tag = 'Video'; }
    else if (c.animation) { tag = 'GIF'; }
    else if (c.sticker) { tag = 'Sticker'; }
    else if (c.photo) { tag = 'Photo'; }
    else if (c.document) { tag = 'File'; }
    else if (c.poll) { tag = 'Poll'; }
    else if (c.contact) { tag = 'Contact'; }
    else if (c.location) { tag = 'Location'; }
    else if (c.webPage) { tag = 'Link'; }
    else if (c.game) { tag = 'Game'; }
    else if (c.service && c.service.type) { tag = 'Service'; text = text || c.service.type; }
    if (!text && tag) text = TAG_FA[tag] || tag;
    if (!text) text = '';
    return { text: text, tag: tag, isReply: !!(msg.replyInfo || msg.reply_to || c.reply) };
  }
  function shorten(text, n) { text = String(text || '').replace(/\s+/g, ' ').trim(); return text.length > n ? text.slice(0, n - 1) + '…' : text; }

  /* -------------------- 7. DOM: checkbox injection -------------------- */
  var injectedSet = new WeakSet();
  var scan = debounce(function () {
    try {
      if (!AF.root || document.hidden) return;
      var list = document.querySelectorAll('[data-message-id]');
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (injectedSet.has(el)) continue;
        var mid = el.getAttribute('data-message-id');
        if (!mid || !/^\d+$/.test(mid)) continue;
        injectCheckbox(el, mid);
        injectedSet.add(el);
      }
    } catch (e) { ERR('scan error', e && e.message); }
  }, 60);

  function injectCheckbox(el, mid) {
    try {
      var hint = findMessageAnywhere(mid);
      var isOwn = hint ? !!hint.msg.isOutgoing : false;
      var cb = document.createElement('div');
      cb.className = NS + '-cb' + (isOwn ? ' own' : '');
      cb.setAttribute('data-afwd-mid', mid);
      if (hint) cb.setAttribute('data-afwd-cid', String(hint.chatId));
      cb.innerHTML =
        '<input type="checkbox" class="' + NS + '-cb-in" aria-label="انتخاب پیام برای انتقال خودکار">' +
        '<span class="' + NS + '-cb-box"></span>';
      cb.title = 'انتخاب برای انتقال خودکار';
      var input = cb.querySelector('input');
      input.addEventListener('click', function (ev) { ev.stopPropagation(); ev.preventDefault(); }, { passive: false, capture: true });
      cb.addEventListener('click', function (ev) {
        ev.stopPropagation();
        ev.preventDefault();
        toggleSelectFromDom(cb, el);
      }, { passive: false, capture: false });
      cb.addEventListener('mousedown', function (ev) { ev.stopPropagation(); }, { passive: true });
      cb.addEventListener('touchstart', function (ev) { ev.stopPropagation(); }, { passive: true });
      el.appendChild(cb);
      if (hint) {
        var key = mid + '@' + hint.chatId;
        if (AF.state.items[key]) { cb.classList.add('checked'); var i2 = cb.querySelector('input'); if (i2) i2.checked = true; }
      }
    } catch (e) { ERR('injectCheckbox failed', e); }
  }

  function toggleSelectFromDom(cbEl, msgEl) {
    var mid = cbEl.getAttribute('data-afwd-mid');
    var boundCid = cbEl.getAttribute('data-afwd-cid');
    var msg = null, cid = boundCid;
    if (boundCid) msg = getMessage(boundCid, mid);
    if (!msg) {
      var found = findMessageAnywhere(mid);
      if (found) { msg = found.msg; cid = found.chatId; }
    }
    var item = cid ? AF.state.items[mid + '@' + cid] : null;
    if (item) {
      removeItem(item.id);
      cbEl.classList.remove('checked');
      var inp0 = cbEl.querySelector('input'); if (inp0) inp0.checked = false;
      return;
    }
    if (!msg) {
      ERR('message not in state yet — open the chat fully first');
      flashError('این پیام هنوز بارگذاری نشده است؛ گفتگو را اسکرول کنید تا کامل شود و دوباره تلاش کنید.');
      return;
    }
    if (!cid) { flashError('گفتگوی مبدأ یافت نشد.'); return; }
    var chat = getChatById(cid);
    if (!chat) { flashError('گفتگوی مبدأ در وضعیت برنامه پیدا نشد.'); return; }
    var desc = describeMessage(msg);
    var newItem = {
      id: uid(),
      key: mid + '@' + cid,
      mid: mid, cid: String(cid),
      _mids: [Number(mid)],          // built once — zero allocation in the hot loop
      msg: msg, fromChat: chat,
      preview: desc,
      speed: AF.state.globalSpeed,
      targets: [],
      running: false,
      progress: { done: 0, fails: 0 },
      _failStreak: 0, _lastTick: 0, _runSeq: 0, _pending: 0, _deadUntil: null,
      createdAt: now()
    };
    AF.state.items[newItem.key] = newItem;
    AF.state.order.push(newItem.id);
    cbEl.classList.add('checked');
    var i2 = cbEl.querySelector('input'); if (i2) i2.checked = true;
    if (!boundCid) cbEl.setAttribute('data-afwd-cid', String(cid));
    renderList();
    LOG('selected', newItem.key, desc.tag || desc.text);
  }

  function removeItem(itemId) {
    var found = null;
    for (var k in AF.state.items) { if (AF.state.items[k].id === itemId) { found = k; break; } }
    if (!found) return;
    var it = AF.state.items[found];
    if (it.running) stopItem(it);
    dirtyItems.delete(it);
    delete AF.state.items[found];
    var idx = AF.state.order.indexOf(itemId);
    if (idx >= 0) AF.state.order.splice(idx, 1);
    var cb = document.querySelector('.' + NS + '-cb[data-afwd-mid="' + it.mid + '"][data-afwd-cid="' + it.cid + '"]');
    if (cb) { cb.classList.remove('checked'); var inp = cb.querySelector('input'); if (inp) inp.checked = false; }
    renderList();
  }

  /* ------------------------- 8. UI: panel + popups ------------------------- */
  function buildPanel() {
    if (AF.root) return;
    var root = document.createElement('div');
    root.id = NS + '-root';
    root.className = NS + '-root' + (AF.lowPower ? ' lp' : '');
    root.setAttribute('dir', 'rtl');
    root.setAttribute('lang', 'fa');
    root.innerHTML = panelHTML();
    document.documentElement.appendChild(root);
    AF.root = root;
    bindPanel();
    renderList();
    positionDefault();
  }

  function panelHTML() {
    return '' +
  '<div class="' + NS + '-panel" role="dialog" aria-label="ابزار انتقال خودکار">' +
    '<header class="' + NS + '-head" id="' + NS + '-head">' +
      '<div class="' + NS + '-title">' +
        '<span class="' + NS + '-dot"></span>' +
        '<span>انتقال خودکار</span>' +
        '<span class="' + NS + '-count" id="' + NS + '-count">۰</span>' +
      '</div>' +
      '<div class="' + NS + '-globals">' +
        '<label class="' + NS + '-glob-speed">' +
          '<span class="' + NS + '-lbl">سرعت</span>' +
          '<input type="number" id="' + NS + '-gspeed" min="0.01" max="100" step="0.1" value="1" inputmode="decimal">' +
          '<span class="' + NS + '-unit">/ث</span>' +
        '</label>' +
        '<button class="' + NS + '-btn ' + NS + '-glob-tgt" id="' + NS + '-gtgt" type="button">مقصد سراسری</button>' +
        '<button class="' + NS + '-btn ' + NS + '-play" id="' + NS + '-gstart" type="button" title="شروع همه / توقف همه">▶</button>' +
      '</div>' +
    '</header>' +
    '<div class="' + NS + '-list" id="' + NS + '-list"></div>' +
    '<footer class="' + NS + '-foot"><span id="' + NS + '-status">در انتظار</span><span id="' + NS + '-throughput"></span></footer>' +
  '</div>';
  }

  function bindPanel() {
    var head = AF.root.querySelector('#' + NS + '-head');
    makeDraggable(head, AF.root);
    var gs = AF.root.querySelector('#' + NS + '-gspeed');
    gs.addEventListener('input', function () {
      var v = parseFloat(gs.value);
      if (!isFinite(v) || v <= 0) return;
      AF.state.globalSpeed = clamp(v, MIN_SPEED, MAX_SPEED);
      var items = AF.state.order.map(function (id) { return itemById(id); }).filter(Boolean);
      for (var i = 0; i < items.length; i++) {
        items[i].speed = AF.state.globalSpeed;
        var inp = AF.root.querySelector('[data-iid="' + items[i].id + '"] .' + NS + '-ispeed');
        if (inp) inp.value = AF.state.globalSpeed;
      }
      LOG('global speed ->', AF.state.globalSpeed, '/s (per target)');
    });
    var gt = AF.root.querySelector('#' + NS + '-gtgt');
    gt.addEventListener('click', function () { openGlobalTargetConfirm(); });
    var gstart = AF.root.querySelector('#' + NS + '-gstart');
    gstart.addEventListener('click', function () { toggleGlobalStart(); });
  }

  function makeDraggable(handle, target) {
    var dragging = false, sx = 0, sy = 0, ox = 0, oy = 0, moved = false;
    var onDown = function (e) {
      if (e.target.closest('button, input, .' + NS + '-globals, .' + NS + '-title')) return;
      dragging = true; moved = false;
      var p = pt(e);
      sx = p.x; sy = p.y;
      var r = target.getBoundingClientRect();
      ox = r.left; oy = r.top;
      e.preventDefault();
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
      document.addEventListener('touchmove', onMove, { passive: false });
      document.addEventListener('touchend', onUp);
    };
    var onMove = function (e) {
      if (!dragging) return;
      var p = pt(e);
      var dx = p.x - sx, dy = p.y - sy;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      var nx = clamp(ox + dx, 4, window.innerWidth - 60);
      var ny = clamp(oy + dy, 4, window.innerHeight - 60);
      target.style.left = nx + 'px';
      target.style.top = ny + 'px';
      target.style.right = 'auto';
      target.style.bottom = 'auto';
    };
    var onUp = function () {
      dragging = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onUp);
    };
    handle.addEventListener('mousedown', onDown);
    handle.addEventListener('touchstart', onDown, { passive: false });
  }
  function pt(e) {
    if (e.touches && e.touches[0]) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    if (e.changedTouches && e.changedTouches[0]) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
    return { x: e.clientX, y: e.clientY };
  }

  function positionDefault() {
    AF.root.style.top = '16px';
    AF.root.style.right = '16px';
    AF.root.style.left = 'auto';
    AF.root.style.bottom = 'auto';
  }

  /* ------------------------------ 9. list render ------------------------------ */
  function itemById(id) {
    for (var k in AF.state.items) { if (AF.state.items[k].id === id) return AF.state.items[k]; }
    return null;
  }

  function progressText(it) {
    var p = it.progress;
    var s = p.done ? faNum(p.done) + ' فرستاده' : '';
    if (p.fails) s += (s ? ' · ' : '') + faNum(p.fails) + ' خطا';
    if (it.running && !s) s = 'در حال ارسال…';
    return s;
  }

  var dirtyItems = new Set();
  var flushQueued = false;
  function markDirty(it) {
    dirtyItems.add(it);
    if (!flushQueued && AF.root) {
      flushQueued = true;
      if (AF.lowPower || document.hidden) setTimeout(flushDirty, 1000);
      else requestAnimationFrame(flushDirty);
    }
  }
  function flushDirty() {
    flushQueued = false;
    if (document.hidden || !AF.root) return;
    try {
      dirtyItems.forEach(function (it) {
        var row = AF.root.querySelector('[data-iid="' + it.id + '"]');
        if (!row) return;
        var prog = row.querySelector('.' + NS + '-item-prog');
        if (!prog) return;
        var txt = progressText(it);
        if (prog.textContent !== txt) prog.textContent = txt;
      });
    } catch (_) {}
    dirtyItems.clear();
  }

  var renderListQueued = false;
  function renderList() {
    if (renderListQueued) return;
    renderListQueued = true;
    requestAnimationFrame(function () { renderListQueued = false; renderListNow(); });
  }
  function renderListNow() {
    if (!AF.root) return;
    var list = AF.root.querySelector('#' + NS + '-list');
    if (!list) return;
    var order = AF.state.order;
    var items = order.map(itemById).filter(Boolean);
    var cnt = AF.root.querySelector('#' + NS + '-count');
    if (cnt) { var c = faNum(items.length); if (cnt.textContent !== c) cnt.textContent = c; }
    var html = '';
    for (var i = 0; i < items.length; i++) html += renderItem(items[i]);
    if (!items.length) {
      html = '<div class="' + NS + '-empty">' +
        '<div class="' + NS + '-empty-ic">∞</div>' +
        '<div>برای افزودن پیام، تیک کنار آن را بزنید.</div>' +
        '<div class="' + NS + '-empty-sub">هر پیام به‌طور هم‌زمان به همه مقصدهایش با سرعت انتخابی (برای هر مقصد) ارسال می‌شود — حتی در پس‌زمینه و اینترنت ضعیف.</div>' +
      '</div>';
    }
    list.innerHTML = html;
    bindItemEvents();
  }

  function renderItem(it) {
    var p = it.preview;
    var tagHTML = p.tag ? '<span class="' + NS + '-tag ' + NS + '-tag-' + p.tag.toLowerCase().replace(/[^a-z]/g, '') + '">' + esc(TAG_FA[p.tag] || p.tag) + '</span>' : '';
    var replyHTML = p.isReply ? '<span class="' + NS + '-tag ' + NS + '-tag-reply">' + TAG_FA.Reply + '</span>' : '';
    var preview = esc(shorten(p.text || (p.tag ? (TAG_FA[p.tag] || p.tag) : ''), 46));
    var runCls = it.running ? ' running' : ((it.progress.done || it.progress.fails) ? ' done' : '');
    return '' +
    '<div class="' + NS + '-item' + runCls + '" data-iid="' + it.id + '">' +
      '<div class="' + NS + '-item-main">' +
        '<div class="' + NS + '-item-prev">' + tagHTML + replyHTML + '<span class="' + NS + '-item-txt">' + preview + '</span></div>' +
        '<div class="' + NS + '-item-meta">' +
          '<span class="' + NS + '-item-src" title="گفتگوی مبدأ">' + esc(shorten(chatTitle(it.fromChat), 22)) + '</span>' +
          '<span class="' + NS + '-item-prog">' + esc(progressText(it)) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="' + NS + '-item-ctrl">' +
        '<label class="' + NS + '-ispeed-wrap">' +
          '<input class="' + NS + '-ispeed" type="number" min="0.01" max="100" step="0.1" value="' + it.speed + '" inputmode="decimal">' +
          '<span>/ث</span>' +
        '</label>' +
        '<button class="' + NS + '-btn ' + NS + '-itgt" data-iid="' + it.id + '" type="button" title="گفتگوهای مقصد">' +
          '<span>' + faNum(it.targets.length) + ' مقصد</span>' +
        '</button>' +
        '<button class="' + NS + '-btn ' + NS + '-iplay ' + runCls + '" data-iid="' + it.id + '" type="button" title="شروع/توقف این پیام">' + (it.running ? '■' : '▶') + '</button>' +
        '<button class="' + NS + '-btn ' + NS + '-idel" data-iid="' + it.id + '" type="button" title="حذف">×</button>' +
      '</div>' +
    '</div>';
  }

  function bindItemEvents() {
    var list = AF.root.querySelector('#' + NS + '-list');
    list.querySelectorAll('.' + NS + '-ispeed').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var id = closest(inp, '.' + NS + '-item').getAttribute('data-iid');
        var it = itemById(id);
        var v = parseFloat(inp.value);
        if (it && isFinite(v) && v > 0) it.speed = clamp(v, MIN_SPEED, MAX_SPEED);
      });
      inp.addEventListener('click', function (e) { e.stopPropagation(); });
    });
    list.querySelectorAll('.' + NS + '-itgt').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = btn.getAttribute('data-iid');
        openItemTargetPicker(itemById(id));
      });
    });
    list.querySelectorAll('.' + NS + '-iplay').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = btn.getAttribute('data-iid');
        var it = itemById(id);
        if (!it) return;
        if (it.running) stopItem(it); else tryStartItem(it);
      });
    });
    list.querySelectorAll('.' + NS + '-idel').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = btn.getAttribute('data-iid');
        removeItem(id);
      });
    });
  }

  function closest(el, sel) { return el.closest ? el.closest(sel) : null; }

  /* --------------------------- 10. chat picker popup --------------------------- */
  var pickerState = { open: false, selected: {}, onAccept: null, onDismiss: null, host: null, searchStr: '' };

  function openChatPicker(opts) {
    closeChatPicker(true);
    pickerState.open = true;
    pickerState.selected = {};
    pickerState.searchStr = '';
    if (opts.preselect) {
      for (var pi = 0; pi < opts.preselect.length; pi++) pickerState.selected[String(opts.preselect[pi])] = true;
    }
    pickerState.onAccept = opts.onAccept;
    pickerState.onDismiss = opts.onDismiss;
    pickerState.title = opts.title || 'انتخاب گفتگوهای مقصد';
    pickerState.contextLabel = opts.contextLabel || '';

    var host = document.createElement('div');
    host.className = NS + '-picker-host';
    host.setAttribute('dir', 'rtl');
    host.setAttribute('lang', 'fa');
    host.innerHTML = pickerHTML();
    document.documentElement.appendChild(host);
    pickerState.host = host;

    host.querySelector('.' + NS + '-pk-accept').addEventListener('click', function () {
      var ids = Object.keys(pickerState.selected).filter(function (k) { return pickerState.selected[k]; });
      pickerState.open = false;
      var cb = pickerState.onAccept; pickerState.onAccept = null;
      closeChatPicker(false);
      if (cb) cb(ids);
    });
    host.querySelector('.' + NS + '-pk-cancel').addEventListener('click', function () {
      pickerState.open = false;
      var cb = pickerState.onDismiss; pickerState.onDismiss = null;
      closeChatPicker(false);
      if (cb) cb();
    });
    var search = host.querySelector('.' + NS + '-pk-search');
    search.addEventListener('input', function () { pickerState.searchStr = search.value.toLowerCase(); renderChatList(); });
    search.focus();

    renderChatList();
    host.addEventListener('mousedown', function (e) {
      if (e.target === host) { var cb = pickerState.onDismiss; pickerState.open = false; closeChatPicker(false); if (cb) cb(); }
    });
  }
  function pickerHTML() {
    return '' +
    '<div class="' + NS + '-picker">' +
      '<div class="' + NS + '-pk-head">' +
        '<button class="' + NS + '-pk-cancel ' + NS + '-btn" type="button">✕</button>' +
        '<div class="' + NS + '-pk-title">' + esc(pickerState.title) + '</div>' +
        '<button class="' + NS + '-pk-accept ' + NS + '-btn primary" type="button">تأیید</button>' +
      '</div>' +
      (pickerState.contextLabel ? '<div class="' + NS + '-pk-ctx">' + esc(pickerState.contextLabel) + '</div>' : '') +
      '<div class="' + NS + '-pk-search-wrap">' +
        '<input class="' + NS + '-pk-search" type="search" placeholder="جستجوی گفتگو…" inputmode="search">' +
      '</div>' +
      '<div class="' + NS + '-pk-list" id="' + NS + '-pklist"></div>' +
    '</div>';
  }
  var renderChatListQueued = false;
  function renderChatList() {
    if (renderChatListQueued) return;
    renderChatListQueued = true;
    requestAnimationFrame(function () { renderChatListQueued = false; renderChatListNow(); });
  }
  function renderChatListNow() {
    if (!pickerState.host) return;
    var box = pickerState.host.querySelector('#' + NS + '-pklist');
    var chats = listChats();
    chats.sort(function (a, b) {
      var aa = chatAvailability(a).ok ? 0 : 1;
      var bb = chatAvailability(b).ok ? 0 : 1;
      if (aa !== bb) return aa - bb;
      return chatTitle(a).localeCompare(chatTitle(b), 'fa');
    });
    var q = pickerState.searchStr;
    if (q) chats = chats.filter(function (c) { return chatTitle(c).toLowerCase().indexOf(q) >= 0; });
    var html = '';
    var shown = 0;
    for (var i = 0; i < chats.length && shown < PICKER_ROWS; i++) {
      var c = chats[i];
      var av = chatAvailability(c);
      var title = chatTitle(c);
      var id = String(c.id);
      var checked = pickerState.selected[id] ? ' checked' : '';
      var lock = av.ok ? '' : ' locked';
      var typeLabel = chatTypeLabel(c);
      html += '' +
        '<label class="' + NS + '-pk-row' + lock + '"' + (av.ok ? '' : ' aria-disabled="true"') + ' data-cid="' + esc(id) + '">' +
          '<input type="checkbox" class="' + NS + '-pk-in"' + (av.ok ? '' : ' disabled') + checked + '>' +
          '<span class="' + NS + '-pk-avatar">' + esc((title || '؟').slice(0, 1).toUpperCase()) + '</span>' +
          '<span class="' + NS + '-pk-info">' +
            '<span class="' + NS + '-pk-name">' + esc(shorten(title, 40)) + '</span>' +
            '<span class="' + NS + '-pk-type">' + typeLabel + (av.ok ? '' : ' · ' + esc(av.reason)) + '</span>' +
          '</span>' +
        '</label>';
      shown++;
    }
    if (!shown) html = '<div class="' + NS + '-pk-empty">گفتگویی یافت نشد.</div>';
    box.innerHTML = html;
    box.querySelectorAll('.' + NS + '-pk-row').forEach(function (row) {
      var inp = row.querySelector('input');
      if (!inp || inp.disabled) return;
      inp.addEventListener('click', function (e) { e.stopPropagation(); });
      inp.addEventListener('change', function () {
        var cid = row.getAttribute('data-cid');
        pickerState.selected[cid] = inp.checked;
      });
      row.addEventListener('click', function (e) {
        if (e.target === inp) return;
        if (inp.disabled) return;
        inp.checked = !inp.checked;
        var cid = row.getAttribute('data-cid');
        pickerState.selected[cid] = inp.checked;
      });
    });
  }
  function closeChatPicker(calling) {
    if (pickerState.host) { pickerState.host.remove(); pickerState.host = null; }
    if (!calling) pickerState.open = false;
  }
  function chatTypeLabel(c) {
    if (!c) return '';
    if (c.type === 'chatTypePrivate') return 'خصوصی';
    if (c.type === 'chatTypeBasicGroup') return 'گروه';
    if (c.type === 'chatTypeSupergroup') return 'ابرگروه';
    if (c.type === 'chatTypeChannel') return 'کانال';
    return 'گفتگو';
  }

  function openItemTargetPicker(it) {
    if (!it) return;
    openChatPicker({
      title: 'مقاصد این پیام',
      contextLabel: shorten(it.preview.text || (it.preview.tag ? (TAG_FA[it.preview.tag] || it.preview.tag) : 'پیام'), 40),
      preselect: it.targets,
      onAccept: function (ids) {
        it.targets = ids.map(String);
        renderList();
      }
    });
  }

  /* ----------------------- 11. global target confirm dialog ----------------------- */
  function openGlobalTargetConfirm() {
    var host = document.createElement('div');
    host.className = NS + '-dlg-host';
    host.setAttribute('dir', 'rtl');
    host.setAttribute('lang', 'fa');
    host.innerHTML =
      '<div class="' + NS + '-dlg">' +
        '<div class="' + NS + '-dlg-title">تنظیم مقصد سراسری؟</div>' +
        '<div class="' + NS + '-dlg-body">با انتخاب مقصد سراسری، همان مقصد برای همه پیام‌ها تنظیم می‌شود و فهرست مقاصد جداگانه آن‌ها برای همیشه پاک می‌شود. این کار بازگشت‌پذیر نیست. آیا ادامه می‌دهید؟</div>' +
        '<div class="' + NS + '-dlg-actions">' +
          '<button class="' + NS + '-btn" type="button" data-act="cancel">انصراف</button>' +
          '<button class="' + NS + '-btn primary" type="button" data-act="ok">بله، ادامه بده</button>' +
        '</div>' +
      '</div>';
    document.documentElement.appendChild(host);
    host.querySelector('[data-act="cancel"]').addEventListener('click', function () { host.remove(); });
    host.querySelector('[data-act="ok"]').addEventListener('click', function () {
      host.remove();
      openChatPicker({
        title: 'مقصد سراسری — همه پیام‌ها',
        contextLabel: 'با تأیید، مقاصد همه پیام‌ها بازنویسی می‌شود',
        onAccept: function (ids) {
          var ids2 = ids.map(String);
          for (var k in AF.state.items) {
            AF.state.items[k].targets = ids2.slice();
          }
          renderList();
          flashOk('مقصد سراسری برای ' + faNum(Object.keys(AF.state.items).length) + ' پیام اعمال شد.');
        },
        onDismiss: function () { /* individual targets unchanged */ }
      });
    });
    host.addEventListener('mousedown', function (e) { if (e.target === host) host.remove(); });
  }

  /* ------------------------------ 12. flash popups ------------------------------ */
  function flashError(msg) { flash(msg, 'err'); }
  function flashOk(msg) { flash(msg, 'ok'); }
  function flash(msg, kind) {
    var el = document.createElement('div');
    el.className = NS + '-flash ' + (kind || '');
    el.setAttribute('dir', 'rtl');
    el.setAttribute('lang', 'fa');
    el.textContent = msg;
    document.documentElement.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    setTimeout(function () { el.classList.remove('show'); setTimeout(function () { el.remove(); }, 320); }, 2600);
  }

  /* ------------------- 13. precision-rate engine (FAN-OUT) ------------------- */
  function tryStartItem(it) {
    if (!it.targets.length) { flashError('لطفاً مقصد این پیام را انتخاب کنید.'); return false; }
    if (!(it.speed > 0)) { flashError('سرعت باید بزرگ‌تر از صفر باشد.'); return false; }
    if (it.running) return true;
    it.running = true;
    it.progress = { done: 0, fails: 0 };
    it._failStreak = 0;
    it._pending = 0;
    it._deadUntil = null;
    it._stop = false;
    it._lastTick = now();
    it._runSeq = (it._runSeq || 0) + 1;
    runItem(it, it._runSeq).catch(function (e) {
      ERR('engine crash on item', it.id, e && e.message);
    });
    jankMeter(true);
    renderList();
    updateStatus();
    return true;
  }
  function stopItem(it) {
    it._stop = true;
    it._runSeq = (it._runSeq || 0) + 1;
    it.running = false;
    renderList();
    updateStatus();
  }

  function toggleGlobalStart() {
    var items = AF.state.order.map(itemById).filter(Boolean);
    var anyRun = items.some(function (i) { return i.running; });
    if (anyRun) {
      for (var i = 0; i < items.length; i++) if (items[i].running) stopItem(items[i]);
      jankMeter(false);
      flashOk('همه موارد متوقف شد.');
    } else {
      var bad = items.filter(function (it) { return !it.targets.length || !(it.speed > 0); });
      if (bad.length) { flashError('لطفاً مقصد و سرعت همه پیام‌ها را مشخص کنید.'); return; }
      if (!items.length) { flashError('هنوز پیامی انتخاب نشده است.'); return; }
      for (var j = 0; j < items.length; j++) tryStartItem(items[j]);
    }
  }

  async function watchedSleep(it, ms) {
    var end = now() + ms;
    while (now() < end) {
      if (it._stop) return;
      it._lastTick = now();
      await sleep(Math.min(2000, end - now()));
    }
    it._lastTick = now();
  }

  async function waitOnline(it) {
    while (!it._stop && !connIsReady()) {
      it._lastTick = now();
      await sleep(600);
    }
    it._lastTick = now();
  }

  // PER-TARGET STREAM. Each target gets its own independent async loop for a
  // single tick's dispatch: send, handle success/failure, retry on transient
  // errors — without ever blocking the other targets. A hard-failing target is
  // put on a cooldown so it doesn't waste requests while the rest keep flowing.
  async function sendOne(it, tid, runSeq) {
    function alive() { return !it._stop && it._runSeq === runSeq; }
    while (alive()) {
      var toChat;
      try { toChat = getChatById(tid); } catch (_) { toChat = null; }
      if (!toChat) { it.progress.fails++; markDirty(it); return; }
      it._pending = (it._pending || 0) + 1;
      try {
        await AF.dispatchForward(it.cid, it._mids, tid, { isSilent: false });
        if (!alive()) return;
        it.progress.done++;
        it._failStreak = 0;
        if (it._deadUntil) delete it._deadUntil[tid];
        rateUp();
        if (it.progress.done % 25 === 0) LOG('fwd', it.key, '->', chatTitle(toChat), '(#' + it.progress.done + ')');
        it._lastTick = now();
        markDirty(it);
        return; // success — this target's work for this tick is done
      } catch (e) {
        if (!alive()) return;
        it.progress.fails++;
        it._failStreak = (it._failStreak || 0) + 1;
        var handled = handleForwardError(e, it);
        if (handled.stop) { ERR('stopping item', it.id, e && e.message); it._stop = true; markDirty(it); return; }
        if (handled.retry) {
          if ((it._failStreak || 0) >= 10) {
            it._failStreak = 0;
            LOG('10+ consecutive failures — cooling off 30s');
            await watchedSleep(it, 30000);
          } else {
            await watchedSleep(it, handled.wait || 1500);
          }
          continue; // retry this same target (others are unaffected)
        }
        // hard failure: cooldown this target, don't spam it
        if (!it._deadUntil) it._deadUntil = {};
        it._deadUntil[tid] = now() + HARD_FAIL_COOLDOWN;
        ERR('forward failed to', chatTitle(toChat), e && e.message);
        it._lastTick = now();
        markDirty(it);
        return;
      } finally {
        it._pending--;
      }
    }
  }

  // PRECISION FAN-OUT SCHEDULER — the heart of the tool.
  // Each item owns an independent monotonic schedule: nextAt advances by
  // exactly 1000/speed per tick. On EVERY tick it fans out to ALL targets
  // simultaneously (each via its own sendOne stream), so every target receives
  // EXACTLY the configured speed and all targets fire in the same tick.
  async function runItem(it, runSeq) {
    var nextAt = now();
    function alive() { return !it._stop && it._runSeq === runSeq; }
    try {
      while (alive()) {
        var targets = it.targets;
        if (!targets || !targets.length) {
          await watchedSleep(it, 400);
          nextAt = now();
          continue;
        }
        var interval = 1000 / clamp(it.speed || 1, MIN_SPEED, MAX_SPEED);

        // Connection gate: never inject while offline; resume burst-free.
        if (!connIsReady()) {
          await waitOnline(it);
          if (!alive()) break;
          nextAt = now();
        }

        var d = nextAt - now();
        if (d > 0) await sleep(d);
        if (!alive()) break;

        // drift-free advance + stall recovery (no burst catch-up)
        nextAt += interval;
        if (now() - nextAt > interval * 3) nextAt = now() + interval;

        // in-flight bound (fan-out aware): allow ~3 ticks' worth of fan-outs
        var cap = Math.max(MAX_PENDING_PER_ITEM, targets.length * 3);
        while (alive() && (it._pending || 0) >= cap) {
          it._lastTick = now();
          await sleep(40);
        }
        if (!alive()) break;

        // FAN-OUT: launch a dispatch to EVERY target for this tick, in parallel.
        var tnow = now();
        for (var ti = 0; ti < targets.length; ti++) {
          var tid = targets[ti];
          // skip targets still in hard-fail cooldown
          if (it._deadUntil && it._deadUntil[tid] && it._deadUntil[tid] > tnow) continue;
          sendOne(it, tid, runSeq).catch(function (e) { ERR('sendOne crash', e && e.message); });
        }
        it._lastTick = now();
        markDirty(it);
      }
    } catch (e) {
      ERR('runItem unexpected error', e && e.message);
    } finally {
      if (it._runSeq === runSeq) {
        it.running = false;
        it._pending = 0;
        renderList();
        updateStatus();
      }
    }
  }

  function handleForwardError(e, it) {
    var msg = (e && (e.message || e.errorMessage || (e.error && e.error.message))) || String(e);
    msg = String(msg);
    if (/connection offline/i.test(msg)) return { stop: false, retry: true, wait: 800 };
    if (/missing in state|not accepted|no active tab/i.test(msg)) return { stop: false, retry: false };
    var m = msg.match(/FLOOD_WAIT_(\d+)/i) || msg.match(/A wait of (\d+) seconds/i);
    if (m) {
      var secs = clamp(parseInt(m[1], 10) || 1, 1, 300);
      rateDown(0.5);
      LOG('FLOOD_WAIT', secs, 's — backing off; capacity now', rateCtl.cap, '/s');
      return { stop: false, retry: true, wait: (secs + 1) * 1000 };
    }
    if (/USER_BANNED_IN_CHANNEL|CHAT_WRITE_FORBIDDEN|USER_IS_BLOCKED|CHAT_RESTRICTED|PEER_FLOOD|SLOWMODE_WAIT|FORWARD_NOT_ALLOWED|MESSAGE_AUTHOR_REQUIRED/i.test(msg)) {
      return { stop: false, retry: false };
    }
    if (/NETWORK|CONNECTION|TIMEOUT|ETIMEDOUT|fetch|ECONN/i.test(msg)) {
      rateDown(0.7);
      return { stop: false, retry: true, wait: 2000 };
    }
    return { stop: false, retry: false };
  }

  /* ------------------------------ status footer ------------------------------ */
  var _lastStatus = '', _lastTp = '', _lastSym = '';
  var _emaRate = 0, _stLastSent = 0, _stLastT = now();
  function updateStatus() {
    if (document.hidden || !AF.root) return;
    try {
      var el = AF.root.querySelector('#' + NS + '-status');
      var tp = AF.root.querySelector('#' + NS + '-throughput');
      if (!el) return;
      var items = AF.state.order.map(itemById).filter(Boolean);
      var running = 0, totalSent = 0, totalFails = 0;
      for (var i = 0; i < items.length; i++) {
        if (items[i].running) running++;
        totalSent += items[i].progress.done;
        totalFails += items[i].progress.fails;
      }
      var t = now();
      var dt = (t - _stLastT) / 1000;
      if (dt > 0.3) {
        var inst = (totalSent - _stLastSent) / dt;
        _emaRate = _emaRate ? _emaRate * 0.7 + inst * 0.3 : inst;
        _stLastSent = totalSent;
        _stLastT = t;
      }
      var connTxt = '';
      if (!AF.conn.ready) {
        var off = Math.round((t - (AF.conn.downSince || t)) / 1000);
        connTxt = ' · اتصال: قطع (' + faNum(off) + 'ث)';
      } else if (running) {
        connTxt = ' · اتصال: آماده';
      }
      var st = (running ? (faNum(running) + ' در حال ارسال') : 'در انتظار') + connTxt;
      var parts = [];
      if (totalSent) parts.push(faNum(totalSent) + ' فرستاده');
      if (running && _emaRate > 0.05) parts.push('نرخ ' + faNum(_emaRate.toFixed(1)) + '/ث');
      if (running) parts.push('ظرفیت ' + faNum(rateCtl.cap) + '/ث');
      if (totalFails) parts.push(faNum(totalFails) + ' خطا');
      var tpt = parts.join(' · ');
      if (st !== _lastStatus) { el.textContent = st; _lastStatus = st; }
      if (tp && tpt !== _lastTp) { tp.textContent = tpt; _lastTp = tpt; }
      var gstart = AF.root.querySelector('#' + NS + '-gstart');
      if (gstart) {
        var sym = running ? '■' : '▶';
        if (sym !== _lastSym) { gstart.textContent = sym; _lastSym = sym; }
        gstart.classList.toggle('running', running > 0);
      }
    } catch (_) {}
  }

  function startWatchdog() {
    if (AF._watchdog) return;
    AF._watchdog = setInterval(function () {
      try {
        var items = AF.state.order.map(itemById).filter(Boolean);
        for (var i = 0; i < items.length; i++) {
          var it = items[i];
          if (!it.running) continue;
          var interval = 1000 / clamp(it.speed || 1, MIN_SPEED, MAX_SPEED);
          var maxGap = Math.max(5000, interval * 8);
          if (now() - (it._lastTick || 0) > maxGap) {
            ERR('watchdog: reviving stalled engine for', it.key);
            it._runSeq = (it._runSeq || 0) + 1;
            it._lastTick = now();
            runItem(it, it._runSeq).catch(function (e) { ERR('watchdog restart failed', e && e.message); });
          }
        }
      } catch (_) {}
    }, 4000);
  }

  function onVisibility() {
    if (!document.hidden && AF.root) {
      flushDirty();
      updateStatus();
      scan();
    }
  }

  /* --------------------------- 14. styles (injected CSS) --------------------------- */
  function injectStyles() {
    if (document.getElementById(NS + '-css')) return;
    var st = document.createElement('style');
    st.id = NS + '-css';
    st.textContent = CSS();
    document.head.appendChild(st);
  }

  function CSS() {
    return '' +
    '.' + NS + '-root{position:fixed;top:16px;right:16px;z-index:2147483600;pointer-events:none;direction:rtl;transform:translateZ(0);font-family:"Vazirmatn","IRANSansX","IRANSans",-apple-system,BlinkMacSystemFont,"Segoe UI",Tahoma,Roboto,Helvetica,Arial,sans-serif}' +
    '.' + NS + '-panel{pointer-events:auto;width:min(380px,92vw);max-height:min(70vh,640px);display:flex;flex-direction:column;background:linear-gradient(168deg,rgba(30,33,42,.985) 0%,rgba(20,22,29,.985) 55%,rgba(13,15,21,.99) 100%);color:#e7eaf0;border:1px solid rgba(255,255,255,.09);border-radius:16px;box-shadow:0 24px 80px -16px rgba(0,0,0,.65),0 4px 16px -4px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.06);overflow:hidden;contain:layout paint style}' +
    '.' + NS + '-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;cursor:move;user-select:none;-webkit-user-select:none;background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,0));border-bottom:1px solid rgba(255,255,255,.07);touch-action:none}' +
    '.' + NS + '-title{display:flex;align-items:center;gap:8px;font-weight:700;font-size:13px;letter-spacing:.2px}' +
    '.' + NS + '-dot{width:8px;height:8px;border-radius:50%;background:linear-gradient(135deg,#06b6d4,#22d3ee);box-shadow:0 0 10px #06b6d4aa}' +
    '.' + NS + '-count{background:rgba(255,255,255,.12);border-radius:999px;padding:1px 8px;font-size:11px;font-weight:700;color:#fff}' +
    '.' + NS + '-globals{display:flex;align-items:center;gap:6px;flex-wrap:wrap}' +
    '.' + NS + '-glob-speed{display:flex;align-items:center;gap:3px;background:rgba(255,255,255,.08);border-radius:8px;padding:3px 6px}' +
    '.' + NS + '-lbl{font-size:10px;color:#9aa3b2;letter-spacing:.5px}' +
    '.' + NS + '-glob-speed input{width:46px;background:transparent;border:none;color:#fff;font-size:12px;font-weight:700;outline:none;direction:ltr;text-align:center}' +
    '.' + NS + '-unit{font-size:10px;color:#9aa3b2}' +
    '.' + NS + '-btn{appearance:none;-webkit-appearance:none;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#e7eaf0;border-radius:8px;padding:5px 10px;font-size:11px;font-weight:600;cursor:pointer;line-height:1;transition:background .12s,transform .08s,box-shadow .12s;white-space:nowrap;font-family:inherit}' +
    '.' + NS + '-btn:hover{background:rgba(255,255,255,.14)}' +
    '.' + NS + '-btn:active{transform:scale(.96)}' +
    '.' + NS + '-btn.primary{background:linear-gradient(135deg,#06b6d4,#0891b2);border-color:rgba(255,255,255,.2);color:#fff;box-shadow:0 4px 14px -4px #06b6d4aa}' +
    '.' + NS + '-btn.primary:hover{filter:brightness(1.08)}' +
    '.' + NS + '-play{min-width:32px;font-size:13px}' +
    '.' + NS + '-play.running{background:linear-gradient(135deg,#ef4444,#dc2626);border-color:rgba(255,255,255,.2)}' +
    '.' + NS + '-list{flex:1;overflow-y:auto;overflow-x:hidden;padding:6px;display:flex;flex-direction:column;gap:6px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.2) transparent;-webkit-overflow-scrolling:touch}' +
    '.' + NS + '-list::-webkit-scrollbar{width:6px}' +
    '.' + NS + '-list::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:3px}' +
    '.' + NS + '-empty{text-align:center;color:#7a8294;font-size:12px;padding:28px 16px;line-height:1.7}' +
    '.' + NS + '-empty-ic{font-size:28px;margin-bottom:8px;opacity:.5}' +
    '.' + NS + '-empty-sub{font-size:11px;opacity:.7;margin-top:4px}' +
    '.' + NS + '-item{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.06);border-radius:10px;padding:8px;transition:border-color .12s,background .12s}' +
    '.' + NS + '-item.running{border-color:#06b6d466;background:rgba(6,182,212,.08)}' +
    '.' + NS + '-item.done{opacity:.78;border-color:rgba(34,197,94,.35)}' +
    '.' + NS + '-item-main{display:flex;flex-direction:column;gap:2px;margin-bottom:6px}' +
    '.' + NS + '-item-prev{display:flex;align-items:center;gap:5px;font-size:12px;min-width:0}' +
    '.' + NS + '-item-txt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0}' +
    '.' + NS + '-tag{font-size:9px;font-weight:700;letter-spacing:.4px;padding:1px 5px;border-radius:4px;background:rgba(255,255,255,.12);color:#cfd6e2;flex-shrink:0}' +
    '.' + NS + '-tag-reply{background:rgba(168,85,247,.25);color:#d8b4fe}' +
    '.' + NS + '-tag-voice{background:rgba(34,197,94,.25);color:#86efac}' +
    '.' + NS + '-tag-video{background:rgba(59,130,246,.25);color:#93c5fd}' +
    '.' + NS + '-tag-videomsg{background:rgba(59,130,246,.25);color:#93c5fd}' +
    '.' + NS + '-tag-photo{background:rgba(234,179,8,.25);color:#fde68a}' +
    '.' + NS + '-tag-file{background:rgba(148,163,184,.25);color:#cbd5e1}' +
    '.' + NS + '-tag-audio{background:rgba(236,72,153,.25);color:#f9a8d4}' +
    '.' + NS + '-tag-gif{background:rgba(20,184,166,.25);color:#5eead4}' +
    '.' + NS + '-tag-sticker{background:rgba(168,85,247,.25);color:#d8b4fe}' +
    '.' + NS + '-item-meta{display:flex;justify-content:space-between;font-size:10px;color:#7a8294}' +
    '.' + NS + '-item-prog{color:#06b6d4;font-weight:700}' +
    '.' + NS + '-item-ctrl{display:flex;align-items:center;gap:5px;flex-wrap:wrap}' +
    '.' + NS + '-ispeed-wrap{display:flex;align-items:center;gap:2px;background:rgba(255,255,255,.07);border-radius:7px;padding:3px 5px}' +
    '.' + NS + '-ispeed{width:38px;background:transparent;border:none;color:#fff;font-size:11px;font-weight:700;outline:none;direction:ltr;text-align:center}' +
    '.' + NS + '-ispeed-wrap span{font-size:9px;color:#9aa3b2}' +
    '.' + NS + '-itgt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;text-align:center}' +
    '.' + NS + '-iplay{min-width:30px;font-size:11px}' +
    '.' + NS + '-iplay.running{background:linear-gradient(135deg,#ef4444,#dc2626);color:#fff}' +
    '.' + NS + '-idel{min-width:26px;color:#f87171}' +
    '.' + NS + '-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 12px;font-size:10px;color:#9aa3b2;border-top:1px solid rgba(255,255,255,.07);background:rgba(0,0,0,.2);flex-wrap:wrap}' +
    '.' + NS + '-cb{position:absolute;top:6px;right:auto;left:6px;z-index:5;width:22px;height:22px;display:flex;align-items:center;justify-content:center;pointer-events:auto;cursor:pointer}' +
    '.' + NS + '-cb.own{left:auto;right:6px}' +
    '.' + NS + '-cb input{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}' +
    '.' + NS + '-cb-box{width:18px;height:18px;border-radius:5px;border:2px solid rgba(255,255,255,.5);background:rgba(10,12,16,.55);display:flex;align-items:center;justify-content:center;transition:background .12s,border-color .12s,transform .08s}' +
    '.' + NS + '-cb:hover .' + NS + '-cb-box{border-color:#06b6d4;transform:scale(1.08)}' +
    '.' + NS + '-cb.checked .' + NS + '-cb-box{background:linear-gradient(135deg,#06b6d4,#0891b2);border-color:#06b6d4}' +
    '.' + NS + '-cb.checked .' + NS + '-cb-box::after{content:"✓";color:#fff;font-size:12px;font-weight:900;line-height:1}' +
    '.' + NS + '-picker-host{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:rgba(4,6,10,.62);pointer-events:auto;direction:rtl;font-family:"Vazirmatn","IRANSansX","IRANSans",-apple-system,BlinkMacSystemFont,"Segoe UI",Tahoma,Roboto,Helvetica,Arial,sans-serif;animation:' + NS + '-fade .15s ease}' +
    '.' + NS + '-picker{width:min(440px,94vw);max-height:min(80vh,640px);display:flex;flex-direction:column;background:linear-gradient(168deg,rgba(30,33,42,.99) 0%,rgba(18,20,27,.99) 100%);border:1px solid rgba(255,255,255,.1);border-radius:16px;overflow:hidden;box-shadow:0 30px 90px -20px rgba(0,0,0,.7);color:#e7eaf0;font-family:inherit;transform:translateZ(0)}' +
    '.' + NS + '-pk-head{display:flex;align-items:center;gap:8px;padding:12px;border-bottom:1px solid rgba(255,255,255,.07)}' +
    '.' + NS + '-pk-title{flex:1;font-weight:700;font-size:14px;text-align:center}' +
    '.' + NS + '-pk-ctx{padding:8px 14px;font-size:11px;color:#9aa3b2;background:rgba(255,255,255,.03);border-bottom:1px solid rgba(255,255,255,.05)}' +
    '.' + NS + '-pk-search-wrap{padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.07)}' +
    '.' + NS + '-pk-search{width:100%;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:8px 10px;color:#fff;font-size:13px;outline:none;font-family:inherit}' +
    '.' + NS + '-pk-search:focus{border-color:#06b6d4}' +
    '.' + NS + '-pk-list{flex:1;overflow-y:auto;padding:4px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.2) transparent;-webkit-overflow-scrolling:touch}' +
    '.' + NS + '-pk-list::-webkit-scrollbar{width:6px}' +
    '.' + NS + '-pk-list::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:3px}' +
    '.' + NS + '-pk-row{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:10px;cursor:pointer;transition:background .1s;content-visibility:auto;contain-intrinsic-size:54px}' +
    '.' + NS + '-pk-row:hover{background:rgba(255,255,255,.06)}' +
    '.' + NS + '-pk-row.locked{opacity:.42;cursor:not-allowed;filter:grayscale(.6)}' +
    '.' + NS + '-pk-in{width:18px;height:18px;accent-color:#06b6d4;flex-shrink:0}' +
    '.' + NS + '-pk-avatar{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#06b6d4,#0891b2);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;flex-shrink:0}' +
    '.' + NS + '-pk-info{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}' +
    '.' + NS + '-pk-name{font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.' + NS + '-pk-type{font-size:10px;color:#7a8294}' +
    '.' + NS + '-pk-empty{text-align:center;padding:30px;color:#7a8294;font-size:12px}' +
    '.' + NS + '-dlg-host{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:rgba(4,6,10,.66);pointer-events:auto;direction:rtl;font-family:"Vazirmatn","IRANSansX","IRANSans",-apple-system,BlinkMacSystemFont,"Segoe UI",Tahoma,Roboto,Helvetica,Arial,sans-serif;animation:' + NS + '-fade .15s ease}' +
    '.' + NS + '-dlg{width:min(400px,92vw);background:linear-gradient(168deg,rgba(30,33,42,.99) 0%,rgba(18,20,27,.99) 100%);border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:18px;color:#e7eaf0;box-shadow:0 30px 90px -20px rgba(0,0,0,.7);transform:translateZ(0)}' +
    '.' + NS + '-dlg-title{font-weight:700;font-size:15px;margin-bottom:10px}' +
    '.' + NS + '-dlg-body{font-size:12.5px;line-height:1.8;color:#b4bcc9;margin-bottom:16px}' +
    '.' + NS + '-dlg-actions{display:flex;justify-content:flex-end;gap:8px}' +
    '.' + NS + '-flash{position:fixed;left:50%;bottom:24px;transform:translateX(-50%) translateY(20px);z-index:2147483647;background:rgba(20,23,30,.98);color:#fff;border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:11px 18px;font-size:13px;font-weight:600;box-shadow:0 12px 40px -8px rgba(0,0,0,.5);opacity:0;transition:transform .3s,opacity .3s;pointer-events:none;max-width:90vw;text-align:center;direction:rtl;font-family:"Vazirmatn","IRANSansX","IRANSans",-apple-system,BlinkMacSystemFont,"Segoe UI",Tahoma,Roboto,Helvetica,Arial,sans-serif}' +
    '.' + NS + '-flash.show{transform:translateX(-50%) translateY(0);opacity:1}' +
    '.' + NS + '-flash.err{border-color:#ef444488;background:linear-gradient(135deg,rgba(60,20,24,.98),rgba(40,14,18,.98))}' +
    '.' + NS + '-flash.ok{border-color:#22c55e88;background:linear-gradient(135deg,rgba(16,42,28,.98),rgba(12,32,22,.98))}' +
    '@keyframes ' + NS + '-fade{from{opacity:0}to{opacity:1}}' +
    '.' + NS + '-root.lp .' + NS + '-item,.' + NS + '-root.lp .' + NS + '-btn,.' + NS + '-root.lp .' + NS + '-cb-box,.' + NS + '-root.lp .' + NS + '-pk-row{transition:none}' +
    '.' + NS + '-root.lp .' + NS + '-panel{box-shadow:0 8px 30px -12px rgba(0,0,0,.6)}' +
    '.' + NS + '-root.lp .' + NS + '-cb:hover .' + NS + '-cb-box{transform:none}' +
    '@media (max-width:640px){' +
      '.' + NS + '-root{top:10px;right:10px}' +
      '.' + NS + '-panel{width:min(94vw,360px);max-height:60vh}' +
      '.' + NS + '-globals{gap:4px}' +
      '.' + NS + '-btn{padding:5px 7px;font-size:10px}' +
      '.' + NS + '-item-ctrl{gap:4px}' +
      '.' + NS + '-ispeed-wrap{padding:2px 4px}' +
      '.' + NS + '-ispeed{width:34px}' +
      '.' + NS + '-cb{width:26px;height:26px}' +
      '.' + NS + '-cb-box{width:20px;height:20px}' +
    '}' +
    '@media (prefers-reduced-motion:reduce){.' + NS + '-btn,.' + NS + '-cb-box{transition:none}}';
  }

  /* ------------------------------ 15. observer + boot ------------------------------ */
  function setupObserver() {
    if (AF.observer) return;
    AF.observer = new MutationObserver(debounce(function () { scan(); }, 80));
    AF.observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('scroll', scan, { capture: true, passive: true });
    window.addEventListener('resize', scan, { passive: true });
    scan();
    AF._sweepTimer = setInterval(scan, (WEAK_DEV || SLOW_NET) ? 2500 : 1200);
  }

  function boot() {
    try {
      AF.state = {
        items: Object.create(null),
        order: [],
        globalSpeed: 1,
        globalTargets: []
      };
      if (WEAK_DEV || SLOW_NET) enableLowPower(WEAK_DEV ? 'weak device: ' + CORES + ' cores/' + DEV_MEM + 'GB' : 'slow network: ' + NET_HINT);
      grabWebpack();
      resolveCore();
      timerWorker();
      preventPageFreeze();
      document.addEventListener('visibilitychange', onVisibility);
      window.addEventListener('online', onBrowserOnline);
      document.addEventListener('resume', onLifecycleResume);
      injectStyles();
      buildPanel();
      setupObserver();
      startWatchdog();
      connCheck();
      AF._connTimer = setInterval(connCheck, 2000);
      AF._statusTimer = setInterval(updateStatus, AF.lowPower ? 2000 : 800);
      LOG('ready | fan-out precision mode | speed is PER-TARGET | capacity', rateCtl.cap, '/s |',
          AF.lowPower ? 'low-power UI' : 'full UI', '| cores:', CORES, 'mem:', DEV_MEM + 'GB', 'net:', NET_HINT || 'n/a');
      flashOk('انتقال خودکار آماده است؛ پیام‌ها را انتخاب کنید.');
    } catch (e) {
      ERR('boot failed:', e && e.message, e);
      flashError('انتقال خودکار راه‌اندازی نشد: ' + (e && e.message || e) + ' — برنامه باید باز و وارد شده باشد؛ سپس دوباره تزریق کنید.');
    }
  }

  /* ------------------------------ 16. teardown ------------------------------ */
  AF.destroy = function () {
    try {
      if (AF.observer) { AF.observer.disconnect(); AF.observer = null; }
      if (AF._sweepTimer) { clearInterval(AF._sweepTimer); AF._sweepTimer = null; }
      if (AF._statusTimer) { clearInterval(AF._statusTimer); AF._statusTimer = null; }
      if (AF._watchdog) { clearInterval(AF._watchdog); AF._watchdog = null; }
      if (AF._connTimer) { clearInterval(AF._connTimer); AF._connTimer = null; }
      AF._jankOn = false;
      for (var k in AF.state.items) {
        var it = AF.state.items[k];
        if (it) { it._stop = true; it._runSeq = (it._runSeq || 0) + 1; }
      }
      dirtyItems.clear();
      _bkQueue.length = 0;
      _bkPumping = false;
      if (_timerWorker) { try { _timerWorker.terminate(); } catch (_) {} _timerWorker = null; }
      _sleepPending.clear();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onBrowserOnline);
      document.removeEventListener('resume', onLifecycleResume);
      var cbs = document.querySelectorAll('.' + NS + '-cb');
      for (var i = 0; i < cbs.length; i++) cbs[i].remove();
      if (AF.root) { AF.root.remove(); AF.root = null; }
      var css = document.getElementById(NS + '-css'); if (css) css.remove();
      closeChatPicker(true);
      document.querySelectorAll('.' + NS + '-dlg-host,.' + NS + '-flash').forEach(function (e) { e.remove(); });
      window.removeEventListener('scroll', scan, true);
      LOG('destroyed.');
    } catch (e) { ERR('destroy error', e); }
  };

  // tiny console API for power-users
  AF.api = {
    selectAllVisible: function () {
      var cbs = document.querySelectorAll('.' + NS + '-cb');
      cbs.forEach(function (c) { if (!c.classList.contains('checked')) c.click(); });
    },
    clearAll: function () { var keys = Object.keys(AF.state.items); for (var i = 0; i < keys.length; i++) removeItem(AF.state.items[keys[i]].id); },
    startAll: toggleGlobalStart,
    stopAll: function () { var items = AF.state.order.map(itemById).filter(Boolean); for (var i = 0; i < items.length; i++) if (items[i].running) stopItem(items[i]); },
    forwardOne: function (key, toChatId) {
      var it = AF.state.items[key];
      if (!it) { ERR('unknown item key', key); return; }
      AF.dispatchForward(it.cid, it._mids, String(toChatId), {}).then(
        function () { LOG('forwardOne OK'); },
        function (e) { ERR('forwardOne failed', e && e.message); }
      );
    },
    getDiagnostics: function () {
      return {
        capacityPerSec: rateCtl.cap,
        connection: AF.conn.state || '(unknown)',
        connectionReady: AF.conn.ready,
        offlineSeconds: AF.conn.ready ? 0 : Math.round((now() - (AF.conn.downSince || now())) / 1000),
        emaRatePerSec: Math.round(_emaRate * 100) / 100,
        lowPowerUI: AF.lowPower,
        device: CORES + ' cores / ' + DEV_MEM + 'GB / ' + (NET_HINT || 'n/a')
      };
    },
    getState: function () { return AF.state; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();