/*
  官方LINE小幫手：把「批次上標籤」「批次發訊息」「批次發成績」三個小工具放在同一個視窗。
  用法：在 chat.line.biz 按書籤列的「官方LINE小幫手」。
  三個工具的程式本身沒有改，build_install_page.py 會把它們包進下面的 __TOOLS__ 位置，
  只把「放到網頁上」那一行改成「放進分頁」。
  注意：本檔案只能用 區塊註解，不要用雙斜線註解（做成書籤時會壞掉）。
*/
(function () {
  'use strict';

  /* 版本編號：每次改完要更新之前，先把這裡加一（例如 1.2 → 1.3），日期也改成今天，
     再執行 build_install_page.py，先 publish.py test 給管理者試用，確認沒問題才 publish.py release，
     並在「更新紀錄.txt」寫一行改了什麼。 */
  var VERSION = '1.75', VERSION_DATE = '2026/12/25';

  var SHELL_ID = 'olh-shell-2026';
  var botId = location.pathname.split('/')[1] || '';

  var old = document.getElementById(SHELL_ID);
  if (old) {
    var sameBot = old.getAttribute('data-bot') === botId, sameVer = old.getAttribute('data-ver') === VERSION;
    if (sameBot && sameVer) {
      old.style.display = old.style.display === 'none' ? 'flex' : 'none';
      return;
    }
    /* 換了帳號（舊視窗裡的資料是上一個帳號的），或換了新版書籤：要重開 */
    if (!confirm(!sameBot ? 'LINE 帳號已經換了。\n要用新帳號重新開啟小幫手嗎？（剛才視窗裡的內容會清掉）'
      : '畫面上開著的是舊版（v' + old.getAttribute('data-ver') + '），要換成新版 v' + VERSION + ' 嗎？（剛才視窗裡的內容會清掉）')) return;
    if (window.__olhUnload) window.removeEventListener('beforeunload', window.__olhUnload);
    old.parentNode.removeChild(old);
  }

  if (location.hostname !== 'chat.line.biz' || !/^U[0-9a-f]{32}$/.test(botId)) {
    alert('請先打開 LINE 官方帳號的聊天後台（chat.line.biz），並選好要用的帳號，再按一次。');
    return;
  }

  /* 舊的單獨書籤視窗還開著的話，會和小幫手打架，請先重新整理 */
  if (['lt-panel-2026', 'lg-panel-2026', 'lm-panel-2026'].some(function (id) { return document.getElementById(id); })) {
    alert('這個頁面上還開著舊的小工具視窗。\n請先按 F5 重新整理頁面，再按「官方LINE小幫手」。');
    return;
  }

  var TABS = [
    { key: 'tag', name: '批次上標籤', color: '#ef6c00' },
    { key: 'msg', name: '批次發訊息', color: '#6a1b9a' },
    { key: 'grade', name: '批次發成績', color: '#1565c0' },
    { key: 'leave', name: '請假總表', color: '#2e7d32' }   /* 2026/10/21 管理者說可以上正式版（要只放測試版就加 testOnly: true） */
    /* 回覆小幫手：2026/10/19 管理者說先不要放，要用時把下面這行和 build_install_page.py 的 assist 那行打開
    , { key: 'assist', name: '回覆小幫手', color: '#00897b' } */
  ];
  TABS = TABS.filter(function (t) { return !t.testOnly || window.__olhTest; });

  var S = '#' + SHELL_ID;
  var css = '' +
    S + '{position:fixed;top:12px;right:12px;width:560px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);z-index:2147483000;display:flex;flex-direction:column;background:#fff;color:#222;border:1px solid #cfd8dc;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.28);font:14px/1.5 "Microsoft JhengHei","PingFang TC",sans-serif;overflow:hidden;resize:both;min-width:360px;min-height:180px}' +
    S + ' .olh-set{flex:none;display:none;background:#e8f5e9;border-bottom:1px solid #c8e6c9;padding:5px 12px;align-items:center;gap:6px;flex-wrap:wrap;font-size:13px}' +
    S + '.olh-set-on .olh-set{display:flex}' +
    S + ' .olh-sbtn{padding:1px 9px;border:1px solid #06c755;background:#fff;color:#06a046;border-radius:6px;cursor:pointer;font-size:13px;line-height:1.5}' +
    S + ' .olh-sbtn:hover{background:#f1fbf4}' +
    S + ' .olh-zv{min-width:40px;text-align:center;font-weight:bold;font-size:13px}' +
    S + ' .olh-set-h{flex-basis:100%;font-size:12px;color:#555}' +
    S + ' .olh-head{flex:none;background:#06c755;color:#fff;padding:5px 8px 5px 12px;display:flex;align-items:center;gap:6px;cursor:move;user-select:none}' +
    S + ' .olh-title{flex:1;min-width:0}' +
    S + ' .olh-title b{display:block;font-size:15px;line-height:1.3}' +
    S + ' .olh-ver{font-size:12px;font-weight:normal;background:rgba(255,255,255,.25);border-radius:8px;padding:1px 7px;margin-left:4px;vertical-align:2px}' +
    S + ' .olh-title span{display:block;font-size:12px;opacity:.92}' +
    S + ' .olh-hbtn{flex:none;cursor:pointer;background:rgba(255,255,255,.18);border:none;color:#fff;font-size:16px;line-height:1;width:26px;height:26px;border-radius:6px}' +
    S + ' .olh-hbtn:hover{background:rgba(255,255,255,.35)}' +
    S + ' .olh-acct{flex:none;background:#fff8e1;border-bottom:2px solid #ffca28;padding:8px 14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}' +
    S + ' .olh-acct-l{font-size:15px;color:#555}' +
    S + ' .olh-acct-n{font-size:22px;font-weight:bold;color:#b71c1c;background:#fff;border:2px solid #ffca28;border-radius:8px;padding:0 12px;line-height:1.5}' +
    S + ' .olh-acct-h{font-size:12px;color:#777;flex-basis:100%}' +
    S + '.olh-min .olh-acct-h{display:none}' +
    /* 三個工具各自的「目前帳號」小框，改由上面這一條統一顯示 */
    S + ' .lt-box:has(.lt-bot),' + S + ' .lg-box:has(.lg-bot){display:none!important}' +
    S + ' .olh-tabs{flex:none;display:flex;gap:6px;padding:8px 10px 0;background:#f5f7f8;border-bottom:1px solid #dfe5e8}' +
    S + ' .olh-tabs button{flex:1;padding:8px 6px;border:1px solid #dfe5e8;border-bottom:none;background:#fff;color:#555;border-radius:8px 8px 0 0;font-size:15px;cursor:pointer;margin-bottom:-1px}' +
    S + ' .olh-tabs button.on{color:#fff;font-weight:bold}' +
    S + ' .olh-main{flex:1;min-height:0;overflow:auto}' +
    /* 請假總表：視窗自動變大（表格看得比較清楚）；換回其他分頁就恢復原本大小 */
    S + '.olh-wide{width:min(1000px,calc(100vw - 24px))!important;height:calc(100vh - 24px)!important}' +
    S + '.olh-min .olh-tabs,' + S + '.olh-min .olh-main,' + S + '.olh-min .olh-set{display:none!important}' +
    S + '.olh-min{width:320px!important;height:auto!important;min-height:0;resize:none}' +
    /* 三個工具原本是各自浮在畫面上的視窗，放進分頁後改成普通區塊，並藏起它們自己的標題列 */
    S + ' #lt-panel-2026,' + S + ' #lg-panel-2026,' + S + ' #lm-panel-2026,' + S + ' #la-panel-2026{position:static!important;width:auto!important;max-width:none!important;max-height:none!important;overflow:visible!important;border:none!important;border-radius:0!important;box-shadow:none!important;z-index:auto!important}' +
    S + ' .lt-head,' + S + ' .lg-head{display:none!important}' +
    /* 最上面的「上次沒發完的工作」橫幅、發送紀錄總表 */
    S + ' .olh-pend{flex:none;background:#ffebee;border-bottom:3px solid #e53935;padding:8px 14px;color:#b71c1c}' +
    S + ' .olh-pend b.t{font-size:16px}' +
    S + ' .olh-pend .row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px;background:#fff;border:1px solid #ef9a9a;border-radius:8px;padding:6px 8px;color:#222}' +
    S + ' .olh-pbtn{padding:5px 12px;border-radius:6px;border:1px solid #c62828;background:#c62828;color:#fff;font-size:14px;font-weight:bold;cursor:pointer}' +
    S + ' .olh-pbtn.sec{background:#fff;color:#c62828;font-weight:normal}' +
    S + ' .olh-logview{flex:none;max-height:55%;overflow:auto;border-bottom:2px solid #06c755;background:#fff;padding:8px 10px}' +
    S + ' .olh-logview table{border-collapse:collapse;font-size:12px;width:100%}' +
    S + ' .olh-logview th,' + S + ' .olh-logview td{border:1px solid #ddd;padding:3px 5px;white-space:nowrap}' +
    S + ' .olh-logview th{background:#f5f7f8}' +
    S + ' .olh-set input.olh-in{padding:3px 6px;border:1px solid #ccc;border-radius:6px;font-size:14px}' +
    S + '.olh-min .olh-pend .row,' + S + '.olh-min .olh-logview{display:none!important}';

  var shell = document.createElement('div');
  shell.id = SHELL_ID;
  shell.setAttribute('data-bot', botId);
  shell.setAttribute('data-ver', VERSION);
  shell.innerHTML = '<style>' + css + '</style>' +
    '<div class="olh-head" title="按住這裡可以拖動視窗">' +
    '<div class="olh-title"><b>官方LINE小幫手 <small class="olh-ver" title="版本日期 ' + VERSION_DATE + '">v' + VERSION + '</small>' +
    (window.__olhTest ? ' <small class="olh-ver" style="background:#d32f2f">測試版</small>' : '') + '</b><span>鼎盛文教事業（高群、金頭腦資優、空中美語）</span></div>' +
    '<button class="olh-hbtn olh-set-btn" title="顯示設定：字的大小、視窗大小">⚙</button>' +
    '<button class="olh-hbtn olh-min-btn" title="縮小／放大">－</button>' +
    '<button class="olh-hbtn olh-close" title="關閉">×</button></div>' +
    '<div class="olh-set"><b>縮放比例</b><button class="olh-sbtn olh-zdn" title="縮小">－</button><span class="olh-zv">100%</span>' +
    '<button class="olh-sbtn olh-zup" title="放大">＋</button><button class="olh-sbtn olh-reset">恢復預設</button>' +
    '<button class="olh-sbtn olh-logbtn">📋 發送紀錄總表</button>' +
    '<button class="olh-sbtn olh-schbtn">📅 預約清單</button>' +
    '<span class="olh-set-h">視窗大小：拖視窗<b>右下角</b>的斜線調整。設定會記在這台電腦。</span></div>' +
    '<div class="olh-logview" style="display:none"></div>' +
    '<div class="olh-pend" style="display:none"></div>' +
    '<div class="olh-acct"><span class="olh-acct-l">目前帳號</span><span class="olh-acct-n">讀取中…</span>' +
    '<span class="olh-acct-h">帳號不對？先到 LINE 後台左上角切換帳號，再按一次書籤。</span></div>' +
    '<div class="olh-tabs">' + TABS.map(function (t) { return '<button data-k="' + t.key + '">' + t.name + '</button>'; }).join('') + '</div>' +
    '<div class="olh-main">' + TABS.map(function (t) { return '<div class="olh-slot" data-k="' + t.key + '" style="display:none"></div>'; }).join('') + '</div>';
  document.body.appendChild(shell);

  var q = function (s) { return shell.querySelector(s); };
  var slot = function (k) { return shell.querySelector('.olh-slot[data-k="' + k + '"]'); };
  var TAB_KEY = 'olh-tab', POS_KEY = 'olh-pos';
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }

  /* ========== 目前帳號 ========== */
  fetch('/api/v1/bots/' + botId + '?noFilter=true', { headers: { 'Accept': 'application/json' }, credentials: 'same-origin' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (b) { botName = b.name || botId; q('.olh-acct-n').textContent = botName; })
    .catch(function () { q('.olh-acct-n').textContent = '（讀不到帳號名稱）'; });

  /* ========== 分頁 ========== */
  function showTab(k) {
    TABS.forEach(function (t) {
      var b = q('.olh-tabs button[data-k="' + t.key + '"]'), on = t.key === k;
      b.classList.toggle('on', on);
      b.style.background = on ? t.color : '#fff';
      b.style.borderColor = on ? t.color : '#dfe5e8';
      slot(t.key).style.display = on ? '' : 'none';
    });
    q('.olh-main').scrollTop = 0;
    save(TAB_KEY, k);
    shell.classList.toggle('olh-wide', k === 'leave');
    if (k === 'leave' && shell.style.left) { var wr = shell.getBoundingClientRect(); if (wr.right > window.innerWidth - 12) { shell.style.left = Math.max(12, window.innerWidth - wr.width - 12) + 'px'; } if (wr.top + wr.height > window.innerHeight) shell.style.top = '12px'; }
  }
  shell.querySelectorAll('.olh-tabs button').forEach(function (b) { b.onclick = function () { showTab(this.getAttribute('data-k')); }; });

  /* ========== 拖動視窗（按住綠色標題列） ========== */
  function clamp(x, y) {
    var w = shell.offsetWidth, vw = window.innerWidth, vh = window.innerHeight;
    return [Math.min(Math.max(x, 60 - w), vw - 60), Math.min(Math.max(y, 0), vh - 40)];
  }
  function place(x, y) {
    var p = clamp(x, y);
    shell.style.left = p[0] + 'px'; shell.style.top = p[1] + 'px'; shell.style.right = 'auto';
    return p;
  }
  var saved = (load(POS_KEY) || '').split(',');
  if (saved.length === 2 && !isNaN(+saved[0]) && !isNaN(+saved[1])) place(+saved[0], +saved[1]);

  q('.olh-head').addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || e.target.closest('button')) return;
    var r = shell.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, head = this;
    head.setPointerCapture(e.pointerId);
    function move(ev) { place(ev.clientX - dx, ev.clientY - dy); }
    function up(ev) {
      head.releasePointerCapture(ev.pointerId);
      head.removeEventListener('pointermove', move); head.removeEventListener('pointerup', up);
      var nr = shell.getBoundingClientRect();
      save(POS_KEY, Math.round(nr.left) + ',' + Math.round(nr.top));
    }
    head.addEventListener('pointermove', move); head.addEventListener('pointerup', up);
    e.preventDefault();
  });
  window.addEventListener('resize', function () {
    if (shell.style.left) { var r = shell.getBoundingClientRect(); place(r.left, r.top); }
  });

  /* ========== 顯示設定：縮放比例、視窗大小（記在這台電腦） ========== */
  /* 預設 90%（2026/10/19 管理者說 100% 有點太大）；換了記錄名稱，所以大家會先回到新的預設 */
  /* 畫面上寫的 100% 實際是 BASE（2026/10/19 管理者說介面占比太大，100% 要比以前小）；換了記錄名稱，大家會回到新的 100% */
  var BASE = 0.86, ZOOMS = [0.8, 0.85, 0.9, 0.95, 1, 1.1, 1.25, 1.4], ZOOM_KEY = 'olh-zoom3', SIZE_KEY = 'olh-size2', ZOOM_DEFAULT = 1;
  var zoom = parseFloat(load(ZOOM_KEY)) || ZOOM_DEFAULT;
  function applyZoom() {
    /* 標題列不縮放，下面的內容才縮放，拖動位置才不會跑掉 */
    ['.olh-set', '.olh-logview', '.olh-pend', '.olh-acct', '.olh-tabs', '.olh-main'].forEach(function (s) { q(s).style.zoom = zoom * BASE; });
    q('.olh-zv').textContent = Math.round(zoom * 100) + '%';
    q('.olh-zdn').disabled = zoom <= ZOOMS[0]; q('.olh-zup').disabled = zoom >= ZOOMS[ZOOMS.length - 1];
    save(ZOOM_KEY, String(zoom));
  }
  function stepZoom(d) {
    var i = 0; ZOOMS.forEach(function (z, k) { if (Math.abs(z - zoom) < Math.abs(ZOOMS[i] - zoom)) i = k; });
    zoom = ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, i + d))]; applyZoom();
  }
  q('.olh-zdn').onclick = function () { stepZoom(-1); };
  q('.olh-zup').onclick = function () { stepZoom(1); };
  q('.olh-set-btn').onclick = function () { shell.classList.toggle('olh-set-on'); };
  q('.olh-reset').onclick = function () {
    zoom = ZOOM_DEFAULT; applyZoom();
    shell.style.width = ''; shell.style.height = '';
    try { localStorage.removeItem(SIZE_KEY); } catch (e) { }
  };
  applyZoom();
  var size = (load(SIZE_KEY) || '').split(',');
  if (size.length === 2 && /px$/.test(size[0]) && /px$/.test(size[1])) { shell.style.width = size[0]; shell.style.height = size[1]; }
  /* 拖右下角改大小時，瀏覽器會在視窗上寫 width/height；有寫才記起來 */
  if (window.ResizeObserver) new ResizeObserver(function () {
    if (!shell.classList.contains('olh-min') && shell.style.width && shell.style.height) save(SIZE_KEY, shell.style.width + ',' + shell.style.height);
  }).observe(shell);

  /* ========== 縮小、關閉 ========== */
  q('.olh-min-btn').onclick = function () {
    var min = shell.classList.toggle('olh-min');
    this.textContent = min ? '□' : '－';
    if (shell.style.left) { var r = shell.getBoundingClientRect(); place(r.left, r.top); }
  };

  /* 還在發送或上標籤：畫面上有看得到的「停止」按鈕 */
  function working() {
    return Array.prototype.some.call(shell.querySelectorAll('.lg-stop, .p-stop'), function (b) { return b.style.display !== 'none'; });
  }
  q('.olh-close').onclick = function () {
    var msg = '正在使用官方LINE小幫手，確定要關掉嗎？\n（關掉後再按一次書籤，可以回到剛才的畫面）';
    if (working()) msg = '⚠ 目前還在發送／上標籤中！\n關掉視窗「不會」停止，若要停止請先按「停止」。\n\n' + msg;
    if (confirm(msg)) shell.style.display = 'none';
  };

  /* 視窗開著時，關掉分頁、重新整理或離開網頁前，瀏覽器會先問一次（提示文字由瀏覽器決定） */
  window.__olhUnload = function (e) {
    if (!document.getElementById(SHELL_ID) || shell.style.display === 'none') return;
    e.preventDefault(); e.returnValue = '正在使用官方LINE小幫手，確定要離開嗎？';
    return e.returnValue;
  };
  window.addEventListener('beforeunload', window.__olhUnload);

  /* ========== 發送紀錄總表、待補發（三個工具共用：window.OLH） ==========
     總表：每個任務一列（只有則數，不存家長或學生資料），存在這台電腦；有設定「總表同步網址」就同步到 Google 試算表。
     待補發：沒發出去的訊息內容（含照片）只存在這台電腦的瀏覽器（IndexedDB），關掉分頁、換帳號、重開電腦都還在。 */
  var LOG_KEY = 'olh-log', PC_KEY = 'olh-pc', SHEET_KEY = 'olh-sheet', HOUR_KEY = 'olh-hour-' + botId, SCHED_KEY = 'olh-sched-' + botId;
  var csrfCache = null;
  function csrfH() {
    return (csrfCache ? Promise.resolve(csrfCache) : fetch('/api/v1/csrfToken', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (c) { csrfCache = c; return c; }))
      .then(function (c) { var h = { 'Content-Type': 'application/json', 'Accept': 'application/json' }; h[c.headerName] = c.token; return h; });
  }
  /* Google 試算表接收網址（總表同步_設定教學.txt 的 A-5）；建好試算表後填在這裡，所有電腦就會在背景自動同步 */
  var SHEET_URL = 'https://script.google.com/macros/s/AKfycbzrYiZFGw4ptwJOoc0rHM9WB4j-zYmkzg8hHuM3ceQsw_jqdEmAulMZhZz31Qo3jbHK/exec';
  var botName = '';
  function jget(k, d) { try { return JSON.parse(load(k)) || d; } catch (e) { return d; } }
  function jset(k, v) { save(k, JSON.stringify(v)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function nowParts() { var d = new Date(); return { date: d.getFullYear() + '/' + pad2(d.getMonth() + 1) + '/' + pad2(d.getDate()), time: pad2(d.getHours()) + ':' + pad2(d.getMinutes()) }; }
  function uid() { return window.crypto && crypto.randomUUID ? crypto.randomUUID() : 't' + Date.now() + Math.random().toString(16).slice(2); }
  function escH(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function idb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open('olh-db', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('pending', { keyPath: 'id' }); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
    });
  }
  function idbDo(mode, fn) {
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction('pending', mode), req = fn(tx.objectStore('pending'));
        tx.oncomplete = function () { res(req ? req.result : undefined); }; tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  var OLH = window.OLH = {
    botId: botId,
    HOUR_LIMIT: 200,
    botName: function () { return botName; },
    /* 這台電腦的代號：第一次自動產生（例如 電腦-7F3K），總表的「主機」欄用 */
    pc: function () {
      var v = load(PC_KEY);
      if (!v) { v = '電腦-' + Math.random().toString(36).slice(2, 6).toUpperCase(); save(PC_KEY, v); }
      return v;
    },
    /* 這台電腦 1 小時內發過幾個不同的聊天室（防呆提醒用；其他電腦發的算不到） */
    hourCount: function () {
      var now = Date.now(), m = jget(HOUR_KEY, {}), n = 0, k;
      for (k in m) { if (now - m[k] < 3600000) n++; else delete m[k]; }
      jset(HOUR_KEY, m); return n;
    },
    noteSent: function (chatId) { var m = jget(HOUR_KEY, {}); m[chatId] = Date.now(); jset(HOUR_KEY, m); },
    newTask: function (type, name, total) {
      var p = nowParts();
      return { id: uid(), pc: OLH.pc() || '（未設定）', bot: botName, type: type, name: name, total: total,
        ok: 0, notOk: 0, resendOk: 0, fail: 0, date: p.date, time: p.time, status: '進行中' };
    },
    /* 新增或更新總表的一列（同一個任務 id 會更新同一列） */
    saveTask: function (t) {
      var p = nowParts(), log = jget(LOG_KEY, []), i;
      t.updated = p.date + ' ' + p.time; t.synced = false;
      for (i = 0; i < log.length && log[i].id !== t.id; i++);
      log[i] = JSON.parse(JSON.stringify(t));
      jset(LOG_KEY, log.slice(-500)); OLH.sync();
      if (q('.olh-logview').style.display !== 'none' && q('.olh-logview').getAttribute('data-k') !== 'sch') renderLog();
    },
    log: function () { return jget(LOG_KEY, []); },
    /* 背景同步到 Google 試算表（網址寫在程式最上面的 SHEET_URL；還沒設定就只存在這台電腦），畫面上不顯示 */
    sync: function () {
      var url = SHEET_URL || load(SHEET_KEY);
      if (!url) return;
      jget(LOG_KEY, []).filter(function (t) { return !t.synced; }).forEach(function (t) {
        fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(t) }).then(function () {
          var l2 = jget(LOG_KEY, []);
          l2.forEach(function (x) { if (x.id === t.id && x.updated === t.updated) x.synced = true; });
          jset(LOG_KEY, l2);
        }).catch(function () { });
      });
    },
    savePending: function (p) { p.bot = botId; p.botName = botName; return idbDo('readwrite', function (st) { return st.put(p); }).then(refreshPending); },
    removePending: function (id) { return idbDo('readwrite', function (st) { return st['delete'](id); }).then(refreshPending); },
    listPending: function () { return idbDo('readonly', function (st) { return st.getAll(); }).then(function (r) { return r || []; }); },
    resumers: {},
    showTab: function (k) { showTab(k); },
    /* 預約發送（v1.25 從封存搬回來，2026/12/17）：先只在測試版打開；管理者說可以上正式版，就把 sched 改成 true */
    features: { sched: true },   /* 預約發送：2026/12/17 管理者說「發布預約」，正式版也開 */
    /* ===== 預約發送（用 LINE 後台本身的「預約訊息」：LINE 伺服器準時送出，電腦關著也會送） =====
       限制：只能文字；時間要對齊 10 分鐘；最多 120 天後；每個聊天室同時只能有 1 則預約。 */
    SCHED_STEP: 600000, SCHED_MAX_DAYS: 120,
    schedList: function (chatId) {
      return fetch('/api/v1/bots/' + botId + '/chats/' + chatId + '/messages/scheduled', { credentials: 'same-origin', headers: { 'Accept': 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error('讀取預約失敗 ' + r.status); return r.json(); }).then(function (j) { return j.list || []; });
    },
    schedCreate: function (chatId, text, at) {
      return csrfH().then(function (h) {
        return fetch('/api/v1/bots/' + botId + '/chats/' + chatId + '/messages/scheduled', { method: 'POST', credentials: 'same-origin', headers: h,
          body: JSON.stringify({ message: { type: 'textV2', text: String(text).replace(/\{/g, '{{').replace(/\}/g, '}}') }, scheduledAt: at }) });
      }).then(function (r) { return r.text().then(function (t) { var j = {}; try { j = JSON.parse(t); } catch (e) { } return { status: r.status, id: j.scheduledMessageId || '', code: j.code || '' }; }); });
    },
    schedDelete: function (chatId, id) {
      return csrfH().then(function (h) {
        return fetch('/api/v1/bots/' + botId + '/chats/' + chatId + '/messages/scheduled/' + id, { method: 'DELETE', credentials: 'same-origin', headers: h });
      }).then(function (r) { return r.status; });
    },
    /* 這台電腦建立的預約批次（存在這台電腦，📅 預約清單 看得到、可以整批取消） */
    schedSave: function (batch) { var l = jget(SCHED_KEY, []).filter(function (b) { return b.id !== batch.id; }); l.push(batch); jset(SCHED_KEY, l.slice(-200)); },
    schedBatches: function () { return jget(SCHED_KEY, []); },
    fmtAt: function (at) { var d = new Date(at); return (d.getMonth() + 1) + '/' + d.getDate() + '(' + '日一二三四五六'.charAt(d.getDay()) + ') ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); },
    /* 建立一批預約（發訊息、發成績共用；2026/12/17 補強，可以一次預約 80～100 則）：
       每則間隔 3 秒（跟立即發送一樣）、有進度條和停止按鈕；LINE 說太快（429）就等 15、30、60 秒再試；
       還是被擋就把剩下的保留，最後出現「重新預約沒成功的」按鈕（同一個時間、記在同一筆紀錄）。
       o = { jobs:[{it,c}], at, type, name, out, prog, stillThere(job)→Promise<bool>, setBusy(bool), extra }
       內部用 o.all（整批）、o.task、o.batch 接著補預約。 */
    schedRun: async function (o) {
      var O = OLH, at = o.at, jobs = o.jobs, WAITS = [15000, 30000, 60000, 120000, 180000], GAP = 3000, stop = false, halt = '';
      function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
      if (!o.all) o.all = jobs.slice();
      if (!o.task) { o.task = O.newTask(o.type, o.name + '（預約）', jobs.length); if (o.extra) for (var ek in o.extra) o.task[ek] = o.extra[ek]; }
      if (!o.batch) o.batch = { id: o.task.id, taskId: o.task.id, name: o.task.name, type: o.type, at: at, created: Date.now(), items: [] };
      var task = o.task, batch = o.batch, out = o.out;
      o.setBusy(true);
      var sb = document.createElement('div');
      sb.className = 'lg-sendbox';
      sb.innerHTML = '<b class="lg-sb-t"></b><div class="lg-bar"><i></i><span></span></div><div class="lg-sb-s lg-muted"></div>' +
        '<button class="lg-btn lg-sec lg-sb-stop" style="color:#c62828;border-color:#c62828">停止建立預約</button>';
      out.insertBefore(sb, out.firstChild);
      sb.scrollIntoView({ block: 'nearest' });
      var stopB = sb.querySelector('.lg-sb-stop');
      stopB.disabled = false;
      stopB.onclick = function () { stop = true; this.disabled = true; this.textContent = '停止中…（這一則做完就停）'; };
      function bar(title, i, n, sub) {
        var p = n ? Math.round(i / n * 100) : 0;
        sb.querySelector('.lg-sb-t').textContent = title;
        sb.querySelector('.lg-bar i').style.width = p + '%';
        sb.querySelector('.lg-bar span').textContent = p + '%（' + i + ' / ' + n + '）';
        sb.querySelector('.lg-sb-s').textContent = sub || '';
        o.prog.textContent = title + ' ' + i + ' / ' + n + (sub ? '：' + sub : '');
      }
      function left(i) { var m = Math.ceil((jobs.length - i) * 4 / 60); return m > 1 ? '，預估還要約 ' + m + ' 分鐘（請不要關掉小幫手）' : ''; }
      /* 這個帳號另一個分頁正在發 → 先排隊（同時發會被 LINE 擋） */
      for (var w0 = O.otherSending(); w0 && !stop; w0 = O.otherSending()) {
        bar('排隊中', 0, jobs.length, '這個帳號另一個分頁正在發「' + w0.name + '」，同時做會被 LINE 擋。等它發完會自動開始…');
        await sleep(3000);
      }
      var busyNow = true;
      O.beginSend(task.name, function () { return jobs.filter(function (j) { return !j.c.result; }).length; }, function () { return busyNow; });
      jobs.forEach(function (j) { j.c.result = ''; });
      /* 做一則：回傳 {ok:id} 已預約、{wait:true} 被 LINE 擋、{r:原因, again:可不可以再補預約} */
      async function attempt(j) {
        var it = j.it, c = j.c;
        if (!String(it.text || '').trim()) return { r: '略過：沒有文字（預約只能發文字）' };
        if (!(await o.stillThere(j))) return { r: '失敗：找不到這個 LINE（沒預約）' };
        var exist = await O.schedList(c.contactId);
        if (exist.length) {
          /* 上一次送出時連線出錯、其實已經建好了 → 算這次的，不重複預約 */
          var mine = c.tried && exist.filter(function (x) { return x.scheduledAt === at; })[0];
          if (mine) return { ok: mine.scheduledMessageId };
          return { r: '略過：這個聊天室已經有一則預約（' + O.fmtAt(exist[0].scheduledAt) + '），LINE 一個聊天室只能預約一則' };
        }
        c.tried = true;
        var r = await O.schedCreate(c.contactId, it.text, at);
        if (r.status >= 200 && r.status < 300 && r.id) return { ok: r.id };
        if (r.status === 429) return { wait: true };
        if (r.status === 401) return { r: '還沒預約：LINE 後台登入可能過期（已保留）', again: true, halt: 'auth' };
        return { r: '預約失敗（代碼 ' + r.status + (r.code ? '：' + r.code : '') + '）', again: true };
      }
      for (var i = 0; i < jobs.length; i++) {
        var j = jobs[i], c = j.c, res = null, tries = 0;
        if (stop) { c.result = '還沒預約（按了停止，已保留）'; c.again = true; continue; }
        if (halt) { c.result = halt === 'auth' ? '還沒預約：LINE 後台登入可能過期（已保留）' : '還沒預約：LINE 說太快（已保留）'; c.again = true; continue; }
        bar('建立預約中', i, jobs.length, j.it.student + ' → ' + c.nick + left(i));
        while (true) {
          try { res = await attempt(j); }
          catch (e) { res = /429/.test(e.message) ? { wait: true } : { r: '預約失敗（' + e.message + '）', again: true }; }
          if (!res.wait || tries >= WAITS.length || stop) break;
          for (var w = WAITS[tries] / 1000; w > 0 && !stop; w--) { bar('建立預約中', i, jobs.length, 'LINE 說太快了，等 ' + w + ' 秒自動再試（第 ' + (tries + 1) + ' / ' + WAITS.length + ' 次），不用按任何按鈕…'); await sleep(1000); }
          tries++;
        }
        if (res.ok) {
          c.smid = res.ok; c.result = '已預約'; c.again = false;
          batch.items = batch.items.filter(function (x) { return x.chatId !== c.contactId; });
          batch.items.push({ chatId: c.contactId, nick: c.nick, student: j.it.student, smid: res.ok }); O.schedSave(batch);
        }
        else if (res.wait) { c.result = stop ? '還沒預約（按了停止，已保留）' : '還沒預約：LINE 說太快（已保留）'; c.again = true; if (!stop) halt = 'busy'; }
        else { c.result = res.r; c.again = !!res.again; if (res.halt) halt = res.halt; }
        if (i < jobs.length - 1 && !stop && !halt) await sleep(GAP);
      }
      /* 確認：每個聊天室的 LINE 預約清單裡真的有 */
      var mineJobs = jobs.filter(function (x) { return x.c.smid && /^已預約$/.test(x.c.result); });
      for (var k = 0; k < mineJobs.length; k++) {
        var cc = mineJobs[k].c;
        bar('確認預約中', k + 1, mineJobs.length, '到 LINE 預約清單確認…');
        try { var l = await O.schedList(cc.contactId); cc.result = l.some(function (x) { return x.scheduledMessageId === cc.smid; }) ? '已預約（✔ 已在 LINE 預約清單確認）' : '已送出預約，但清單裡查不到，請到聊天室確認'; } catch (e) { }
        await sleep(300);
      }
      busyNow = false; O.endSend();
      var all = o.all, ok = batch.items.length, again = all.filter(function (x) { return x.c.again; });
      batch.total = all.length;
      task.ok = ok; task.notOk = task.fail = all.length - ok;
      task.status = '已預約 ' + O.fmtAt(at) + (ok < all.length ? '（' + (all.length - ok) + ' 則沒預約到）' : ''); task.closed = true; O.saveTask(task);
      /* 沒預約到的也記在這台電腦（關掉小幫手後，📅 預約清單 還看得到名單、可以複製去立即補發） */
      batch.missed = all.filter(function (x) { return !/^已預約/.test(x.c.result); }).map(function (x) { return { student: x.it.student, nick: x.c.nick, why: x.c.result }; });
      if (ok || batch.missed.length) O.schedSave(batch);
      o.setBusy(false);
      var rows = all.map(function (x) {
        var good = /^已預約/.test(x.c.result);
        return '<tr><td>' + escH(x.it.student) + '</td><td>' + escH(x.c.nick) + '</td><td style="color:' + (good ? '#2e7d32' : '#c62828') + ';font-weight:bold">' + escH(x.c.result) + '</td></tr>';
      }).join('');
      out.innerHTML = '<div class="lg-done ' + (ok === all.length ? 'lg-done-ok' : 'lg-done-bad') + '">📅 已預約 ' + ok + ' / ' + all.length + ' 則，' +
        O.fmtAt(at) + ' 由 LINE 自動送出' + (ok < all.length ? '<div style="font-size:13px;font-weight:normal">沒預約到的請看下面的原因。</div>' : '') +
        (again.length ? '<div style="margin:6px 0">' + (at > Date.now() + 3 * 60000 ? '<button class="lg-btn lg-sch-again" style="background:#e65100">🔁 重新預約沒成功的（' + again.length + ' 則）</button> ' : '') +
          (o.sendNow ? '<button class="lg-btn lg-sch-now" style="background:#c62828">📨 沒成功的改成立即發送（' + again.length + ' 則）</button>' : '') + '</div>' : '') +
        '<div style="font-size:13px;font-weight:normal">要查看或取消：⚙ →「📅 預約清單」。</div></div>' +
        '<table><tr><th style="width:84px">學生</th><th>發給</th><th style="width:44%">結果</th></tr>' + rows + '</table>';
      o.prog.textContent = '預約完成：' + ok + ' / ' + all.length + ' 則' + (again.length ? '；還有 ' + again.length + ' 則可以按「重新預約沒成功的」。' : '。');
      var ab = out.querySelector('.lg-sch-again');
      if (ab) ab.onclick = function () {
        if (at < Date.now() + 3 * 60000) { alert('預約時間（' + O.fmtAt(at) + '）快到了或已經過了，來不及再補預約。\n請按旁邊的「📨 沒成功的改成立即發送」。'); return; }
        if (!confirm('要重新預約沒成功的 ' + again.length + ' 則嗎？\n時間一樣是 ' + O.fmtAt(at) + '。')) return;
        o.jobs = again; OLH.schedRun(o);
      };
      /* 超過預約時間也能補：沒預約到的直接用立即發送（2026/12/17 81 則有 31 則沒預約到，過了時間不能補） */
      var nb = out.querySelector('.lg-sch-now');
      if (nb) nb.onclick = function () {
        var left2 = all.filter(function (x) { return x.c.again; });
        if (!left2.length) return;
        if (at > Date.now() && !confirm('預約時間（' + O.fmtAt(at) + '）還沒到。\n沒預約到的 ' + left2.length + ' 則要「現在就發送」嗎？（已預約的那些還是會在預約時間送出）')) return;
        left2.forEach(function (x) { x.c.again = false; });
        batch.missedSent = Date.now(); O.schedSave(batch);
        o.sendNow(left2);
      };
      out.firstChild.scrollIntoView({ block: 'nearest' });
    },
    /* 同一個帳號同時只讓一個分頁發送（2026/11/23：同一台電腦 2 分鐘內開了 4 個上課提醒一起發，被 LINE 擋，75 則記成沒發）。
       正在發的分頁每 5 秒在這台電腦的瀏覽器留一次記號；其他分頁要發時看到記號就排隊，等它發完自動開始。
       分頁關掉或當掉，20 秒後記號就失效。（其他電腦同時發看不到） */
    otherSending: function () {
      var v = jget(SEND_KEY, null);
      return v && v.tab !== TAB_ID && Date.now() - v.at < 20000 ? v : null;
    },
    beginSend: function (name, leftFn, aliveFn) {
      function beat() {
        if (aliveFn && !aliveFn()) return OLH.endSend();   /* 發送已經結束（或中途出錯）→ 不要一直佔著 */
        jset(SEND_KEY, { tab: TAB_ID, name: name, left: leftFn ? leftFn() : 0, at: Date.now() });
      }
      clearInterval(sendTimer); beat(); sendTimer = setInterval(beat, 5000);
    },
    endSend: function () {
      clearInterval(sendTimer); sendTimer = null;
      var v = jget(SEND_KEY, null);
      if (v && v.tab === TAB_ID) save(SEND_KEY, '');
    }
  };
  var SEND_KEY = 'olh-sending-' + botId, TAB_ID = uid(), sendTimer = null;

  /* 最上面的紅色橫幅：上次沒發出去的訊息，一鍵繼續發 */
  function refreshPending() {
    return OLH.listPending().then(function (list) {
      var mine = list.filter(function (p) { return p.bot === botId; }), others = list.length - mine.length, box = q('.olh-pend');
      if (!mine.length && !others) { box.style.display = 'none'; box.innerHTML = ''; return; }
      var h = '<b class="t">⚠ 有上次沒發出去的訊息，' + (mine.length ? '按「繼續發送」接著發' : '請切換帳號再補發') + '</b>';
      mine.forEach(function (p) {
        h += '<div class="row"><span style="flex:1;min-width:180px"><b>' + escH(p.task.name) + '</b>（' + escH(p.task.type) + '）<br>' +
          '<span style="font-size:12px;color:#555">' + escH(p.task.date + ' ' + p.task.time) + '　還有 <b style="color:#c62828">' + p.jobs.length + '</b> 則沒發' +
          (p.reason ? '　原因：' + escH(p.reason) : '') + '</span></span>' +
          '<button class="olh-pbtn olh-pgo" data-id="' + escH(p.id) + '">▶ 繼續發送</button>' +
          '<button class="olh-pbtn sec olh-pdrop" data-id="' + escH(p.id) + '">放棄</button></div>';
      });
      if (others) h += '<div style="font-size:12px;margin-top:4px">另有 ' + others + ' 筆是其他帳號的工作（' +
        escH(list.filter(function (p) { return p.bot !== botId; }).map(function (p) { return p.botName || p.bot; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join('、')) + '），切換到那個帳號才會顯示。</div>';
      box.innerHTML = h; box.style.display = 'block';
      box.querySelectorAll('.olh-pgo').forEach(function (b) {
        b.onclick = function () {
          var p = mine.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0];
          if (!p || !OLH.resumers[p.tool]) return;
          showTab(p.tool); OLH.resumers[p.tool](p);
        };
      });
      box.querySelectorAll('.olh-pdrop').forEach(function (b) {
        b.onclick = function () {
          if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = '再按一次：確定放棄（不再補發）'; return; }
          var p = mine.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0];
          if (p) { p.task.status = '已放棄補發'; OLH.saveTask(p.task); OLH.removePending(p.id); }
        };
      });
    }).catch(function () { });
  }

  /* 發送紀錄總表（⚙ →「發送紀錄總表」）；可以匯出 Excel */
  var LOG_COLS = [['pc', '主機'], ['bot', '帳號'], ['type', '訊息'], ['name', '名稱'], ['total', '訊息數'], ['ok', '發送成功'], ['notOk', '未發送成功'],
    ['resendOk', '補發成功'], ['fail', '未成功'], ['date', '日期'], ['time', '時間'], ['status', '狀態']];
  function renderLog() {
    var log = OLH.log().slice().reverse();
    q('.olh-logview').innerHTML = '<b>發送紀錄總表</b>（這台電腦，最新的在最上面）　<button class="olh-sbtn olh-logcsv">匯出 Excel</button> <button class="olh-sbtn olh-logx">關閉</button>' +
      '<table><tr><th>NO</th>' + LOG_COLS.map(function (c) { return '<th>' + c[1] + '</th>'; }).join('') + '</tr>' +
      log.map(function (t, i) { return '<tr><td>' + (log.length - i) + '</td>' + LOG_COLS.map(function (c) { return '<td>' + escH(t[c[0]]) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</table>' + (log.length ? '' : '<div style="color:#777;margin-top:6px">還沒有紀錄。</div>');
    q('.olh-logx').onclick = function () { q('.olh-logview').style.display = 'none'; };
    q('.olh-logcsv').onclick = function () {
      var rows = [['NO'].concat(LOG_COLS.map(function (c) { return c[1]; }))];
      OLH.log().forEach(function (t, i) { rows.push([i + 1].concat(LOG_COLS.map(function (c) { return t[c[0]]; }))); });
      var csv = '﻿' + rows.map(function (r) { return r.map(function (v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      a.download = '發送紀錄總表_' + (OLH.pc() || '這台電腦') + '.csv'; a.click();
    };
  }
  /* 📅 預約清單：這台電腦在這個帳號建立的預約批次；可以查狀態、整批取消 */
  function renderSched() {
    var v = q('.olh-logview'), list = OLH.schedBatches().slice().reverse();
    v.innerHTML = '<b>📅 預約清單</b>（這台電腦、這個帳號；LINE 會在預約時間自動送出，電腦關著也會送）　<button class="olh-sbtn olh-schx">關閉</button>' +
      (list.length ? list.map(function (b) {
        var past = Date.now() > b.at;
        return '<div style="border:1px solid #ddd;border-radius:8px;padding:6px 8px;margin-top:6px">' +
          '<b>' + escH(b.name) + '</b>（' + escH(b.type) + '）　預約：<b style="color:#1565c0">' + escH(OLH.fmtAt(b.at)) + '</b>　共 ' + b.items.length + ' 則' +
          (b.cancelled ? '　<span style="color:#999">已取消</span>' : past ? '　<span style="color:#2e7d32">時間已到</span>' : '　<span style="color:#e65100">等待中</span>') +
          (b.missed && b.missed.length ? '<div style="font-size:13px;color:#c62828;margin:4px 0">⚠ 沒預約到 ' + b.missed.length + ' 則：' + escH(b.missed.map(function (m) { return m.student; }).filter(function (s, i, a) { return a.indexOf(s) === i; }).join('、')) +
            (b.missedSent ? '　<span style="color:#2e7d32">（' + escH(OLH.fmtAt(b.missedSent)) + ' 已改成立即發送）</span></div>' : '　<button class="olh-sbtn olh-sch-copy" data-id="' + escH(b.id) + '">📋 複製這些學生姓名</button><br><span style="color:#777">（複製後貼到「批次發訊息」的名單，用「立即發送」補發）</span></div>') : '') +
          '<div class="olh-sch-st" data-id="' + escH(b.id) + '" style="font-size:12px;color:#555"></div>' +
          '<button class="olh-sbtn olh-sch-check" data-id="' + escH(b.id) + '">查看狀態</button> ' +
          (!b.cancelled && !past ? '<button class="olh-sbtn olh-sch-cancel" data-id="' + escH(b.id) + '" style="color:#c62828;border-color:#c62828">取消這批預約</button>' : '') + '</div>';
      }).join('') : '<div style="color:#777;margin-top:6px">還沒有預約。</div>');
    q('.olh-schx').onclick = function () { v.style.display = 'none'; };
    function batchOf(el) { var id = el.getAttribute('data-id'); return OLH.schedBatches().filter(function (b) { return b.id === id; })[0]; }
    v.querySelectorAll('.olh-sch-check').forEach(function (btn) {
      btn.onclick = async function () {
        var b = batchOf(btn), st = v.querySelector('.olh-sch-st[data-id="' + b.id + '"]'), wait = 0, gone = 0, err = 0;
        st.textContent = '查詢中…';
        for (var i = 0; i < b.items.length; i++) {
          try { var l = await OLH.schedList(b.items[i].chatId); if (l.some(function (x) { return x.scheduledMessageId === b.items[i].smid; })) wait++; else gone++; } catch (e) { err++; }
        }
        st.textContent = '還在等待送出 ' + wait + ' 則；' + (Date.now() > b.at ? '已送出 ' : '已不在清單（可能被取消） ') + gone + ' 則' + (err ? '；查不到 ' + err + ' 則' : '');
      };
    });
    v.querySelectorAll('.olh-sch-copy').forEach(function (btn) {
      btn.onclick = async function () {
        var b = batchOf(btn), s = b.missed.map(function (m) { return m.student; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join('\n');
        try { await navigator.clipboard.writeText(s); btn.textContent = '✔ 已複製'; } catch (e) { prompt('請按 Ctrl+C 複製：', s.replace(/\n/g, ' ')); }
      };
    });
    v.querySelectorAll('.olh-sch-cancel').forEach(function (btn) {
      btn.onclick = async function () {
        if (!btn.classList.contains('sure')) { btn.classList.add('sure'); btn.textContent = '再按一次：確定取消整批預約'; return; }
        var b = batchOf(btn), ok = 0;
        btn.disabled = true; btn.textContent = '取消中…';
        for (var i = 0; i < b.items.length; i++) { try { var s = await OLH.schedDelete(b.items[i].chatId, b.items[i].smid); if (s >= 200 && s < 300) ok++; } catch (e) { } }
        b.cancelled = true; OLH.schedSave(b);
        var t = OLH.log().filter(function (x) { return x.id === b.taskId; })[0];
        if (t) { t.status = '已取消預約（' + ok + ' 則）'; OLH.saveTask(t); }
        renderSched();
      };
    });
  }
  if (!OLH.features.sched) { q('.olh-schbtn').style.display = 'none'; OLH.schedCreate = null; }   /* 正式版：工具看到沒有 schedCreate 會把預約選項藏起來 */
  q('.olh-schbtn').onclick = function () { var v = q('.olh-logview'); if (v.style.display === 'none' || v.getAttribute('data-k') !== 'sch') { v.setAttribute('data-k', 'sch'); v.style.display = 'block'; renderSched(); } else v.style.display = 'none'; };
  q('.olh-logbtn').onclick = function () { var v = q('.olh-logview'); if (v.style.display === 'none' || v.getAttribute('data-k') === 'sch') { v.setAttribute('data-k', 'log'); v.style.display = 'block'; renderLog(); } else v.style.display = 'none'; };

  /* ========== 三個工具 ========== */
  function mount(k) { return function (panel) { slot(k).appendChild(panel); }; }

  /* ===== line-tagger.js ===== */
(function (__mount) {
/*
  LINE 官方帳號「批次上標籤」小工具
  用法：在 chat.line.biz（LINE 官方帳號聊天後台）按書籤列的「批次上標籤」。
  流程：讀名單 → 選標籤 → 搜尋預覽（可勾選）→ 開始上標籤 → 結果表 + 漏上檢查。
  只在「聯絡人」資料上加標籤，不會開啟聊天室，不會讓訊息變已讀。
  注意：本檔案只能用 區塊註解，不要用雙斜線註解（做成書籤時會壞掉）。
*/
(function () {
  'use strict';

  var PANEL_ID = 'lt-panel-2026';
  var old = document.getElementById(PANEL_ID);
  if (old) { old.style.display = old.style.display === 'none' ? 'block' : 'none'; return; }

  var botId = location.pathname.split('/')[1] || '';
  if (location.hostname !== 'chat.line.biz' || !/^U[0-9a-f]{32}$/.test(botId)) {
    alert('請先打開 LINE 官方帳號的聊天後台（chat.line.biz），並選好要用的帳號，再按一次。');
    return;
  }

  /* ========== 基本工具 ========== */
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var csrf = null;

  function api(path, opts) {
    opts = opts || {};
    var headers = { 'Accept': 'application/json' };
    var p = Promise.resolve();
    if (opts.method && opts.method !== 'GET') {
      headers['Content-Type'] = 'application/json';
      p = getCsrf().then(function (c) { headers[c.headerName] = c.token; });
    }
    return p.then(function () {
      return fetch(path, { method: opts.method || 'GET', headers: headers, credentials: 'same-origin',
        body: opts.body ? JSON.stringify(opts.body) : undefined });
    }).then(function (r) {
      if (!r.ok) throw new Error('LINE 回應錯誤 ' + r.status);
      return r.text().then(function (t) { return t ? JSON.parse(t) : {}; });
    });
  }
  function getCsrf() {
    if (csrf) return Promise.resolve(csrf);
    return fetch('/api/v1/csrfToken', { credentials: 'same-origin' }).then(function (r) { return r.json(); })
      .then(function (j) { csrf = j; return j; });
  }

  async function getTags() {
    var all = [], next = null, guard = 0;
    do {
      var j = await api('/api/v1/bots/' + botId + '/tags' + (next ? '?next=' + encodeURIComponent(next) : ''));
      all = all.concat(j.list || []); next = j.next; guard++;
    } while (next && guard < 50);
    return all;
  }

  async function searchContacts(query) {
    var j = await api('/api/v2/bots/' + botId + '/contacts?query=' + encodeURIComponent(query) + '&limit=50');
    return j.list || [];
  }

  async function chatsWithTag(tagId) {
    var all = [], seen = {}, next = null, guard = 0, added;
    do {
      var j = await api('/api/v2/bots/' + botId + '/chats?folderType=ALL&tagIds=' + tagId + '&autoTagIds=&limit=25' +
        (next ? '&next=' + encodeURIComponent(next) : ''));
      added = 0;
      (j.list || []).forEach(function (c) { if (!seen[c.chatId]) { seen[c.chatId] = 1; all.push(c); added++; } });
      next = j.next; guard++;
      await sleep(150);
    } while (next && added && guard < 400);
    return all;
  }

  async function allContacts(onProgress) {
    var all = [], seen = {}, next = null, guard = 0, added;
    do {
      var j = await api('/api/v2/bots/' + botId + '/contacts?query=&limit=50' + (next ? '&next=' + encodeURIComponent(next) : ''));
      added = 0;
      (j.list || []).forEach(function (c) { if (!seen[c.contactId]) { seen[c.contactId] = 1; all.push(c); added++; } });
      next = j.next; guard++;
      if (onProgress) onProgress(all.length);
      await sleep(120);
    } while (next && added && guard < 1000);
    return all;
  }

  /* 建立新標籤（同名已存在就直接用），回傳 tagId */
  async function ensureTag(name) {
    var found = (await getTags()).filter(function (t) { return t.name === name; })[0];
    if (found) return found.tagId;
    await api('/api/v1/bots/' + botId + '/tags', { method: 'POST', body: { name: name } });
    found = (await getTags()).filter(function (t) { return t.name === name; })[0];
    if (!found) throw new Error('建立標籤「' + name + '」失敗');
    return found.tagId;
  }

  function setContactTags(contactId, tagIds) {
    return api('/api/v1/bots/' + botId + '/contacts/' + contactId + '/tags', { method: 'PUT', body: { tagIds: tagIds } });
  }

  function displayName(c) { var p = c.profile || {}; return p.nickname || p.name || '(沒有名稱)'; }

  /* 「118慈文王小美媽媽」→「媽媽」、「…王大明123永順王小光媽媽」→「媽媽」；後面沒字就顯示整個名稱 */
  var ROLE = /(媽媽|爸爸|本人|母親|父親|阿嬤|阿公|奶奶|爺爺|外婆|外公|阿姨|姑姑|舅舅|叔叔|伯伯|哥哥|姊姊|姐姐|家長|監護人)/;
  function shortLabel(student, nick) {
    var i = nick.lastIndexOf(student);
    if (i < 0) return nick;
    var rest = nick.slice(i + student.length);
    var m = rest.match(ROLE);
    if (m) return rest.slice(m.index).trim();
    rest = rest.replace(/^[\s\d\-_/()（）]+/, '').trim();
    return rest || nick;
  }

  /* ========== 讀名單（Excel / CSV / 貼上） ========== */
  var NAME_HEADERS = ['姓名', '學生姓名', '學生', '名字', '中文姓名'];

  function pickNames(rows) {
    var col = 0, start = 0, found = false;
    for (var r = 0; r < Math.min(rows.length, 10) && !found; r++) {
      for (var c = 0; c < (rows[r] || []).length; c++) {
        var v = String(rows[r][c] || '').trim();
        if (NAME_HEADERS.indexOf(v) >= 0) { col = c; start = r + 1; found = true; break; }
      }
    }
    var seen = {}, out = [];
    for (var i = start; i < rows.length; i++) {
      var n = String((rows[i] || [])[col] || '').replace(/\s+/g, '');
      if (!n || NAME_HEADERS.indexOf(n) >= 0 || seen[n]) continue;
      seen[n] = 1; out.push(n);
    }
    return out;
  }

  function parseText(text) {
    var lines = text.replace(/\r/g, '').split('\n').filter(function (l) { return l.trim(); });
    var sep = lines.some(function (l) { return l.indexOf('\t') >= 0; }) ? '\t' : (lines.some(function (l) { return l.indexOf(',') >= 0; }) ? ',' : /[、，]/);
    return lines.map(function (l) { return l.split(sep).map(function (s) { return s.replace(/^"|"$/g, '').trim(); }); });
  }

  /* 簡易 xlsx 讀取（xlsx 其實是 zip 壓縮檔） */
  async function readXlsx(buf) {
    var dv = new DataView(buf), u8 = new Uint8Array(buf);
    var eocd = -1;
    for (var i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 70000); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('這個檔案不是 .xlsx 格式');
    var count = dv.getUint16(eocd + 10, true), off = dv.getUint32(eocd + 16, true);
    var files = {}, dec = new TextDecoder('utf-8');
    for (var k = 0; k < count; k++) {
      var method = dv.getUint16(off + 10, true), csize = dv.getUint32(off + 20, true);
      var nlen = dv.getUint16(off + 28, true), elen = dv.getUint16(off + 30, true), clen = dv.getUint16(off + 32, true);
      var lho = dv.getUint32(off + 42, true);
      var name = dec.decode(u8.subarray(off + 46, off + 46 + nlen));
      files[name] = { method: method, csize: csize, lho: lho };
      off += 46 + nlen + elen + clen;
    }
    async function read(name) {
      var f = files[name]; if (!f) return null;
      var l = f.lho, start = l + 30 + dv.getUint16(l + 26, true) + dv.getUint16(l + 28, true);
      var data = u8.subarray(start, start + f.csize);
      if (f.method === 0) return dec.decode(data);
      var ds = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return await new Response(ds).text();
    }
    var xml = function (t) { return new DOMParser().parseFromString(t, 'application/xml'); };
    var shared = [];
    var sst = await read('xl/sharedStrings.xml');
    if (sst) {
      var sis = xml(sst).getElementsByTagName('si');
      for (var s = 0; s < sis.length; s++) {
        var ts = sis[s].getElementsByTagName('t'), str = '';
        for (var q = 0; q < ts.length; q++) str += ts[q].textContent;
        shared.push(str);
      }
    }
    var sheetName = Object.keys(files).filter(function (n) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(n); })
      .sort(function (a, b) { return parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]); })[0];
    if (!sheetName) throw new Error('Excel 裡找不到工作表');
    var doc = xml(await read(sheetName));
    var rows = [], rowEls = doc.getElementsByTagName('row');
    for (var r = 0; r < rowEls.length; r++) {
      var cells = rowEls[r].getElementsByTagName('c'), row = [];
      for (var c = 0; c < cells.length; c++) {
        var ref = cells[c].getAttribute('r') || '', letters = ref.replace(/\d+/g, ''), idx = 0;
        for (var z = 0; z < letters.length; z++) idx = idx * 26 + (letters.charCodeAt(z) - 64);
        idx = letters ? idx - 1 : row.length;
        var t = cells[c].getAttribute('t'), v = cells[c].getElementsByTagName('v')[0], val = '';
        if (t === 's' && v) val = shared[parseInt(v.textContent)] || '';
        else if (t === 'inlineStr') { var it = cells[c].getElementsByTagName('t'); for (var w = 0; w < it.length; w++) val += it[w].textContent; }
        else if (v) val = v.textContent;
        row[idx] = val;
      }
      rows.push(row);
    }
    return rows;
  }

  /* ========== 核心流程（不碰畫面，也給 Claude 用） ========== */

  /* 搜尋預覽：每位學生找出家長 LINE，預設勾選「名稱裡有學生姓名」的 */
  async function preview(names, tagId, onProgress) {
    var out = [];
    for (var i = 0; i < names.length; i++) {
      var n = names[i];
      if (onProgress) onProgress(i + 1, names.length, n);
      var list = [];
      try { list = await searchContacts(n); } catch (e) { out.push({ student: n, error: e.message, contacts: [] }); continue; }
      var contacts = list.map(function (c) {
        var nick = displayName(c), byNick = nick.indexOf(n) >= 0;
        var note = [];
        if (!byNick) note.push('名稱裡沒有學生姓名，請確認');
        if (c.spam) note.push('垃圾訊息');
        if (c.friend === false) note.push('非好友/已封鎖');
        return { contactId: c.contactId, nick: nick, label: shortLabel(n, nick), tagIds: c.tagIds || [],
          hasTag: (c.tagIds || []).indexOf(tagId) >= 0, checked: byNick && !c.spam, note: note.join('、') };
      });
      out.push({ student: n, contacts: contacts });
      await sleep(200);
    }
    return out;
  }

  /* 上標籤：只處理有勾選、還沒有這個標籤的；上之前重新讀一次最新標籤，避免蓋掉別人剛改的 */
  async function apply(previewRows, tagId, onProgress) {
    var todo = [];
    previewRows.forEach(function (row) {
      row.contacts.forEach(function (c) { if (c.checked) todo.push({ row: row, c: c }); });
    });
    var students = [];
    previewRows.forEach(function (r) { if (r.contacts.some(function (c) { return c.checked; })) students.push(r); });
    for (var i = 0; i < students.length; i++) {
      var row = students[i];
      if (onProgress) onProgress(i + 1, students.length, row.student);
      var fresh = {};
      try { (await searchContacts(row.student)).forEach(function (c) { fresh[c.contactId] = c.tagIds || []; }); }
      catch (e) { row.contacts.forEach(function (c) { if (c.checked) c.result = '失敗：' + e.message; }); continue; }
      for (var k = 0; k < row.contacts.length; k++) {
        var c = row.contacts[k];
        if (!c.checked) continue;
        var cur = fresh[c.contactId];
        if (!cur) { c.result = '失敗：找不到這個 LINE'; continue; }
        if (cur.indexOf(tagId) >= 0) { c.result = '原本就有'; continue; }
        try {
          await setContactTags(c.contactId, cur.concat([tagId]));
          c.result = '成功';
        } catch (e) { c.result = '失敗：' + e.message; }
        await sleep(250);
      }
    }
    return previewRows;
  }

  /* 漏上檢查：名單上每位學生是否都有上到；標籤裡有沒有不在名單上的人 */
  async function check(names, tagId, onProgress) {
    var res = { ok: [], missing: [], notFound: [], extra: [], extraItems: [], tagCount: null };
    var taggedIds = {};
    for (var i = 0; i < names.length; i++) {
      var n = names[i];
      if (onProgress) onProgress(i + 1, names.length + 1, n);
      var list = await searchContacts(n);
      var mine = list.filter(function (c) { return displayName(c).indexOf(n) >= 0 && !c.spam; });
      if (!mine.length) { res.notFound.push(n); await sleep(200); continue; }
      var has = mine.filter(function (c) { return (c.tagIds || []).indexOf(tagId) >= 0; });
      var lack = mine.filter(function (c) { return (c.tagIds || []).indexOf(tagId) < 0; });
      has.forEach(function (c) { taggedIds[c.contactId] = 1; });
      if (has.length) res.ok.push({ student: n, labels: has.map(function (c) { return shortLabel(n, displayName(c)); }), nicks: has.map(displayName) });
      if (lack.length) res.missing.push({ student: n, nicks: lack.map(displayName), noneTagged: !has.length });
      await sleep(200);
    }
    if (onProgress) onProgress(names.length + 1, names.length + 1, '檢查標籤裡的所有人');
    var members = await chatsWithTag(tagId);
    members.forEach(function (m) {
      var nick = displayName(m);
      var inList = names.some(function (n) { return nick.indexOf(n) >= 0; });
      if (!inList) { res.extra.push(nick); res.extraItems.push({ id: m.chatId, nick: nick }); }
    });
    var tags = await getTags();
    var t = tags.filter(function (x) { return x.tagId === tagId; })[0];
    res.tagCount = t ? t.count : null;
    res.taggedInList = Object.keys(taggedIds).length;
    return res;
  }

  /* ========== 畫面 ========== */
  var css = '' +
    '#' + PANEL_ID + '{position:fixed;top:12px;right:12px;width:520px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);overflow:auto;z-index:2147483000;background:#fff;color:#222;border:1px solid #cfd8dc;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.25);font:14px/1.5 "Microsoft JhengHei","PingFang TC",sans-serif}' +
    '#' + PANEL_ID + ' *{box-sizing:border-box}' +
    '#' + PANEL_ID + ' .lt-head{position:sticky;top:0;background:#ef6c00;color:#fff;padding:10px 14px;font-weight:bold;font-size:16px;display:flex;justify-content:space-between;align-items:center;z-index:1}' +
    '#' + PANEL_ID + ' .lt-x{cursor:pointer;background:none;border:none;color:#fff;font-size:20px;line-height:1}' +
    '#' + PANEL_ID + ' .lt-body{padding:12px 14px}' +
    '#' + PANEL_ID + ' .lt-step{margin-bottom:14px;padding-bottom:12px;border-bottom:1px dashed #ddd}' +
    '#' + PANEL_ID + ' .lt-step h4{margin:0 0 6px;font-size:15px}' +
    '#' + PANEL_ID + ' textarea{width:100%;height:70px;font-size:13px;padding:6px;border:1px solid #ccc;border-radius:6px}' +
    '#' + PANEL_ID + ' select,#' + PANEL_ID + ' input[type=text]{width:100%;padding:6px;border:1px solid #ccc;border-radius:6px;font-size:14px}' +
    '#' + PANEL_ID + ' button.lt-btn{padding:7px 12px;margin:4px 6px 0 0;border-radius:6px;border:1px solid #ef6c00;background:#ef6c00;color:#fff;font-size:14px;cursor:pointer}' +
    '#' + PANEL_ID + ' button.lt-btn.lt-sec{background:#fff;color:#e65100}' +
    '#' + PANEL_ID + ' button.lt-btn:disabled{opacity:.4;cursor:not-allowed}' +
    '#' + PANEL_ID + ' table{width:100%;border-collapse:collapse;margin-top:6px;font-size:13px}' +
    '#' + PANEL_ID + ' th,#' + PANEL_ID + ' td{border-bottom:1px solid #eee;padding:6px 4px;text-align:left;vertical-align:top}' +
    '#' + PANEL_ID + ' th{background:#f5f7f8}' +
    '#' + PANEL_ID + ' .lt-muted{color:#777;font-size:12px}' +
    '#' + PANEL_ID + ' .lt-red{color:#d32f2f;font-weight:bold}' +
    '#' + PANEL_ID + ' .lt-green{color:#2e7d32}' +
    '#' + PANEL_ID + ' .lt-warn{color:#a0522d}' +
    '#' + PANEL_ID + ' .lt-box{background:#f5f7f8;border-radius:6px;padding:8px 10px;margin-top:6px}' +
    '#' + PANEL_ID + ' label.lt-c{display:block;cursor:pointer}' +
    '#' + PANEL_ID + ' .lt-prog{margin-top:6px;color:#e65100;font-weight:bold}' +
    '#' + PANEL_ID + ' .lt-tabs{display:flex;gap:6px;margin-bottom:12px}' +
    '#' + PANEL_ID + ' .lt-tabs button{flex:1;padding:8px;border:1px solid #ef6c00;background:#fff;color:#e65100;border-radius:6px;font-size:14px;cursor:pointer}' +
    '#' + PANEL_ID + ' .lt-tabs button.on{background:#ef6c00;color:#fff;font-weight:bold}' +
    '#' + PANEL_ID + ' .lt-scroll{max-height:240px;overflow:auto;border:1px solid #eee;border-radius:6px;padding:4px 6px;margin-top:4px}' +
    '#' + PANEL_ID + ' input.lt-prefix{width:90px;font-size:18px;font-weight:bold;text-align:center;padding:4px;border:2px solid #ef6c00;border-radius:6px}' +
    '#' + PANEL_ID + ' .lt-bar{position:relative;display:none;height:18px;margin-top:6px;background:#eceff1;border-radius:9px;overflow:hidden}' +
    '#' + PANEL_ID + ' .lt-bar i{display:block;height:100%;width:0;background:#ef6c00;transition:width .25s}' +
    '#' + PANEL_ID + ' .lt-bar.ind i{width:30%;animation:lt-ind 1.2s linear infinite}' +
    '#' + PANEL_ID + ' .lt-bar span{position:absolute;left:0;right:0;top:0;font-size:12px;line-height:18px;text-align:center;color:#222;font-weight:bold}' +
    '@keyframes lt-ind{from{margin-left:-30%}to{margin-left:100%}}' +
    '#' + PANEL_ID + ' .lt-small{font-size:12px;margin-left:6px;cursor:pointer;color:#e65100;text-decoration:underline;background:none;border:none;padding:0}';

  var panel = document.createElement('div');
  panel.id = PANEL_ID;
  panel.innerHTML = '<style>' + css + '</style>' +
    '<div class="lt-head"><span>批次上標籤</span><button class="lt-x" title="關閉">×</button></div>' +
    '<div class="lt-body">' +
    '<div class="lt-box" style="margin:0 0 12px">目前帳號：<b class="lt-bot">讀取中…</b>' +
    '<div class="lt-muted">帳號不對的話，先關掉這個視窗，到左上角切換帳號，再按一次書籤。</div></div>' +
    '<div class="lt-tabs"><button class="lt-tab1 on">依名單上標籤</button><button class="lt-tab2">依名稱開頭上標籤</button></div>' +
    '<div class="lt-t2" style="display:none">' +
    '<div class="lt-step"><h4>① LINE 名稱以 <input type="text" class="lt-prefix" placeholder="115"> 為開頭</h4>' +
    '<button class="lt-btn p-load">找出這些人</button>' +
    '<button class="lt-btn lt-sec p-loadall">或：找出所有 LINE 好友</button>' +
    '<div class="lt-muted">會讀取全部聯絡人（幾千人約需 30 秒），只讀不改。</div>' +
    '<div class="lt-prog p-prog1"></div><div class="lt-bar p-bar1"><i></i><span></span></div>' +
    '<div class="p-sum"></div></div>' +
    '<div class="lt-step p-s2" style="display:none"><h4>② 扣掉有這些標籤的人（自己勾）</h4>' +
    '<input type="text" class="p-filter" placeholder="輸入關鍵字篩選標籤">' +
    '<div class="lt-scroll p-ex"></div></div>' +
    '<div class="lt-step p-s3" style="display:none"><h4>③ 要上的新標籤</h4>' +
    '<input type="text" class="p-newtag" placeholder="例如：115高一下招生">' +
    '<div class="p-tagnote lt-muted"></div></div>' +
    '<div class="lt-step p-s4" style="display:none"><h4>④ 執行</h4>' +
    '<button class="lt-btn p-preview">預覽名單</button>' +
    '<button class="lt-btn p-apply" disabled>開始上標籤</button>' +
    '<button class="lt-btn lt-sec p-stop" style="display:none">停止</button>' +
    '<div class="lt-prog p-prog"></div><div class="lt-bar p-bar"><i></i><span></span></div></div>' +
    '<div class="p-out"></div>' +
    '</div>' +
    '<div class="lt-t1">' +
    '<div class="lt-step"><h4>① 名單</h4>' +
    '<div>選 Excel 檔（.xlsx / .csv）：<input type="file" class="lt-file" accept=".xlsx,.csv,.txt"></div>' +
    '<div class="lt-muted" style="margin:4px 0">或從 Excel 複製「姓名」那一欄貼在下面（一行一位）：</div>' +
    '<textarea class="lt-paste" placeholder="陳大同&#10;王小美&#10;…"></textarea>' +
    '<div class="lt-names lt-muted"></div></div>' +
    '<div class="lt-step"><h4>② 要上的標籤</h4><input type="text" class="lt-filter" placeholder="輸入關鍵字篩選標籤">' +
    '<select class="lt-tag" size="6" style="margin-top:4px"></select>' +
    '<div style="margin-top:8px">或要上的<b>新標籤</b>（後台還沒有的，填這裡會自動建立）：</div>' +
    '<input type="text" class="lt-newtag" placeholder="例如：115高一下招生" style="margin-top:2px">' +
    '<div class="lt-tagnote lt-muted"></div></div>' +
    '<div class="lt-step"><h4>③ 執行</h4>' +
    '<button class="lt-btn lt-preview">搜尋預覽</button>' +
    '<button class="lt-btn lt-apply" disabled>開始上標籤</button>' +
    '<button class="lt-btn lt-sec lt-check">只做漏上檢查</button>' +
    '<div class="lt-prog"></div><div class="lt-bar lt-bar1"><i></i><span></span></div></div>' +
    '<div class="lt-out"></div>' +
    '</div>' +
    '</div>';
  __mount(panel);

  var $ = function (s) { return panel.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); };
  var state = { names: [], tags: [], rows: null, busy: false };

  $('.lt-x').onclick = function () { panel.style.display = 'none'; };

  function showNames() {
    var n = state.names;
    $('.lt-names').innerHTML = n.length ? '讀到 <b>' + n.length + '</b> 位：' + esc(n.slice(0, 30).join('、')) + (n.length > 30 ? '…' : '') : '';
    state.rows = null; $('.lt-apply').disabled = true;
  }
  $('.lt-paste').oninput = function () { state.names = pickNames(parseText(this.value)); showNames(); };
  $('.lt-file').onchange = async function () {
    var f = this.files[0]; if (!f) return;
    try {
      var rows = /\.xlsx$/i.test(f.name) ? await readXlsx(await f.arrayBuffer()) : parseText(await f.text());
      state.names = pickNames(rows);
      $('.lt-paste').value = state.names.join('\n');
      showNames();
      if (!state.names.length) alert('檔案裡找不到姓名。請確認有一欄標題叫「姓名」。');
    } catch (e) { alert('讀取失敗：' + e.message + '\n可以改用「複製姓名欄貼上」。'); }
  };

  function fillTags() {
    var kw = $('.lt-filter').value.trim(), sel = $('.lt-tag'), keep = sel.value;
    sel.innerHTML = state.tags.filter(function (t) { return !kw || t.name.indexOf(kw) >= 0; })
      .map(function (t) { return '<option value="' + esc(t.tagId) + '">' + esc(t.name) + '（' + t.count + '）</option>'; }).join('');
    if (keep) sel.value = keep;
  }
  $('.lt-filter').oninput = fillTags;
  $('.lt-tag').onchange = function () { if (this.value) { $('.lt-newtag').value = ''; $('.lt-tagnote').innerHTML = ''; } state.rows = null; $('.lt-apply').disabled = true; };
  getTags().then(function (t) { state.tags = t; fillTags(); }).catch(function (e) { alert('讀取標籤失敗：' + e.message); });
  api('/api/v1/bots/' + botId + '?noFilter=true').then(function (b) { state.botName = b.name || botId; $('.lt-bot').textContent = state.botName; })
    .catch(function () { state.botName = botId; $('.lt-bot').textContent = botId; });

  function tagName(id) { if (id === NEW_TAG) return state.newName || ''; var t = state.tags.filter(function (x) { return x.tagId === id; })[0]; return t ? t.name : id; }
  /* 要上的標籤：有填「新標籤」就用新標籤（後台已經有同名的就直接用那個），沒填就用上面選的 */
  var NEW_TAG = '__new__';
  function chosenTag() {
    var nm = $('.lt-newtag').value.trim();
    if (nm) { var ex = state.tags.filter(function (x) { return x.name === nm; })[0]; state.newName = nm; return ex ? ex.tagId : NEW_TAG; }
    return $('.lt-tag').value;
  }
  $('.lt-newtag').oninput = function () {
    var nm = this.value.trim(), ex = state.tags.filter(function (x) { return x.name === nm; })[0];
    if (nm) $('.lt-tag').selectedIndex = -1;
    $('.lt-tagnote').innerHTML = !nm ? '' : ex ? '<span class="lt-warn">後台已經有「' + esc(nm) + '」（目前 ' + ex.count + ' 個），會直接加在這個標籤上。</span>'
      : '這是新標籤，按「開始上標籤」時會自動建立。';
    state.rows = null; $('.lt-apply').disabled = true;
  };
  function ready() {
    if (state.busy) return false;
    if (!state.names.length) { alert('請先放名單。'); return false; }
    if (!chosenTag()) { alert('請先選要上的標籤，或填一個新標籤。'); return false; }
    return true;
  }
  /* 進度條：有總數就顯示百分比；沒有總數（例如讀取全部聯絡人）就顯示來回跑的動畫 */
  function setBar(el, i, n, label) {
    el.style.display = 'block';
    if (!n) { el.classList.add('ind'); el.querySelector('i').style.width = ''; el.querySelector('span').textContent = label || ''; return; }
    var p = Math.min(100, Math.round(i / n * 100));
    el.classList.remove('ind'); el.querySelector('i').style.width = p + '%';
    el.querySelector('span').textContent = p + '%（' + i + ' / ' + n + '）';
  }
  function hideBar(el) { el.style.display = 'none'; }
  function prog(i, n, name) { $('.lt-prog').textContent = '處理中 ' + i + ' / ' + n + '：' + name; setBar($('.lt-bar1'), i, n); }
  function busy(b) {
    state.busy = b; panel.querySelectorAll('button.lt-btn').forEach(function (x) { x.disabled = b; });
    if (!b) {
      $('.lt-apply').disabled = !state.rows; hideBar($('.lt-bar1'));
      var ex = $('.lt-ex-remove'); if (ex && ex.recount) ex.recount();
    }
  }

  /* 搜尋預覽 */
  $('.lt-preview').onclick = async function () {
    if (!ready()) return;
    var tagId = chosenTag();
    busy(true); $('.lt-out').innerHTML = '';
    try {
      state.rows = sortRows(await preview(state.names, tagId, prog));
      state.tagId = tagId;
      renderPreview();
      $('.lt-prog').textContent = '預覽完成。請確認勾選，再按「開始上標籤」。';
    } catch (e) { alert('搜尋失敗：' + e.message); }
    busy(false);
  };

  /* 預覽排序：還沒上標籤的排最前面（方便勾選），找不到的其次，全部都已經有標籤的放最後；
     同一位學生裡，還沒上的 LINE 也排前面。同一組裡維持名單原本的順序。 */
  function rowRank(r) {
    if (r.contacts.some(function (c) { return !c.hasTag; })) return 0;
    return r.contacts.length ? 2 : 1;
  }
  function sortRows(rows) {
    rows.forEach(function (r) { r.contacts.sort(function (a, b) { return (a.hasTag ? 1 : 0) - (b.hasTag ? 1 : 0); }); });
    return rows.map(function (r, i) { return { r: r, i: i }; })
      .sort(function (a, b) { return rowRank(a.r) - rowRank(b.r) || a.i - b.i; })
      .map(function (x) { return x.r; });
  }

  function renderPreview() {
    var rows = state.rows, nf = rows.filter(function (r) { return !r.contacts.length; }).length;
    var had = 0; rows.forEach(function (r) { r.contacts.forEach(function (c) { if (c.hasTag) had++; }); });
    var h = '<div class="lt-box">標籤：<b>' + esc(tagName(state.tagId)) + '</b>　名單 ' + rows.length + ' 位<br>這次會新加 <b class="lt-total">' + countTodo() + '</b> 個 LINE' +
      (had ? '（另有 ' + had + ' 個原本就有）' : '') +
      (nf ? '　<span class="lt-red">找不到 ' + nf + ' 位</span>' : '') +
      '<div class="lt-muted">有勾的才會上。灰色說明代表要你確認（例如名稱裡沒有學生姓名）。</div></div>' +
      '<table><tr><th style="width:80px">學生</th><th>找到的家長 LINE（勾選＝要上）</th></tr>';
    var lastRank = 0;
    rows.forEach(function (r, ri) {
      var rk = rowRank(r);
      if (rk !== lastRank) {
        var cnt = rows.filter(function (x) { return rowRank(x) === rk; }).length;
        h += '<tr><td colspan="2" style="background:#fff3e0;font-weight:bold;color:#555">' +
          (rk === 1 ? '以下 ' + cnt + ' 位找不到 LINE' : '以下 ' + cnt + ' 位已經有這個標籤，不用再勾') + '</td></tr>';
        lastRank = rk;
      }
      h += '<tr><td>' + esc(r.student) + '</td><td>';
      if (r.error) h += '<span class="lt-red">搜尋失敗：' + esc(r.error) + '</span>';
      else if (!r.contacts.length) h += '<span class="lt-red">找不到</span>';
      r.contacts.forEach(function (c, ci) {
        h += '<label class="lt-c"><input type="checkbox" data-r="' + ri + '" data-c="' + ci + '"' + (c.checked ? ' checked' : '') + (c.hasTag ? ' disabled' : '') + '> ' +
          esc(c.nick) + (c.hasTag ? ' <span class="lt-green">（已經有這個標籤）</span>' : '') +
          (c.note ? ' <span class="lt-warn">（' + esc(c.note) + '）</span>' : '') + '</label>';
      });
      h += '</td></tr>';
    });
    h += '</table>';
    $('.lt-out').innerHTML = h;
    $('.lt-out').querySelectorAll('input[type=checkbox]').forEach(function (cb) {
      cb.onchange = function () {
        state.rows[this.dataset.r].contacts[this.dataset.c].checked = this.checked;
        $('.lt-total').textContent = countTodo();
      };
    });
  }
  function countTodo() {
    var t = 0; (state.rows || []).forEach(function (r) { r.contacts.forEach(function (c) { if (c.checked && !c.hasTag) t++; }); });
    return t;
  }

  /* 開始上標籤 */
  $('.lt-apply').onclick = async function () {
    if (!state.rows || state.busy) return;
    var todo = countTodo();
    if (!todo) { alert('沒有需要上的（勾選的都已經有這個標籤了）。'); return; }
    if (!confirm('帳號：' + (state.botName || '') + '\n確定要幫 ' + todo + ' 個 LINE 加上標籤「' + tagName(state.tagId) + '」嗎？\n（原本的標籤會保留）')) return;
    busy(true);
    try {
      if (state.tagId === NEW_TAG) {   /* 新標籤：先建立（同名已存在就用那個） */
        $('.lt-prog').textContent = '建立新標籤「' + state.newName + '」…';
        state.tagId = await ensureTag(state.newName);
        state.tags = await getTags(); fillTags();
      }
      await apply(state.rows, state.tagId, prog);
      logTagTask(tagName(state.tagId), (function () { var a = []; state.rows.forEach(function (r) { r.contacts.forEach(function (c) { if (c.checked && c.result) a.push(c.result); }); }); return a; })());
      $('.lt-prog').textContent = '上標籤完成，正在做漏上檢查…';
      var chk = await check(state.names, state.tagId, prog);
      renderResult(state.rows, chk);
      $('.lt-prog').textContent = '完成！';
    } catch (e) { alert('發生錯誤：' + e.message); }
    state.rows = null; busy(false);
  };

  /* 只做漏上檢查 */
  $('.lt-check').onclick = async function () {
    if (!ready()) return;
    var tagId = chosenTag();
    if (tagId === NEW_TAG) { alert('「' + state.newName + '」還是新標籤，後台還沒有人有，不用做漏上檢查。'); return; }
    state.tagId = tagId;
    busy(true); $('.lt-out').innerHTML = '';
    try { renderResult(null, await check(state.names, tagId, prog)); $('.lt-prog').textContent = '檢查完成！'; }
    catch (e) { alert('檢查失敗：' + e.message); }
    busy(false);
  };

  function renderResult(rows, chk) {
    var name = tagName(state.tagId), h = '', lines = [];
    var failed = [];
    if (rows) rows.forEach(function (r) { r.contacts.forEach(function (c) { if (c.result && c.result.indexOf('失敗') === 0) failed.push(r.student + '：' + c.nick + '（' + c.result + '）'); }); });

    h += '<div class="lt-box">帳號：<b>' + esc(state.botName || '') + '</b><br>名單上 <b>' + state.names.length + '</b> 位學生，有上到 <b>' + chk.ok.length + '</b> 位，共 <b>' + chk.taggedInList + '</b> 個家長 LINE。<br>' +
      '後台「' + esc(name) + '」標籤目前共 <b>' + (chk.tagCount === null ? '?' : chk.tagCount) + '</b> 個聊天室。</div>';

    h += '<h4 style="margin:12px 0 4px">上標籤結果</h4><table><tr><th style="width:90px">學生</th><th>加好的家長 LINE</th></tr>';
    lines.push('學生\t加好的家長 LINE');
    chk.ok.forEach(function (o) {
      h += '<tr><td>' + esc(o.student) + '</td><td title="' + esc(o.nicks.join('\n')) + '">' + esc(o.labels.join('、')) + '</td></tr>';
      lines.push(o.student + '\t' + o.labels.join('、'));
    });
    h += '</table>';

    h += '<h4 style="margin:14px 0 4px">漏上檢查</h4>';
    var allGood = !chk.missing.length && !chk.notFound.length && !failed.length && !chk.extra.length;
    if (allGood) h += '<div class="lt-box lt-green">✔ 名單上每一位都有上到，標籤裡也沒有名單以外的人。</div>';
    if (chk.notFound.length) h += '<div class="lt-box"><span class="lt-red">找不到 LINE（' + chk.notFound.length + ' 位）</span>：' + esc(chk.notFound.join('、')) +
      '<div class="lt-muted">可能家長沒加好友，或後台名稱沒有打學生姓名。請到「聯絡人」用家長名字找找看。</div></div>';
    if (chk.missing.length) {
      h += '<div class="lt-box"><span class="lt-red">少上的（' + chk.missing.length + ' 位學生）</span><table>';
      chk.missing.forEach(function (m) {
        h += '<tr><td style="width:90px">' + esc(m.student) + (m.noneTagged ? '<div class="lt-red">完全沒上到</div>' : '<div class="lt-warn">部分沒上</div>') + '</td><td>' + m.nicks.map(esc).join('<br>') + '</td></tr>';
      });
      h += '</table><div class="lt-muted">這些家長 LINE 名稱裡有學生姓名，但沒有這個標籤。如果是同名的別人，可以不用管。</div></div>';
    }
    if (failed.length) h += '<div class="lt-box"><span class="lt-red">上標籤失敗</span>：<br>' + failed.map(esc).join('<br>') + '</div>';
    if (chk.extraItems.length) h += '<div class="lt-box lt-extra"><span class="lt-warn">多出來的（' + chk.extraItems.length + ' 個）</span>：標籤裡有，但不是名單上的學生。' +
      '<div class="lt-muted">可能是以前就上過、兄弟姊妹共用的 LINE，或上錯人。<b>有勾＝保留標籤；取消勾選＝要拿掉這個標籤</b>（其他標籤不會動）。</div>' +
      '<div style="margin-top:4px"><button class="lt-small lt-ex-all">全部勾選</button><button class="lt-small lt-ex-none">全部取消</button></div>' +
      '<div class="lt-scroll" style="max-height:220px">' + chk.extraItems.map(function (x, i) {
        return '<label class="lt-c"><input type="checkbox" class="lt-keep" data-i="' + i + '" checked> ' + esc(x.nick) + ' <span class="lt-ex-res"></span></label>';
      }).join('') + '</div>' +
      '<button class="lt-btn lt-ex-remove" style="background:#c62828;border-color:#c62828" disabled>拿掉沒勾的標籤（<span class="lt-ex-n">0</span> 個）</button></div>';

    lines.push('', '漏上檢查');
    lines.push('找不到 LINE：' + (chk.notFound.join('、') || '無'));
    lines.push('少上的：' + (chk.missing.map(function (m) { return m.student + '（' + m.nicks.join('、') + '）'; }).join('；') || '無'));
    lines.push('多出來的：' + (chk.extra.join('、') || '無'));
    if (failed.length) lines.push('上標籤失敗：' + failed.join('；'));

    h += '<button class="lt-btn lt-sec lt-copy">複製結果（可貼到 Excel / LINE）</button>';
    h += '<div style="margin-top:10px"><button class="lt-btn lt-endtask" style="background:#2e7d32;border-color:#2e7d32;color:#fff">✔ 結束此階段任務（清空，準備下一批）</button></div>';
    $('.lt-out').innerHTML = h;
    $('.lt-endtask').onclick = endTask1;
    if (chk.extraItems.length) wireExtra(chk.extraItems, state.tagId, name);
    $('.lt-copy').onclick = function () {
      var text = '帳號：' + (state.botName || '') + '\n標籤：' + name + '\n' + lines.join('\n');
      navigator.clipboard.writeText(text).then(function () { alert('已複製！'); }, function () { prompt('請手動複製：', text); });
    };
  }

  /* 結束此階段任務：名單、標籤、結果都清空（上標籤的紀錄已經記到總表了） */
  function endTask1() {
    if (state.busy) return;
    state.names = []; state.rows = null; state.tagId = null;
    $('.lt-paste').value = ''; $('.lt-file').value = ''; $('.lt-names').innerHTML = '';
    $('.lt-filter').value = ''; fillTags(); $('.lt-tag').selectedIndex = -1; $('.lt-newtag').value = ''; $('.lt-tagnote').innerHTML = ''; state.newName = '';
    $('.lt-out').innerHTML = ''; $('.lt-apply').disabled = true; hideBar($('.lt-bar1'));
    $('.lt-prog').textContent = '✔ 已結束這一批：名單、標籤、結果都清空了，可以放下一批名單。';
    getTags().then(function (t) { state.tags = t; fillTags(); $('.lt-tag').selectedIndex = -1; });
  }

  /* 多出來的人：取消勾選的，按按鈕把這個標籤拿掉（重新讀最新標籤，只拿掉這一個，其他保留） */
  function wireExtra(items, tagId, name) {
    var box = $('.lt-extra');
    var boxes = function () { return box.querySelectorAll('input.lt-keep'); };
    function todo() { return Array.prototype.filter.call(boxes(), function (cb) { return !cb.checked && !cb.disabled; }); }
    function count() { var n = todo().length; box.querySelector('.lt-ex-n').textContent = n; box.querySelector('.lt-ex-remove').disabled = !n || state.busy; }
    box.querySelector('.lt-ex-remove').recount = count;
    boxes().forEach(function (cb) { cb.onchange = count; });
    box.querySelector('.lt-ex-all').onclick = function () { boxes().forEach(function (cb) { if (!cb.disabled) cb.checked = true; }); count(); };
    box.querySelector('.lt-ex-none').onclick = function () { boxes().forEach(function (cb) { if (!cb.disabled) cb.checked = false; }); count(); };
    box.querySelector('.lt-ex-remove').onclick = async function () {
      var list = todo();
      if (!list.length || state.busy) return;
      if (!confirm('帳號：' + (state.botName || '') + '\n要把 ' + list.length + ' 個 LINE 的「' + name + '」標籤拿掉嗎？\n（只拿掉這一個標籤，其他標籤會保留）')) return;
      busy(true); box.querySelector('.lt-ex-remove').disabled = true;
      var ok = 0;
      for (var i = 0; i < list.length; i++) {
        var cb = list[i], it = items[cb.dataset.i], res = cb.parentNode.querySelector('.lt-ex-res');
        prog(i + 1, list.length, '拿掉標籤：' + it.nick);
        try {
          var found = (await searchContacts(it.nick)).filter(function (c) { return c.contactId === it.id; })[0];
          if (!found) { res.innerHTML = '<span class="lt-red">失敗：找不到這個 LINE</span>'; continue; }
          var cur = found.tagIds || [];
          if (cur.indexOf(tagId) < 0) { res.innerHTML = '<span class="lt-muted">（原本就沒有）</span>'; cb.disabled = true; continue; }
          await setContactTags(it.id, cur.filter(function (t) { return t !== tagId; }));
          res.innerHTML = '<span class="lt-green">✔ 已拿掉</span>'; cb.disabled = true; ok++;
        } catch (e) { res.innerHTML = '<span class="lt-red">失敗：' + esc(e.message) + '</span>'; }
        await sleep(250);
      }
      busy(false);
      getTags().then(function (t) { state.tags = t; fillTags(); });
      $('.lt-prog').textContent = '拿掉標籤完成：成功 ' + ok + ' / ' + list.length + ' 個。';
      count();
    };
    count();
  }

  /* 上完標籤記到官方LINE小幫手的「發送紀錄總表」（單獨使用時略過）：成功＝新加上或原本就有，未成功＝失敗／略過／停止 */
  function logTagTask(name, results) {
    if (!window.OLH || !results.length) return;
    var tk = window.OLH.newTask('標籤', name, results.length);
    tk.ok = results.filter(function (r) { return r === '成功' || r === '原本就有'; }).length;
    tk.notOk = tk.fail = results.length - tk.ok;
    tk.status = '已結束';
    window.OLH.saveTask(tk);
  }

  /* ========== 分頁切換 ========== */
  $('.lt-tab1').onclick = function () { $('.lt-t1').style.display = ''; $('.lt-t2').style.display = 'none'; this.classList.add('on'); $('.lt-tab2').classList.remove('on'); };
  $('.lt-tab2').onclick = function () { $('.lt-t2').style.display = ''; $('.lt-t1').style.display = 'none'; this.classList.add('on'); $('.lt-tab1').classList.remove('on'); };

  /* ========== 依名稱開頭上標籤 ========== */

  /*
    把聯絡人分三組（prefix 例如 115）：
    A＝名稱開頭就是 115；B＝115 出現在名稱中間（兄弟姊妹共用的 LINE）；
    C＝只寫兩碼「15」（例如「15武陵…」），要人工判斷。
    數字後面再接數字也算（金頭腦的名稱是 6 碼學號，例如「180056郭…」輸入 18 要找得到），
    這種另外標 digitAfter，摘要會列出有幾個，讓人看一下。
  */
  function classifyByPrefix(contacts, prefix) {
    var p = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var isNum = /^\d+$/.test(prefix);
    var reB = new RegExp((isNum ? '(^|\\D)' : '') + p);
    var short = /^1\d\d$/.test(prefix) ? prefix.slice(1) : null;
    var reC = short ? new RegExp('(^|\\D)' + short + '(?=[^\\d\\s])') : null;
    var g = { A: [], B: [], C: [] };
    contacts.forEach(function (c) {
      if (c.spam) return;
      var nick = displayName(c).trim();
      var item = { contactId: c.contactId, nick: nick, tagIds: c.tagIds || [] };
      var mB = reB.exec(nick);
      if (nick.indexOf(prefix) === 0) { item.group = 'A'; g.A.push(item); item.digitAfter = isNum && /\d/.test(nick.charAt(prefix.length)); }
      else if (mB) { item.group = 'B'; g.B.push(item); item.digitAfter = isNum && /\d/.test(nick.charAt(mB.index + mB[0].length)); }
      else if (reC && reC.test(nick)) { item.group = 'C'; g.C.push(item); }
    });
    return g;
  }

  /* 上標籤：items 是要上的人；會重新讀最新標籤，有排除標籤或已經有的就跳過 */
  async function applyToItems(items, tagId, excludeIds, onProgress, shouldStop) {
    for (var i = 0; i < items.length; i++) {
      if (shouldStop && shouldStop()) { for (var k = i; k < items.length; k++) items[k].result = '未處理（已停止）'; break; }
      var it = items[i];
      if (onProgress) onProgress(i + 1, items.length, it.nick);
      var cur = null;
      try {
        var found = (await searchContacts(it.nick)).filter(function (c) { return c.contactId === it.contactId; })[0];
        cur = found ? (found.tagIds || []) : it.tagIds;
        if (cur.indexOf(tagId) >= 0) { it.result = '原本就有'; continue; }
        var ex = cur.filter(function (t) { return excludeIds.indexOf(t) >= 0; });
        if (ex.length) { it.result = '略過（剛被加了排除的標籤）'; continue; }
        await setContactTags(it.contactId, cur.concat([tagId]));
        it.result = '成功';
      } catch (e) { it.result = '失敗：' + e.message; }
      await sleep(200);
    }
    return items;
  }

  var st2 = { all: null, groups: null, exclude: {}, cPick: {}, uncheck: {}, targets: null, stop: false, busy: false };
  var q2 = function (s) { return $('.lt-t2').querySelector(s); };
  function prog2(t) { q2('.p-prog').textContent = t; }
  function busy2(b) {
    st2.busy = b;
    $('.lt-t2').querySelectorAll('button.lt-btn').forEach(function (x) { if (!x.classList.contains('p-stop')) x.disabled = b; });
    q2('.p-stop').style.display = b ? '' : 'none';
    if (b) setBar(q2('.p-bar')); else hideBar(q2('.p-bar'));
    if (!b) q2('.p-apply').disabled = !st2.targets;
  }
  function resetPreview() { st2.targets = null; q2('.p-apply').disabled = true; q2('.p-out').innerHTML = ''; }

  /* all＝true：不看名稱開頭，所有 LINE 好友都算（排除垃圾訊息、已封鎖／不是好友的） */
  async function loadPeople(all) {
    var prefix = all ? '' : q2('.lt-prefix').value.trim();
    if (!all && !prefix) { alert('請先輸入名稱開頭，例如 115；或按「找出所有 LINE 好友」。'); return; }
    busy2(true); resetPreview(); st2.exclude = {}; st2.cPick = {}; st2.uncheck = {};
    /* 進度條：總人數用這台電腦上次讀到的人數估計（第一次不知道總數，就顯示跑動的動畫＋已讀人數） */
    var TOTAL_KEY = 'lt-contacts-total-' + botId, total = 0;
    try { total = parseInt(localStorage.getItem(TOTAL_KEY), 10) || 0; } catch (e) { }
    var bar1 = q2('.p-bar1');
    q2('.p-prog1').textContent = '讀取聯絡人中…'; setBar(bar1, 0, total, '已讀 0 人');
    try {
      st2.all = await allContacts(function (n) {
        q2('.p-prog1').textContent = '讀取聯絡人中… ' + n + ' 人' + (total ? '（上次共 ' + total + ' 人）' : '');
        if (total && n <= total) setBar(bar1, n, total); else setBar(bar1, 0, 0, '已讀 ' + n + ' 人');
      });
      try { localStorage.setItem(TOTAL_KEY, String(st2.all.length)); } catch (e) { }
      setBar(bar1, 1, 1); q2('.p-prog1').textContent = '讀取完成：共 ' + st2.all.length + ' 人。';
      st2.prefix = all ? '（所有好友）' : prefix;
      if (all) {
        var friends = [], notFriend = 0, spam = 0;
        st2.all.forEach(function (c) {
          if (c.spam) { spam++; return; }
          if (c.friend === false) { notFriend++; return; }
          friends.push({ contactId: c.contactId, nick: displayName(c).trim(), tagIds: c.tagIds || [], group: 'A' });
        });
        st2.groups = { A: friends, B: [], C: [] };
        q2('.p-sum').innerHTML = '<div class="lt-box">共讀取 ' + st2.all.length + ' 個聯絡人：<br>' +
          '<b>LINE 好友：' + friends.length + '</b> 個（全部算進來）<br>' +
          '<span class="lt-muted">不算：已封鎖／不是好友 ' + notFriend + ' 個、垃圾訊息 ' + spam + ' 個</span></div>';
      } else {
      st2.groups = classifyByPrefix(st2.all, prefix);
      var g = st2.groups;
      q2('.p-sum').innerHTML = '<div class="lt-box">共讀取 ' + st2.all.length + ' 個聯絡人，跟「' + esc(prefix) + '」有關的：<br>' +
        'A. 名稱開頭是 ' + esc(prefix) + '：<b>' + g.A.length + '</b> 個<br>' +
        'B. ' + esc(prefix) + ' 在名稱中間（兄弟姊妹共用）：<b>' + g.B.length + '</b> 個（會算進來）<br>' +
        (g.C.length || /^1\d\d$/.test(prefix) ? 'C. 只寫兩碼「' + esc(prefix.slice(1)) + '」：<b>' + g.C.length + '</b> 個（預覽時自己勾）' : '') +
        (function () {
          var d = g.A.concat(g.B).filter(function (t) { return t.digitAfter; });
          return d.length ? '<br><span class="lt-muted">A、B 裡有 ' + d.length + ' 個是「' + esc(prefix) + '」後面還接數字（例如 ' + esc(d[0].nick.slice(0, 12)) + '），也算進來了；不對的話預覽時取消勾選。</span>' : '';
        })() + '</div>';
      }
      renderExclude();
      ['.p-s2', '.p-s3', '.p-s4'].forEach(function (s) { q2(s).style.display = ''; });
      prog2('讀取完成。請勾選要扣掉的標籤、輸入新標籤，再按「預覽名單」。');
    } catch (e) { alert('讀取失敗：' + e.message); prog2(''); q2('.p-prog1').textContent = ''; }
    hideBar(bar1);
    busy2(false);
  }
  q2('.p-load').onclick = function () { loadPeople(false); };
  q2('.p-loadall').onclick = function () { loadPeople(true); };

  function renderExclude() {
    var g = st2.groups, cnt = {};
    g.A.concat(g.B, g.C).forEach(function (it) { it.tagIds.forEach(function (t) { cnt[t] = (cnt[t] || 0) + 1; }); });
    var kw = q2('.p-filter').value.trim();
    var list = state.tags.filter(function (t) { return cnt[t.tagId] && (!kw || t.name.indexOf(kw) >= 0); })
      .sort(function (a, b) { return cnt[b.tagId] - cnt[a.tagId]; });
    q2('.p-ex').innerHTML = list.length ? list.map(function (t) {
      return '<label class="lt-c"><input type="checkbox" data-t="' + esc(t.tagId) + '"' + (st2.exclude[t.tagId] ? ' checked' : '') + '> ' +
        esc(t.name) + ' <span class="lt-muted">（這群裡有 ' + cnt[t.tagId] + ' 個）</span></label>';
    }).join('') : '<span class="lt-muted">沒有符合的標籤</span>';
    q2('.p-ex').querySelectorAll('input').forEach(function (cb) {
      cb.onchange = function () { if (this.checked) st2.exclude[this.dataset.t] = 1; else delete st2.exclude[this.dataset.t]; resetPreview(); };
    });
  }
  q2('.p-filter').oninput = function () { if (st2.groups) renderExclude(); };

  q2('.p-newtag').oninput = function () {
    var name = this.value.trim(), t = state.tags.filter(function (x) { return x.name === name; })[0];
    q2('.p-tagnote').innerHTML = !name ? '' : t ? '<span class="lt-warn">後台已經有「' + esc(name) + '」（目前 ' + t.count + ' 個），會直接加在這個標籤上。</span>'
      : '這是新標籤，按「開始上標籤」時會自動建立。';
    resetPreview();
  };

  function exIds() { return Object.keys(st2.exclude); }
  function exNames(it) { return it.tagIds.filter(function (t) { return st2.exclude[t]; }).map(tagName); }

  q2('.p-preview').onclick = function () {
    if (!st2.groups) { alert('請先按「找出這些人」或「找出所有 LINE 好友」。'); return; }
    var newName = q2('.p-newtag').value.trim();
    if (!newName) { alert('請輸入要上的新標籤名稱。'); return; }
    var existing = state.tags.filter(function (x) { return x.name === newName; })[0];
    if (existing && st2.exclude[existing.tagId]) { alert('新標籤不能同時是要扣掉的標籤。'); return; }
    st2.newName = newName; st2.newTagId = existing ? existing.tagId : null;
    renderPreview2();
  };

  function renderPreview2() {
    var g = st2.groups, keep = [], removed = [], had = [];
    function sort(it) {
      if (exNames(it).length) removed.push(it);
      else if (st2.newTagId && it.tagIds.indexOf(st2.newTagId) >= 0) had.push(it);
      else keep.push(it);
    }
    g.A.forEach(sort); g.B.forEach(sort);
    var cRows = g.C.map(function (it) { return { it: it, ex: exNames(it), had: st2.newTagId && it.tagIds.indexOf(st2.newTagId) >= 0 }; });
    st2.keep = keep; st2.removedList = removed;
    function count() {
      var n = keep.filter(function (it) { return !st2.uncheck[it.contactId]; }).length;
      cRows.forEach(function (r) { if (!r.ex.length && !r.had && st2.cPick[r.it.contactId]) n++; });
      return n;
    }
    var h = '<div class="lt-box">新標籤：<b>' + esc(st2.newName) + '</b>' + (st2.newTagId ? '（已存在）' : '（會新建）') +
      '<br>這次會上 <b class="p-total">' + count() + '</b> 個 LINE；扣掉 <b>' + removed.length + '</b> 個（有勾選的標籤）' +
      (had.length ? '；' + had.length + ' 個原本就有新標籤' : '') + '</div>';
    if (cRows.length) {
      h += '<h4 style="margin:12px 0 4px">C 組：只寫兩碼，請判斷要不要上</h4><div class="lt-scroll">';
      cRows.forEach(function (r) {
        h += '<label class="lt-c"><input type="checkbox" class="p-c" data-id="' + esc(r.it.contactId) + '"' +
          (st2.cPick[r.it.contactId] ? ' checked' : '') + (r.ex.length || r.had ? ' disabled' : '') + '> ' + esc(r.it.nick) +
          (r.ex.length ? ' <span class="lt-warn">（有排除標籤：' + esc(r.ex.join('、')) + '）</span>' : '') +
          (r.had ? ' <span class="lt-green">（原本就有）</span>' : '') + '</label>';
      });
      h += '</div>';
    }
    h += '<h4 style="margin:12px 0 4px">要上的名單（' + keep.length + '，可取消勾選）</h4><div class="lt-scroll">';
    keep.forEach(function (it) {
      h += '<label class="lt-c"><input type="checkbox" class="p-k" data-id="' + esc(it.contactId) + '"' + (st2.uncheck[it.contactId] ? '' : ' checked') + '> ' +
        esc(it.nick) + (it.group === 'B' ? ' <span class="lt-muted">（中間有）</span>' : '') +
        (it.digitAfter ? ' <span class="lt-muted">（後面接數字）</span>' : '') + '</label>';
    });
    h += '</div>';
    h += '<details style="margin-top:8px"><summary>扣掉的人（' + removed.length + '）</summary><div class="lt-scroll">' +
      removed.map(function (it) { return esc(it.nick) + ' <span class="lt-muted">← ' + esc(exNames(it).join('、')) + '</span>'; }).join('<br>') + '</div></details>';
    q2('.p-out').innerHTML = h;
    q2('.p-out').querySelectorAll('input.p-c').forEach(function (cb) {
      cb.onchange = function () { if (this.checked) st2.cPick[this.dataset.id] = 1; else delete st2.cPick[this.dataset.id]; q2('.p-total').textContent = count(); };
    });
    q2('.p-out').querySelectorAll('input.p-k').forEach(function (cb) {
      cb.onchange = function () { if (this.checked) delete st2.uncheck[this.dataset.id]; else st2.uncheck[this.dataset.id] = 1; q2('.p-total').textContent = count(); };
    });
    st2.cRows = cRows;
    st2.targets = true; q2('.p-apply').disabled = false;
    prog2('預覽完成。確認名單後按「開始上標籤」。');
  }

  function currentTargets() {
    var t = st2.keep.filter(function (it) { return !st2.uncheck[it.contactId]; });
    st2.cRows.forEach(function (r) { if (!r.ex.length && !r.had && st2.cPick[r.it.contactId]) t.push(r.it); });
    return t.map(function (it) { return { contactId: it.contactId, nick: it.nick, tagIds: it.tagIds, group: it.group }; });
  }

  q2('.p-stop').onclick = function () { st2.stop = true; prog2('停止中，做完目前這一個就停…'); };

  q2('.p-apply').onclick = async function () {
    if (!st2.targets || st2.busy) return;
    var targets = currentTargets();
    if (!targets.length) { alert('沒有要上的人。'); return; }
    if (!confirm('帳號：' + (state.botName || '') + '\n要幫 ' + targets.length + ' 個 LINE 加上標籤「' + st2.newName + '」' +
      (st2.newTagId ? '' : '（會先建立這個新標籤）') + '\n原本的標籤會保留。確定嗎？')) return;
    busy2(true); st2.stop = false;
    try {
      prog2('準備標籤…');
      var tagId = await ensureTag(st2.newName);
      st2.newTagId = tagId;
      state.tags = await getTags(); fillTags();
      await applyToItems(targets, tagId, exIds(), function (i, n, nick) { prog2('上標籤中 ' + i + ' / ' + n + '：' + nick); setBar(q2('.p-bar'), i, n); }, function () { return st2.stop; });
      logTagTask(st2.newName, targets.map(function (x) { return x.result || ''; }));
      prog2('上完了，正在做漏上檢查（重新讀取全部聯絡人）…');
      var total = st2.all ? st2.all.length : 0;
      setBar(q2('.p-bar'), 0, total);
      var fresh = await allContacts(function (n) { prog2('漏上檢查：讀取聯絡人 ' + n + ' 人'); setBar(q2('.p-bar'), Math.min(n, total), total); });
      renderResult2(targets, fresh, tagId);
      prog2(st2.stop ? '已停止。' : '完成！');
    } catch (e) { alert('發生錯誤：' + e.message); prog2('發生錯誤：' + e.message); }
    st2.targets = null; busy2(false);
  };

  /* 依名稱開頭：結束此階段任務，全部清空回到一開始 */
  function endTask2() {
    if (st2.busy) return;
    st2.all = null; st2.groups = null; st2.exclude = {}; st2.cPick = {}; st2.uncheck = {}; st2.targets = null; st2.newName = ''; st2.newTagId = null;
    q2('.lt-prefix').value = ''; q2('.p-newtag').value = ''; q2('.p-tagnote').innerHTML = ''; q2('.p-filter').value = '';
    q2('.p-sum').innerHTML = ''; q2('.p-ex').innerHTML = ''; q2('.p-prog1').textContent = ''; q2('.p-out').innerHTML = '';
    ['.p-s2', '.p-s3', '.p-s4'].forEach(function (s) { q2(s).style.display = 'none'; });
    q2('.p-apply').disabled = true; hideBar(q2('.p-bar')); hideBar(q2('.p-bar1'));
    prog2('');
    q2('.p-sum').innerHTML = '<div class="lt-muted">✔ 已結束這一批，全部清空了，可以輸入下一個名稱開頭。</div>';
  }

  function renderResult2(targets, fresh, tagId) {
    var byId = {}; fresh.forEach(function (c) { byId[c.contactId] = c; });
    var want = {}; targets.forEach(function (t) { want[t.contactId] = 1; });
    var removedIds = {}; st2.removedList.forEach(function (it) { removedIds[it.contactId] = 1; });
    var ok = [], missing = [], failed = [], skipped = [], extra = [], wrong = [];
    targets.forEach(function (t) {
      var c = byId[t.contactId], has = c && (c.tagIds || []).indexOf(tagId) >= 0;
      if (t.result && t.result.indexOf('失敗') === 0) failed.push(t);
      else if (t.result && t.result.indexOf('略過') === 0) skipped.push(t);
      if (has) ok.push(t); else if (!(t.result && t.result.indexOf('略過') === 0)) missing.push(t);
    });
    fresh.forEach(function (c) {
      if ((c.tagIds || []).indexOf(tagId) < 0 || want[c.contactId]) return;
      if (removedIds[c.contactId]) wrong.push(displayName(c)); else extra.push(displayName(c));
    });
    var tcount = (state.tags.filter(function (x) { return x.tagId === tagId; })[0] || {}).count;
    var h = '<div class="lt-box">帳號：<b>' + esc(state.botName || '') + '</b>　標籤：<b>' + esc(st2.newName) + '</b><br>' +
      '預計 <b>' + targets.length + '</b> 個，確認有上到 <b>' + ok.length + '</b> 個。後台這個標籤目前共 <b>' +
      fresh.filter(function (c) { return (c.tagIds || []).indexOf(tagId) >= 0; }).length + '</b> 個。</div>';
    h += '<h4 style="margin:12px 0 4px">上標籤結果（' + ok.length + '）</h4><div class="lt-scroll"><table><tr><th style="width:60px">類型</th><th>LINE 名稱</th></tr>' +
      ok.map(function (t) { return '<tr><td>' + ({ A: (st2.prefix === '（所有好友）' ? '好友' : '開頭'), B: '中間', C: '兩碼' }[t.group] || '') + '</td><td>' + esc(t.nick) + '</td></tr>'; }).join('') + '</table></div>';
    h += '<h4 style="margin:14px 0 4px">漏上檢查</h4>';
    if (!missing.length && !failed.length && !wrong.length && !extra.length) h += '<div class="lt-box lt-green">✔ 該上的都上了，扣掉的人也都沒有被上到。</div>';
    if (missing.length) h += '<div class="lt-box"><span class="lt-red">少上的（' + missing.length + '）</span>：<div class="lt-scroll">' +
      missing.map(function (t) { return esc(t.nick) + (t.result ? ' <span class="lt-muted">（' + esc(t.result) + '）</span>' : ''); }).join('<br>') + '</div>' +
      '<div class="lt-muted">可以再按一次「預覽名單」→「開始上標籤」補上。</div></div>';
    if (wrong.length) h += '<div class="lt-box"><span class="lt-red">扣掉的人卻有新標籤（' + wrong.length + '）</span>：<div class="lt-scroll">' + wrong.map(esc).join('<br>') + '</div></div>';
    if (skipped.length) h += '<div class="lt-box"><span class="lt-warn">略過（' + skipped.length + '）</span>：上標籤當下發現已有排除的標籤：<br>' + skipped.map(function (t) { return esc(t.nick); }).join('<br>') + '</div>';
    if (extra.length) h += '<div class="lt-box"><span class="lt-warn">多出來的（' + extra.length + '）</span>：有新標籤，但不在這次名單裡：<div class="lt-scroll">' + extra.map(esc).join('<br>') +
      '</div><div class="lt-muted">如果新標籤以前就存在，這些可能是以前上的。</div></div>';
    h += '<button class="lt-btn lt-sec p-copy">複製結果（可貼到 Excel）</button>';
    h += '<div style="margin-top:10px"><button class="lt-btn p-endtask" style="background:#2e7d32;border-color:#2e7d32;color:#fff">✔ 結束此階段任務（清空，準備下一批）</button></div>';
    q2('.p-out').innerHTML = h;
    q2('.p-endtask').onclick = endTask2;
    q2('.p-copy').onclick = function () {
      var lines = ['帳號\t' + (state.botName || ''), '標籤\t' + st2.newName, '', '類型\tLINE 名稱\t結果'];
      targets.forEach(function (t) { lines.push(({ A: (st2.prefix === '（所有好友）' ? '好友' : '開頭'), B: '中間', C: '兩碼' }[t.group] || '') + '\t' + t.nick + '\t' + (byId[t.contactId] && (byId[t.contactId].tagIds || []).indexOf(tagId) >= 0 ? '有上到' : '沒上到 ' + (t.result || ''))); });
      if (extra.length) { lines.push('', '多出來的'); extra.forEach(function (n) { lines.push('\t' + n); }); }
      if (wrong.length) { lines.push('', '扣掉的人卻有新標籤'); wrong.forEach(function (n) { lines.push('\t' + n); }); }
      var text = lines.join('\n');
      navigator.clipboard.writeText(text).then(function () { alert('已複製！'); }, function () { prompt('請手動複製：', text); });
    };
  }

  /* 給 Claude 用的介面 */
  window.LineTagger = { botId: botId, getTags: getTags, searchContacts: searchContacts, pickNames: pickNames, parseText: parseText,
    preview: preview, apply: apply, check: check, shortLabel: shortLabel,
    allContacts: allContacts, classifyByPrefix: classifyByPrefix, ensureTag: ensureTag, applyToItems: applyToItems };
})();

})(mount('tag'));

/* ===== line-messages.js ===== */
(function (__mount) {
/*
  LINE 官方帳號「批次發訊息」小工具
  用法：在 chat.line.biz（LINE 官方帳號聊天後台）按書籤列的「批次發訊息」。
  兩種模式：
    統一訊息：名單（Excel 或貼姓名）＋一段訊息，每個人收到一樣的內容（可用 [姓名] 代入）。
    每人不同：Excel 有「姓名」和「訊息」兩欄，每個人收到自己那一列的訊息。
  流程：名單 → 模式／訊息 → 搜尋預覽 → 輸入則數確認 → 發送 → 結果、漏發檢查、重發。
  發送、重發、防重複的部分和「批次發成績」是同一套（2026/10 已實測）。
  注意：本檔案只能用 區塊註解，不要用雙斜線註解（做成書籤時會壞掉）。
*/
(function () {
  'use strict';

  /* true＝可以發送；改成 false 就變成只能預覽 */
  var SEND_ENABLED = true;

  /* 統一訊息的公版範本（2026/11/02 改回 v1.14 以前的文字版，不用圖示條列）。要改範本文字就改這裡，改完重新產生、發布。
     [姓名] 會換成名單上的學生；其他 [方括號] 會在視窗裡出現填空欄（名稱有「日期」的用行事曆選）。 */
  var TEMPLATES = [
    { name: '1 作業沒寫', text: '【作業未完成】孩子[姓名]今日於[班別]作業未完成，請家長協助督促孩子確實完成回家作業，以達最佳學習效果，謝謝！' },
    { name: '2 輔導沒到', text: '孩子[姓名]今日於[班別]輔導未到班，請家長督促孩子主動於輔導課後，至櫃台領取考卷或索取電子檔，謝謝！' },
    { name: '3 缺課', text: '親愛的家長您好：貴子弟[姓名]於今日[班別]尚未到班上課，請家長協助提醒孩子於線上確實補課，特此通知您。〈補習班〉' },
    { name: '4 上課提醒', text: '【〈簡稱〉上課提醒】貴家長暨同學您好，明日[日期][時間][班別]，正常上課，請同學攜帶講義準時到班，謝謝！' },
    { name: '5 調課通知', text: '【調課通知】原定[日期][時間]的[班別]，將調整至以下時段：『[新日期][新時間]』' },
    { name: '5-2 停課提醒', text: '再次提醒您，明日[日期]的[班別]，原定課表為停課乙次，請同學不要跑來上課唷！' }
  ];

  /* 範本裡的補習班名稱跟著目前帳號換（2026/12/24）：〈補習班〉＝結尾署名、〈簡稱〉＝標題用。
     沒列到的帳號直接用後台的帳號名稱；讀不到帳號名稱就不寫，不會寫成別家。 */
  function orgOf(bot) {
    bot = String(bot || '').trim();
    if (/高群/.test(bot)) return { full: '高群補習班', brief: '高群' };
    if (/金頭腦/.test(bot)) return /名揚/.test(bot) ? { full: '金頭腦文教名揚校', brief: '金頭腦' } : { full: '金頭腦文教', brief: '金頭腦' };
    if (/空中美語/.test(bot)) return { full: '空中美語', brief: '空中美語' };
    return { full: bot, brief: bot };
  }
  function applyOrg(bot) {
    var g = orgOf(bot);
    TEMPLATES.forEach(function (t) { t.text = t.text.split('〈補習班〉').join(g.full).split('〈簡稱〉').join(g.brief); });
  }

  var PANEL_ID = 'lm-panel-2026';
  var old = document.getElementById(PANEL_ID);
  if (old) { old.style.display = old.style.display === 'none' ? 'block' : 'none'; return; }

  var botId = location.pathname.split('/')[1] || '';
  if (location.hostname !== 'chat.line.biz' || !/^U[0-9a-f]{32}$/.test(botId)) {
    alert('請先打開 LINE 官方帳號的聊天後台（chat.line.biz），並選好要用的帳號，再按一次。');
    return;
  }

  /* ========== 連線 ========== */
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function api(path) {
    return fetch(path, { headers: { 'Accept': 'application/json' }, credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) throw new Error('LINE 回應錯誤 ' + r.status);
      return r.json();
    });
  }
  var csrf = null;
  async function getCsrf() {
    if (!csrf) csrf = await (await fetch('/api/v1/csrfToken', { credentials: 'same-origin' })).json();
    return csrf;
  }
  function newSendId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2);
  }
  /* 發一則文字訊息（跟後台聊天室手動送出一樣）。回傳 HTTP 狀態碼；200＝成功、429＝太快被擋（確定沒送出） */
  async function sendText(chatId, text, sendId) {
    var c = await getCsrf(), headers = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
    headers[c.headerName] = c.token;
    var r = await fetch('/api/v1/bots/' + botId + '/chats/' + chatId + '/messages/send', {
      method: 'POST', headers: headers, credentials: 'same-origin',
      body: JSON.stringify({ type: 'text', text: text, sendId: sendId })
    });
    return r.status;
  }


  /* 發一張照片（跟後台聊天室按「傳送圖片」一樣）。回傳 HTTP 狀態碼 */
  async function sendFile(chatId, file, sendId) {
    var c = await getCsrf(), headers = { 'Accept': 'application/json' };
    headers[c.headerName] = c.token;
    var fd = new FormData();
    fd.append('file', file, file.name);
    fd.append('sendId', sendId);
    var r = await fetch('/api/v1/bots/' + botId + '/chats/' + chatId + '/messages/sendFile', {
      method: 'POST', headers: headers, credentials: 'same-origin', body: fd
    });
    return r.status;
  }
  /* 讀聊天室最新 50 則（只讀，不會變已讀）；讀不到回傳 null */
  async function recentSent(chatId) {
    try { var j = await api('/api/v3/bots/' + botId + '/chats/' + chatId + '/messages?limit=50'); return (j.list || []).filter(function (x) { return x.type === 'messageSent'; }); }
    catch (e) { return null; }
  }

  /* 送達確認：讀聊天室最新 50 則（只讀，不會變已讀），找這次發的那一則（用發送編號 sendId，或同樣文字＋時間）。
     回傳 true＝找到、false＝找不到、null＝讀不到 */
  async function inChat(chatId, sendId, text, sentAt) {
    try {
      var j = await api('/api/v3/bots/' + botId + '/chats/' + chatId + '/messages?limit=50');
      return (j.list || []).some(function (x) {
        return x.type === 'messageSent' && (x.sendId === sendId || (x.message && x.message.text === text && x.timestamp >= sentAt - 120000));
      });
    } catch (e) { return null; }
  }

  /* 防重複：記住 24 小時內發過的「同一個 LINE＋同一段內容」（只存在這台電腦的瀏覽器） */
  var SENT_KEY = 'lg-sent-log';
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); }
  function sentLog() {
    try { var o = JSON.parse(localStorage.getItem(SENT_KEY) || '{}'), now = Date.now(), k;
      for (k in o) if (now - o[k] > 86400000) delete o[k]; return o; } catch (e) { return {}; }
  }
  function markSent(chatId, text) { try { var o = sentLog(); o[chatId + ':' + hash(text)] = Date.now(); localStorage.setItem(SENT_KEY, JSON.stringify(o)); } catch (e) { } }
  function alreadySent(chatId, text) { return !!sentLog()[chatId + ':' + hash(text)]; }
  function unmarkSent(chatId, text) { try { var o = sentLog(); delete o[chatId + ':' + hash(text)]; localStorage.setItem(SENT_KEY, JSON.stringify(o)); } catch (e) { } }

  function searchContacts(q) {
    return api('/api/v2/bots/' + botId + '/contacts?query=' + encodeURIComponent(q) + '&limit=50').then(function (j) { return j.list || []; });
  }
  /* 姓名裡的「?」＝學生資料沒存到的難字（例如「?小明」），比對時當成任何一個字 */
  /* 2026/11/10 起：「?」照字面比對（使用者已把 LINE 後台名稱也改成有「?」，例如「116新興王?明…」），
     不把「?」當成任何字、不猜真名、訊息裡也不換字。下面用到 hasQ 的「猜字」程式都不會再跑。 */
  function hasQ(n) { return false; }
  /* 管理者指定「一定要操作人員自己選 LINE」的學生（存的是姓名的雜湊碼，程式裡不放姓名）：所有 LINE 都先不勾 */
  var MUST_PICK = ['1krrhvx', '1p3ys7y', '1d9m6ui', '14p94se', 'xkhtcp', '18nrnuc', '1fpj78y', '1an7oyk', 'o6sc15', '1v7dsn8', 'an2o01', 'j68vof', '1w2ihsk', 'dkm0e5', '1y8j1sn', '1896zb9', 'opqov3', '1gihadq', '5nithx', 'rx828n', '1nrmmd3', '1mh3d25', '16u6zyd', 'af9gdk', '1bqyixu', '7z6a24', '1stc2g9', '1tvjpnw', '1yh8fna'];
  function mustPick(n) { var x = 0x811c9dc5; for (var i = 0; i < n.length; i++) { x ^= n.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } return MUST_PICK.indexOf(x.toString(36)) >= 0; }
  /* 半形「?」和全形「？」當成一樣（字數一樣，位置不會跑掉） */
  function qn(s) { return String(s).replace(/？/g, '?'); }
  /* ========== 發不出去的學生存成 Excel（姓名、訊息），方便另外補發 ==========
     自己組 .xlsx（zip 不壓縮），不用外掛程式庫；存檔視窗預設開在桌面（瀏覽器不支援就照一般下載）。 */
  var CRC_T = null;
  function crc32(u8) {
    if (!CRC_T) { CRC_T = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC_T[n] = c >>> 0; } }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < u8.length; i++) crc = CRC_T[(crc ^ u8[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function zipStore(files) {
    var enc = new TextEncoder(), parts = [], central = [], off = 0;
    function u16(v) { return [v & 255, (v >>> 8) & 255]; }
    function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data);
      var head = [].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0));
      parts.push(new Uint8Array([0x50, 0x4b, 0x03, 0x04].concat(head)), name, data);
      central.push(new Uint8Array([0x50, 0x4b, 0x01, 0x02].concat(u16(20), head, u16(0), u16(0), u16(0), u32(0), u32(off))), name);
      off += 30 + name.length + data.length;
    });
    var size = central.reduce(function (s, a) { return s + a.length; }, 0);
    var end = new Uint8Array([0x50, 0x4b, 0x05, 0x06].concat(u16(0), u16(0), u16(files.length), u16(files.length), u32(size), u32(off), u16(0)));
    return new Blob(parts.concat(central, [end]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function xlsxBlob(rows) {
    function x(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, ''); }
    var sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<cols><col min="1" max="1" width="14" customWidth="1"/><col min="2" max="2" width="90" customWidth="1"/></cols><sheetData>' +
      rows.map(function (r, i) {
        return '<row r="' + (i + 1) + '">' + r.map(function (v, j) {
          return '<c r="' + 'AB'[j] + (i + 1) + '" t="inlineStr" s="' + (i ? 1 : 2) + '"><is><t xml:space="preserve">' + x(v) + '</t></is></c>';
        }).join('') + '</row>';
      }).join('') + '</sheetData></worksheet>';
    return zipStore([
      { name: '[Content_Types].xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
      { name: '_rels/.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="發不出去" sheetId="1" r:id="rId1"/></sheets></workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { name: 'xl/styles.xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="12"/><name val="Microsoft JhengHei"/></font><font><b/><sz val="12"/><name val="Microsoft JhengHei"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>' },
      { name: 'xl/worksheets/sheet1.xml', text: sheet }
    ]);
  }
  async function saveBlockedXlsx(kind) {
    var list = state.blockedItems || [];
    if (!list.length) return;
    var rows = [['姓名', '訊息']].concat(list.map(function (it) {
      var n = it.photos && it.photos.length ? '\n（另附 ' + it.photos.length + ' 張照片）' : '';
      return [it.realName || it.student, (it.text || '') + n];
    }));
    var d = new Date(), p = function (v) { return ('0' + v).slice(-2); };
    var name = kind + '發不出去_' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes()) + '.xlsx';
    var blob = xlsxBlob(rows);
    if (window.showSaveFilePicker) {
      try {
        var fh = await window.showSaveFilePicker({ suggestedName: name, startIn: 'desktop',
          types: [{ description: 'Excel 檔', accept: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'] } }] });
        var w = await fh.createWritable(); await w.write(blob); await w.close();
        alert('已存好：' + fh.name + '（' + list.length + ' 位）');
        return;
      } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    alert('已下載到「下載」資料夾：' + name);
  }
  /* 名單上的姓名 → 訊息裡用的真名（找要發給哪個 LINE 還是用名單上的姓名）：
     1. 名單裡夾了學校（為了分辨同名）：王武陵小明 → 王小明、王小明壢中 → 王小明、王小美(中山) → 王小美
     2. 有「?」：在名稱裡有寫「王?明」的 LINE 裡，找同一個名稱另外寫的真名，例如「117復旦王小明媽媽(王?明)」→ 王小明；
        沒寫真名、或寫了好幾種不一樣的，就維持「?」（不猜；也不看別人的 LINE） */
  var SCHOOLS = '武陵|壢中|同德|新興|慈文|中山|振聲|經國|復旦|桃高|陽明|青溪|建國|平鎮|內壢|中壢|大有|大成|自強|光明|永豐|南崁|仁和|龍潭|楊梅|八德|大園|青埔|治平|育達|成功|會稽|福豐|文昌|東興|龍安|建德|二橋|西門|北門|同安|中興|新明|大竹|康橋|薇閣|大溪|石門|林口|土城|元生|東山|康萊爾|莊敬|桃園';
  function realName(n, nicks) {
    var r = n.replace(/[（(][^()（）]{1,6}[)）]$/, ''), m;
    if (r.length === 5) {                              /* 3 個字的名字＋2 個字的學校 */
      if ((m = r.match(new RegExp('^(.)(' + SCHOOLS + ')(..)$')))) r = m[1] + m[3];
      else if ((m = r.match(new RegExp('^(...)(' + SCHOOLS + ')$')))) r = m[1];
    }
    /* 名單上的字和真名不一樣：後台名稱寫「名單上的名字(真名)」，例如「王小民(王小明)」→ 王小明
       （括號裡要是同樣字數、同一個姓的全名才算；「(中山)」「(明)」這種不算） */
    var fix = {};
    nicks.forEach(function (nick) {
      var i = qn(nick).indexOf(qn(n)); if (i < 0) return;
      var p = nick.slice(i + n.length).match(/^[（(]([^()（）]+)[)）]/);
      if (p && p[1] !== n && p[1].length === n.length && p[1][0] === n[0] && /^\p{Script=Han}+$/u.test(p[1])) fix[p[1]] = 1;
    });
    var fk = Object.keys(fix); if (fk.length === 1) return fk[0];
    if (/[?？]/.test(r)) {
      /* 只看「名稱裡有寫『王?明』」的那幾個 LINE：同一個名稱裡另外寫的真名（例如「117復旦王小明媽媽(王?明)」裡的「王小明」） */
      var found = {}, re = new RegExp(r.split(/[?？]/).map(function (s) { return s.replace(/[.*+^${}()|[\]\\\/]/g, '\\$&'); }).join('\\p{Script=Han}'), 'gu');
      nicks.forEach(function (nick) {
        if (qn(nick).indexOf(qn(n)) < 0) return;
        var mm; re.lastIndex = 0;
        while ((mm = re.exec(nick))) found[mm[0]] = 1;
      });
      var k = Object.keys(found); if (k.length === 1) r = k[0];
    }
    return r;
  }
  function nameMatch(nick, n) {
    if (!hasQ(n)) { var i = qn(nick).indexOf(qn(n)); return i < 0 ? null : { index: i, text: n }; }
    /* 名稱裡可能同時有「王?明」和「王大明」：優先用沒有問號的那個 */
    var re = new RegExp(n.split(/[?？]/).map(function (s) { return s.replace(/[.*+^${}()|[\]\\\/]/g, '\\$&'); }).join('[\\p{Script=Han}?？]'), 'gu'), m, first = null;
    while ((m = re.exec(nick))) {
      var r = { index: m.index, text: m[0], start: first ? first.start : m.index };   /* start＝名稱裡第一次出現的位置，用來比「前面那段」 */
      if (!hasQ(r.text)) return r;
      if (!first) first = r;
      re.lastIndex = m.index + 1;
    }
    return first;
  }
  /* 用真名和名單上的寫法（夾了年級／學校）都找一次，合在一起（同一個 LINE 只留一個） */
  async function searchBoth(n, orig, split) {
    var list = await searchName(n);
    if (split) list = mergeList(list, await searchSplit(n));
    if (orig && orig !== n) {
      var seen = {}; list.forEach(function (c) { seen[c.contactId] = 1; });
      (await searchName(orig)).forEach(function (c) { if (!seen[c.contactId]) { seen[c.contactId] = 1; list.push(c); } });
    }
    return list;
  }
  /* LINE 名稱中間夾了學校或年級（為了分辨同名）：名單寫「王小明」，LINE 是「115數資王壢中小明」「117王建國小明爸爸」。
     這些可能是不同的學生，所以只列出來、都先不勾，由操作人員選（2026/12/25） */
  function splitMatch(nick, n) {
    if (!/^[\u4e00-\u9fff]{3}$/.test(n)) return null;
    var m = new RegExp(n[0] + '(?:' + SCHOOLS + '|[國高小][一二三四五六])' + n.slice(1)).exec(nick);
    return m ? { index: m.index, text: m[0] } : null;
  }
  async function searchSplit(n) {
    if (!/^[\u4e00-\u9fff]{3}$/.test(n)) return [];
    var all = [], next = '', guard = 0;
    do {
      var j = await api('/api/v2/bots/' + botId + '/contacts?query=' + encodeURIComponent(n.slice(1)) + '&limit=50' + (next ? '&next=' + encodeURIComponent(next) : ''));
      all = all.concat(j.list || []); next = j.next; guard++;
    } while (next && guard < 10);
    return all.filter(function (c) { return splitMatch(displayName(c), n); });
  }
  function mergeList(a, b) {
    var seen = {}; a.forEach(function (c) { seen[c.contactId] = 1; });
    return a.concat(b.filter(function (c) { if (seen[c.contactId]) return false; seen[c.contactId] = 1; return true; }));
  }
  async function searchName(n) {
    if (!hasQ(n)) {
      if (!/[?？]/.test(n)) return searchContacts(n);
      /* 名字有問號：半形「?」、全形「？」各搜一次再合併（同一個 LINE 只留一次） */
      var a = await searchContacts(n.replace(/？/g, '?')), b = await searchContacts(n.replace(/\?/g, '？')), seen = {};
      return a.concat(b).filter(function (c) { if (seen[c.contactId]) return false; seen[c.contactId] = 1; return true; });
    }
    /* 用問號以外最長的一段去搜；一個字可能超過一頁，要全部翻完 */
    var q = n.split(/[?？]/).reduce(function (a, b) { return b.length >= a.length ? b : a; }, '');
    if (!q) return [];
    var all = [], next = '', guard = 0;
    do {
      var j = await api('/api/v2/bots/' + botId + '/contacts?query=' + encodeURIComponent(q) + '&limit=50' + (next ? '&next=' + encodeURIComponent(next) : ''));
      all = all.concat(j.list || []); next = j.next; guard++;
    } while (next && guard < 40);
    return all;
  }
  function getChat(id) { return api('/api/v1/bots/' + botId + '/chats/' + id).catch(function () { return null; }); }
  function displayName(c) { var p = c.profile || {}; return p.nickname || p.name || '(沒有名稱)'; }

  /* ========== 讀 Excel / 貼上 ========== */
  var NAME_HEADERS = ['姓名', '學生姓名', '學生', '名字', '中文姓名'];
  var MSG_HEADERS = ['訊息', '訊息內容', '內容', '要發的訊息', '通知內容'];

  /* 像不像姓名：2～6 個中文字，可以有「?」（難字）和最後的「(學校)」；例如 王?明、王武陵小明、王小美(中山) */
  var LOOKS_NAME = /^(?=.*[\u4e00-\u9fff])[\u4e00-\u9fff?？]{2,6}(?:[（(][^()（）]{1,6}[)）])?$/;  function parseText(text) {
    var lines = text.replace(/\r/g, '').split('\n').filter(function (l) { return l.trim(); });
    var sep = lines.some(function (l) { return l.indexOf('\t') >= 0; }) ? '\t' : ',';
    return lines.map(function (l) { return l.split(sep).map(function (s) { return s.replace(/^"|"$/g, '').trim(); }); });
  }

  /* 找出標題列（含「姓名」那一列），整理成 [{欄名: 值}]。
     統一訊息模式可以只貼一排姓名（沒有標題）：這時第一欄就當姓名。 */
  function toTable(rows) {
    var hr = -1, nameCol = -1;
    for (var r = 0; r < Math.min(rows.length, 10) && hr < 0; r++) {
      for (var c = 0; c < (rows[r] || []).length; c++) {
        if (NAME_HEADERS.indexOf(String(rows[r][c] || '').trim()) >= 0) { hr = r; nameCol = c; break; }
      }
    }
    var headers;
    if (hr < 0) {
      if (!rows.length) throw new Error('名單是空的。');
      /* 沒有「姓名」標題：自己找最像姓名（2～4 個中文字）的那一欄 */
      var best = 0, bestN = -1, width = Math.max.apply(null, rows.slice(0, 40).map(function (r) { return (r || []).length; }));
      for (var cc = 0; cc < width; cc++) {
        var n = rows.slice(0, 40).filter(function (r) { return LOOKS_NAME.test(String((r || [])[cc] || '').trim()); }).length;
        if (n > bestN) { bestN = n; best = cc; }
      }
      headers = []; headers[best] = '姓名'; nameCol = best; hr = -1; var guessed = bestN > 0;
    } else {
      headers = rows[hr].map(function (h) { return String(h || '').trim(); });
    }
    var records = [], seen = {};
    for (var i = hr + 1; i < rows.length; i++) {
      var row = rows[i] || [], rec = {}, any = false;
      headers.forEach(function (h, k) { if (!h) return; var v = row[k] == null ? '' : String(row[k]).trim(); rec[h] = v; if (v) any = true; });
      rec.__name = String(row[nameCol] || '').replace(/\s+/g, '');
      rec.__row = i + 1;
      if (!any || !rec.__name || NAME_HEADERS.indexOf(rec.__name) >= 0) continue;
      if (guessed && !LOOKS_NAME.test(rec.__name)) continue;   /* 自己判讀姓名時，不像姓名的列（標題、備註）跳過 */
      records.push(rec);
    }
    var msgHeader = MSG_HEADERS.filter(function (h) { return headers.indexOf(h) >= 0; })[0] || '';
    return { headers: headers.filter(Boolean), nameHeader: headers[nameCol], msgHeader: msgHeader, records: records, noHeader: hr < 0 };
  }

  /* Excel 的數字：整數照寫，小數最多留 1 位（例如 82.4615 → 82.5） */
  function fmt(v) {
    if (/^-?\d+\.\d{2,}$/.test(v)) { var n = Math.round(parseFloat(v) * 10) / 10; return String(n); }
    return v;
  }

  async function readXlsx(buf) {
    var dv = new DataView(buf), u8 = new Uint8Array(buf), eocd = -1;
    for (var i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 70000); i--) { if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; } }
    if (eocd < 0) throw new Error('這個檔案不是 .xlsx 格式');
    var count = dv.getUint16(eocd + 10, true), off = dv.getUint32(eocd + 16, true), files = {}, dec = new TextDecoder('utf-8');
    for (var k = 0; k < count; k++) {
      var method = dv.getUint16(off + 10, true), csize = dv.getUint32(off + 20, true);
      var nlen = dv.getUint16(off + 28, true), elen = dv.getUint16(off + 30, true), clen = dv.getUint16(off + 32, true), lho = dv.getUint32(off + 42, true);
      files[dec.decode(u8.subarray(off + 46, off + 46 + nlen))] = { method: method, csize: csize, lho: lho };
      off += 46 + nlen + elen + clen;
    }
    async function read(name) {
      var f = files[name]; if (!f) return null;
      var l = f.lho, start = l + 30 + dv.getUint16(l + 26, true) + dv.getUint16(l + 28, true), data = u8.subarray(start, start + f.csize);
      if (f.method === 0) return dec.decode(data);
      return await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    }
    var xml = function (t) { return new DOMParser().parseFromString(t, 'application/xml'); };
    var shared = [], sst = await read('xl/sharedStrings.xml');
    if (sst) {
      var sis = xml(sst).getElementsByTagName('si');
      for (var s = 0; s < sis.length; s++) { var ts = sis[s].getElementsByTagName('t'), str = ''; for (var q = 0; q < ts.length; q++) str += ts[q].textContent; shared.push(str); }
    }
    var sheetName = Object.keys(files).filter(function (n) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(n); })
      .sort(function (a, b) { return parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]); })[0];
    if (!sheetName) throw new Error('Excel 裡找不到工作表');
    var doc = xml(await read(sheetName)), rows = [], rowEls = doc.getElementsByTagName('row');
    for (var r = 0; r < rowEls.length; r++) {
      var cells = rowEls[r].getElementsByTagName('c'), row = [];
      var rn = parseInt(rowEls[r].getAttribute('r') || (r + 1)) - 1;
      for (var c = 0; c < cells.length; c++) {
        var ref = cells[c].getAttribute('r') || '', letters = ref.replace(/\d+/g, ''), idx = 0;
        for (var z = 0; z < letters.length; z++) idx = idx * 26 + (letters.charCodeAt(z) - 64);
        idx = letters ? idx - 1 : row.length;
        var t = cells[c].getAttribute('t'), v = cells[c].getElementsByTagName('v')[0], val = '';
        if (t === 's' && v) val = shared[parseInt(v.textContent)] || '';
        else if (t === 'inlineStr') { var it = cells[c].getElementsByTagName('t'); for (var w = 0; w < it.length; w++) val += it[w].textContent; }
        else if (v) val = fmt(v.textContent);
        row[idx] = val;
      }
      rows[rn] = row;
    }
    for (var e = 0; e < rows.length; e++) if (!rows[e]) rows[e] = [];
    return rows;
  }

  /* ========== 訊息 ========== */
  /* 把 [欄名] 或 {欄名} 換成資料；回傳 { text, missing: [空白的欄], unknown: [Excel 沒有的欄] } */
  function render(template, rec, headers) {
    var missing = [], unknown = [];
    var text = template.replace(/\{([^{}]+)\}|\[([^\[\]]+)\]/g, function (all, k1, k2) {
      var key = (k1 || k2).trim();
      if (headers.indexOf(key) < 0) { if (unknown.indexOf(key) < 0) unknown.push(key); return all; }
      var v = rec[key];
      if (!v) { if (missing.indexOf(key) < 0) missing.push(key); return ''; }
      return v;
    });
    return { text: text, missing: missing, unknown: unknown };
  }

  /* ========== 預覽（只讀） ==========
     規則（寧可不發，也不要發錯人）：
     - 只考慮「後台名稱裡有學生姓名」的 LINE
     - 名稱裡學生姓名「前面那段」不一樣 → 可能是不同人 → 先不勾（待確認，可一次全部勾選）
     - 訊息要用的欄位是空的（例如這一列沒寫訊息）→ 不發
     - 家長有未讀訊息 → 提醒 */
  async function preview(table, template, onProgress) {
    var out = [];
    var hasNameInTemplate = template.indexOf('{' + table.nameHeader + '}') >= 0 || template.indexOf('[' + table.nameHeader + ']') >= 0;
    for (var i = 0; i < table.records.length; i++) {
      var rec = table.records[i], n = rec.__name;
      if (onProgress) onProgress(i + 1, table.records.length, n);
      var msg = render(template, rec, table.headers);
      msg.text = msg.text.replace(/!/g, '！');   /* 驚嘆號一律全形 */
      var photos = table.photos || [];
      var key = msg.text + (photos.length ? '|照片:' + photos.map(function (f) { return f.name + '/' + f.size; }).join(',') + '|' + state.porder : '');
      var item ={ student: n, row: rec.__row, text: msg.text, photos: photos, key: key, missing: msg.missing, unknown: msg.unknown, contacts: [], warn: [], block: '' };
      var list;
      /* 指定要自己選的學生：名單上夾了年級（例如「姓＋國一＋名」），用真名去找 LINE、訊息裡也用真名 */
      var orig = n, pickN = mustPick(n);
      if (pickN) n = n.replace(/^(.)[國高小][一二三四五六](..)$/, '$1$2')
        .replace(new RegExp('^(.)(?:' + SCHOOLS + ')(..)$'), '$1$2').replace(new RegExp('^(...)(?:' + SCHOOLS + ')$'), '$1');
      if (n !== orig && msg.text.indexOf(orig) >= 0) {
        msg.text = msg.text.split(orig).join(n); item.text = msg.text;
        key = key.split(orig).join(n); item.key = key; item.realName = n;
      }
      item.searchName = n;
      /* 名單上的寫法也要找：例如「118振聲王國一小明媽媽」的 LINE 名稱就是夾了國一的（2026/12/17：只用真名找，這家人找不到） */
      try { list = await searchBoth(n, orig, true); } catch (e) { item.block = '搜尋失敗：' + e.message; out.push(item); continue; }
      /* 名稱中間夾了學校／年級的 LINE 也列出來 */
      var splitTxt = [];
      list.forEach(function (c) { var nick = displayName(c), m = !c.spam && !(nameMatch(nick, n) || nameMatch(nick, orig)) && splitMatch(nick, n); if (m && splitTxt.indexOf(m.text) < 0) splitTxt.push(m.text); });
      item.split = splitTxt.length > 0;
      var mt = function (nick) { return nameMatch(nick, n) || (n !== orig ? nameMatch(nick, orig) : null) || splitMatch(nick, n); };
      var mine = list.filter(function (c) { return mt(displayName(c)) && !c.spam; });
      var others = list.filter(function (c) { return !mt(displayName(c)) && !c.spam; });
      if (!mine.length) item.block = '找不到 LINE';
      var prefixes = {};
      mine.forEach(function (c) { var nick = displayName(c), m0 = mt(nick); prefixes[nick.slice(0, m0.start == null ? m0.index : m0.start).replace(/\s/g, '')] = 1; });
      /* 姓名有問號：訊息裡的姓名換成 LINE 後台名稱裡的字；對不出唯一的字就先不勾，不要把「?」發給家長 */
      var badName = false;
      if (hasQ(n) && mine.length) {
        var reals = {};
        /* 每個 LINE 名稱裡沒有問號的寫法都算一票，用最多的那個（跟兄弟姊妹、同一家人一樣先勾好，只做提醒） */
        mine.forEach(function (c) { var t = nameMatch(displayName(c), n).text; if (!hasQ(t)) reals[t] = (reals[t] || 0) + 1; });
        var realList = Object.keys(reals).sort(function (a, b) { return reals[b] - reals[a]; });
        if (realList.length) {
          item.realName = realList[0];
          if (realList.length > 1) item.warn.push('LINE 後台名稱有不只一種寫法（' + realList.join('、') + '），先用最多的「' + realList[0] + '」，請確認');
          msg.text = msg.text.split(n).join(item.realName); item.text = msg.text;
          key = key.split(n).join(item.realName); item.key = key;
          if (template.indexOf(n) >= 0 || hasNameInTemplate) item.warn.push('姓名有問號，訊息裡先用 LINE 後台名稱的「' + item.realName + '」，請確認這個字對不對');
        } else if (msg.text.indexOf(n) >= 0) {
          badName = true;
          item.warn.push('姓名有問號，LINE 後台名稱也對不出正確的字，訊息裡會出現「?」，請把名單改成正確姓名');
        }
      }
      var real = realName(n, mine.map(displayName));
      if (real !== n && msg.text.indexOf(n) >= 0) {
        item.realName = real;
        msg.text = msg.text.split(n).join(real); item.text = msg.text;
        key = key.split(n).join(real); item.key = key;
        item.warn.push('訊息裡的姓名用「' + real + '」（名單上是「' + n + '」），請確認');
      }
      var ambiguous = Object.keys(prefixes).length > 1;
      if (ambiguous) item.warn.push('找到的 LINE 看起來不是同一家人（名稱前面不一樣），請確認後再勾');
      var pick = (pickN || item.split) && mine.length > 0;
      if (pick) { item.mustPick = true; item.warn.push(item.split ? '有 LINE 的名稱中間夾了學校或年級（' + splitTxt.join('、') + '），可能是同名的不同學生，請自己勾選要發給哪一個（都先不勾）' : '這位有好幾個 LINE，請操作人員自己勾選要發給哪一個（都先不勾）'); }
      if (others.length) item.warn.push('另有 ' + others.length + ' 個 LINE 只有本名相符，已排除');
      if (msg.missing.length) item.warn.push('「' + msg.missing.join('、') + '」是空的，這位不會發');
      if (!msg.text.trim() && !msg.missing.length && !photos.length) item.warn.push('訊息是空的，這位不會發');
      for (var k = 0; k < mine.length; k++) {
        var c = mine[k], nick = displayName(c), chat = await getChat(c.contactId);
        var siblings = (nick.match(/\d{2,3}(?=[一-鿿])/g) || []).length >= 2;
        var note = [], dup = alreadySent(c.contactId, key);
        if (dup) note.push('24 小時內已經發過一樣的內容，預設不重發');
        if (msg.text.length > 4900) note.push('訊息太長，LINE 可能不收');
        if (nick.indexOf('本人') >= 0) note.push('這是學生本人的 LINE');
        if (chat && chat.read === false) note.push('家長有未讀訊息，記得回覆');
        if (hasQ(n)) note.push('比對到「' + nameMatch(nick, n).text + '」');
        if (c.friend === false) note.push('非好友/已封鎖，可能收不到');
        if (siblings && !hasNameInTemplate) note.push('兄弟姊妹共用的 LINE，訊息裡最好寫孩子姓名');
        var okToSend = !dup && !badName && (msg.text.trim() || photos.length) && msg.text.length <= 4900 && !msg.missing.length && !msg.unknown.length && c.friend !== false;
        item.contacts.push({ contactId: c.contactId, nick: nick, unread: !!(chat && chat.read === false), note: note.join('、'),
          checked: !!okToSend && !pick, pending: !!(ambiguous && okToSend && !pick), notFriend: c.friend === false });
        await sleep(120);
      }
      out.push(item);
      await sleep(150);
    }
    return out;
  }

  /* ========== 畫面 ========== */
  var P = '#' + PANEL_ID, MAIN = '#6a1b9a';
  var css = '' +
    P + '{position:fixed;top:12px;right:12px;width:600px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);overflow:auto;z-index:2147483000;background:#fff;color:#222;border:1px solid #cfd8dc;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.25);font:14px/1.5 "Microsoft JhengHei","PingFang TC",sans-serif}' +
    P + ' *{box-sizing:border-box}' +
    P + ' .lg-head{position:sticky;top:0;background:' + MAIN + ';color:#fff;padding:10px 14px;font-weight:bold;font-size:16px;display:flex;justify-content:space-between;align-items:center;z-index:1}' +
    P + ' .lg-x{cursor:pointer;background:none;border:none;color:#fff;font-size:20px;line-height:1}' +
    P + ' .lg-body{padding:12px 14px}' +
    P + ' .lg-step{margin-bottom:14px;padding-bottom:12px;border-bottom:1px dashed #ddd}' +
    P + ' .lg-step h4{margin:0 0 6px;font-size:15px}' +
    P + ' textarea{width:100%;font-size:14px;padding:6px;border:1px solid #ccc;border-radius:6px}' +
    P + ' button.lg-btn{padding:7px 12px;margin:4px 6px 0 0;border-radius:6px;border:1px solid ' + MAIN + ';background:' + MAIN + ';color:#fff;font-size:14px;cursor:pointer}' +
    P + ' button.lg-btn.lg-sec{background:#fff;color:' + MAIN + '}' +
    P + ' button.lg-chip{padding:2px 8px;margin:2px;border-radius:12px;border:1px solid #ce93d8;background:#f3e5f5;color:#4a148c;font-size:12px;cursor:pointer}' +
    P + ' button:disabled{opacity:.4;cursor:not-allowed}' +
    P + ' table{width:100%;border-collapse:collapse;margin-top:6px;font-size:13px}' +
    P + ' th,' + P + ' td{border-bottom:1px solid #eee;padding:6px 4px;text-align:left;vertical-align:top}' +
    P + ' th{background:#f5f7f8}' +
    P + ' .lg-muted{color:#777;font-size:12px}' +
    P + ' .lg-red{color:#d32f2f;font-weight:bold}' +
    P + ' .lg-warn{color:#e65100}' +
    P + ' .lg-box{background:#f5f7f8;border-radius:6px;padding:8px 10px;margin-top:6px}' +
    P + ' .lg-msg{white-space:pre-wrap;background:#e8f5e9;border-radius:8px;padding:6px 8px;margin-top:4px}' +
    P + ' .lg-banner{background:#fff3e0;color:#e65100;border-radius:6px;padding:6px 10px;margin-bottom:10px;font-weight:bold}' +
    P + ' label.lg-c{display:block;cursor:pointer}' +
    P + ' .lg-mode{display:block;padding:8px 10px;border:2px solid #e0e0e0;border-radius:8px;margin-bottom:6px;cursor:pointer}' +
    P + ' .lg-mode.on{border-color:' + MAIN + ';background:#f3e5f5}' +
    P + ' .lg-prog{margin-top:6px;color:' + MAIN + ';font-weight:bold}' +
    P + ' .lg-sendbox{border:2px solid #90caf9;background:#e3f2fd;border-radius:8px;padding:8px 10px;margin:6px 0}' +
    P + ' .lg-bar{position:relative;height:20px;background:#fff;border:1px solid #bbdefb;border-radius:10px;overflow:hidden;margin:6px 0}' +
    P + ' .lg-bar i{display:block;height:100%;width:0;background:' + MAIN + ';transition:width .25s}' +
    P + ' .lg-bar span{position:absolute;left:0;right:0;top:0;text-align:center;font-size:12px;line-height:20px;font-weight:bold;color:#222}' +
    P + ' .lg-done{border-radius:8px;padding:10px 12px;margin:6px 0;font-size:16px;font-weight:bold}' +
    P + ' .lg-done-ok{background:#e8f5e9;color:#1b5e20;border:2px solid #66bb6a}' +
    P + ' .lg-done-bad{background:#ffebee;color:#b71c1c;border:2px solid #ef5350}';

  var panel = document.createElement('div');
  panel.id = PANEL_ID;
  panel.innerHTML = '<style>' + css + '</style>' +
    '<div class="lg-head"><span>批次發訊息</span><button class="lg-x" title="關閉">×</button></div>' +
    '<div class="lg-body">' +
    (SEND_ENABLED ? '' : '<div class="lg-banner">預覽版：只會顯示每位家長會收到的內容，不會真的發送。</div>') +
    '<div class="lg-box" style="margin:0 0 12px">目前帳號：<b class="lg-bot">讀取中…</b></div>' +
    '<div class="lg-step"><h4>① 選模式</h4>' +
    '<label class="lg-mode on"><input type="radio" name="lm-mode" value="same" checked> <b>統一訊息</b>：每個人收到一樣的內容（可以用 [姓名] 代入名字）</label>' +
    '<label class="lg-mode"><input type="radio" name="lm-mode" value="each"> <b>每人不同</b>：Excel 有「姓名」和「訊息」兩欄，每個人收到自己那一列的訊息</label>' +
    '</div>' +
    '<div class="lg-step"><h4>② 名單</h4>' +
    '<div>選檔案（.xlsx / .csv）：<input type="file" class="lg-file" accept=".xlsx,.csv,.txt"></div>' +
    '<div class="lg-muted lg-paste-hint" style="margin:4px 0"></div>' +
    '<textarea class="lg-paste" style="height:70px"></textarea>' +
    '<div class="lg-info lg-muted"></div></div>' +
    '<div class="lg-step"><h4 class="lg-msg-title">③ 訊息內容</h4>' +
    '<div class="lg-tplbar" style="margin-bottom:6px">套用範本：<select class="lg-tsel" style="padding:4px;border:1px solid #ccc;border-radius:6px;font-size:14px"></select>' +
    ' <span class="lg-muted">選了之後可以在下面直接改字（只改這一次）</span></div>' +
    '<div class="lg-muted lg-msg-hint"></div>' +
    '<div class="lg-chips"></div>' +
    '<textarea class="lg-tpl" style="height:130px"></textarea>' +
    '<div class="lg-fill"></div>' +
    '<div class="lg-livepv" style="display:none;margin-top:8px"></div>' +
    '<div class="lg-photobar" style="margin-top:8px;padding:8px 10px;border:1px dashed #ce93d8;border-radius:8px;background:#fcf7fd">' +
    '📷 <b>附加照片</b>（可以不加）：<input type="file" class="lg-photo" accept="image/jpeg,image/png" multiple>' +
    '<div class="lg-muted">最多 5 張，每張 10MB 以內（jpg、png）。順序：' +
    '<label style="cursor:pointer"><input type="radio" name="lm-porder" value="text" checked> 先文字再照片</label> ' +
    '<label style="cursor:pointer"><input type="radio" name="lm-porder" value="photo"> 先照片再文字</label></div>' +
    '<div class="lg-thumbs" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"></div></div></div>' +
    '<div class="lg-step"><h4>④ 預覽</h4>' +
    '<div class="lg-schbar" style="margin-bottom:6px;padding:6px 8px;border:1px solid #90caf9;border-radius:8px;background:#f3f8fe">' +
    '<label style="cursor:pointer;margin-right:12px"><input type="radio" name="lm-when" value="now" checked> 立即發送</label>' +
    '<label style="cursor:pointer"><input type="radio" name="lm-when" value="later"> 📅 <b>預約發送</b></label>' +
    '<span class="lg-sch-when" style="display:none;margin-left:8px"><input type="date" class="lg-sch-date" style="padding:3px;border:1px solid #ccc;border-radius:6px"> ' +
    '<select class="lg-sch-time" style="padding:3px;border:1px solid #ccc;border-radius:6px"></select> <b class="lg-sch-show" style="color:#1565c0"></b></span>' +
    '<div class="lg-muted lg-sch-hint" style="display:none;margin-top:4px">由 LINE 在預約時間自動送出（電腦關著也會送）。只能預約<b>文字</b>（照片不會預約）；' +
    '每個聊天室同時只能有 1 則預約；時間以 10 分鐘為單位。建好後可以在 ⚙ →「📅 預約清單」查看或取消。</div></div>' +
    '<input type="hidden" class="lg-task">' +   /* 任務名稱：不用填，按「搜尋預覽」時自動取（管理者 2026/10/19 說畫面上拿掉） */
    '<button class="lg-btn lg-preview">搜尋預覽</button>' +
    (SEND_ENABLED
      ? '<button class="lg-btn lg-send" disabled title="先按「搜尋預覽」並確認內容" style="background:#c62828;border-color:#c62828">開始發送</button>' +
        '<button class="lg-btn lg-sec lg-stop" style="display:none;color:#c62828;border-color:#c62828">停止發送</button>'
      : '<button class="lg-btn lg-send" disabled title="預覽版還不能發送">開始發送（尚未開放）</button>') +
    '<div class="lg-prog"></div></div>' +
    '<div class="lg-out"></div>' +
    '</div>';
  __mount(panel);

  var $ = function (s) { return panel.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); };
  var state = { table: null, items: null, busy: false, sameText: '' };
  $('.lg-x').onclick = function () { panel.style.display = 'none'; };
  /* 讀到帳號名稱、範本換好補習班名稱之後，才可以選範本 */
  function botReady(name) { applyOrg(name); $('.lg-bot').textContent = name || botId; $('.lg-tsel').disabled = false; }
  $('.lg-tsel').disabled = true;
  api('/api/v1/bots/' + botId + '?noFilter=true').then(function (b) { botReady(b.name); }, function () { botReady(''); });

  function mode() { return panel.querySelector('input[name=lm-mode]:checked').value; }

  /* ========== 範本與填空 ========== */
  /* 範本全部寫在上面的 TEMPLATES，每台電腦都一樣（不另外存個人版本） */
  function tplText(name) { var t = TEMPLATES.filter(function (x) { return x.name === name; })[0]; return t ? t.text : ''; }
  function fillTplSelect() {
    $('.lg-tsel').innerHTML = '<option value="">－ 選一個範本 －</option>' + TEMPLATES.map(function (t) {
      return '<option value="' + esc(t.name) + '">' + esc(t.name) + '</option>';
    }).join('');
  }
  function isTemplateText(s) { return !s.trim() || TEMPLATES.some(function (t) { return t.text === s; }); }
  $('.lg-tsel').onchange = function () {
    var name = this.value; if (!name) return;
    var cur = $('.lg-tpl').value;
    if (!isTemplateText(cur) && !confirm('訊息框裡已經有內容，要換成「' + name + '」範本嗎？')) { this.value = ''; return; }
    $('.lg-tpl').value = tplText(name); renderFill(true);
  };

  /* 訊息裡名單沒有的 [方括號] → 填空欄；名稱有「日期」的用行事曆，會寫成 10/25(六) */
  state.fill = {};
  function knownHeaders() { return state.table ? state.table.headers : ['姓名']; }
  function fillKeys() {
    var keys = [], re = /\[([^\[\]]+)\]/g, m, txt = $('.lg-tpl').value, known = knownHeaders();
    while ((m = re.exec(txt))) { var k = m[1].trim(); if (known.indexOf(k) < 0 && keys.indexOf(k) < 0) keys.push(k); }
    return keys;
  }
  function fmtDate(v) {
    if (!v) return '';
    var p = v.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    return (+p[1]) + '/' + (+p[2]) + '(' + '日一二三四五六'.charAt(d.getDay()) + ')';
  }
  function fillValue(k) { var v = (state.fill[k] || '').trim(); return k.indexOf('日期') >= 0 ? fmtDate(v) : v; }

  /* 訊息預覽：用「吳政興」當範例，邊打字邊顯示家長會收到的樣子（還沒填的空格保留 [方括號]） */
  var SAMPLE_NAME = '吳政興';
  function renderLivePreview() {
    var box = $('.lg-livepv'); if (!box) return;
    var tpl = $('.lg-tpl').value, each = mode() === 'each';
    if (!tpl.trim() && !(state.photos && state.photos.length && !each)) { box.style.display = 'none'; return; }
    var nameH = state.table ? state.table.nameHeader : '姓名';
    var txt = tpl.replace(/\[([^\[\]]+)\]|\{([^{}]+)\}/g, function (all, a, b) {
      var k = (a || b).trim();
      if (k === '姓名' || k === nameH) return SAMPLE_NAME;
      if (each && state.table && k === state.table.msgHeader) return '（這一位在 Excel「' + k + '」欄的內容）';
      if (Object.prototype.hasOwnProperty.call(state.fill, k) && fillValue(k)) return fillValue(k);
      return all;
    }).replace(/!/g, '！');
    var nPh = !each && state.photos ? state.photos.length : 0;
    box.innerHTML = '<div class="lg-muted">👀 訊息預覽（範例：' + SAMPLE_NAME + '）</div>' +
      '<div class="lg-msg" style="max-width:360px">' + (txt.trim() ? esc(txt) : '<span class="lg-muted">（沒有文字，只發照片）</span>') +
      (nPh ? '<div style="display:flex;gap:4px;margin-top:6px;flex-wrap:wrap">' + state.photos.map(function (f) { return photoThumb(f, 110); }).join('') + '</div>' : '') + '</div>';
    box.style.display = 'block';
  }
  panel.addEventListener('input', function (e) { if (!e.target.closest('.lg-out')) setTimeout(renderLivePreview, 0); });
  panel.addEventListener('change', function (e) { if (!e.target.closest('.lg-out')) setTimeout(renderLivePreview, 0); });
  var lastKeys = '';
  function renderFill(force) {
    var keys = fillKeys(), sig = keys.join('|');
    if (sig === lastKeys && !force) return;
    lastKeys = sig;
    if (!keys.length) { $('.lg-fill').innerHTML = ''; return; }
    var h = '<div class="lg-box" style="background:#f3e5f5"><b>請填空格</b>（每個人都一樣）：';
    keys.forEach(function (k) {
      var isDate = k.indexOf('日期') >= 0, ph = isDate ? '' : (k.indexOf('時間') >= 0 ? '例如：14:00-17:00' : (k.indexOf('班別') >= 0 ? '例如：國二數資班' : ''));
      h += '<div style="margin-top:6px">[' + esc(k) + ']：<input ' + (isDate ? 'type="date"' : 'type="text"') + ' data-k="' + esc(k) + '" placeholder="' + ph + '" value="' + esc(state.fill[k] || '') + '" style="width:60%;padding:4px;border:1px solid #ccc;border-radius:6px;font-size:14px">' +
        (isDate ? ' <span class="lg-muted lg-fmt" data-k="' + esc(k) + '">' + esc(fillValue(k)) + '</span>' : '') + '</div>';
    });
    $('.lg-fill').innerHTML = h + '</div>';
    $('.lg-fill').querySelectorAll('input').forEach(function (inp) {
      inp.oninput = inp.onchange = function () {
        state.fill[this.dataset.k] = this.value;
        var s = $('.lg-fill').querySelector('.lg-fmt[data-k="' + this.dataset.k + '"]'); if (s) s.textContent = fillValue(this.dataset.k);
      };
    });
  }
  $('.lg-tpl').addEventListener('input', function () { renderFill(false); });
  fillTplSelect();

  /* 切換模式：調整說明文字與訊息框 */
  function applyMode() {
    var m = mode(), t = state.table;
    panel.querySelectorAll('.lg-mode').forEach(function (l) { l.classList.toggle('on', l.querySelector('input').checked); });
    if (m === 'same') {
      $('.lg-paste-hint').textContent = '或直接貼上姓名（一行一位）。也可以從 Excel 連標題一起複製貼上。';
      $('.lg-paste').placeholder = '王小美\n陳大同\n張小華';
      $('.lg-msg-title').textContent = '③ 要發的訊息（每個人都一樣）';
      $('.lg-msg-hint').textContent = '可以點下面的按鈕插入 [姓名]，發送時會換成每位學生的名字。';
      if (/^\s*\[[^\]]+\]\s*$/.test($('.lg-tpl').value)) $('.lg-tpl').value = state.sameText || '';
      $('.lg-tpl').placeholder = '例如：\n親愛的家長您好：[姓名]下週六（10/25）停課一次，補課時間另行通知，謝謝！';
    } else {
      $('.lg-paste-hint').textContent = 'Excel 要有「姓名」和「訊息」兩欄（第一列是標題）。也可以從 Excel 連標題一起複製貼上。';
      $('.lg-paste').placeholder = '姓名\t訊息\n王小美\t小美這週作業還沒交喔\n陳大同\t大同下週二要補考';
      $('.lg-msg-title').textContent = '③ 訊息格式';
      $('.lg-msg-hint').textContent = '[訊息] 會換成 Excel 裡每個人那一列的訊息。前後可以加共同的開頭或結尾，例如「親愛的家長您好：[訊息]」。';
      if (!/\[[^\]]+\]/.test($('.lg-tpl').value)) state.sameText = $('.lg-tpl').value;
      $('.lg-tpl').value = '[' + ((t && t.msgHeader) || '訊息') + ']';
      $('.lg-tpl').placeholder = '';
    }
    $('.lg-tplbar').style.display = m === 'same' ? 'block' : 'none';
    $('.lg-photobar').style.display = m === 'same' ? 'block' : 'none';
    if (t) showInfo();
    renderFill(true);
  }
  panel.querySelectorAll('input[name=lm-mode]').forEach(function (r) { r.onchange = function () { state.items = null; $('.lg-out').innerHTML = ''; $('.lg-send').disabled = true; applyMode(); }; });

  function showInfo() {
    var t = state.table, m = mode();
    var info = '讀到 <b>' + t.records.length + '</b> 位' + (t.noHeader ? '（沒有標題列，第一欄當作姓名）' : '，欄位：' + esc(t.headers.join('、')));
    if (m === 'each') {
      if (t.msgHeader) info += '<br><b style="color:' + MAIN + '">訊息＝「' + esc(t.msgHeader) + '」那一欄</b>';
      else info += '<br><span class="lg-red">找不到「訊息」欄。每人不同模式需要一欄標題叫「訊息」。</span>';
      var empty = t.msgHeader ? t.records.filter(function (r) { return !r[t.msgHeader]; }).length : 0;
      if (empty) info += '<br><span class="lg-warn">有 ' + empty + ' 位的訊息是空的，這幾位不會發。</span>';
    }
    $('.lg-info').innerHTML = info;
    $('.lg-chips').innerHTML = t.headers.map(function (h) { return '<button class="lg-chip" data-h="' + esc(h) + '">[' + esc(h) + ']</button>'; }).join('');
    $('.lg-chips').querySelectorAll('button').forEach(function (b) {
      b.onclick = function () {
        var ta = $('.lg-tpl'), ins = '[' + this.dataset.h + ']', s = ta.selectionStart || ta.value.length;
        ta.value = ta.value.slice(0, s) + ins + ta.value.slice(ta.selectionEnd || s); ta.focus();
        ta.selectionStart = ta.selectionEnd = s + ins.length;
      };
    });
  }

  function setTable(rows) {
    try { state.table = toTable(rows); } catch (e) { state.table = null; $('.lg-info').innerHTML = '<span class="lg-red">' + esc(e.message) + '</span>'; $('.lg-chips').innerHTML = ''; return; }
    /* Excel 有「訊息」欄 → 自動切到「每人不同」 */
    if (state.table.msgHeader && mode() === 'same') { panel.querySelector('input[name=lm-mode][value=each]').checked = true; }
    applyMode();
    state.items = null; $('.lg-out').innerHTML = ''; $('.lg-send').disabled = true;
  }
  $('.lg-paste').oninput = function () { if (this.value.trim()) setTable(parseText(this.value)); };
  $('.lg-file').onchange = async function () {
    var f = this.files[0]; if (!f) return;
    try {
      var rows = /\.xlsx$/i.test(f.name) ? await readXlsx(await f.arrayBuffer()) : parseText(await f.text());
      setTable(rows);
      /* 下面的框只放判讀出來的姓名（每人不同模式再加「訊息」欄），比較好看懂；也可以直接在框裡改 */
      var tt = state.table;
      if (tt) $('.lg-paste').value = tt.msgHeader
        ? ['姓名\t' + tt.msgHeader].concat(tt.records.map(function (r) { return r.__name + '\t' + String(r[tt.msgHeader] || '').replace(/[\t\r\n]+/g, ' '); })).join('\n')
        : tt.records.map(function (r) { return r.__name; }).join('\n');
    }
    catch (e) { alert('讀取失敗：' + e.message + '\n可以改用「複製貼上」。'); }
  };
  applyMode();


  /* ========== 附加照片（只有統一訊息） ========== */
  state.photos = [];
  /* 照片縮圖：整張都看得到（不裁切）；點一下看大圖 */
  function photoThumb(f, size) {
    if (!f.__url) f.__url = URL.createObjectURL(f);
    return '<img class="lg-ph-img" src="' + f.__url + '" data-n="' + esc(f.name || '') + '" title="點一下看大圖" style="width:' + size + 'px;height:' + size + 'px;object-fit:contain;background:#fff;border-radius:6px;border:1px solid #ddd;cursor:zoom-in">';
  }
  panel.addEventListener('click', function (e) {
    var img = e.target.closest && e.target.closest('img.lg-ph-img'); if (!img) return;
    var ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:zoom-out';
    ov.innerHTML = '<img src="' + img.src + '" style="max-width:92vw;max-height:84vh;object-fit:contain;background:#fff;border-radius:8px;box-shadow:0 6px 30px rgba(0,0,0,.5)">' +
      '<div style="color:#fff;margin-top:10px;font:14px \'Microsoft JhengHei\',sans-serif">' + esc(img.dataset.n || '') + '　（點任何地方關閉）</div>';
    ov.onclick = function () { ov.remove(); };
    document.body.appendChild(ov);
  });
  function renderThumbs() {
    $('.lg-thumbs').innerHTML = state.photos.map(function (f, k) {
      return '<div style="position:relative;width:150px">' + photoThumb(f, 150) +
        '<button class="lg-ph-x" data-k="' + k + '" title="拿掉" style="position:absolute;top:-6px;right:-6px;width:24px;height:24px;font-size:15px;border-radius:50%;border:none;background:#c62828;color:#fff;cursor:pointer;line-height:20px;padding:0">×</button>' +
        '<div class="lg-muted" style="font-size:12px;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + esc(f.name || '') + '">' + (k + 1) + '. ' + esc(f.name || '') + '</div></div>';
    }).join('');
    $('.lg-thumbs').querySelectorAll('.lg-ph-x').forEach(function (b) {
      b.onclick = function () { state.photos.splice(+this.dataset.k, 1); renderThumbs(); photosChanged(); };
    });
  }
  function photosChanged() { state.items = null; $('.lg-out').innerHTML = ''; $('.lg-send').disabled = true; renderLivePreview(); }
  $('.lg-photo').onchange = function () {
    var bad = [];
    Array.prototype.forEach.call(this.files, function (f) {
      if (!/^image\/(jpeg|png)$/.test(f.type)) bad.push(f.name + '（不是 jpg／png）');
      else if (f.size > 10 * 1024 * 1024) bad.push(f.name + '（超過 10MB）');
      else if (state.photos.length >= 5) bad.push(f.name + '（最多 5 張）');
      else state.photos.push(f);
    });
    this.value = '';
    if (bad.length) alert('這些照片沒有加進去：\n' + bad.join('\n'));
    renderThumbs(); photosChanged();
  };
  panel.querySelectorAll('input[name=lm-porder]').forEach(function (r) { r.onchange = photosChanged; });

  function prog(i, n, name) { $('.lg-prog').textContent = '處理中 ' + i + ' / ' + n + '：' + name; }

  $('.lg-preview').onclick = async function () {
    if (state.busy) return;
    if (!state.table || !state.table.records.length) { alert('請先放名單。'); return; }
    var tpl = $('.lg-tpl').value.trim();
    var usePhotos = mode() === 'same' ? state.photos.slice() : [];
    if (!tpl && !usePhotos.length) { alert('請先寫要發的訊息，或附加照片。'); $('.lg-tpl').focus(); return; }
    state.porder = panel.querySelector('input[name=lm-porder]:checked').value;
    if (mode() === 'each' && !state.table.msgHeader && /\[訊息\]/.test(tpl)) { alert('Excel 裡找不到「訊息」欄。請在 Excel 加一欄標題叫「訊息」，或改用「統一訊息」。'); return; }
    /* 填空欄：全部填好才可以預覽；填的內容當成每個人都一樣的欄位 */
    var keys = fillKeys(), vals = {}, empty = [];
    keys.forEach(function (k) { vals[k] = fillValue(k); if (!vals[k]) empty.push('[' + k + ']'); });
    if (empty.length) { alert('還有空格沒填：' + empty.join('、')); var e1 = $('.lg-fill input'); if (e1) e1.focus(); return; }
    var t0 = state.table, table = { headers: t0.headers.concat(keys), nameHeader: t0.nameHeader, msgHeader: t0.msgHeader, photos: usePhotos,
      records: t0.records.map(function (r) { var o = {}, k; for (k in r) o[k] = r[k]; for (k in vals) o[k] = vals[k]; return o; }) };
    state.busy = true; this.disabled = true; $('.lg-send').disabled = true; $('.lg-out').innerHTML = '';
    try {
      {
        var tn = $('.lg-tsel') && $('.lg-tsel').value ? $('.lg-tsel').value.replace(/^[\d-]+\s*/, '') + '通知' : '';
        $('.lg-task').value = tn || (tpl.replace(/[\[\]【】\s]/g, '').slice(0, 12) || '照片通知');
      }
      state.items = await preview(table, tpl, prog); renderPreview();
      $('.lg-prog').textContent = SEND_ENABLED ? '預覽完成。請逐一確認內容與勾選，沒問題再按「' + (whenMode() === 'later' ? '📅 建立預約' : '開始發送') + '」。' : '預覽完成。';
      if (SEND_ENABLED) $('.lg-send').disabled = false;
    } catch (e) { alert('預覽失敗：' + e.message); }
    state.busy = false; this.disabled = false;
  };

  /* 有找到 LINE（或什麼都沒找到）但一個都沒勾的學生：訊息不會發出去，要明顯提醒 */
  function uncheckedList() {
    var out = [];
    state.items.forEach(function (it, ii) {
      if (it.block || (it.contacts.length && it.contacts.every(function (c) { return c.notFriend; }))) return;   /* 已列在「發不出去」 */
      if (it.contacts.some(function (c) { return c.checked; })) return;
      var why = it.warn.filter(function (w) { return w.indexOf('另有') !== 0; }).map(function (w) { return w.replace(/，.*$/, ''); });
      out.push({ i: ii, text: it.student + '（' + (!it.contacts.length ? '沒有找到 LINE' : why.length ? why.join('、') : '有找到 LINE 但沒有勾選') + '）' });
    });
    return out;
  }
  function refreshUnchecked() {
    var box = $('.lg-out .lg-unchk'); if (!box) return;
    var u = uncheckedList(), set = {};
    u.forEach(function (x) { set[x.i] = 1; });
    box.style.display = u.length ? '' : 'none';
    box.innerHTML = u.length ? '<b class="lg-red">⚠ 這 ' + u.length + ' 位學生沒有勾選任何 LINE，訊息不會發出去</b>（請在下面紅底那一列確認後手動勾選，或另外通知家長；點名字會跳過去）：' +
      '<div style="max-height:120px;overflow:auto;margin:4px 0">' + u.map(function (x) { return '<a href="#" data-go="' + x.i + '" style="color:#c62828">' + esc(x.text) + '</a>'; }).join('<br>') + '</div>' : '';
    $('.lg-out').querySelectorAll('tr[data-i]').forEach(function (tr) { tr.style.background = set[tr.dataset.i] ? '#fde7e9' : ''; });
    box.querySelectorAll('a[data-go]').forEach(function (a) {
      a.onclick = function (e) { e.preventDefault(); var tr = $('.lg-out tr[data-i="' + this.dataset.go + '"]'); if (tr) tr.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    });
  }

  function renderPreview() {
    var items = state.items, send = 0, students = 0, blocked = [], unread = [];
    items.forEach(function (it) {
      var n = it.contacts.filter(function (c) { return c.checked; }).length;
      send += n; if (n) students++;
      if (it.block) blocked.push(it.student + '（' + it.block + '）');
      else if (it.contacts.length && it.contacts.every(function (c) { return c.notFriend; })) blocked.push(it.student + '（只有非好友／已封鎖的 LINE）');
      it.contacts.forEach(function (c) { if (c.unread) unread.push(c.nick); });
    });
    var unknown = []; items.forEach(function (it) { it.unknown.forEach(function (u) { if (unknown.indexOf(u) < 0) unknown.push(u); }); });
    var nPh = items.length && items[0].photos ? items[0].photos.length : 0;
    var h = '<div class="lg-box">共 ' + items.length + ' 位：會發給 <b>' + students + '</b> 位學生的家長，共 <b class="lg-total">' + send + '</b> 則' +
      (nPh ? '<br>📷 每位家長會收到：' + (items[0].text.trim() ? '文字＋' : '') + '<b>' + nPh + ' 張照片</b>（' + (state.porder === 'photo' ? '先照片再文字' : '先文字再照片') + '）' : '') +
      (unknown.length ? '<br><span class="lg-red">訊息裡的 [' + esc(unknown.join(']、[')) + '] 在名單裡找不到這個欄位，請修改。</span>' : '') +
      (unread.length ? '<br><span class="lg-warn">⚠ 有 ' + unread.length + ' 位家長有未讀訊息：' + esc(unread.join('、')) + '（記得回覆）</span>' : '') +
      '</div><table><tr><th style="width:84px">學生</th><th>發給 ／ 訊息內容</th></tr>';
    items.forEach(function (it, ii) {
      h += '<tr data-i="' + ii + '"><td>' + esc(it.student) + '<div class="lg-muted">第 ' + it.row + ' 列</div></td><td>';
      if (it.block) h += '<span class="lg-red">' + esc(it.block) + '，不會發</span>';
      it.warn.forEach(function (w) { h += '<div class="lg-warn">⚠ ' + esc(w) + '</div>'; });
      it.contacts.forEach(function (c, ci) {
        h += '<label class="lg-c"><input type="checkbox" data-i="' + ii + '" data-c="' + ci + '"' + (c.checked ? ' checked' : '') + '> ' + esc(c.nick) +
          (c.note ? ' <span class="lg-warn">（' + esc(c.note) + '）</span>' : '') + '</label>';
      });
      if (!it.block) h += '<div class="lg-msg">' + (it.text.trim() ? esc(it.text) : '<span class="lg-muted">（沒有文字，只發照片）</span>') +
        (it.photos && it.photos.length ? '<div style="display:flex;gap:4px;margin-top:6px;flex-wrap:wrap">' + it.photos.map(function (f) { return photoThumb(f, 90); }).join('') + '</div>' : '') + '</div>';
      h += '</td></tr>';
    });
    h += '</table>';
    var pend = [];
    /* 待確認（名稱前面不一樣）：已經先幫忙勾好，只做提醒；不是同一家人的，取消勾選就好 */
    items.forEach(function (it) { it.contacts.forEach(function (c) { if (c.pending && c.checked) pend.push(it.student + '：' + c.nick); }); });
    if (pend.length) {
      h = '<div class="lg-box" style="border:1px solid #ffb74d;background:#fff8e1"><b class="lg-warn">提醒：待確認 ' + pend.length + ' 個 LINE</b>（名稱前面不一樣，可能不是同一家人，<b>已先幫你勾選</b>；不是的話在下面取消勾選）：' +
        '<div style="max-height:120px;overflow:auto;margin:4px 0">' + pend.map(esc).join('<br>') + '</div></div>' + h;
    }
    /* 指定要自己選 LINE 的學生：最上面紅框提醒 */
    var mp = items.filter(function (it) { return it.mustPick; }).map(function (it) { return it.student; });
    if (mp.length) {
      h = '<div class="lg-box" style="border:2px solid #c62828;background:#fde7e9"><b class="lg-red">⚠ 請操作人員自己選：' + esc(mp.join('、')) + '</b>（有好幾個 LINE、或可能是同名的不同學生，都先不勾；請在下面勾選要發給哪一個）</div>' + h;
    }
    /* 姓名有問號、訊息裡用後台名稱補字的，提醒確認（補錯字會直接發給家長） */
    var qn = items.filter(function (it) { return it.realName; }).map(function (it) { return it.student + ' → ' + it.realName; });
    if (qn.length) {
      h = '<div class="lg-box" style="border:1px solid #ffb74d;background:#fff8e1"><b class="lg-warn">提醒：' + qn.length + ' 位學生訊息裡的姓名換成真名</b>（名單上夾了學校、或有「?」的；找要發給誰還是用名單上的姓名。<b>請確認名字對不對</b>）：' +
        '<div style="max-height:120px;overflow:auto;margin:4px 0">' + qn.map(esc).join('<br>') + '</div></div>' + h;
    }
    /* 沒勾選的學生（不會發），放在「發不出去」下面；勾了就自動從清單拿掉 */
    h = '<div class="lg-box lg-unchk" style="border:2px solid #c62828;background:#fde7e9"></div>' + h;
    state.blockedItems = items.filter(function (it) { return it.block || (it.contacts.length && it.contacts.every(function (c) { return c.notFriend; })); });
    /* 發不出去的學生放最上面，讓老師一眼看到，要另外通知家長 */
    if (blocked.length) {
      h = '<div class="lg-box" style="border:2px solid #c62828;background:#fde7e9"><b class="lg-red">⚠ 這 ' + blocked.length + ' 位學生的訊息發不出去</b>（沒有找到 LINE 好友），請另外通知家長：' +
        '<div style="max-height:120px;overflow:auto;margin:4px 0">' + blocked.map(esc).join('<br>') + '</div><button type="button" class="lg-xlsx" style="padding:4px 12px;font-weight:bold">📥 存成 Excel（姓名、訊息），另外補發</button></div>' + h;
    }
    $('.lg-out').innerHTML = h;
    var xb = $('.lg-out .lg-xlsx'); if (xb) xb.onclick = function () { saveBlockedXlsx('訊息'); };
    refreshUnchecked();
    $('.lg-out').querySelectorAll('input[type=checkbox]').forEach(function (cb) {
      cb.onchange = function () {
        state.items[this.dataset.i].contacts[this.dataset.c].checked = this.checked;
        var t = 0; state.items.forEach(function (it) { it.contacts.forEach(function (c) { if (c.checked) t++; }); });
        $('.lg-total').textContent = t;
        refreshUnchecked();
      };
    });
  }

  /* ========== 發送 ==========
     安全設計：
     - 只發預覽裡「有勾選」的 LINE
     - 要輸入則數才會開始（防手滑）
     - 每則之前重新確認這個 LINE 還在、名稱裡還有學生姓名
     - 24 小時內發過一樣內容給同一個 LINE → 自動略過
     - 一則一則慢慢發（間隔約 3 秒，LINE 大約每分鐘只收 20 則，這樣不會被擋；2026/10/26 實測），隨時可以按「停止發送」
     - 結果不確定（例如網路斷掉）時不會自動重發，請到聊天室確認 */
  if (SEND_ENABLED) {
    $('.lg-send').onclick = function () { doSend(); };
    $('.lg-stop').onclick = function () { state.stop = true; this.disabled = true; this.textContent = '停止中…（這一則發完就停）'; };
  }


  /* 發送前確認：在視窗裡輸入則數（不用瀏覽器的跳出視窗，有些瀏覽器會擋掉） */
  /* 確認框：第一次發送用原本的紅框（放在 ④ 下面）；重發／繼續發送用很明顯的大框（放在結果區最上面，④ 鎖住也按得到） */
  function askCount(text, n, big, okLabel) {
    return new Promise(function (resolve) {
      var old = panel.querySelector('.lg-ask'); if (old) old.parentNode.removeChild(old);
      var box = document.createElement('div');
      box.className = 'lg-box lg-ask';
      if (!big) {
        box.style.cssText = 'border:2px solid #c62828;background:#fff5f5;margin:8px 0';
        box.innerHTML = '<div style="white-space:pre-wrap;font-weight:bold">' + esc(text) + '</div>' +
          '<input type="number" class="lg-ask-n" style="width:90px;font-size:18px;padding:4px;margin-top:6px;border:2px solid #c62828;border-radius:6px"> ' +
          '<button class="lg-btn lg-ask-ok" style="background:#c62828;border-color:#c62828">' + (okLabel || '確定發送') + '</button>' +
          '<button class="lg-btn lg-sec lg-ask-no">取消</button><div class="lg-red lg-ask-err"></div>';
        var anchor = $('.lg-prog'); anchor.parentNode.insertBefore(box, anchor.nextSibling);
      } else {
        box.style.cssText = 'border:4px solid #c62828;background:#fff;margin:8px 0 12px;padding:12px 14px;border-radius:10px;box-shadow:0 0 0 4px rgba(198,40,40,.18),0 6px 18px rgba(0,0,0,.18)';
        box.innerHTML = '<div style="background:#c62828;color:#fff;font-size:17px;font-weight:bold;margin:-12px -14px 10px;padding:8px 14px;border-radius:6px 6px 0 0">⚠ 請在這裡確認，才會開始重發</div>' +
          '<div style="white-space:pre-wrap;font-weight:bold;font-size:15px;color:#222">' + esc(text) + '</div>' +
          '<input type="number" class="lg-ask-n" placeholder="' + n + '" style="width:110px;font-size:22px;padding:6px;margin-top:8px;border:3px solid #c62828;border-radius:8px;background:#fffde7"> ' +
          '<button class="lg-btn lg-ask-ok" style="background:#c62828;border-color:#c62828;font-size:16px;padding:8px 18px">確定重發</button>' +
          '<button class="lg-btn lg-sec lg-ask-no">取消</button><div class="lg-red lg-ask-err"></div>';
        var out = $('.lg-out'); out.insertBefore(box, out.firstChild);
        if (box.animate) box.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 450, iterations: 2 });
      }
      var inp = box.querySelector('.lg-ask-n');
      function done(v) { if (box.parentNode) box.parentNode.removeChild(box); resolve(v); }
      box.querySelector('.lg-ask-ok').onclick = function () {
        if (String(inp.value).trim() === String(n)) done(true);
        else { box.querySelector('.lg-ask-err').textContent = '數字不對，請輸入 ' + n + '（或按「取消」）。'; inp.focus(); }
      };
      box.querySelector('.lg-ask-no').onclick = function () { done(false); $('.lg-prog').textContent = '已取消，沒有發送任何訊息。'; };
      inp.onkeydown = function (e) { if (e.key === 'Enter') box.querySelector('.lg-ask-ok').click(); };
      box.scrollIntoView({ block: 'center' }); inp.focus();
    });
  }


  /* ========== 任務紀錄、保留待補發（配合官方LINE小幫手的總表；單獨使用時這些功能會自動略過） ========== */
  var OLHX = window.OLH || null;
  function remainingJobs() {
    var out = [];
    (state.items || []).forEach(function (it) { it.contacts.forEach(function (c) { if (c.resend === 'safe' || c.resend === 'unsure') out.push({ it: it, c: c }); }); });
    return out;
  }
  function updateTask(jobs, isResend) {
    if (!state.task || !OLHX) return;
    var okNow = jobs.filter(function (j) { return j.c.result === '成功'; }).length;
    if (!isResend) { state.task.ok = okNow; state.task.notOk = state.task.total - okNow; }
    else state.task.resendOk += okNow;
    state.task.fail = remainingJobs().length;
    if (!state.task.closed) state.task.status = state.limit ? '保留待補發（已達上限）' : (state.task.fail ? '未完成' : '已發完（待按結束）');
    OLHX.saveTask(state.task);
  }
  /* 把還沒發出去的訊息內容存到這台電腦（關掉分頁、換帳號都還在），之後最上面可以按「繼續發送」 */
  function keepPending(reason) {
    var jobs = remainingJobs();
    if (!OLHX || !state.task) return Promise.resolve(0);
    if (!jobs.length) { if (state.pendingId) OLHX.removePending(state.pendingId); state.pendingId = null; return Promise.resolve(0); }
    var p = { id: state.pendingId || state.task.id, tool: 'msg', task: state.task, reason: reason || '', porder: state.porder || '',
      jobs: jobs.map(function (j) {
        return { student: j.it.student, row: j.it.row, score: j.it.score, text: j.it.text, key: j.it.key || '', photos: j.it.photos || [],
          retest: !!j.it.retest, contactId: j.c.contactId, nick: j.c.nick, searchName: j.it.searchName || '', split: !!j.it.split, unsure: j.c.resend === 'unsure',
          parts: j.c.parts ? j.c.parts.map(function (x) { return { kind: x.kind, i: x.i, ok: !!(x.ok && x.seen) }; }) : null };
      }) };
    state.pendingId = p.id;
    return OLHX.savePending(p).then(function () { return jobs.length; });
  }
  /* 從最上面紅色橫幅按「繼續發送」：把保留的工作放回來，接著發 */
  if (OLHX) OLHX.resumers['msg'] = function (p) {
    if (state.busy) { alert('目前正在發送中，請等這一批發完。'); return; }
    var byKey = {}, items = [], jobs = [];
    p.jobs.forEach(function (j) {
      var k = j.student + '|' + j.text + '|' + j.key, it = byKey[k];
      if (!it) { it = byKey[k] = { student: j.student, row: j.row, score: j.score, text: j.text, key: j.key, photos: j.photos, retest: j.retest, searchName: j.searchName || '', split: !!j.split, contacts: [], warn: [], unknown: [], missing: [], block: '' }; items.push(it); }
      var c = { contactId: j.contactId, nick: j.nick, checked: true, note: j.unsure ? '上次不確定有沒有送出' : '', result: '', resend: '',
        parts: j.parts ? j.parts.map(function (x) { return { kind: x.kind, i: x.i, ok: x.ok, seen: x.ok }; }) : null };
      it.contacts.push(c); jobs.push({ it: it, c: c });
    });
    state.items = items; state.task = p.task; state.task.closed = false; state.pendingId = p.id; if (p.porder) state.porder = p.porder;
    $('.lg-task').value = p.task.name;
    panel.querySelectorAll('.lg-locked').forEach(function (s) { s.classList.remove('lg-locked'); });
    $('.lg-out').innerHTML = '<div class="lg-box" style="border:2px solid #c62828;background:#fff5f5"><b>繼續上次的工作：「' + esc(p.task.name) + '」</b>（' + esc(p.task.date + ' ' + p.task.time) + '）<br>還有 <b>' + jobs.length + '</b> 則沒發出去。按下面的確認就會接著發。</div>';
    doSend(jobs, true);
  };
  function taskButtons(need) {
    if (!OLHX || !state.task) return '';
    if (state.task.closed) return '<div class="lg-muted" style="margin-top:6px">✔ 這個任務已結束，已記到發送紀錄總表（' + esc(state.task.status) + '）。</div>';
    return need
      ? '<br><button class="lg-btn lg-sec lg-keep" style="color:#c62828;border-color:#c62828">先結束任務（保留未成功的訊息）</button>'
      : '<br><button class="lg-btn lg-endtask" style="background:#2e7d32;border-color:#2e7d32">' +
        (state.task.resendOk ? '✔ 補發完成，結束這個任務' : '✔ 結束此階段任務') + '</button>' +
        (state.task.resendOk ? '<div style="font-size:13px;font-weight:normal">補發的都送出了，最上面保留的工作已經拿掉。按上面按鈕就結束這個任務。</div>' : '');
  }
  function wireTaskButtons() {
    var end = $('.lg-endtask'), keep = $('.lg-keep');
    if (end) end.onclick = function () {
      state.task.status = state.task.resendOk ? '補發完成（已結束）' : '已結束'; state.task.closed = true; OLHX.saveTask(state.task);
      if (state.pendingId) { OLHX.removePending(state.pendingId); state.pendingId = null; }
      renderSendResult();
    };
    if (keep) keep.onclick = function () {
      var n = remainingJobs().length;
      var box = document.createElement('div');
      box.className = 'lg-box'; box.style.cssText = 'border:2px solid #c62828;background:#fff5f5;margin-top:6px';
      box.innerHTML = '<b>將未成功發出去的 ' + n + ' 則訊息內容，先保留至系統內。</b><br>之後打開小幫手，最上面會有「▶ 繼續發送」可以補發。<br>' +
        '<button class="lg-btn lg-keep-ok" style="background:#c62828;border-color:#c62828">確定保留並結束任務</button><button class="lg-btn lg-sec lg-keep-no">取消</button>';
      keep.parentNode.insertBefore(box, keep.nextSibling); keep.style.display = 'none';
      box.querySelector('.lg-keep-no').onclick = function () { box.parentNode.removeChild(box); keep.style.display = ''; };
      box.querySelector('.lg-keep-ok').onclick = function () {
        keepPending('先結束任務').then(function () {
          state.task.status = '保留待補發'; state.task.closed = true; OLHX.saveTask(state.task); renderSendResult();
        });
      };
    };
  }
  /* LINE 後台回 401（未授權）：多半是登入過期。剩下的自動保留，跳出說明 */
  function showAuthBox(sent, left) {
    var box = document.createElement('div');
    box.className = 'lg-box'; box.style.cssText = 'border:3px solid #c62828;background:#ffebee;margin:8px 0;font-size:15px';
    box.innerHTML = '<b style="font-size:17px;color:#b71c1c">⚠ LINE 後台登入可能過期了，請重新整理網頁、確認登入後再按重發</b><br>' +
      '這次已發出 <b>' + sent + '</b> 則；沒發出去的 <b>' + left + '</b> 則已保留在這台電腦（LINE 回「401 未授權」，那幾則確定沒送出）。<br>' +
      '重新整理網頁（按 F5）、確認還登入著高群後，重新打開小幫手，最上面按「<b>▶ 繼續發送</b>」就會接著發。<br>' +
      '<button class="lg-btn lg-sec lg-auth-x">知道了</button>';
    $('.lg-out').insertBefore(box, $('.lg-out').firstChild);
    box.querySelector('.lg-auth-x').onclick = function () { box.parentNode.removeChild(box); };
    box.scrollIntoView({ block: 'center' });
  }

  /* 已達 LINE 短時間上限：剩下的自動保留，跳出說明 */
  function showLimitBox(sent, left) {
    var box = document.createElement('div');
    box.className = 'lg-box'; box.style.cssText = 'border:3px solid #c62828;background:#ffebee;margin:8px 0;font-size:15px';
    box.innerHTML = '<b style="font-size:17px;color:#b71c1c">⚠ 已達短時間內可發送的訊息數量上限</b><br>' +
      '這次已發出 <b>' + sent + '</b> 則，剩下 <b>' + left + '</b> 則的內容已保留在這台電腦。<br>' +
      '換個使用者登入即可恢復發訊息功能：切換帳號後重新打開小幫手，最上面按「<b>▶ 繼續發送</b>」就會接著發。<br>' +
      '<button class="lg-btn lg-sec lg-limit-x">知道了</button>';
    $('.lg-out').insertBefore(box, $('.lg-out').firstChild);
    box.querySelector('.lg-limit-x').onclick = function () { box.parentNode.removeChild(box); };
    box.scrollIntoView({ block: 'center' });
  }

  /* resendJobs：重發時只傳入要重發的那幾則；沒傳＝發送全部有勾選的 */
  /* ========== 發完自動清空：名單、範本、填空、照片都回到原始狀態 ========== */
  function resetForm() {
    $('.lg-paste').value = ''; $('.lg-file').value = ''; $('.lg-info').innerHTML = ''; $('.lg-chips').innerHTML = ''; state.table = null;
    panel.querySelector('input[name=lm-mode][value=same]').checked = true; state.sameText = '';
    applyMode();
    $('.lg-tsel').value = ''; $('.lg-tpl').value = ''; state.fill = {}; lastKeys = ''; renderFill(true);
    state.photos = []; renderThumbs(); panel.querySelector('input[name=lm-porder][value=text]').checked = true;
    $('.lg-task').value = ''; $('.lg-send').disabled = true;
    renderLivePreview();
    $('.lg-prog').textContent += '　✔ 已清空名單、範本和照片，下一批請重新選範本、放名單。';
  }

  /* ========== 預約發送（v1.25 從封存搬回來；用 LINE 後台本身的預約訊息） ========== */
  (function () {
    var bar = panel.querySelector('.lg-schbar');
    if (!window.OLH || !window.OLH.schedCreate) { if (bar) bar.style.display = 'none'; return; }
    var sel = panel.querySelector('.lg-sch-time'), h = '';
    for (var m = 0; m < 24 * 60; m += 10) h += '<option>' + ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2) + '</option>';
    sel.innerHTML = h;
    var d0 = new Date(Math.ceil((Date.now() + 30 * 60000) / 600000) * 600000);
    panel.querySelector('.lg-sch-date').value = d0.getFullYear() + '-' + ('0' + (d0.getMonth() + 1)).slice(-2) + '-' + ('0' + d0.getDate()).slice(-2);
    sel.value = ('0' + d0.getHours()).slice(-2) + ':' + ('0' + d0.getMinutes()).slice(-2);
    function show() {
      var later = whenMode() === 'later';
      panel.querySelector('.lg-sch-when').style.display = later ? '' : 'none';
      panel.querySelector('.lg-sch-hint').style.display = later ? 'block' : 'none';
      var at = schedAt(); panel.querySelector('.lg-sch-show').textContent = at ? '→ ' + window.OLH.fmtAt(at) : '';
      var sb = panel.querySelector('.lg-send'); if (sb && !state.busy) sb.textContent = later ? '📅 建立預約' : '開始發送';
    }
    panel.querySelectorAll('input[name=lm-when]').forEach(function (r) { r.addEventListener('change', show); });
    panel.querySelector('.lg-sch-date').addEventListener('change', show); sel.addEventListener('change', show);
    show();
  })();
  function whenMode() { var r = panel.querySelector('input[name=lm-when]:checked'); return r ? r.value : 'now'; }
  function schedAt() {
    var d = panel.querySelector('.lg-sch-date').value, tm = panel.querySelector('.lg-sch-time').value;
    if (!d || !tm) return null;
    var p = d.split('-'), q2 = tm.split(':');
    return new Date(+p[0], +p[1] - 1, +p[2], +q2[0], +q2[1], 0, 0).getTime();
  }
  async function doSchedule(jobs) {
    var O = window.OLH, at = schedAt();
    if (!at) { alert('請選預約的日期和時間。'); return; }
    if (at < Date.now() + 10 * 60000) { alert('預約時間要在現在的 10 分鐘以後。'); return; }
    if (at > Date.now() + O.SCHED_MAX_DAYS * 86400000) { alert('最多只能預約 ' + O.SCHED_MAX_DAYS + ' 天以內。'); return; }
    var names = {}; jobs.forEach(function (j) { names[j.it.student] = 1; });
    var extra = jobs.some(function (j) { return j.it.photos && j.it.photos.length; });
    var ans = await askCount('帳號：' + $('.lg-bot').textContent + '\n即將「預約」' + jobs.length + ' 則訊息，給 ' + Object.keys(names).length + ' 位學生的家長。\n' +
      '📅 預約時間：' + O.fmtAt(at) + '（到時候由 LINE 自動送出）\n' + (jobs.length > 15 ? '⏱ 建立預約大約要 ' + Math.ceil(jobs.length * 4 / 60) + ' 分鐘，過程中請不要關掉小幫手。\n' : '') + (extra ?'⚠ 預約只能發文字：照片不會一起預約。\n' : '') +
      '\n請在下面輸入數字 ' + jobs.length + ' 確認：', jobs.length, false, '確定預約');
    if (!ans) return;
    /* 發不出去的原因也記到總表（跟立即發送一樣） */
    var nf = [], nfr = [];
    state.items.forEach(function (it) {
      if (it.block === '找不到 LINE') nf.push(it.student);
      else if (!it.block && it.contacts.length && it.contacts.every(function (c) { return c.notFriend; })) nfr.push(it.student);
    });
    var byStudent = {};
    /* 實際建立預約（每則 3 秒、被擋自動重試、可補預約）在 shell.js 的 OLH.schedRun，發訊息和發成績共用 */
    await O.schedRun({
      jobs: jobs, at: at, type: '通知', name: $('.lg-task').value.trim() || '（未命名）',
      out: $('.lg-out'), prog: $('.lg-prog'),
      extra: { notFound: nf.length, notFriend: nfr.length, notFoundNames: nf.join('、'), notFriendNames: nfr.join('、') },
      /* 建立前再查一次這個 LINE 還在、名稱沒變（用預覽時找 LINE 的同一個名字） */
      stillThere: async function (j) {
        var sn = j.it.student;
        if (!byStudent[sn]) { var m = {}; (await searchBoth(j.it.searchName || sn, sn, j.it.split)).forEach(function (x) { m[x.contactId] = displayName(x); }); byStudent[sn] = m; }
        return !!byStudent[sn][j.c.contactId];
      },
      setBusy: function (b) { state.busy = b; panel.querySelectorAll('button.lg-btn').forEach(function (x) { x.disabled = b; }); },
      /* 沒預約到的（包括已經過了預約時間）→ 改成立即發送，記成一筆新的發送紀錄 */
      sendNow: function (js) { if (OLHX) state.task = OLHX.newTask('通知', ($('.lg-task').value.trim() || '（未命名）') + '（預約沒成功，立即補發）', js.length); doSend(js); }
    });
  }

  async function doSend(resendJobs, resuming) {
    if (state.busy || !state.items) return;
    var jobs = [];
    if (resendJobs) jobs = resendJobs;
    else state.items.forEach(function (it) {
      if (it.block) return;
      it.contacts.forEach(function (c) { if (c.checked) jobs.push({ it: it, c: c }); });
    });
    if (!jobs.length) { alert('沒有勾選任何要發送的 LINE。'); return; }
    if (!resendJobs && !resuming && whenMode() === 'later') return doSchedule(jobs);
    var names = {}; jobs.forEach(function (j) { names[j.it.student] = 1; });
    var nStudents = Object.keys(names).length;
    var hourWarn = '';
    if (OLHX) {
      var hc = OLHX.hourCount();
      if (hc + jobs.length > OLHX.HOUR_LIMIT) hourWarn = '⚠ 提醒：這台電腦 1 小時內已發 ' + hc + ' 個聊天室，這次再發 ' + jobs.length + ' 個，可能超過 LINE「1 小時 200 個聊天室」的上限。' +
        '發到一半被擋的話，剩下的會自動保留，之後可以接著發。\n\n';
    }
    var ans = await askCount(hourWarn + '帳號：' + $('.lg-bot').textContent + '\n即將' + (resuming ? '繼續發送' : resendJobs ? '重發' : '發送') + ' ' + jobs.length + ' 則訊息，給 ' + nStudents + ' 位學生的家長。\n' +
      (jobs[0].it.photos && jobs[0].it.photos.length ? '每位：' + (jobs[0].it.text.trim() ? '文字＋' : '') + jobs[0].it.photos.length + ' 張照片\n' : '') + '送出後無法收回。\n\n請在下面輸入數字 ' + jobs.length + ' 確認：', jobs.length, !!resendJobs);
    if (!ans) return;
    if (OLHX && (!resendJobs || !state.task || state.task.closed)) {
      if (!resendJobs) {
        state.task = OLHX.newTask('通知', $('.lg-task').value.trim() || '（未命名）', jobs.length); state.pendingId = null;
        /* 發不出去的原因也記到總表：找不到 LINE ／ 只有非好友（沒加入或已封鎖） */
        var nf = [], nfr = [];
        state.items.forEach(function (it) {
          if (it.block === '找不到 LINE') nf.push(it.student);
          else if (!it.block && it.contacts.length && it.contacts.every(function (c) { return c.notFriend; })) nfr.push(it.student);
        });
        state.task.notFound = nf.length; state.task.notFriend = nfr.length;
        state.task.notFoundNames = nf.join('、'); state.task.notFriendNames = nfr.join('、');
      }
      else if (state.task) state.task.closed = false;
    }
    state.limit = false; state.auth = false;

    state.busy = true; state.stop = false;
    panel.querySelectorAll('button.lg-btn').forEach(function (b) { b.disabled = true; });
    panel.querySelectorAll('.lg-out input[type=checkbox]').forEach(function (b) { b.disabled = true; });
    var stopBtn = $('.lg-stop'); stopBtn.style.display = 'inline-block'; stopBtn.disabled = false; stopBtn.textContent = '停止發送';

    /* 進度框：放在結果區最上面（按下面的「重發」時也看得到），有自己的停止按鈕 */
    var out = $('.lg-out'), sb = document.createElement('div');
    sb.className = 'lg-sendbox';
    sb.innerHTML = '<b class="lg-sb-t"></b><div class="lg-bar"><i></i><span></span></div><div class="lg-sb-s lg-muted"></div>' +
      '<button class="lg-btn lg-sec lg-sb-stop" style="color:#c62828;border-color:#c62828">停止發送</button>';
    out.insertBefore(sb, out.firstChild);
    sb.scrollIntoView({ block: 'nearest' });
    sb.querySelector('.lg-sb-stop').onclick = function () { stopBtn.onclick.call(stopBtn); this.disabled = true; this.textContent = '停止中…（這一則發完就停）'; };
    state.sbar = function (title, i, n, sub) {
      var p = n ? Math.round(i / n * 100) : 0;
      sb.querySelector('.lg-sb-t').textContent = title;
      sb.querySelector('.lg-bar i').style.width = p + '%';
      sb.querySelector('.lg-bar span').textContent = p + '%（' + i + ' / ' + n + '）';
      sb.querySelector('.lg-sb-s').textContent = sub || '';
      $('.lg-prog').textContent = title + ' ' + i + ' / ' + n + (sub ? '：' + sub : '');
    };
    var label = resendJobs ? '重發中' : '發送中';
    state.sbar(label, 0, jobs.length, '準備中…');
    /* 這個帳號另一個分頁正在發 → 先排隊，等它發完自動開始（同時發會被 LINE 擋，2026/11/23） */
    if (OLHX && OLHX.otherSending) {
      for (var o = OLHX.otherSending(); !state.stop; o = OLHX.otherSending()) {
        if (!o) { await sleep(300 + Math.random() * 1500); if (!OLHX.otherSending()) break; continue; }   /* 兩個分頁同時在等：錯開一點，只讓一個先開始 */
        state.sbar('排隊中', 0, jobs.length, '這個帳號另一個分頁正在發「' + o.name + '」' + (o.left ? '（還剩 ' + o.left + ' 則）' : '') + '，同時發會被 LINE 擋。等它發完會自動開始，不用按任何按鈕…');
        await sleep(3000);
      }
      OLHX.beginSend(state.task ? state.task.name : label, function () { return jobs.filter(function (j) { return !j.c.result; }).length; }, function () { return state.busy; });
    }

    var done = 0, byStudent = {}, gap = 3000, WAITS = [15000, 30000, 60000];   /* LINE 說太快：等 15、30、60 秒各再試一次，才當作真的到上限 */
    jobs.forEach(function (j) { j.c.result = ''; j.c.resend = ''; j.c.verify = ''; });
    var cur = null;
    /* 發一批（第一次發、自動重發都用這一段） */
    async function sendBatch(list, label, again) {
    for (var i = 0; i < list.length; i++) {
      var job = list[i], it = job.it, c = job.c;
      if (state.auth) { c.result = '未發送：LINE 後台登入可能過期（已保留）'; c.resend = 'safe'; continue; }
      if (state.limit) { c.result = '未發送：已達短時間上限（已保留）'; c.resend = 'safe'; continue; }
      if (state.stop) { c.result = '已停止（沒發）'; c.resend = 'safe'; continue; }
      state.sbar(label, i, list.length, '正在發：' + it.student + ' → ' + c.nick);
      try {
        if (!byStudent[it.student]) {
          byStudent[it.student] = {};
          (await searchBoth(it.searchName || it.student, it.student, it.split)).forEach(function (x) { byStudent[it.student][x.contactId] = displayName(x); });
        }
        var nowNick = byStudent[it.student][c.contactId];
        if (!nowNick || !(nameMatch(nowNick, it.student) || (it.searchName && nameMatch(nowNick, it.searchName)) || (it.split && splitMatch(nowNick, it.searchName || it.student)))) { c.result = '失敗：找不到這個 LINE（沒發）'; continue; }
        if (alreadySent(c.contactId, it.key)) { c.result = '略過：24 小時內已發過一樣的內容'; continue; }
        /* 這一則要發的內容：文字＋照片；重發時只發還沒送到的部分 */
        if (!(resendJobs || again) || !c.parts) c.parts = buildParts(it);
        var failKind = '', st = 0;
        for (var pi = 0; pi < c.parts.length; pi++) {
          var part = c.parts[pi];
          if (part.ok) continue;
          if (state.stop) { failKind = 'stop'; break; }
          cur = part;
          if (c.parts.length > 1) state.sbar(label, i, list.length, '正在發：' + it.student + ' → ' + c.nick + '（' + partName(part) + '）');
          part.sendId = newSendId(); part.sentAt = Date.now(); part.unsure = false;
          st = await sendPart(c.contactId, it, part); var tries = 0;
          /* LINE 說太快（429＝確定沒送出）：等 15、30、60 秒再試，之後放慢成每 3 秒一則 */
          while (st === 429 && tries < WAITS.length && !state.stop) {
            gap = 3000;
            state.sbar(label, i, list.length, 'LINE 說發太快了，等 ' + (WAITS[tries] / 1000) + ' 秒再試一次…');
            await sleep(WAITS[tries]); tries++;
            part.sendId = newSendId(); part.sentAt = Date.now();
            st = await sendPart(c.contactId, it, part);
          }
          if (st >= 200 && st < 300) part.ok = true;
          else if (st === 429) { part.sendId = null; failKind = 'blocked'; state.limit = true; break; }
          else if (st === 401) { part.sendId = null; failKind = 'auth'; state.auth = true; break; }   /* 登入過期：確定沒送出 */
          else { part.unsure = true; failKind = 'unsure'; break; }
          if (pi < c.parts.length - 1) await sleep(800);
        }
        cur = null;
        if (!failKind) { c.result = '成功'; markSent(c.contactId, it.key); done++; if (OLHX) OLHX.noteSent(c.contactId); }
        else if (failKind === 'stop') { c.result = '已停止（還有部分沒發）'; c.resend = 'safe'; }
        else if (failKind === 'blocked') { c.result = '未發送：已達短時間上限（已保留）'; c.resend = 'safe'; }
        else if (failKind === 'auth') { c.result = '未發送：LINE 後台登入可能過期（已保留）'; c.resend = 'safe'; }
        else { c.result = '失敗（代碼 ' + st + '），請到聊天室確認有沒有送出'; c.resend = 'unsure'; }
      } catch (e) {
        if (cur && cur.sendId) cur.unsure = true;
        cur = null;
        c.result = '失敗（連線錯誤），請到聊天室確認有沒有送出'; c.resend = 'unsure';
      }
      await sleep(gap);
    }
    }
    await sendBatch(jobs, label, false);
    state.sbar(label, jobs.length, jobs.length, state.stop ? '已停止' : '發送完畢，接著到聊天室確認送達…');
    sb.querySelector('.lg-sb-stop').style.display = 'none';
    stopBtn.style.display = 'none';
    await verifySent(jobs);
    /* 自動重發：發太快被擋、或聊天室裡找不到的，等一下自動再發，不用自己按。
       自動試 3 次（等 30 秒、60 秒、2 分鐘）還沒送出的，才算「未發送成功」。按「停止發送」就不再自動重發。 */
    var AUTO = [30000, 60000, 120000], sbStop = sb.querySelector('.lg-sb-stop');
    for (var ar = 0; ar < AUTO.length && !state.stop && !state.limit && !state.auth; ar++) {
      var again = jobs.filter(function (j) { return j.c.resend === 'safe'; });
      if (!again.length) break;
      sbStop.style.display = ''; sbStop.disabled = false; sbStop.textContent = '停止（不要自動重發）';
      var alabel = '自動重發（第 ' + (ar + 1) + ' / ' + AUTO.length + ' 次）';
      for (var w = AUTO[ar] / 1000; w > 0 && !state.stop; w--) {
        state.sbar(alabel, 0, again.length, '有 ' + again.length + ' 則還沒送出（可能發太快被 LINE 擋），' + w + ' 秒後自動重發，不用按任何按鈕…');
        await sleep(1000);
      }
      if (state.stop) break;
      again.forEach(function (j) { j.c.result = ''; j.c.resend = ''; j.c.verify = ''; });
      gap = Math.max(gap, 3000);
      await sendBatch(again, alabel, true);
      sbStop.style.display = 'none';
      state.sbar(alabel, again.length, again.length, '重發完畢，到聊天室確認送達…');
      await verifySent(again);
      state.autoRetried = (state.autoRetried || 0) + again.length;
    }
    if (ar) jobs.forEach(function (j) { if (j.c.resend === 'safe' && !state.stop && !state.limit && !state.auth) j.c.result = '未發送成功（已自動重發 ' + ar + ' 次）：' + j.c.result; });
    $('.lg-preview').disabled = false;
    if (OLHX && OLHX.endSend) OLHX.endSend();
    state.busy = false;
    updateTask(jobs, !!resendJobs);
    var limitHit = state.limit && OLHX, authHit = state.auth && OLHX && !limitHit;
    if (authHit) { await keepPending('LINE 後台登入可能過期'); state.task.status = '保留待補發（登入過期）'; state.task.closed = true; OLHX.saveTask(state.task); }
    if (limitHit) { await keepPending('已達短時間內可發送的訊息數量上限'); state.task.status = '保留待補發（已達上限）'; state.task.closed = true; OLHX.saveTask(state.task); }
    var okN = jobs.filter(function (j) { return j.c.result === '成功'; }).length;
    var vN = jobs.filter(function (j) { return j.c.verify === 'ok'; }).length;
    $('.lg-prog').textContent = (state.stop ? '已停止。' : (resendJobs ? '重發完成。' : '發送完成。')) + '這次成功 ' + okN + ' 則，其中 ' + vN + ' 則已在聊天室確認。';
    renderSendResult();
    if (limitHit) showLimitBox(jobs.filter(function (j) { return j.c.result === '成功'; }).length, remainingJobs().length);
    else if (authHit || state.auth) showAuthBox(jobs.filter(function (j) { return j.c.result === '成功'; }).length, remainingJobs().length);
    /* 有保留在最上面的工作：補發完更新保留內容；全部補發成功就從最上面拿掉（不用一直留著） */
    else if (OLHX && (resuming || state.pendingId)) keepPending(state.task.status);

    resetForm();   /* 發完就把表單清回原始狀態，避免下一批還用到這一批的班別／範本（結果表和重發按鈕保留） */
  }

  /* 發完之後到每個聊天室確認真的有這則訊息（和批次發成績同一套）：
     - 「成功」的：找到＝✔ 已確認；找不到（等 2、5、15 秒各查一次都沒有）＝改成失敗，可以重發
     - 「不確定」的（連線錯誤等）：找到＝改成成功；找不到＝確定沒送出，可以重發 */
  async function verifySent(jobs) {
    var todo = jobs.filter(function (j) { return j.c.parts && (j.c.result === '成功' || j.c.resend === 'unsure') && j.c.parts.some(function (p) { return p.sendId; }); });
    var waits = [2000, 5000, 15000];
    for (var round = 0; round < waits.length && todo.length; round++) {
      state.sbar('送達確認' + (round ? '（第 ' + (round + 1) + ' 次）' : ''), 0, todo.length, '等 ' + (waits[round] / 1000) + ' 秒後到聊天室檢查…');
      await sleep(waits[round]);
      var left = [];
      for (var i = 0; i < todo.length; i++) {
        var j = todo[i], c = j.c;
        state.sbar('送達確認' + (round ? '（第 ' + (round + 1) + ' 次）' : ''), i + 1, todo.length, j.it.student + ' → ' + c.nick);
        var list = await recentSent(c.contactId);
        if (list === null) { c.verify = 'error'; continue; }
        var used = {};
        c.parts.forEach(function (p) {
          if (!p.sendId || p.seen) return;
          var hit = list.filter(function (x, k) {
            if (used[k]) return false;
            if (x.sendId === p.sendId) return true;
            if (p.kind === 'text') return x.message && x.message.text === j.it.text && x.timestamp >= p.sentAt - 120000;
            return x.message && x.message.type !== 'text' && x.timestamp >= p.sentAt - 5000;
          })[0];
          if (hit) { used[list.indexOf(hit)] = 1; p.seen = true; p.ok = true; p.unsure = false; }
        });
        var missing = c.parts.filter(function (p) { return p.sendId && !p.seen; });
        if (missing.length) { left.push(j); }
        else if (c.parts.every(function (p) { return p.seen; })) {
          c.verify = 'ok';
          if (c.result !== '成功') { c.result = '成功'; c.resend = ''; markSent(c.contactId, j.it.key); }
        } else {
          c.verify = 'partial'; c.result = '失敗：還有部分沒送出（已送到的不會重發），可以按下面「重發」'; c.resend = 'safe';
        }
        await sleep(150);
      }
      todo = left;
    }
    todo.forEach(function (j) {
      j.c.parts.forEach(function (p) { if (p.sendId && !p.seen) { p.ok = false; p.sendId = null; p.unsure = false; } });
      j.c.verify = 'missing'; j.c.result = '失敗：聊天室裡找不到' + (j.c.parts.length > 1 ? '部分內容' : '這則訊息') + '（沒送出），可以按下面「重發」'; j.c.resend = 'safe';
      unmarkSent(j.c.contactId, j.it.key);
    });
  }

  /* 一則要發的內容拆成幾個部分：文字、照片 1、照片 2…（順序看設定） */
  function buildParts(it) {
    var parts = [];
    if (it.text.trim()) parts.push({ kind: 'text' });
    (it.photos || []).forEach(function (f, k) { parts.push({ kind: 'photo', i: k }); });
    if (state.porder === 'photo') parts.sort(function (a, b) { return (a.kind === 'text') - (b.kind === 'text'); });
    return parts;
  }
  function partName(p) { return p.kind === 'text' ? '文字' : '照片 ' + (p.i + 1); }
  function sendPart(chatId, it, p) { return p.kind === 'text' ? sendText(chatId, it.text, p.sendId) : sendFile(chatId, it.photos[p.i], p.sendId); }

  function renderSendResult() {
    var items = state.items, ok = 0, verified = 0, fail = [], stopped = 0, skipped = [], notFound = [], unchecked = [], lines = ['學生\t發給\t結果'];
    var h = '<table><tr><th style="width:84px">學生</th><th>發給</th><th style="width:38%">結果</th></tr>';
    items.forEach(function (it) {
      var sent = it.contacts.filter(function (c) { return c.result; });
      if (it.block) { notFound.push(it.student + '（' + it.block + '）'); return; }
      if (!sent.length) { unchecked.push(it.student); return; }
      sent.forEach(function (c, k) {
        var cls = (c.result === '成功' || c.result.indexOf('已預約') === 0) ? 'color:#2e7d32;font-weight:bold' : (c.result.indexOf('略過') === 0 || c.result.indexOf('已停止') === 0 ? 'color:#e65100' : 'color:#c62828;font-weight:bold');
        if (c.result === '成功' || c.result.indexOf('已預約') === 0) ok++;   /* 已預約的（預約沒成功、改立即補發時）不算失敗 */
        else if (c.result.indexOf('已停止') === 0) stopped++;
        else if (c.result.indexOf('略過') === 0) skipped.push(it.student + '：' + c.nick);
        else fail.push(it.student + '：' + c.nick + '（' + c.result + '）');
        var vmark = c.verify === 'ok' ? '（✔ 已在聊天室確認）' : (c.verify === 'error' && c.result === '成功' ? '（無法確認，請到聊天室看一下）' : '');
        if (c.verify === 'ok') verified++;
        h += '<tr><td>' + (k ? '' : esc(it.student)) + '</td><td>' + esc(c.nick) + '</td><td style="' + cls + '">' + esc(c.result) +
          (vmark ? '<div style="font-weight:normal;font-size:12px">' + esc(vmark) + '</div>' : '') + '</td></tr>';
        lines.push(it.student + '\t' + c.nick + '\t' + c.result + vmark);
      });
    });
    h += '</table>';
    var box = '<div class="lg-box"><b>發送結果</b>：成功 <b style="color:#2e7d32">' + ok + '</b> 則（其中 <b style="color:#2e7d32">' + verified + '</b> 則已在聊天室確認送達）' +
      (fail.length ? '，<span class="lg-red">失敗 ' + fail.length + ' 則</span>' : '') +
      (stopped ? '，<span class="lg-warn">停止沒發 ' + stopped + ' 則</span>' : '') +
      (skipped.length ? '，<span class="lg-warn">略過 ' + skipped.length + ' 則</span>' : '') + '</div>';
    var miss = '<h4 style="margin:14px 0 4px">漏發檢查</h4>';
    if (!fail.length && !stopped && !notFound.length && !unchecked.length) miss += '<div class="lg-box" style="color:#2e7d32">✔ 名單上每一位學生的家長都發到了。</div>';
    if (notFound.length) miss += '<div class="lg-box"><span class="lg-red">沒發到：找不到 LINE（' + notFound.length + ' 位）</span><br>' + esc(notFound.join('、')) + '</div>';
    if (unchecked.length) miss += '<div class="lg-box"><span class="lg-warn">沒發到：有 LINE 但沒勾選（' + unchecked.length + ' 位）</span><br>' + esc(unchecked.join('、')) + '</div>';
    if (fail.length) miss += '<div class="lg-box"><span class="lg-red">發送失敗（' + fail.length + ' 則）</span><br>' + fail.map(esc).join('<br>') + '</div>';
    if (stopped) miss += '<div class="lg-box"><span class="lg-warn">按了停止，還有 ' + stopped + ' 則沒發</span>。可以按下面「重發」。</div>';
    /* 重發：safe＝確定沒送出（LINE 擋下、按了停止）；unsure＝不確定有沒有送出，要先到聊天室確認 */
    var safeJobs = [], unsureJobs = [];
    items.forEach(function (it) { it.contacts.forEach(function (c) {
      if (c.resend === 'safe') safeJobs.push({ it: it, c: c });
      else if (c.resend === 'unsure') unsureJobs.push({ it: it, c: c });
    }); });
    var rs = '';
    if (safeJobs.length) rs += '<button class="lg-btn lg-resend-safe" style="background:#c62828;border-color:#c62828">重發沒送出的 ' + safeJobs.length + ' 則</button>';
    if (unsureJobs.length) rs += '<div class="lg-box" style="margin-top:8px"><span class="lg-warn">有 ' + unsureJobs.length + ' 則不確定有沒有送出</span>：請先到聊天室看家長有沒有收到。確認<b>沒收到</b>再按：<br>' +
      '<button class="lg-btn lg-sec lg-resend-unsure" style="color:#c62828;border-color:#c62828">我確認過沒收到，重發這 ' + unsureJobs.length + ' 則</button></div>';
    lines.push('', '沒發到（找不到 LINE）：' + (notFound.join('、') || '無'), '沒發到（沒勾選）：' + (unchecked.join('、') || '無'), '發送失敗：' + (fail.join('；') || '無'));
    /* 最上面的大橫幅：全部完成（綠）或還沒完成（紅，附重發按鈕） */
    var need = fail.length + stopped, notSent = notFound.length + unchecked.length;
    var banner = need
      ? '<div class="lg-done lg-done-bad">⚠ 還沒全部完成：有 ' + need + ' 則沒有確定送出' +
        (safeJobs.length ? '<br><button class="lg-btn lg-resend-safe2" style="background:#c62828;border-color:#c62828">重發沒送出的 ' + safeJobs.length + ' 則</button>' : '') +
        (unsureJobs.length ? '<div style="font-size:13px;font-weight:normal">另有 ' + unsureJobs.length + ' 則不確定，請看最下面。</div>' : '') + taskButtons(true) + '</div>'
      : '<div class="lg-done lg-done-ok">✔ 全部完成：' + ok + ' 則都已送出' + (ok && verified === ok ? '，也都在聊天室確認了' : '（其中 ' + verified + ' 則已在聊天室確認）') + taskButtons(false) + '</div>';
    if (notSent) banner += '<div class="lg-box lg-warn">另有 ' + notSent + ' 位學生沒有發（找不到 LINE 或沒勾選），請看下面「漏發檢查」。</div>';
    $('.lg-out').innerHTML = banner + box + h + miss + (rs ? '<div style="margin:8px 0">' + rs + '</div>' : '') + '<button class="lg-btn lg-sec lg-copy">複製結果（可貼到 Excel）</button>';
    if (safeJobs.length) $('.lg-resend-safe').onclick = $('.lg-resend-safe2').onclick = function () { doSend(safeJobs); };
    $('.lg-out').firstChild.scrollIntoView({ block: 'nearest' });
    wireTaskButtons();
    if (unsureJobs.length) $('.lg-resend-unsure').onclick = function () { doSend(unsureJobs); };
    $('.lg-copy').onclick = function () {
      var text = '帳號：' + $('.lg-bot').textContent + '\n' + lines.join('\n');
      navigator.clipboard.writeText(text).then(function () { alert('已複製！'); }, function () { prompt('請手動複製：', text); });
    };
  }

  window.LineMessages = { botId: botId, toTable: toTable, parseText: parseText, render: render, preview: preview, SEND_ENABLED: SEND_ENABLED };
})();

})(mount('msg'));

/* ===== line-grades.js ===== */
(function (__mount) {
/*
  LINE 官方帳號「批次發成績」小工具
  用法：在 chat.line.biz（LINE 官方帳號聊天後台）按書籤列的「批次發成績」。
  流程：讀成績 Excel → 班別／補考 → 訊息範本 → 搜尋預覽（每位家長會收到什麼）→ 輸入則數確認 → 發送 → 結果與漏發檢查。
  注意：本檔案只能用 區塊註解，不要用雙斜線註解（做成書籤時會壞掉）。
*/
(function () {
  'use strict';

  /* true＝可以發送。2026/10/17 已用櫃台同事的 LINE 實測：發送成功、不會把聊天室標成已讀、
     「聊天」類訊息在後台用量表不算付費額度（2026/11/1 LINE 調價後請再確認）。
     改成 false 就變回只能預覽的版本。 */
  var SEND_ENABLED = true;

  var PANEL_ID = 'lg-panel-2026';
  var old = document.getElementById(PANEL_ID);
  if (old) { old.style.display = old.style.display === 'none' ? 'block' : 'none'; return; }

  var botId = location.pathname.split('/')[1] || '';
  if (location.hostname !== 'chat.line.biz' || !/^U[0-9a-f]{32}$/.test(botId)) {
    alert('請先打開 LINE 官方帳號的聊天後台（chat.line.biz），並選好要用的帳號，再按一次。');
    return;
  }

  /* ========== 連線 ========== */
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function api(path) {
    return fetch(path, { headers: { 'Accept': 'application/json' }, credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) throw new Error('LINE 回應錯誤 ' + r.status);
      return r.json();
    });
  }
  var csrf = null;
  async function getCsrf() {
    if (!csrf) csrf = await (await fetch('/api/v1/csrfToken', { credentials: 'same-origin' })).json();
    return csrf;
  }
  function newSendId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2);
  }
  /* 發一則文字訊息（跟後台聊天室手動送出一樣）。回傳 HTTP 狀態碼；200＝成功、429＝太快被擋（確定沒送出） */
  async function sendText(chatId, text, sendId) {
    var c = await getCsrf(), headers = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
    headers[c.headerName] = c.token;
    var r = await fetch('/api/v1/bots/' + botId + '/chats/' + chatId + '/messages/send', {
      method: 'POST', headers: headers, credentials: 'same-origin',
      body: JSON.stringify({ type: 'text', text: text, sendId: sendId })
    });
    return r.status;
  }

  /* 送達確認：讀聊天室最新 50 則（只讀，不會變已讀），找這次發的那一則（用發送編號 sendId，或同樣文字＋時間）。
     回傳 true＝找到、false＝找不到、null＝讀不到 */
  async function inChat(chatId, sendId, text, sentAt) {
    try {
      var j = await api('/api/v3/bots/' + botId + '/chats/' + chatId + '/messages?limit=50');
      return (j.list || []).some(function (x) {
        return x.type === 'messageSent' && (x.sendId === sendId || (x.message && x.message.text === text && x.timestamp >= sentAt - 120000));
      });
    } catch (e) { return null; }
  }

  /* 防重複：記住 24 小時內發過的「同一個 LINE＋同一段內容」（只存在這台電腦的瀏覽器） */
  var SENT_KEY = 'lg-sent-log';
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); }
  function sentLog() {
    try { var o = JSON.parse(localStorage.getItem(SENT_KEY) || '{}'), now = Date.now(), k;
      for (k in o) if (now - o[k] > 86400000) delete o[k]; return o; } catch (e) { return {}; }
  }
  function markSent(chatId, text) { try { var o = sentLog(); o[chatId + ':' + hash(text)] = Date.now(); localStorage.setItem(SENT_KEY, JSON.stringify(o)); } catch (e) { } }
  function alreadySent(chatId, text) { return !!sentLog()[chatId + ':' + hash(text)]; }
  function unmarkSent(chatId, text) { try { var o = sentLog(); delete o[chatId + ':' + hash(text)]; localStorage.setItem(SENT_KEY, JSON.stringify(o)); } catch (e) { } }

  function searchContacts(q) {
    return api('/api/v2/bots/' + botId + '/contacts?query=' + encodeURIComponent(q) + '&limit=50').then(function (j) { return j.list || []; });
  }
  /* 姓名裡的「?」＝學生資料沒存到的難字（例如「?小明」），比對時當成任何一個字 */
  /* 2026/11/10 起：「?」照字面比對（使用者已把 LINE 後台名稱也改成有「?」，例如「116新興王?明…」），
     不把「?」當成任何字、不猜真名、訊息裡也不換字。下面用到 hasQ 的「猜字」程式都不會再跑。 */
  function hasQ(n) { return false; }
  /* 半形「?」和全形「？」當成一樣（字數一樣，位置不會跑掉） */
  function qn(s) { return String(s).replace(/？/g, '?'); }
  /* ========== 發不出去的學生存成 Excel（姓名、訊息），方便另外補發 ==========
     自己組 .xlsx（zip 不壓縮），不用外掛程式庫；存檔視窗預設開在桌面（瀏覽器不支援就照一般下載）。 */
  var CRC_T = null;
  function crc32(u8) {
    if (!CRC_T) { CRC_T = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC_T[n] = c >>> 0; } }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < u8.length; i++) crc = CRC_T[(crc ^ u8[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function zipStore(files) {
    var enc = new TextEncoder(), parts = [], central = [], off = 0;
    function u16(v) { return [v & 255, (v >>> 8) & 255]; }
    function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data);
      var head = [].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0));
      parts.push(new Uint8Array([0x50, 0x4b, 0x03, 0x04].concat(head)), name, data);
      central.push(new Uint8Array([0x50, 0x4b, 0x01, 0x02].concat(u16(20), head, u16(0), u16(0), u16(0), u32(0), u32(off))), name);
      off += 30 + name.length + data.length;
    });
    var size = central.reduce(function (s, a) { return s + a.length; }, 0);
    var end = new Uint8Array([0x50, 0x4b, 0x05, 0x06].concat(u16(0), u16(0), u16(files.length), u16(files.length), u32(size), u32(off), u16(0)));
    return new Blob(parts.concat(central, [end]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function xlsxBlob(rows) {
    function x(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, ''); }
    var sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<cols><col min="1" max="1" width="14" customWidth="1"/><col min="2" max="2" width="90" customWidth="1"/></cols><sheetData>' +
      rows.map(function (r, i) {
        return '<row r="' + (i + 1) + '">' + r.map(function (v, j) {
          return '<c r="' + 'AB'[j] + (i + 1) + '" t="inlineStr" s="' + (i ? 1 : 2) + '"><is><t xml:space="preserve">' + x(v) + '</t></is></c>';
        }).join('') + '</row>';
      }).join('') + '</sheetData></worksheet>';
    return zipStore([
      { name: '[Content_Types].xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
      { name: '_rels/.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="發不出去" sheetId="1" r:id="rId1"/></sheets></workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { name: 'xl/styles.xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="12"/><name val="Microsoft JhengHei"/></font><font><b/><sz val="12"/><name val="Microsoft JhengHei"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>' },
      { name: 'xl/worksheets/sheet1.xml', text: sheet }
    ]);
  }
  async function saveBlockedXlsx(kind) {
    var list = state.blockedItems || [];
    if (!list.length) return;
    var rows = [['姓名', '訊息']].concat(list.map(function (it) {
      var n = it.photos && it.photos.length ? '\n（另附 ' + it.photos.length + ' 張照片）' : '';
      return [it.realName || it.student, (it.text || '') + n];
    }));
    var d = new Date(), p = function (v) { return ('0' + v).slice(-2); };
    var name = kind + '發不出去_' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes()) + '.xlsx';
    var blob = xlsxBlob(rows);
    if (window.showSaveFilePicker) {
      try {
        var fh = await window.showSaveFilePicker({ suggestedName: name, startIn: 'desktop',
          types: [{ description: 'Excel 檔', accept: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'] } }] });
        var w = await fh.createWritable(); await w.write(blob); await w.close();
        alert('已存好：' + fh.name + '（' + list.length + ' 位）');
        return;
      } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    alert('已下載到「下載」資料夾：' + name);
  }
  /* 名單上的姓名 → 訊息裡用的真名（找要發給哪個 LINE 還是用名單上的姓名）：
     1. 名單裡夾了學校（為了分辨同名）：王武陵小明 → 王小明、王小明壢中 → 王小明、王小美(中山) → 王小美
     2. 有「?」：在名稱裡有寫「王?明」的 LINE 裡，找同一個名稱另外寫的真名，例如「117復旦王小明媽媽(王?明)」→ 王小明；
        沒寫真名、或寫了好幾種不一樣的，就維持「?」（不猜；也不看別人的 LINE） */
  var SCHOOLS = '武陵|壢中|同德|新興|慈文|中山|振聲|經國|復旦|桃高|陽明|青溪|建國|平鎮|內壢|中壢|大有|大成|自強|光明|永豐|南崁|仁和|龍潭|楊梅|八德|大園|青埔|治平|育達|成功|會稽|福豐|文昌|東興|龍安|建德|二橋|西門|北門|同安|中興|新明|大竹|康橋|薇閣|大溪|石門|林口|土城|元生|東山|康萊爾|莊敬|桃園';
  function realName(n, nicks) {
    var r = n.replace(/[（(][^()（）]{1,6}[)）]$/, ''), m;
    if (r.length === 5) {                              /* 3 個字的名字＋2 個字的學校 */
      if ((m = r.match(new RegExp('^(.)(' + SCHOOLS + ')(..)$')))) r = m[1] + m[3];
      else if ((m = r.match(new RegExp('^(...)(' + SCHOOLS + ')$')))) r = m[1];
    }
    /* 名單上的字和真名不一樣：後台名稱寫「名單上的名字(真名)」，例如「王小民(王小明)」→ 王小明
       （括號裡要是同樣字數、同一個姓的全名才算；「(中山)」「(明)」這種不算） */
    var fix = {};
    nicks.forEach(function (nick) {
      var i = qn(nick).indexOf(qn(n)); if (i < 0) return;
      var p = nick.slice(i + n.length).match(/^[（(]([^()（）]+)[)）]/);
      if (p && p[1] !== n && p[1].length === n.length && p[1][0] === n[0] && /^\p{Script=Han}+$/u.test(p[1])) fix[p[1]] = 1;
    });
    var fk = Object.keys(fix); if (fk.length === 1) return fk[0];
    if (/[?？]/.test(r)) {
      /* 只看「名稱裡有寫『王?明』」的那幾個 LINE：同一個名稱裡另外寫的真名（例如「117復旦王小明媽媽(王?明)」裡的「王小明」） */
      var found = {}, re = new RegExp(r.split(/[?？]/).map(function (s) { return s.replace(/[.*+^${}()|[\]\\\/]/g, '\\$&'); }).join('\\p{Script=Han}'), 'gu');
      nicks.forEach(function (nick) {
        if (qn(nick).indexOf(qn(n)) < 0) return;
        var mm; re.lastIndex = 0;
        while ((mm = re.exec(nick))) found[mm[0]] = 1;
      });
      var k = Object.keys(found); if (k.length === 1) r = k[0];
    }
    return r;
  }
  function nameMatch(nick, n) {
    if (!hasQ(n)) { var i = qn(nick).indexOf(qn(n)); return i < 0 ? null : { index: i, text: n }; }
    /* 名稱裡可能同時有「王?明」和「王大明」：優先用沒有問號的那個 */
    var re = new RegExp(n.split(/[?？]/).map(function (s) { return s.replace(/[.*+^${}()|[\]\\\/]/g, '\\$&'); }).join('[\\p{Script=Han}?？]'), 'gu'), m, first = null;
    while ((m = re.exec(nick))) {
      var r = { index: m.index, text: m[0], start: first ? first.start : m.index };   /* start＝名稱裡第一次出現的位置，用來比「前面那段」 */
      if (!hasQ(r.text)) return r;
      if (!first) first = r;
      re.lastIndex = m.index + 1;
    }
    return first;
  }
  /* LINE 名稱中間夾了學校或年級（為了分辨同名）：名單寫「王小明」，LINE 是「115數資王壢中小明」「117王建國小明爸爸」。
     這些可能是不同的學生，所以只列出來、都先不勾，由操作人員選（2026/12/25） */
  function splitMatch(nick, n) {
    if (!/^[\u4e00-\u9fff]{3}$/.test(n)) return null;
    var m = new RegExp(n[0] + '(?:' + SCHOOLS + '|[國高小][一二三四五六])' + n.slice(1)).exec(nick);
    return m ? { index: m.index, text: m[0] } : null;
  }
  async function searchSplit(n) {
    if (!/^[\u4e00-\u9fff]{3}$/.test(n)) return [];
    var all = [], next = '', guard = 0;
    do {
      var j = await api('/api/v2/bots/' + botId + '/contacts?query=' + encodeURIComponent(n.slice(1)) + '&limit=50' + (next ? '&next=' + encodeURIComponent(next) : ''));
      all = all.concat(j.list || []); next = j.next; guard++;
    } while (next && guard < 10);
    return all.filter(function (c) { return splitMatch(displayName(c), n); });
  }
  function mergeList(a, b) {
    var seen = {}; a.forEach(function (c) { seen[c.contactId] = 1; });
    return a.concat(b.filter(function (c) { if (seen[c.contactId]) return false; seen[c.contactId] = 1; return true; }));
  }
  async function searchName(n) {
    if (!hasQ(n)) {
      if (!/[?？]/.test(n)) return searchContacts(n);
      /* 名字有問號：半形「?」、全形「？」各搜一次再合併（同一個 LINE 只留一次） */
      var a = await searchContacts(n.replace(/？/g, '?')), b = await searchContacts(n.replace(/\?/g, '？')), seen = {};
      return a.concat(b).filter(function (c) { if (seen[c.contactId]) return false; seen[c.contactId] = 1; return true; });
    }
    /* 用問號以外最長的一段去搜；一個字可能超過一頁，要全部翻完 */
    var q = n.split(/[?？]/).reduce(function (a, b) { return b.length >= a.length ? b : a; }, '');
    if (!q) return [];
    var all = [], next = '', guard = 0;
    do {
      var j = await api('/api/v2/bots/' + botId + '/contacts?query=' + encodeURIComponent(q) + '&limit=50' + (next ? '&next=' + encodeURIComponent(next) : ''));
      all = all.concat(j.list || []); next = j.next; guard++;
    } while (next && guard < 40);
    return all;
  }
  function getChat(id) { return api('/api/v1/bots/' + botId + '/chats/' + id).catch(function () { return null; }); }
  function displayName(c) { var p = c.profile || {}; return p.nickname || p.name || '(沒有名稱)'; }

  /* ========== 讀 Excel / 貼上 ========== */
  var NAME_HEADERS = ['姓名', '學生姓名', '學生', '名字', '中文姓名'];

  function parseText(text) {
    var lines = text.replace(/\r/g, '').split('\n').filter(function (l) { return l.trim(); });
    var sep = lines.some(function (l) { return l.indexOf('\t') >= 0; }) ? '\t' : ',';
    return lines.map(function (l) { return l.split(sep).map(function (s) { return s.replace(/^"|"$/g, '').trim(); }); });
  }

  /* 找出標題列（含「姓名」那一列），整理成 [{欄名: 值}] */
  function toTable(rows) {
    var hr = -1, nameCol = -1;
    for (var r = 0; r < Math.min(rows.length, 10) && hr < 0; r++) {
      for (var c = 0; c < (rows[r] || []).length; c++) {
        if (NAME_HEADERS.indexOf(String(rows[r][c] || '').trim()) >= 0) { hr = r; nameCol = c; break; }
      }
    }
    if (hr < 0) throw new Error('找不到「姓名」欄。請確認 Excel 第一列有一格寫「姓名」。');
    var headers = rows[hr].map(function (h) { return String(h || '').trim(); });
    var records = [];
    for (var i = hr + 1; i < rows.length; i++) {
      var row = rows[i] || [], rec = {}, any = false;
      headers.forEach(function (h, k) { if (!h) return; var v = row[k] == null ? '' : String(row[k]).trim(); rec[h] = v; if (v) any = true; });
      rec.__name = String(row[nameCol] || '').replace(/\s+/g, '');
      rec.__row = i + 1;
      if (any && rec.__name) records.push(rec);
    }
    return { headers: headers.filter(Boolean), nameHeader: headers[nameCol], records: records };
  }

  /* Excel 的數字：整數照寫，小數最多留 1 位（例如 82.4615 → 82.5） */
  function fmt(v) {
    if (/^-?\d+\.\d{2,}$/.test(v)) { var n = Math.round(parseFloat(v) * 10) / 10; return String(n); }
    return v;
  }

  async function readXlsx(buf) {
    var dv = new DataView(buf), u8 = new Uint8Array(buf), eocd = -1;
    for (var i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 70000); i--) { if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; } }
    if (eocd < 0) throw new Error('這個檔案不是 .xlsx 格式');
    var count = dv.getUint16(eocd + 10, true), off = dv.getUint32(eocd + 16, true), files = {}, dec = new TextDecoder('utf-8');
    for (var k = 0; k < count; k++) {
      var method = dv.getUint16(off + 10, true), csize = dv.getUint32(off + 20, true);
      var nlen = dv.getUint16(off + 28, true), elen = dv.getUint16(off + 30, true), clen = dv.getUint16(off + 32, true), lho = dv.getUint32(off + 42, true);
      files[dec.decode(u8.subarray(off + 46, off + 46 + nlen))] = { method: method, csize: csize, lho: lho };
      off += 46 + nlen + elen + clen;
    }
    async function read(name) {
      var f = files[name]; if (!f) return null;
      var l = f.lho, start = l + 30 + dv.getUint16(l + 26, true) + dv.getUint16(l + 28, true), data = u8.subarray(start, start + f.csize);
      if (f.method === 0) return dec.decode(data);
      return await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    }
    var xml = function (t) { return new DOMParser().parseFromString(t, 'application/xml'); };
    var shared = [], sst = await read('xl/sharedStrings.xml');
    if (sst) {
      var sis = xml(sst).getElementsByTagName('si');
      for (var s = 0; s < sis.length; s++) { var ts = sis[s].getElementsByTagName('t'), str = ''; for (var q = 0; q < ts.length; q++) str += ts[q].textContent; shared.push(str); }
    }
    var sheetName = Object.keys(files).filter(function (n) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(n); })
      .sort(function (a, b) { return parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]); })[0];
    if (!sheetName) throw new Error('Excel 裡找不到工作表');
    var doc = xml(await read(sheetName)), rows = [], rowEls = doc.getElementsByTagName('row');
    for (var r = 0; r < rowEls.length; r++) {
      var cells = rowEls[r].getElementsByTagName('c'), row = [];
      var rn = parseInt(rowEls[r].getAttribute('r') || (r + 1)) - 1;
      for (var c = 0; c < cells.length; c++) {
        var ref = cells[c].getAttribute('r') || '', letters = ref.replace(/\d+/g, ''), idx = 0;
        for (var z = 0; z < letters.length; z++) idx = idx * 26 + (letters.charCodeAt(z) - 64);
        idx = letters ? idx - 1 : row.length;
        var t = cells[c].getAttribute('t'), v = cells[c].getElementsByTagName('v')[0], val = '';
        if (t === 's' && v) val = shared[parseInt(v.textContent)] || '';
        else if (t === 'inlineStr') { var it = cells[c].getElementsByTagName('t'); for (var w = 0; w < it.length; w++) val += it[w].textContent; }
        else if (v) val = fmt(v.textContent);
        row[idx] = val;
      }
      rows[rn] = row;
    }
    for (var e = 0; e < rows.length; e++) if (!rows[e]) rows[e] = [];
    return rows;
  }

  /* ========== 自動計算的欄位 ==========
     應考人數：有分數的人數（分數空白＝缺考，不算）
     名次：Excel 沒有「名次」欄時，依分數由高到低排（同分同名次）
     平均：Excel 沒有「平均」欄時，用有分數的人算，四捨五入到小數 1 位 */
  var SCORE_HEADERS = ['分數', '成績', '得分'];
  function addComputed(t) {
    t.computed = [];
    var isNum = function (v) { return /^-?\d+(\.\d+)?$/.test(String(v || '').trim()); };
    var sk = SCORE_HEADERS.filter(function (h) { return t.headers.indexOf(h) >= 0; })[0];
    /* 系統匯出的格式：分數那一欄的標題是考試名稱（例如「1018國二愛迪生小考」）。
       沒有「分數」欄時，找「大部分是數字、又不是名次／學號／座號」的那一欄當分數 */
    if (!sk) {
      var NOT_SCORE = ['名次', '學號', '座號', '編號', '序號', '平均', '班平均', '應考人數', '電話', '手機', '年級', t.nameHeader];
      var cands = t.headers.filter(function (h) {
        if (NOT_SCORE.indexOf(h) >= 0) return false;
        var vals = t.records.map(function (r) { return r[h]; }).filter(function (v) { return v; });
        if (!vals.length) return false;
        var nums = vals.filter(isNum);
        return nums.length / vals.length >= 0.6 && nums.every(function (v) { return parseFloat(v) >= 0 && parseFloat(v) <= 150; });
      });
      if (cands.length) {
        t.examName = cands[cands.length - 1];
        t.records.forEach(function (r) { r['分數'] = isNum(r[t.examName]) ? r[t.examName] : ''; });
        t.headers.push('分數');
        sk = '分數';
      }
    }
    if (!sk) return;
    var scores = t.records.filter(function (r) { return isNum(r[sk]); }).map(function (r) { return parseFloat(r[sk]); });
    var count = scores.length;
    function add(h, fn) {
      if (t.headers.indexOf(h) >= 0) return;
      t.records.forEach(function (r) { r[h] = fn(r); });
      t.headers.push(h); t.computed.push(h);
    }
    add('應考人數', function () { return String(count); });
    add('名次', function (r) {
      if (!isNum(r[sk])) return '';
      var s = parseFloat(r[sk]);
      return String(1 + scores.filter(function (x) { return x > s; }).length);
    });
    add('平均', function () {
      if (!count) return '';
      return String(Math.round(scores.reduce(function (a, b) { return a + b; }, 0) / count * 10) / 10);
    });
    t.summary = '應考人數 ' + count + (t.computed.indexOf('平均') >= 0 && count ? '、平均 ' + t.records[0]['平均'] : '');
  }

  /* ========== 訊息 ========== */
  /* 把 [欄名] 或 {欄名} 換成資料；回傳 { text, missing: [空白的欄], unknown: [Excel 沒有的欄] } */
  function render(template, rec, headers) {
    var missing = [], unknown = [];
    var text = template.replace(/\{([^{}]+)\}|\[([^\[\]]+)\]/g, function (all, k1, k2) {
      var key = (k1 || k2).trim();
      if (headers.indexOf(key) < 0) { if (unknown.indexOf(key) < 0) unknown.push(key); return all; }
      var v = rec[key];
      if (!v) { if (missing.indexOf(key) < 0) missing.push(key); return ''; }
      return v;
    });
    return { text: text, missing: missing, unknown: unknown };
  }

  /* ========== 預覽（只讀） ==========
     規則（寧可不發，也不要發錯人）：
     - 只考慮「後台名稱裡有學生姓名」的 LINE
     - 名稱裡學生姓名「前面那段」不一樣（例如 118慈文 vs 117振聲）→ 可能是不同人 → 預設不發
     - 名稱裡還有別的小孩（兄弟姊妹共用）→ 提醒訊息要寫孩子姓名
     - 範本要用的欄位是空的 → 預設不發
     - 家長有未讀訊息 → 提醒 */
  async function preview(table, template, onProgress) {
    var out = [];
    var hasNameInTemplate = template.indexOf('{' + table.nameHeader + '}') >= 0 || template.indexOf('[' + table.nameHeader + ']') >= 0;
    for (var i = 0; i < table.records.length; i++) {
      var rec = table.records[i], n = rec.__name;
      if (onProgress) onProgress(i + 1, table.records.length, n);
      var msg = render(template, rec, table.headers);
      if (rec.__retest) msg.text += '\n' + rec.__retest;
      if (rec.__tutor) msg.text += '\n' + rec.__tutor;
      msg.text = msg.text.replace(/!/g, '！');   /* 驚嘆號一律全形 */
      var item = { student: n, row: rec.__row, score: table.scoreKey ? (rec[table.scoreKey] || '') : null, text: msg.text, missing: msg.missing, unknown: msg.unknown, contacts: [], warn: [], block: '', retest: !!rec.__retest, tutor: !!rec.__tutor };
      var list;
      try { list = mergeList(await searchName(n), await searchSplit(n)); } catch (e) { item.block = '搜尋失敗：' + e.message; out.push(item); continue; }
      /* 名稱中間夾了學校／年級的 LINE 也列出來 */
      var splitTxt = [];
      list.forEach(function (c) { var nick = displayName(c), m = !c.spam && !nameMatch(nick, n) && splitMatch(nick, n); if (m && splitTxt.indexOf(m.text) < 0) splitTxt.push(m.text); });
      item.split = splitTxt.length > 0;
      var mt = function (nick) { return nameMatch(nick, n) || splitMatch(nick, n); };
      var mine = list.filter(function (c) { return mt(displayName(c)) && !c.spam; });
      var others = list.filter(function (c) { return !mt(displayName(c)) && !c.spam; });
      if (!mine.length) item.block = '找不到 LINE';
      var prefixes = {};
      mine.forEach(function (c) { var nick = displayName(c), m0 = mt(nick); prefixes[nick.slice(0, m0.start == null ? m0.index : m0.start).replace(/\s/g, '')] = 1; });
      /* 姓名有問號：訊息裡的姓名換成 LINE 後台名稱裡的字；對不出唯一的字就先不勾，不要把「?」發給家長 */
      var badName = false;
      if (hasQ(n) && mine.length) {
        var reals = {};
        /* 每個 LINE 名稱裡沒有問號的寫法都算一票，用最多的那個（跟兄弟姊妹、同一家人一樣先勾好，只做提醒） */
        mine.forEach(function (c) { var t = nameMatch(displayName(c), n).text; if (!hasQ(t)) reals[t] = (reals[t] || 0) + 1; });
        var realList = Object.keys(reals).sort(function (a, b) { return reals[b] - reals[a]; });
        if (realList.length) {
          item.realName = realList[0];
          if (realList.length > 1) item.warn.push('LINE 後台名稱有不只一種寫法（' + realList.join('、') + '），先用最多的「' + realList[0] + '」，請確認');
          msg.text = msg.text.split(n).join(item.realName); item.text = msg.text;
          item.warn.push('姓名有問號，訊息裡先用 LINE 後台名稱的「' + item.realName + '」，請確認這個字對不對');
        } else if (msg.text.indexOf(n) >= 0) {
          badName = true;
          item.warn.push('姓名有問號，LINE 後台名稱也對不出正確的字，訊息裡會出現「?」，請把名單改成正確姓名');
        }
      }
      var real = realName(n, mine.map(displayName));
      if (real !== n && msg.text.indexOf(n) >= 0) {
        item.realName = real;
        msg.text = msg.text.split(n).join(real); item.text = msg.text;
        item.warn.push('訊息裡的姓名用「' + real + '」（名單上是「' + n + '」），請確認');
      }
      var ambiguous = Object.keys(prefixes).length > 1;
      if (ambiguous) item.warn.push('找到的 LINE 看起來不是同一家人（名稱前面不一樣），請確認後再勾');
      var pick = item.split && mine.length > 0;
      if (pick) { item.mustPick = true; item.warn.push('有 LINE 的名稱中間夾了學校或年級（' + splitTxt.join('、') + '），可能是同名的不同學生，請自己勾選要發給哪一個（都先不勾）'); }
      if (others.length) item.warn.push('另有 ' + others.length + ' 個 LINE 只有本名相符，已排除');
      if (msg.missing.length) item.warn.push('「' + msg.missing.join('、') + '」是空的');
      for (var k = 0; k < mine.length; k++) {
        var c = mine[k], nick = displayName(c), chat = await getChat(c.contactId);
        /* 名稱裡有兩個以上年級數字（例如 112武陵…118經國…）→ 多半是兄弟姊妹共用 */
        var siblings = (nick.match(/\d{2,3}(?=[一-鿿])/g) || []).length >= 2;
        var note = [], dup = alreadySent(c.contactId, msg.text);
        if (dup) note.push('24 小時內已經發過一樣的內容，預設不重發');
        if (msg.text.length > 4900) note.push('訊息太長，LINE 可能不收');
        if (nick.indexOf('本人') >= 0) note.push('這是學生本人的 LINE');
        if (chat && chat.read === false) note.push('家長有未讀訊息，記得回覆');
        if (hasQ(n)) note.push('比對到「' + nameMatch(nick, n).text + '」');
        if (c.friend === false) note.push('非好友/已封鎖，可能收不到');
        if (siblings && !hasNameInTemplate) note.push('兄弟姊妹共用的 LINE，訊息裡最好寫孩子姓名');
        var okToSend = !dup && !badName && msg.text.length <= 4900 && !msg.missing.length && !msg.unknown.length && c.friend !== false;
        /* pending＝只因為「看起來不是同一家人」而沒勾，可以用「把待確認的全部勾選」一次勾起來 */
        item.contacts.push({ contactId: c.contactId, nick: nick, unread: !!(chat && chat.read === false), note: note.join('、'),
          checked: okToSend && !pick, pending: ambiguous && okToSend && !pick, notFriend: c.friend === false });
        await sleep(120);
      }
      out.push(item);
      await sleep(150);
    }
    return out;
  }

  /* ========== 畫面 ========== */
  var P = '#' + PANEL_ID;
  var css = '' +
    P + '{position:fixed;top:12px;right:12px;width:600px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);overflow:auto;z-index:2147483000;background:#fff;color:#222;border:1px solid #cfd8dc;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.25);font:14px/1.5 "Microsoft JhengHei","PingFang TC",sans-serif}' +
    P + ' *{box-sizing:border-box}' +
    P + ' .lg-head{position:sticky;top:0;background:#1565c0;color:#fff;padding:10px 14px;font-weight:bold;font-size:16px;display:flex;justify-content:space-between;align-items:center;z-index:1}' +
    P + ' .lg-x{cursor:pointer;background:none;border:none;color:#fff;font-size:20px;line-height:1}' +
    P + ' .lg-body{padding:12px 14px}' +
    P + ' .lg-step{margin-bottom:14px;padding-bottom:12px;border-bottom:1px dashed #ddd}' +
    P + ' .lg-step h4{margin:0 0 6px;font-size:15px}' +
    P + ' textarea{width:100%;font-size:14px;padding:6px;border:1px solid #ccc;border-radius:6px}' +
    P + ' button.lg-btn{padding:7px 12px;margin:4px 6px 0 0;border-radius:6px;border:1px solid #1565c0;background:#1565c0;color:#fff;font-size:14px;cursor:pointer}' +
    P + ' button.lg-btn.lg-sec{background:#fff;color:#1565c0}' +
    P + ' button.lg-chip{padding:2px 8px;margin:2px;border-radius:12px;border:1px solid #90caf9;background:#e3f2fd;color:#0d47a1;font-size:12px;cursor:pointer}' +
    P + ' button:disabled{opacity:.4;cursor:not-allowed}' +
    P + ' table{width:100%;border-collapse:collapse;margin-top:6px;font-size:13px}' +
    P + ' th,' + P + ' td{border-bottom:1px solid #eee;padding:6px 4px;text-align:left;vertical-align:top}' +
    P + ' th{background:#f5f7f8}' +
    P + ' .lg-muted{color:#777;font-size:12px}' +
    P + ' .lg-red{color:#d32f2f;font-weight:bold}' +
    P + ' .lg-warn{color:#e65100}' +
    P + ' .lg-box{background:#f5f7f8;border-radius:6px;padding:8px 10px;margin-top:6px}' +
    P + ' .lg-msg{white-space:pre-wrap;background:#e8f5e9;border-radius:8px;padding:6px 8px;margin-top:4px}' +
    P + ' .lg-banner{background:#fff3e0;color:#e65100;border-radius:6px;padding:6px 10px;margin-bottom:10px;font-weight:bold}' +
    P + ' label.lg-c{display:block;cursor:pointer}' +
    P + ' .lg-prog{margin-top:6px;color:#1565c0;font-weight:bold}' +
    P + ' .lg-locked{opacity:.35;pointer-events:none;filter:grayscale(1)}' +
    P + ' .lg-sendbox{border:2px solid #90caf9;background:#e3f2fd;border-radius:8px;padding:8px 10px;margin:6px 0}' +
    P + ' .lg-bar{position:relative;height:20px;background:#fff;border:1px solid #bbdefb;border-radius:10px;overflow:hidden;margin:6px 0}' +
    P + ' .lg-bar i{display:block;height:100%;width:0;background:' + '#1565c0' + ';transition:width .25s}' +
    P + ' .lg-bar span{position:absolute;left:0;right:0;top:0;text-align:center;font-size:12px;line-height:20px;font-weight:bold;color:#222}' +
    P + ' .lg-done{border-radius:8px;padding:10px 12px;margin:6px 0;font-size:16px;font-weight:bold}' +
    P + ' .lg-done-ok{background:#e8f5e9;color:#1b5e20;border:2px solid #66bb6a}' +
    P + ' .lg-done-bad{background:#ffebee;color:#b71c1c;border:2px solid #ef5350}';

  /* 班別下拉選單（依年級分組）。來源：班別清單_LINE與共用資料夾.xlsx 的「建議下拉選單」，2026/10/18 整理。
     要增減班別就改這裡；選單最下面一定有「其他（自己輸入）」。 */
  var CLASS_GROUPS = [
    ['國一', ['國一數資週五班', '國一數資週六班', '國一數資輔導', '國一數學進度班', '國一數學進度輔導', '國一愛迪生週六班', '國一愛迪生週日班',
      '國一愛迪生輔導', '國一英文超前班', '國一英文進度班', '國一英文輔導班', '國一生物進階班']],
    ['國二', ['國二小霍金自然班', '國二小霍金數學班', '國二霍金首部曲班', '國二理化公校班', '國二理化公校輔導', '國二理化私校班', '國二理化私校輔導',
      '國二數資A班', '國二數資B班', '國二數資輔導', '國二數學進度班', '國二數學進度輔導', '國二英文班', '國二愛迪生班']],
    ['國三', ['國三霍金A班數學', '國三霍金A班自然', '國三霍金B班數學', '國三霍金B班自然']],
    ['高一', ['高一武陵數學班', '高一桃高數學班', '高一科資數學班', '高一數學輔導班', '高一必修化學班', '高一必修物理班', '高一英文班', '高中生物一貫班']],
    ['高二', ['高二超修物理班', '高二超修化學班', '高二武陵數學班', '高二武陵物理班', '高二武陵化學班', '高二桃高數學班', '高二桃高物理班',
      '高二桃高化學班', '高二數資數學班', '高二科學班數學', '高二英文班']],
    ['高三', ['高三超修物理班', '高三超修化學班', '高三學測數學週六班', '高三學測數學週日班', '高三學測化學班', '高三學測物理班',
      '高三學測英寫班', '高三學測國寫班', '高三化學進度班']]
  ];

  /* 各班輔導時間：由 build_tutor_schedule.py 從共用資料夾的年級課表自動產生，不要手動改這一行。
     classTutor＝哪一班要去哪一堂輔導；schedule＝每堂輔導的 [日期, 開始, 結束]。 */
  /* TUTOR_DATA_START */ var TUTOR_DATA = {"source": "115年第三次段考", "updated": "2026-12-09", "until": "2027-02-02", "schedule": {"國一數資輔導": [["2026-12-06", "10:30", "12:30"], ["2026-12-13", "10:30", "12:30"], ["2026-12-20", "10:30", "12:30"], ["2026-12-27", "10:30", "12:30"], ["2027-01-03", "10:30", "12:30"], ["2027-01-10", "10:30", "12:30"]], "國一數學進度輔導": [["2026-12-08", "18:00", "20:30"], ["2026-12-15", "18:00", "20:30"], ["2026-12-22", "18:00", "20:30"], ["2026-12-29", "18:00", "20:30"], ["2027-01-05", "18:00", "20:30"], ["2027-01-12", "18:00", "20:30"], ["2027-02-02", "18:00", "20:30"]], "國一愛迪生輔導": [["2026-12-06", "18:00", "20:30"], ["2026-12-13", "18:00", "20:30"], ["2026-12-20", "18:00", "20:30"], ["2026-12-27", "18:00", "20:30"], ["2027-01-10", "18:00", "20:30"], ["2027-01-24", "18:00", "20:30"], ["2027-01-31", "18:00", "20:30"]], "國一英文輔導班": [["2026-12-05", "10:00", "12:00"], ["2026-12-12", "10:00", "12:00"], ["2026-12-19", "10:00", "12:00"], ["2026-12-26", "10:00", "12:00"], ["2027-01-30", "10:00", "12:00"]], "國二理化公校輔導": [["2026-12-05", "10:00", "12:00"], ["2026-12-12", "10:00", "12:00"], ["2026-12-19", "10:00", "12:00"], ["2026-12-26", "10:00", "12:00"], ["2027-01-02", "10:00", "12:00"], ["2027-01-09", "10:00", "12:00"], ["2027-01-28", "15:00", "17:00"]], "國二理化私校輔導": [["2026-12-06", "09:00", "10:30"], ["2026-12-13", "09:00", "10:30"], ["2026-12-20", "09:00", "10:30"], ["2026-12-27", "09:00", "10:30"], ["2027-01-03", "09:00", "10:30"], ["2027-01-10", "09:00", "10:30"]], "國二數學進度輔導": [["2026-12-02", "18:00", "20:30"], ["2026-12-09", "18:00", "20:30"], ["2026-12-16", "18:00", "20:30"], ["2026-12-23", "18:00", "20:30"], ["2026-12-30", "18:00", "20:30"], ["2027-01-06", "18:00", "20:30"], ["2027-01-13", "18:00", "20:30"], ["2027-01-27", "15:00", "17:30"]], "高一武陵數學輔導": [["2026-12-06", "13:00", "15:00"], ["2026-12-13", "13:00", "15:00"], ["2026-12-20", "13:00", "15:00"], ["2026-12-27", "13:00", "15:00"], ["2027-01-03", "13:00", "15:00"], ["2027-01-10", "13:00", "15:00"]], "高一桃高數學輔導": [["2026-12-06", "15:10", "17:10"], ["2026-12-13", "15:10", "17:10"], ["2026-12-20", "15:10", "17:10"], ["2026-12-27", "15:10", "17:10"], ["2027-01-03", "15:10", "17:10"], ["2027-01-10", "15:10", "17:10"]], "高二數學輔導": [["2026-12-06", "18:00", "20:00"], ["2026-12-13", "18:00", "20:00"], ["2026-12-20", "18:00", "20:00"], ["2026-12-27", "18:00", "20:00"], ["2027-01-03", "18:00", "20:00"], ["2027-01-10", "18:00", "20:00"], ["2027-01-24", "18:00", "20:00"]], "高二物理輔導": [["2026-12-12", "13:00", "15:00"], ["2026-12-19", "13:00", "15:00"], ["2026-12-26", "13:00", "15:00"], ["2027-01-09", "13:00", "15:00"], ["2027-01-16", "13:00", "15:00"], ["2027-01-23", "13:00", "15:00"], ["2027-01-30", "13:00", "15:00"]], "高二化學輔導": [["2026-12-12", "15:00", "17:00"], ["2026-12-19", "15:00", "17:00"], ["2026-12-26", "15:00", "17:00"], ["2027-01-09", "15:00", "17:00"], ["2027-01-16", "15:00", "17:00"], ["2027-01-23", "15:00", "17:00"], ["2027-01-30", "15:00", "17:00"]]}, "classTutor": {"國一數資週五班": "國一數資輔導", "國一數資週六班": "國一數資輔導", "國一數資輔導": "國一數資輔導", "國一數學進度班": "國一數學進度輔導", "國一數學進度輔導": "國一數學進度輔導", "國一愛迪生週六班": "國一愛迪生輔導", "國一愛迪生週日班": "國一愛迪生輔導", "國一愛迪生輔導": "國一愛迪生輔導", "國一英文超前班": "國一英文輔導班", "國一英文進度班": "國一英文輔導班", "國一英文輔導班": "國一英文輔導班", "國二理化公校班": "國二理化公校輔導", "國二理化公校輔導": "國二理化公校輔導", "國二理化私校班": "國二理化私校輔導", "國二理化私校輔導": "國二理化私校輔導", "國二數學進度班": "國二數學進度輔導", "國二數學進度輔導": "國二數學進度輔導", "高一武陵數學班": "高一武陵數學輔導", "高一桃高數學班": "高一桃高數學輔導", "高二武陵數學班": "高二數學輔導", "高二桃高數學班": "高二數學輔導", "高二超修物理班": "高二物理輔導", "高二武陵物理班": "高二物理輔導", "高二桃高物理班": "高二物理輔導", "高二超修化學班": "高二化學輔導", "高二武陵化學班": "高二化學輔導", "高二桃高化學班": "高二化學輔導"}}; /* TUTOR_DATA_END */

  /* 需要輔導的學生，訊息最後自動加上這一句（[輔導時間] 會換成選的日期與時間） */
  var TUTOR_SENTENCE = '請同學於[輔導時間]準時到班參加輔導。';

  /* 需要補考的學生，訊息最後自動加上這一句（視窗裡可以改；[補考時間] 會換成選的日期與時間，例如 10/24(六)下午15:00-17:00） */
  var RETEST_SENTENCE = '請成績低於[成績標準]的同學，務必要於[補考時間]，到班進行補考及個別輔導。';
  var DEFAULT_TEMPLATE ='親愛的家長您好：貴子弟[姓名]於今日[班別]小考成績為[分數]分，名次為第[名次]名，應考人數為[應考人數]位。班平均為[平均]分。特此通知您。';

  var panel = document.createElement('div');
  panel.id = PANEL_ID;
  panel.innerHTML = '<style>' + css + '</style>' +
    '<div class="lg-head"><span>批次發成績</span><button class="lg-x" title="關閉">×</button></div>' +
    '<div class="lg-body">' +
    (SEND_ENABLED ? '' : '<div class="lg-banner">預覽版：只會顯示每位家長會收到的內容，不會真的發送。</div>') +
    '<div class="lg-box" style="margin:0 0 12px">目前帳號：<b class="lg-bot">讀取中…</b></div>' +
    '<div class="lg-step"><h4>① 成績 Excel</h4>' +
    '<div>選檔案（.xlsx / .csv）：<input type="file" class="lg-file" accept=".xlsx,.csv,.txt"></div>' +
    '<div class="lg-muted" style="margin:4px 0">第一列要是標題，其中一欄叫「姓名」。或從 Excel 連標題一起複製貼在下面：</div>' +
    '<textarea class="lg-paste" style="height:60px" placeholder="姓名&#9;分數&#10;王小美&#9;92&#10;陳大同&#9;85"></textarea>' +
    '<div class="lg-info lg-muted"></div></div>' +
    '<div class="lg-step"><h4>② 班別</h4>' +
    '<select class="lg-class-sel" style="width:100%;padding:6px;border:1px solid #ccc;border-radius:6px;font-size:15px"></select>' +
    '<input type="text" class="lg-class" placeholder="輸入班別，例如：高二數學A班" style="display:none;width:100%;margin-top:6px;padding:6px;border:1px solid #ccc;border-radius:6px;font-size:15px">' +
    '<div class="lg-muted">會放進訊息裡的 [班別]。</div>' +
    '<div class="lg-red lg-cls-need" style="font-size:13px">← 一定要先選班別，才能往下一步（補考／輔導、③ 訊息範本、④ 預覽）。</div>' +
    '<div class="lg-q lg-locked" style="margin-top:12px;padding:8px 10px;border:2px solid #ffb74d;border-radius:8px;background:#fff8e1"><b style="font-size:15px">需要補考／輔導嗎？</b>' +
    '<label style="cursor:pointer;margin-left:12px;font-size:15px"><input type="radio" name="lg-rtq" value="yes"> 要</label>' +
    '<label style="cursor:pointer;margin-left:12px;font-size:15px"><input type="radio" name="lg-rtq" value="no"> 不要</label>' +
    '<div class="lg-red lg-rtq-need" style="font-size:13px">← 一定要選「要」或「不要」，才能往下一步（③ 訊息範本、④ 預覽）。</div></div>' +
    '<div class="lg-retest-box lg-locked" style="display:none;margin:6px 0 0 22px">' +
    '<div>輔導課：<select class="lg-tu-cls" style="padding:4px;border:1px solid #ccc;border-radius:6px;font-size:14px"></select></div>' +
    '<div class="lg-tu-hint" style="margin-top:4px;font-size:13px"></div>' +
    '<div class="lg-tu-list" style="margin-top:2px"></div>' +
    '<div style="margin-top:6px">補考／輔導日期：<input type="date" class="lg-tu-date" style="padding:4px;border:1px solid #ccc;border-radius:6px;font-size:14px"></div>' +
    '<div style="margin-top:6px">補考／輔導時間：<input type="time" class="lg-tu-start" step="300" style="padding:4px;border:1px solid #ccc;border-radius:6px;font-size:14px">' +
    ' 到 <input type="time" class="lg-tu-end" step="300" style="padding:4px;border:1px solid #ccc;border-radius:6px;font-size:14px"></div>' +
    '<div style="margin-top:4px">訊息裡會寫成：<b class="lg-tu-show" style="color:#c62828">（請選日期）</b> <span class="lg-tu-diff lg-warn"></span></div>' +
    '<div style="margin-top:8px">補考／輔導對象：' +
    '<label style="cursor:pointer;margin-right:10px"><input type="radio" name="lg-rt" value="avg" checked> 低於班平均</label>' +
    '<label style="cursor:pointer;margin-right:10px"><input type="radio" name="lg-rt" value="below"> 分數低於 ' +
    '<input type="number" class="lg-retest-min" value="60" style="width:56px;padding:2px;border:1px solid #ccc;border-radius:6px"> 分</label>' +
    '<label style="cursor:pointer"><input type="radio" name="lg-rt" value="all"> 全部學生</label></div>' +
    '<div style="margin-top:8px">補考／輔導那一句（會加在需要的學生訊息最後，可以改；<b>[成績標準]</b> 會跟著上面的對象變成「班平均」或「60分」）：</div>' +
    '<textarea class="lg-rt-text" style="height:52px;margin-top:2px"></textarea>' +
    '</div>' +
    '</div>' +
    '<div class="lg-step lg-s3 lg-locked"><h4>③ 訊息範本</h4>' +
    '<div class="lg-muted">用 [欄位名稱] 代入每位學生的資料。點下面的按鈕可以插入欄位（綠色是工具自動算的）：</div>' +
    '<div class="lg-chips"></div>' +
    '<textarea class="lg-tpl" style="height:110px"></textarea>' +
    '<div class="lg-livepv" style="margin-top:8px"></div></div>' +
    '<div class="lg-step lg-s4 lg-locked"><h4>④ 預覽</h4>' +
    '<div class="lg-schbar" style="margin-bottom:6px;padding:6px 8px;border:1px solid #90caf9;border-radius:8px;background:#f3f8fe">' +
    '<label style="cursor:pointer;margin-right:12px"><input type="radio" name="lg-when" value="now" checked> 立即發送</label>' +
    '<label style="cursor:pointer"><input type="radio" name="lg-when" value="later"> 📅 <b>預約發送</b></label>' +
    '<span class="lg-sch-when" style="display:none;margin-left:8px"><input type="date" class="lg-sch-date" style="padding:3px;border:1px solid #ccc;border-radius:6px"> ' +
    '<select class="lg-sch-time" style="padding:3px;border:1px solid #ccc;border-radius:6px"></select> <b class="lg-sch-show" style="color:#1565c0"></b></span>' +
    '<div class="lg-muted lg-sch-hint" style="display:none;margin-top:4px">由 LINE 在預約時間自動送出（電腦關著也會送）。只能預約<b>文字</b>；' +
    '每個聊天室同時只能有 1 則預約；時間以 10 分鐘為單位。建好後可以在 ⚙ →「📅 預約清單」查看或取消。</div></div>' +
    '<input type="hidden" class="lg-task">' +   /* 任務名稱：不用填，按「搜尋預覽」時自動取（管理者 2026/10/19 說畫面上拿掉） */
    '<button class="lg-btn lg-preview">搜尋預覽</button>' +
    (SEND_ENABLED
      ? '<button class="lg-btn lg-send" disabled title="先按「搜尋預覽」並確認內容" style="background:#c62828;border-color:#c62828">開始發送</button>' +
        '<button class="lg-btn lg-sec lg-stop" style="display:none;color:#c62828;border-color:#c62828">停止發送</button>'
      : '<button class="lg-btn lg-send" disabled title="預覽版還不能發送">開始發送（尚未開放）</button>') +
    '<div class="lg-prog"></div></div>' +
    '<div class="lg-out"></div>' +
    '</div>';
  __mount(panel);

  var $ = function (s) { return panel.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); };

  /* 訊息預覽：用「吳政興」當範例（分數等用 Excel 第一位的；還沒放 Excel 就用範例數字），邊改邊顯示家長會收到的樣子 */
  var SAMPLE_NAME = '吳政興';
  function renderLivePreview() {
    var box = panel.querySelector('.lg-livepv'), tpl = panel.querySelector('.lg-tpl').value;
    if (!box) return;
    if (!tpl.trim()) { box.innerHTML = ''; return; }
    var t = state.table, rec = {}, k;
    if (t && t.records.length) for (k in t.records[0]) rec[k] = t.records[0][k];
    var nameH = t ? t.nameHeader : '姓名';
    rec[nameH] = SAMPLE_NAME; rec['姓名'] = SAMPLE_NAME;
    [['分數', '85'], ['名次', '3'], ['應考人數', '20'], ['平均', '78.5']].forEach(function (d) { if (!rec[d[0]]) rec[d[0]] = d[1]; });
    rec['班別'] = currentClass() || rec['班別'] || '';
    var txt = tpl.replace(/\[([^\[\]]+)\]|\{([^{}]+)\}/g, function (all, a, b) { var v = rec[(a || b).trim()]; return v ? v : all; });
    var extra = '';
    if (answer('lg-rtq') === 'yes') {
      var tm = retestTimeText() || '[補考時間]';
      extra = '\n' + fillRt(panel.querySelector('.lg-rt-text').value.trim(), tm);
    }
    box.innerHTML = '<div class="lg-muted">👀 訊息預覽（範例：' + SAMPLE_NAME + (t && t.records.length ? '，分數等用 Excel 第一位的' : '，分數等是範例數字') + '）</div>' +
      '<div class="lg-msg" style="max-width:380px">' + esc((txt + extra).replace(/!/g, '！')) + '</div>' +
      (extra ? '<div class="lg-muted">最後一句只有「需要補考／輔導」的學生才會有。</div>' : '');
  }
  setTimeout(function () {
    panel.addEventListener('input', function (e) { if (!e.target.closest('.lg-out')) setTimeout(renderLivePreview, 0); });
    panel.addEventListener('change', function (e) { if (!e.target.closest('.lg-out')) setTimeout(renderLivePreview, 0); });
    panel.addEventListener('click', function (e) { if (e.target.closest('.lg-chip, .lg-tu-pick')) setTimeout(renderLivePreview, 0); });
    renderLivePreview();
  }, 0);
  var state = { table: null, items: null, busy: false };
  $('.lg-tpl').value = DEFAULT_TEMPLATE;

  /* 班別選單：依年級分組，最下面是「其他（自己輸入）」 */
  var CLASS_OTHER = '__other__';
  $('.lg-class-sel').innerHTML = '<option value="">－ 請選擇班別 －</option>' +
    CLASS_GROUPS.map(function (g) {
      return '<optgroup label="' + esc(g[0]) + '">' + g[1].map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</optgroup>';
    }).join('') +
    '<option value="' + CLASS_OTHER + '">其他（自己輸入）…</option>';
  function showClassInput(show) { $('.lg-class').style.display = show ? 'block' : 'none'; }
  $('.lg-class-sel').onchange = function () {
    var other = this.value === CLASS_OTHER;
    showClassInput(other);
    if (other) $('.lg-class').focus();
    autoTutor(); updateLocks();
  };
  $('.lg-class').addEventListener('input', function () { updateLocks(); });
  /* 防呆：沒選班別 → 補考／輔導、③、④ 都鎖住；選了班別但還沒回答補考／輔導 → ③、④ 鎖住 */
  function updateLocks() {
    var hasCls = !!currentClass(), hasQ = !!answer('lg-rtq');
    $('.lg-cls-need').style.display = hasCls ? 'none' : '';
    panel.querySelectorAll('.lg-q, .lg-retest-box').forEach(function (s) { s.classList.toggle('lg-locked', !hasCls); });
    panel.querySelectorAll('.lg-s3, .lg-s4').forEach(function (s) { s.classList.toggle('lg-locked', !(hasCls && hasQ)); });
  }
  function currentClass() {
    var v = $('.lg-class-sel').value;
    return v === CLASS_OTHER ? $('.lg-class').value.trim() : v;
  }
  /* 從考試名稱猜到的班別：選單裡有就選起來（例如「國二愛迪生」→「國二愛迪生班」），沒有就放進「其他」 */
  function setClassGuess(guess) {
    var all = [];
    CLASS_GROUPS.forEach(function (g) { all = all.concat(g[1]); });
    var hit = all.filter(function (c) { return c === guess; })[0] || all.filter(function (c) { return c === guess + '班'; })[0];
    if (!hit) { var starts = all.filter(function (c) { return c.indexOf(guess) === 0; }); if (starts.length === 1) hit = starts[0]; }
    if (hit) { $('.lg-class-sel').value = hit; showClassInput(false); autoTutor(); updateLocks(); return hit; }
    $('.lg-class-sel').value = CLASS_OTHER; showClassInput(true); $('.lg-class').value = guess; updateLocks();
    return guess + '（選單裡沒有，放在「其他」）';
  }
  $('.lg-rt-text').value = RETEST_SENTENCE;

  /* 補考／輔導那一句裡的 [成績標準]：跟著上面的「對象」——低於班平均 →「班平均」，分數低於 60 分 →「60分」；
     選「全部學生」時「成績低於[成績標準]的同學」會變成「全部同學」。[補考時間] 換成選的日期與時間。 */
  function rtStandard() {
    var r = panel.querySelector('input[name=lg-rt]:checked'), mode = r ? r.value : 'avg';
    if (mode === 'below') { var n = $('.lg-retest-min').value.trim(); return n ? n + '分' : '[成績標準]'; }
    return mode === 'all' ? '' : '班平均';
  }
  function fillRt(text, tm) {
    var r = panel.querySelector('input[name=lg-rt]:checked');
    if (r && r.value === 'all') text = text.split('成績低於[成績標準]的同學').join('全部同學').split('成績低於{成績標準}的同學').join('全部同學');
    var sd = rtStandard();
    return text.split('[補考時間]').join(tm).split('{補考時間}').join(tm).split('[成績標準]').join(sd).split('{成績標準}').join(sd);
  }
  $('.lg-retest-min').addEventListener('input', function () {
    var b = panel.querySelector('input[name=lg-rt][value=below]'); if (b && !b.checked) b.checked = true;   /* 改分數就自動選「分數低於」 */
  });

  /* 把選的日期、時間組成「10/24(六)下午15:00-17:00」；沒選好就回傳空字串 */
  function retestTimeText() {
    return slotText($('.lg-tu-date').value, $('.lg-tu-start').value, $('.lg-tu-end').value);
    var d, s, e;
    var p = d.split('-'), dt = new Date(+p[0], +p[1] - 1, +p[2]);
    var wk = '日一二三四五六'.charAt(dt.getDay()), h = parseInt(s, 10);
    var part = h < 12 ? '上午' : (h < 18 ? '下午' : '晚上');
    return (+p[1]) + '/' + (+p[2]) + '(' + wk + ')' + part + s + '-' + e;
  }
  function showRetestTime() {
    var t = retestTimeText(), bad = $('.lg-rt-start').value && $('.lg-rt-end').value && $('.lg-rt-end').value <= $('.lg-rt-start').value;
    $('.lg-rt-show').textContent = bad ? '結束時間要晚於開始時間' : (t || '（請選日期）');
  }

  /* ========== 是否補考／是否輔導：兩題都一定要回答「要」或「不要」才能預覽（防呆） ========== */
  function answer(name) { var r = panel.querySelector('input[name=' + name + ']:checked'); return r ? r.value : ''; }
  function wireQ(name, box) {
    panel.querySelectorAll('input[name=' + name + ']').forEach(function (r) {
      r.onchange = function () {
        var yes = answer(name) === 'yes';
        $(box).style.display = yes ? 'block' : 'none';
        $('.' + name + '-need').style.display = 'none';
        updateLocks();
        if (yes) { if (!$('.lg-tu-date').value) autoTutor(); else renderTutorHint(); }
      };
    });
  }
  wireQ('lg-rtq', '.lg-retest-box');

  /* ========== 輔導時間：依班別自動從課表帶入最近一堂，也可以自己改（臨時改時間） ========== */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function slotText(d, s, e) {
    if (!d || !s || !e) return '';
    var p = d.split('-'), dt = new Date(+p[0], +p[1] - 1, +p[2]);
    var wk = '日一二三四五六'.charAt(dt.getDay()), h = parseInt(s, 10);
    var part = h < 12 ? '上午' : (h < 18 ? '下午' : '晚上');
    return (+p[1]) + '/' + (+p[2]) + '(' + wk + ')' + part + s + '-' + e;
  }
  var TUTOR_NAMES = Object.keys(TUTOR_DATA.schedule || {});
  $('.lg-tu-cls').innerHTML = '<option value="">－ 選輔導課（或直接填下面的時間）－</option>' +
    TUTOR_NAMES.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('');
  function upcoming(name) { return ((TUTOR_DATA.schedule || {})[name] || []).filter(function (r) { return r[0] >= todayStr(); }); }
  function setSlot(r) { $('.lg-tu-date').value = r[0]; $('.lg-tu-start').value = r[1]; $('.lg-tu-end').value = r[2]; showTutorTime(); }
  function renderTutorHint() {
    var name = $('.lg-tu-cls').value, list = name ? upcoming(name) : [], src = TUTOR_DATA.source ? '「' + TUTOR_DATA.source + '」課表' : '課表';
    var h;
    if (!name) h = (TUTOR_DATA.classTutor || {})[currentClass()] ? '' : '<span class="lg-warn">這個班別沒有對應的輔導課，請選輔導課，或直接填下面的日期、時間。</span>';
    else if (!list.length) h = '<span class="lg-warn">' + esc(src) + '裡找不到「' + esc(name) + '」今天以後的時間，請自己填。</span>';
    else h = '<span style="color:#2e7d32">已依' + esc(src) + '帶入最近一堂。</span>臨時改時間：直接改下面的日期、時間，或點其他堂。';
    $('.lg-tu-hint').innerHTML = h;
    $('.lg-tu-list').innerHTML = list.slice(0, 4).map(function (r, i) {
      return '<button class="lg-chip lg-tu-pick" data-i="' + i + '">' + esc(slotText(r[0], r[1], r[2])) + '</button>';
    }).join('');
    $('.lg-tu-list').querySelectorAll('.lg-tu-pick').forEach(function (b) { b.onclick = function () { setSlot(list[+this.dataset.i]); }; });
    showTutorTime();
  }
  function autoTutor() {
    var name = (TUTOR_DATA.classTutor || {})[currentClass()];
    if (name) { $('.lg-tu-cls').value = name; var l = upcoming(name); if (l.length) setSlot(l[0]); }
    renderTutorHint();
  }
  function showTutorTime() {
    var d = $('.lg-tu-date').value, s = $('.lg-tu-start').value, e = $('.lg-tu-end').value, t = slotText(d, s, e);
    $('.lg-tu-show').textContent = s && e && e <= s ? '結束時間要晚於開始時間' : (t || '（請選日期）');
    var name = $('.lg-tu-cls').value, inSchedule = upcoming(name).some(function (r) { return r[0] === d && r[1] === s && r[2] === e; });
    $('.lg-tu-diff').textContent = name && t && !inSchedule ? '（跟課表不一樣：臨時改時間）' : '';
  }
  $('.lg-tu-cls').onchange = function () { var l = upcoming(this.value); if (l.length) setSlot(l[0]); renderTutorHint(); };
  ['.lg-tu-date', '.lg-tu-start', '.lg-tu-end'].forEach(function (s) { $(s).oninput = showTutorTime; $(s).onchange = showTutorTime; });
  renderTutorHint();
  $('.lg-x').onclick = function () { panel.style.display = 'none'; };
  api('/api/v1/bots/' + botId + '?noFilter=true').then(function (b) { $('.lg-bot').textContent = b.name || botId; }, function () { $('.lg-bot').textContent = botId; });

  function setTable(rows) {
    try { state.table = toTable(rows); } catch (e) { state.table = null; $('.lg-info').innerHTML = '<span class="lg-red">' + esc(e.message) + '</span>'; $('.lg-chips').innerHTML = ''; return; }
    var t = state.table;
    addComputed(t);
    /* [班別] 來自視窗上的輸入欄（Excel 有「班別」欄而輸入欄空白時，用 Excel 的） */
    t.classFromExcel = t.headers.indexOf('班別') >= 0;
    if (!t.classFromExcel) t.headers.push('班別');
    var fromExcel = t.headers.filter(function (h) { return t.computed.indexOf(h) < 0 && (h !== '班別' || t.classFromExcel) && !(t.examName && h === '分數'); });
    /* 系統匯出格式：班別欄空著時，從考試名稱帶入（「1018國二愛迪生小考」→「國二愛迪生」） */
    var classHint = '';
    if (t.examName && !currentClass()) {
      var guess = t.examName.replace(/^\d{3,4}\s*/, '').replace(/(小考|大考|考試|測驗|週考|複習考)\s*$/, '').trim();
      if (guess) { var picked = setClassGuess(guess); classHint = '<br>班別已自動帶入「' + esc(picked) + '」，不對可以在②修改。'; }
    }
    $('.lg-info').innerHTML = '讀到 <b>' + t.records.length + '</b> 位學生，欄位：' + esc(fromExcel.join('、')) +
      (t.examName ? '<br><b style="color:#1565c0">分數＝「' + esc(t.examName) + '」那一欄</b>' : '') + classHint +
      (t.computed.length ? '<br>工具自動算：' + esc(t.computed.join('、')) + (t.summary ? '（' + esc(t.summary) + '）' : '') : '') +
      (t.headers.some(function (h) { return SCORE_HEADERS.indexOf(h) >= 0; }) ? '' : '<br><span class="lg-warn">沒有「分數」欄，無法自動算應考人數／名次／平均。</span>');
    $('.lg-chips').innerHTML = t.headers.map(function (h) {
      var auto = t.computed.indexOf(h) >= 0 || (h === '班別' && !t.classFromExcel);
      return '<button class="lg-chip" data-h="' + esc(h) + '"' + (auto ? ' style="background:#e8f5e9;border-color:#a5d6a7;color:#1b5e20"' : '') + '>[' + esc(h) + ']</button>';
    }).join('');
    $('.lg-chips').querySelectorAll('button').forEach(function (b) {
      b.onclick = function () {
        var ta = $('.lg-tpl'), ins = '[' + this.dataset.h + ']', s = ta.selectionStart || ta.value.length;
        ta.value = ta.value.slice(0, s) + ins + ta.value.slice(ta.selectionEnd || s); ta.focus();
        ta.selectionStart = ta.selectionEnd = s + ins.length;
      };
    });
    state.items = null; $('.lg-out').innerHTML = '';
  }
  $('.lg-paste').oninput = function () { if (this.value.trim()) setTable(parseText(this.value)); };
  $('.lg-file').onchange = async function () {
    var f = this.files[0]; if (!f) return;
    try {
      var rows = /\.xlsx$/i.test(f.name) ? await readXlsx(await f.arrayBuffer()) : parseText(await f.text());
      setTable(rows);
      /* 下面的框只放姓名和分數，比較好看懂；也可以直接在框裡改 */
      var tt = state.table;
      if (tt) $('.lg-paste').value = ['姓名\t分數'].concat(tt.records.map(function (r) {
        return r.__name + '\t' + (r['分數'] || r['成績'] || r['得分'] || '');
      })).join('\n');
    }
    catch (e) { alert('讀取失敗：' + e.message + '\n可以改用「複製貼上」。'); }
  };

  function prog(i, n, name) { $('.lg-prog').textContent = '處理中 ' + i + ' / ' + n + '：' + name; }

  $('.lg-preview').onclick = async function () {
    if (state.busy) return;
    if (!state.table || !state.table.records.length) { alert('請先放成績 Excel。'); return; }
    var tpl = $('.lg-tpl').value.trim();
    if (!tpl) { alert('請先寫訊息範本。'); return; }
    var cls = currentClass(), t = state.table;
    if (/\[班別\]|\{班別\}/.test(tpl) && !cls && !t.classFromExcel) {
      alert($('.lg-class-sel').value === CLASS_OTHER ? '請輸入班別。' : '請先選「班別」。');
      ($('.lg-class-sel').value === CLASS_OTHER ? $('.lg-class') : $('.lg-class-sel')).focus(); return;
    }
    t.records.forEach(function (r) {
      if (!t.classFromExcel) r['班別'] = cls;
      else if (cls) r['班別'] = cls;
    });
    /* 防呆：補考、輔導都要先回答「要」或「不要」 */
    var rtq = answer('lg-rtq');
    if (!rtq) { $('.lg-rtq-need').style.display = ''; alert('請先回答②「需要補考／輔導嗎？」（要／不要）。'); $('.lg-rtq-need').scrollIntoView({ block: 'center' }); return; }
    /* 補考：選「要」後，依「補考對象」決定哪些學生的訊息最後要加補考那一句 */
    var retest = rtq === 'yes', rtTime = retestTimeText();
    var rtMode = panel.querySelector('input[name=lg-rt]:checked').value;
    var rtMin = parseFloat($('.lg-retest-min').value), rtText = $('.lg-rt-text').value.trim();
    var sk = SCORE_HEADERS.filter(function (h) { return t.headers.indexOf(h) >= 0; })[0];
    if (retest) {
      if (!$('.lg-tu-date').value) { alert('請選「補考／輔導日期」。'); $('.lg-tu-date').focus(); return; }
      if (!rtTime || $('.lg-tu-end').value <= $('.lg-tu-start').value) { alert('請確認補考／輔導的開始和結束時間。'); $('.lg-tu-start').focus(); return; }
      if (!rtText) { alert('請填「補考／輔導那一句」。'); $('.lg-rt-text').focus(); return; }
      if (rtMode === 'below' && isNaN(rtMin)) { alert('請填分數門檻，例如 60。'); $('.lg-retest-min').focus(); return; }
      if (rtMode !== 'all' && !sk) { alert('Excel 沒有「分數」欄，只能選「全部學生」。'); return; }
      if ($('.lg-tu-date').value < todayStr() && !confirm('補考／輔導日期 ' + rtTime + ' 已經過了，確定要用這個日期嗎？')) return;
    }
    /* 班平均：Excel 有「平均」欄就用它，沒有就用工具算的 */
    var avg = t.records.length ? parseFloat(t.records[0]['平均']) : NaN;
    if (retest && rtMode === 'avg' && isNaN(avg)) { alert('算不出班平均，請改選其他補考對象。'); return; }
    state.rtq = rtq;
    t.records.forEach(function (r) {
      var score = sk ? parseFloat(r[sk]) : NaN;
      var need = retest && (rtMode === 'all' || (!isNaN(score) && score < (rtMode === 'avg' ? avg : rtMin)));
      r.__retest = need ? fillRt(rtText, rtTime) : '';
      r.__tutor = '';
    });
    state.busy = true; this.disabled = true; $('.lg-send').disabled = true; $('.lg-out').innerHTML = '';
    try {
      /* 預覽和發送結果都依分數由高到低排；沒有分數（缺考）的排最後 */
      var sorted = t.records.slice();
      if (sk) {
        var sc = function (r) { var v = parseFloat(r[sk]); return isNaN(v) ? -Infinity : v; };
        sorted.sort(function (a, b) { return sc(b) - sc(a); });
      }
      $('.lg-task').value = (cls || (t.examName || '').replace(/^\d{3,4}\s*/, '') || '') + (/(小考|考試|成績)$/.test(cls || '') ? '' : '小考成績');
      state.items = await preview({ headers: t.headers, nameHeader: t.nameHeader, records: sorted, scoreKey: sk }, tpl, prog); renderPreview();
      $('.lg-prog').textContent = SEND_ENABLED ? '預覽完成。請逐一確認內容與勾選，沒問題再按「' + (whenMode() === 'later' ? '📅 建立預約' : '開始發送') + '」。' : '預覽完成。';
      if (SEND_ENABLED) $('.lg-send').disabled = false;
    } catch (e) { alert('預覽失敗：' + e.message); }
    state.busy = false; this.disabled = false;
  };

  /* 學生姓名下面顯示分數（空白＝缺考） */
  function scoreTag(it) {
    if (it.score == null) return '';
    return '<div style="font-weight:bold;color:#1565c0">' + (it.score === '' ? '<span class="lg-muted">缺考</span>' : esc(it.score) + ' 分') + '</div>';
  }

  /* 有找到 LINE（或什麼都沒找到）但一個都沒勾的學生：成績不會發出去，要明顯提醒 */
  function uncheckedList() {
    var out = [];
    state.items.forEach(function (it, ii) {
      if (it.block || (it.contacts.length && it.contacts.every(function (c) { return c.notFriend; }))) return;   /* 已列在「發不出去」 */
      if (it.contacts.some(function (c) { return c.checked; })) return;
      var why = it.warn.filter(function (w) { return w.indexOf('另有') !== 0; }).map(function (w) { return w.replace(/，.*$/, ''); });
      out.push({ i: ii, text: it.student + '（' + (!it.contacts.length ? '沒有找到 LINE' : why.length ? why.join('、') : '有找到 LINE 但沒有勾選') + '）' });
    });
    return out;
  }
  function refreshUnchecked() {
    var box = $('.lg-out .lg-unchk'); if (!box) return;
    var u = uncheckedList(), set = {};
    u.forEach(function (x) { set[x.i] = 1; });
    box.style.display = u.length ? '' : 'none';
    box.innerHTML = u.length ? '<b class="lg-red">⚠ 這 ' + u.length + ' 位學生沒有勾選任何 LINE，成績不會發出去</b>（請在下面紅底那一列確認後手動勾選，或另外通知家長；點名字會跳過去）：' +
      '<div style="max-height:120px;overflow:auto;margin:4px 0">' + u.map(function (x) { return '<a href="#" data-go="' + x.i + '" style="color:#c62828">' + esc(x.text) + '</a>'; }).join('<br>') + '</div>' : '';
    $('.lg-out').querySelectorAll('tr[data-i]').forEach(function (tr) { tr.style.background = set[tr.dataset.i] ? '#fde7e9' : ''; });
    box.querySelectorAll('a[data-go]').forEach(function (a) {
      a.onclick = function (e) { e.preventDefault(); var tr = $('.lg-out tr[data-i="' + this.dataset.go + '"]'); if (tr) tr.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    });
  }

  function renderPreview() {
    var items = state.items, send = 0, students = 0, blocked = [], unread = [];
    items.forEach(function (it) {
      var n = it.contacts.filter(function (c) { return c.checked; }).length;
      send += n; if (n) students++;
      if (it.block) blocked.push(it.student + '（' + it.block + '）');
      else if (it.contacts.length && it.contacts.every(function (c) { return c.notFriend; })) blocked.push(it.student + '（只有非好友／已封鎖的 LINE）');
      it.contacts.forEach(function (c) { if (c.unread) unread.push(c.nick); });
    });
    var unknown = []; items.forEach(function (it) { it.unknown.forEach(function (u) { if (unknown.indexOf(u) < 0) unknown.push(u); }); });
    var rtList = items.filter(function (it) { return it.retest; }).map(function (it) { return it.student; });
    var tuList = items.filter(function (it) { return it.tutor; }).map(function (it) { return it.student; });
    var h = '<div class="lg-box">共 ' + items.length + ' 位學生：會發給 <b>' + students + '</b> 位學生的家長，共 <b class="lg-total">' + send + '</b> 則' +
      '<br>補考／輔導：<b>' + (state.rtq === 'yes' ? '要' : '不要') + '</b>' +
      (rtList.length ? '<br><span style="color:#c62828;font-weight:bold">需補考／輔導 ' + rtList.length + ' 位</span>：' + esc(rtList.join('、')) : '') +
      (tuList.length ? '<br><span style="color:#1565c0;font-weight:bold">需輔導 ' + tuList.length + ' 位</span>：' + esc(tuList.join('、')) : '') +
      (unknown.length ? '<br><span class="lg-red">範本裡的 [' + esc(unknown.join(']、[')) + '] 在 Excel 找不到這個欄位，請修改範本。</span>' : '') +
      (unread.length ? '<br><span class="lg-warn">⚠ 有 ' + unread.length + ' 位家長有未讀訊息：' + esc(unread.join('、')) + '（記得回覆）</span>' : '') +
      '</div><table><tr><th style="width:84px">學生</th><th>發給 ／ 訊息內容</th></tr>';
    items.forEach(function (it, ii) {
      h += '<tr data-i="' + ii + '"><td>' + esc(it.student) + scoreTag(it) + '<div class="lg-muted">Excel 第 ' + it.row + ' 列</div></td><td>';
      if (it.block) h += '<span class="lg-red">' + esc(it.block) + '，不會發</span>';
      if (it.retest) h += '<div><span style="background:#fde7e9;color:#c62828;border-radius:10px;padding:1px 8px;font-size:12px;font-weight:bold">需補考／輔導</span></div>';
      if (it.tutor) h += '<div><span style="background:#e3f2fd;color:#1565c0;border-radius:10px;padding:1px 8px;font-size:12px;font-weight:bold">需輔導</span></div>';
      it.warn.forEach(function (w) { h += '<div class="lg-warn">⚠ ' + esc(w) + '</div>'; });
      it.contacts.forEach(function (c, ci) {
        h += '<label class="lg-c"><input type="checkbox" data-i="' + ii + '" data-c="' + ci + '"' + (c.checked ? ' checked' : '') + '> ' + esc(c.nick) +
          (c.note ? ' <span class="lg-warn">（' + esc(c.note) + '）</span>' : '') + '</label>';
      });
      if (!it.block) h += '<div class="lg-msg">' + esc(it.text) + '</div>';
      h += '</td></tr>';
    });
    h += '</table>';
    /* 待確認：名稱前面不一樣而沒勾的 LINE，看過名單後可以一次全部勾選 */
    var pend = [];
    /* 待確認（名稱前面不一樣）：已經先幫忙勾好，只做提醒；不是同一家人的，取消勾選就好 */
    items.forEach(function (it) { it.contacts.forEach(function (c) { if (c.pending && c.checked) pend.push(it.student + '：' + c.nick); }); });
    if (pend.length) {
      h = '<div class="lg-box" style="border:1px solid #ffb74d;background:#fff8e1"><b class="lg-warn">提醒：待確認 ' + pend.length + ' 個 LINE</b>（名稱前面不一樣，可能不是同一家人，<b>已先幫你勾選</b>；不是的話在下面取消勾選）：' +
        '<div style="max-height:120px;overflow:auto;margin:4px 0">' + pend.map(esc).join('<br>') + '</div></div>' + h;
    }
    /* 可能是同名的不同學生：最上面紅框提醒 */
    var mp = items.filter(function (it) { return it.mustPick; }).map(function (it) { return it.student; });
    if (mp.length) {
      h = '<div class="lg-box" style="border:2px solid #c62828;background:#fde7e9"><b class="lg-red">⚠ 請操作人員自己選：' + esc(mp.join('、')) + '</b>（可能是同名的不同學生，都先不勾；請在下面勾選要發給哪一個）</div>' + h;
    }
    /* 姓名有問號、訊息裡用後台名稱補字的，提醒確認（補錯字會直接發給家長） */
    var qn = items.filter(function (it) { return it.realName; }).map(function (it) { return it.student + ' → ' + it.realName; });
    if (qn.length) {
      h = '<div class="lg-box" style="border:1px solid #ffb74d;background:#fff8e1"><b class="lg-warn">提醒：' + qn.length + ' 位學生訊息裡的姓名換成真名</b>（名單上夾了學校、或有「?」的；找要發給誰還是用名單上的姓名。<b>請確認名字對不對</b>）：' +
        '<div style="max-height:120px;overflow:auto;margin:4px 0">' + qn.map(esc).join('<br>') + '</div></div>' + h;
    }
    /* 沒勾選的學生（不會發），放在「發不出去」下面；勾了就自動從清單拿掉 */
    h = '<div class="lg-box lg-unchk" style="border:2px solid #c62828;background:#fde7e9"></div>' + h;
    state.blockedItems = items.filter(function (it) { return it.block || (it.contacts.length && it.contacts.every(function (c) { return c.notFriend; })); });
    /* 發不出去的學生放最上面，讓老師一眼看到，要另外通知家長 */
    if (blocked.length) {
      h = '<div class="lg-box" style="border:2px solid #c62828;background:#fde7e9"><b class="lg-red">⚠ 這 ' + blocked.length + ' 位學生的成績發不出去</b>（沒有找到 LINE 好友），請另外通知家長：' +
        '<div style="max-height:120px;overflow:auto;margin:4px 0">' + blocked.map(esc).join('<br>') + '</div><button type="button" class="lg-xlsx" style="padding:4px 12px;font-weight:bold">📥 存成 Excel（姓名、訊息），另外補發</button></div>' + h;
    }
    $('.lg-out').innerHTML = h;
    var xb = $('.lg-out .lg-xlsx'); if (xb) xb.onclick = function () { saveBlockedXlsx('成績'); };
    refreshUnchecked();
    $('.lg-out').querySelectorAll('input[type=checkbox]').forEach(function (cb) {
      cb.onchange = function () {
        state.items[this.dataset.i].contacts[this.dataset.c].checked = this.checked;
        var t = 0; state.items.forEach(function (it) { it.contacts.forEach(function (c) { if (c.checked) t++; }); });
        $('.lg-total').textContent = t;
        refreshUnchecked();
      };
    });
  }

  /* ========== 發送 ==========
     安全設計：
     - 只發預覽裡「有勾選」的 LINE
     - 要輸入則數才會開始（防手滑）
     - 每則之前重新確認這個 LINE 還在、名稱裡還有學生姓名
     - 24 小時內發過一樣內容給同一個 LINE → 自動略過
     - 一則一則慢慢發（間隔約 3 秒，LINE 大約每分鐘只收 20 則，這樣不會被擋；2026/10/26 實測），隨時可以按「停止發送」
     - 結果不確定（例如網路斷掉）時不會自動重發，請到聊天室確認 */
  if (SEND_ENABLED) {
    $('.lg-send').onclick = function () { doSend(); };
    $('.lg-stop').onclick = function () { state.stop = true; this.disabled = true; this.textContent = '停止中…（這一則發完就停）'; };
  }


  /* 發送前確認：在視窗裡輸入則數（不用瀏覽器的跳出視窗，有些瀏覽器會擋掉） */
  /* 確認框：第一次發送用原本的紅框（放在 ④ 下面）；重發／繼續發送用很明顯的大框（放在結果區最上面，④ 鎖住也按得到） */
  function askCount(text, n, big, okLabel) {
    return new Promise(function (resolve) {
      var old = panel.querySelector('.lg-ask'); if (old) old.parentNode.removeChild(old);
      var box = document.createElement('div');
      box.className = 'lg-box lg-ask';
      if (!big) {
        box.style.cssText = 'border:2px solid #c62828;background:#fff5f5;margin:8px 0';
        box.innerHTML = '<div style="white-space:pre-wrap;font-weight:bold">' + esc(text) + '</div>' +
          '<input type="number" class="lg-ask-n" style="width:90px;font-size:18px;padding:4px;margin-top:6px;border:2px solid #c62828;border-radius:6px"> ' +
          '<button class="lg-btn lg-ask-ok" style="background:#c62828;border-color:#c62828">' + (okLabel || '確定發送') + '</button>' +
          '<button class="lg-btn lg-sec lg-ask-no">取消</button><div class="lg-red lg-ask-err"></div>';
        var anchor = $('.lg-prog'); anchor.parentNode.insertBefore(box, anchor.nextSibling);
      } else {
        box.style.cssText = 'border:4px solid #c62828;background:#fff;margin:8px 0 12px;padding:12px 14px;border-radius:10px;box-shadow:0 0 0 4px rgba(198,40,40,.18),0 6px 18px rgba(0,0,0,.18)';
        box.innerHTML = '<div style="background:#c62828;color:#fff;font-size:17px;font-weight:bold;margin:-12px -14px 10px;padding:8px 14px;border-radius:6px 6px 0 0">⚠ 請在這裡確認，才會開始重發</div>' +
          '<div style="white-space:pre-wrap;font-weight:bold;font-size:15px;color:#222">' + esc(text) + '</div>' +
          '<input type="number" class="lg-ask-n" placeholder="' + n + '" style="width:110px;font-size:22px;padding:6px;margin-top:8px;border:3px solid #c62828;border-radius:8px;background:#fffde7"> ' +
          '<button class="lg-btn lg-ask-ok" style="background:#c62828;border-color:#c62828;font-size:16px;padding:8px 18px">確定重發</button>' +
          '<button class="lg-btn lg-sec lg-ask-no">取消</button><div class="lg-red lg-ask-err"></div>';
        var out = $('.lg-out'); out.insertBefore(box, out.firstChild);
        if (box.animate) box.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 450, iterations: 2 });
      }
      var inp = box.querySelector('.lg-ask-n');
      function done(v) { if (box.parentNode) box.parentNode.removeChild(box); resolve(v); }
      box.querySelector('.lg-ask-ok').onclick = function () {
        if (String(inp.value).trim() === String(n)) done(true);
        else { box.querySelector('.lg-ask-err').textContent = '數字不對，請輸入 ' + n + '（或按「取消」）。'; inp.focus(); }
      };
      box.querySelector('.lg-ask-no').onclick = function () { done(false); $('.lg-prog').textContent = '已取消，沒有發送任何訊息。'; };
      inp.onkeydown = function (e) { if (e.key === 'Enter') box.querySelector('.lg-ask-ok').click(); };
      box.scrollIntoView({ block: 'center' }); inp.focus();
    });
  }


  /* ========== 任務紀錄、保留待補發（配合官方LINE小幫手的總表；單獨使用時這些功能會自動略過） ========== */
  var OLHX = window.OLH || null;
  function remainingJobs() {
    var out = [];
    (state.items || []).forEach(function (it) { it.contacts.forEach(function (c) { if (c.resend === 'safe' || c.resend === 'unsure') out.push({ it: it, c: c }); }); });
    return out;
  }
  function updateTask(jobs, isResend) {
    if (!state.task || !OLHX) return;
    var okNow = jobs.filter(function (j) { return j.c.result === '成功'; }).length;
    if (!isResend) { state.task.ok = okNow; state.task.notOk = state.task.total - okNow; }
    else state.task.resendOk += okNow;
    state.task.fail = remainingJobs().length;
    if (!state.task.closed) state.task.status = state.limit ? '保留待補發（已達上限）' : (state.task.fail ? '未完成' : '已發完（待按結束）');
    OLHX.saveTask(state.task);
  }
  /* 把還沒發出去的訊息內容存到這台電腦（關掉分頁、換帳號都還在），之後最上面可以按「繼續發送」 */
  function keepPending(reason) {
    var jobs = remainingJobs();
    if (!OLHX || !state.task) return Promise.resolve(0);
    if (!jobs.length) { if (state.pendingId) OLHX.removePending(state.pendingId); state.pendingId = null; return Promise.resolve(0); }
    var p = { id: state.pendingId || state.task.id, tool: 'grade', task: state.task, reason: reason || '', porder: state.porder || '',
      jobs: jobs.map(function (j) {
        return { student: j.it.student, row: j.it.row, score: j.it.score, text: j.it.text, key: j.it.key || '', photos: j.it.photos || [],
          retest: !!j.it.retest, contactId: j.c.contactId, nick: j.c.nick, searchName: j.it.searchName || '', split: !!j.it.split, unsure: j.c.resend === 'unsure',
          parts: j.c.parts ? j.c.parts.map(function (x) { return { kind: x.kind, i: x.i, ok: !!(x.ok && x.seen) }; }) : null };
      }) };
    state.pendingId = p.id;
    return OLHX.savePending(p).then(function () { return jobs.length; });
  }
  /* 從最上面紅色橫幅按「繼續發送」：把保留的工作放回來，接著發 */
  if (OLHX) OLHX.resumers['grade'] = function (p) {
    if (state.busy) { alert('目前正在發送中，請等這一批發完。'); return; }
    var byKey = {}, items = [], jobs = [];
    p.jobs.forEach(function (j) {
      var k = j.student + '|' + j.text + '|' + j.key, it = byKey[k];
      if (!it) { it = byKey[k] = { student: j.student, row: j.row, score: j.score, text: j.text, key: j.key, photos: j.photos, retest: j.retest, searchName: j.searchName || '', split: !!j.split, contacts: [], warn: [], unknown: [], missing: [], block: '' }; items.push(it); }
      var c = { contactId: j.contactId, nick: j.nick, checked: true, note: j.unsure ? '上次不確定有沒有送出' : '', result: '', resend: '',
        parts: j.parts ? j.parts.map(function (x) { return { kind: x.kind, i: x.i, ok: x.ok, seen: x.ok }; }) : null };
      it.contacts.push(c); jobs.push({ it: it, c: c });
    });
    state.items = items; state.task = p.task; state.task.closed = false; state.pendingId = p.id; if (p.porder) state.porder = p.porder;
    $('.lg-task').value = p.task.name;
    panel.querySelectorAll('.lg-locked').forEach(function (s) { s.classList.remove('lg-locked'); });
    $('.lg-out').innerHTML = '<div class="lg-box" style="border:2px solid #c62828;background:#fff5f5"><b>繼續上次的工作：「' + esc(p.task.name) + '」</b>（' + esc(p.task.date + ' ' + p.task.time) + '）<br>還有 <b>' + jobs.length + '</b> 則沒發出去。按下面的確認就會接著發。</div>';
    doSend(jobs, true);
  };
  function taskButtons(need) {
    if (!OLHX || !state.task) return '';
    if (state.task.closed) return '<div class="lg-muted" style="margin-top:6px">✔ 這個任務已結束，已記到發送紀錄總表（' + esc(state.task.status) + '）。</div>';
    return need
      ? '<br><button class="lg-btn lg-sec lg-keep" style="color:#c62828;border-color:#c62828">先結束任務（保留未成功的訊息）</button>'
      : '<br><button class="lg-btn lg-endtask" style="background:#2e7d32;border-color:#2e7d32">' +
        (state.task.resendOk ? '✔ 補發完成，結束這個任務' : '✔ 結束此階段任務') + '</button>' +
        (state.task.resendOk ? '<div style="font-size:13px;font-weight:normal">補發的都送出了，最上面保留的工作已經拿掉。按上面按鈕就結束這個任務。</div>' : '');
  }
  function wireTaskButtons() {
    var end = $('.lg-endtask'), keep = $('.lg-keep');
    if (end) end.onclick = function () {
      state.task.status = state.task.resendOk ? '補發完成（已結束）' : '已結束'; state.task.closed = true; OLHX.saveTask(state.task);
      if (state.pendingId) { OLHX.removePending(state.pendingId); state.pendingId = null; }
      renderSendResult();
    };
    if (keep) keep.onclick = function () {
      var n = remainingJobs().length;
      var box = document.createElement('div');
      box.className = 'lg-box'; box.style.cssText = 'border:2px solid #c62828;background:#fff5f5;margin-top:6px';
      box.innerHTML = '<b>將未成功發出去的 ' + n + ' 則訊息內容，先保留至系統內。</b><br>之後打開小幫手，最上面會有「▶ 繼續發送」可以補發。<br>' +
        '<button class="lg-btn lg-keep-ok" style="background:#c62828;border-color:#c62828">確定保留並結束任務</button><button class="lg-btn lg-sec lg-keep-no">取消</button>';
      keep.parentNode.insertBefore(box, keep.nextSibling); keep.style.display = 'none';
      box.querySelector('.lg-keep-no').onclick = function () { box.parentNode.removeChild(box); keep.style.display = ''; };
      box.querySelector('.lg-keep-ok').onclick = function () {
        keepPending('先結束任務').then(function () {
          state.task.status = '保留待補發'; state.task.closed = true; OLHX.saveTask(state.task); renderSendResult();
        });
      };
    };
  }
  /* LINE 後台回 401（未授權）：多半是登入過期。剩下的自動保留，跳出說明 */
  function showAuthBox(sent, left) {
    var box = document.createElement('div');
    box.className = 'lg-box'; box.style.cssText = 'border:3px solid #c62828;background:#ffebee;margin:8px 0;font-size:15px';
    box.innerHTML = '<b style="font-size:17px;color:#b71c1c">⚠ LINE 後台登入可能過期了，請重新整理網頁、確認登入後再按重發</b><br>' +
      '這次已發出 <b>' + sent + '</b> 則；沒發出去的 <b>' + left + '</b> 則已保留在這台電腦（LINE 回「401 未授權」，那幾則確定沒送出）。<br>' +
      '重新整理網頁（按 F5）、確認還登入著高群後，重新打開小幫手，最上面按「<b>▶ 繼續發送</b>」就會接著發。<br>' +
      '<button class="lg-btn lg-sec lg-auth-x">知道了</button>';
    $('.lg-out').insertBefore(box, $('.lg-out').firstChild);
    box.querySelector('.lg-auth-x').onclick = function () { box.parentNode.removeChild(box); };
    box.scrollIntoView({ block: 'center' });
  }

  /* 已達 LINE 短時間上限：剩下的自動保留，跳出說明 */
  function showLimitBox(sent, left) {
    var box = document.createElement('div');
    box.className = 'lg-box'; box.style.cssText = 'border:3px solid #c62828;background:#ffebee;margin:8px 0;font-size:15px';
    box.innerHTML = '<b style="font-size:17px;color:#b71c1c">⚠ 已達短時間內可發送的訊息數量上限</b><br>' +
      '這次已發出 <b>' + sent + '</b> 則，剩下 <b>' + left + '</b> 則的內容已保留在這台電腦。<br>' +
      '換個使用者登入即可恢復發訊息功能：切換帳號後重新打開小幫手，最上面按「<b>▶ 繼續發送</b>」就會接著發。<br>' +
      '<button class="lg-btn lg-sec lg-limit-x">知道了</button>';
    $('.lg-out').insertBefore(box, $('.lg-out').firstChild);
    box.querySelector('.lg-limit-x').onclick = function () { box.parentNode.removeChild(box); };
    box.scrollIntoView({ block: 'center' });
  }

  /* resendJobs：重發時只傳入要重發的那幾則；沒傳＝發送全部有勾選的 */
  /* ========== 發完自動清空：班別、成績、補考／輔導、範本都回到原始狀態 ========== */
  function resetForm() {
    $('.lg-paste').value = ''; $('.lg-file').value = ''; $('.lg-info').innerHTML = ''; $('.lg-chips').innerHTML = ''; state.table = null;
    $('.lg-class-sel').value = ''; $('.lg-class').value = ''; showClassInput(false);
    panel.querySelectorAll('input[name=lg-rtq]').forEach(function (r) { r.checked = false; });
    $('.lg-retest-box').style.display = 'none'; $('.lg-rtq-need').style.display = ''; updateLocks();
    $('.lg-tu-cls').value = ''; $('.lg-tu-date').value = ''; $('.lg-tu-start').value = ''; $('.lg-tu-end').value = '';
    showTutorTime(); renderTutorHint();
    panel.querySelector('input[name=lg-rt][value=avg]').checked = true; $('.lg-retest-min').value = '60';
    $('.lg-rt-text').value = RETEST_SENTENCE; $('.lg-tpl').value = DEFAULT_TEMPLATE; $('.lg-task').value = '';
    $('.lg-send').disabled = true;
    renderLivePreview();
    $('.lg-prog').textContent += '　✔ 已清空班別、成績和範本，下一份成績請重新選班別、放 Excel。';
  }

  /* ========== 預約發送（v1.25 從封存搬回來；用 LINE 後台本身的預約訊息） ========== */
  (function () {
    var bar = panel.querySelector('.lg-schbar');
    if (!window.OLH || !window.OLH.schedCreate) { if (bar) bar.style.display = 'none'; return; }
    var sel = panel.querySelector('.lg-sch-time'), h = '';
    for (var m = 0; m < 24 * 60; m += 10) h += '<option>' + ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2) + '</option>';
    sel.innerHTML = h;
    var d0 = new Date(Math.ceil((Date.now() + 30 * 60000) / 600000) * 600000);
    panel.querySelector('.lg-sch-date').value = d0.getFullYear() + '-' + ('0' + (d0.getMonth() + 1)).slice(-2) + '-' + ('0' + d0.getDate()).slice(-2);
    sel.value = ('0' + d0.getHours()).slice(-2) + ':' + ('0' + d0.getMinutes()).slice(-2);
    function show() {
      var later = whenMode() === 'later';
      panel.querySelector('.lg-sch-when').style.display = later ? '' : 'none';
      panel.querySelector('.lg-sch-hint').style.display = later ? 'block' : 'none';
      var at = schedAt(); panel.querySelector('.lg-sch-show').textContent = at ? '→ ' + window.OLH.fmtAt(at) : '';
      var sb = panel.querySelector('.lg-send'); if (sb && !state.busy) sb.textContent = later ? '📅 建立預約' : '開始發送';
    }
    panel.querySelectorAll('input[name=lg-when]').forEach(function (r) { r.addEventListener('change', show); });
    panel.querySelector('.lg-sch-date').addEventListener('change', show); sel.addEventListener('change', show);
    show();
  })();
  function whenMode() { var r = panel.querySelector('input[name=lg-when]:checked'); return r ? r.value : 'now'; }
  function schedAt() {
    var d = panel.querySelector('.lg-sch-date').value, tm = panel.querySelector('.lg-sch-time').value;
    if (!d || !tm) return null;
    var p = d.split('-'), q2 = tm.split(':');
    return new Date(+p[0], +p[1] - 1, +p[2], +q2[0], +q2[1], 0, 0).getTime();
  }
  async function doSchedule(jobs) {
    var O = window.OLH, at = schedAt();
    if (!at) { alert('請選預約的日期和時間。'); return; }
    if (at < Date.now() + 10 * 60000) { alert('預約時間要在現在的 10 分鐘以後。'); return; }
    if (at > Date.now() + O.SCHED_MAX_DAYS * 86400000) { alert('最多只能預約 ' + O.SCHED_MAX_DAYS + ' 天以內。'); return; }
    var names = {}; jobs.forEach(function (j) { names[j.it.student] = 1; });
    var ans = await askCount('帳號：' + $('.lg-bot').textContent + '\n即將「預約」' + jobs.length + ' 則訊息，給 ' + Object.keys(names).length + ' 位學生的家長。\n' +
      '📅 預約時間：' + O.fmtAt(at) + '（到時候由 LINE 自動送出）\n' +
      (jobs.length > 15 ? '⏱ 建立預約大約要 ' + Math.ceil(jobs.length * 4 / 60) + ' 分鐘，過程中請不要關掉小幫手。\n' : '') +
      '\n請在下面輸入數字 ' + jobs.length + ' 確認：', jobs.length, false, '確定預約');
    if (!ans) return;
    /* 發不出去的原因也記到總表（跟立即發送一樣） */
    var nf = [], nfr = [];
    state.items.forEach(function (it) {
      if (it.block === '找不到 LINE') nf.push(it.student);
      else if (!it.block && it.contacts.length && it.contacts.every(function (c) { return c.notFriend; })) nfr.push(it.student);
    });
    var byStudent = {};
    /* 實際建立預約（每則 3 秒、被擋自動重試、可補預約）在 shell.js 的 OLH.schedRun，發訊息和發成績共用 */
    await O.schedRun({
      jobs: jobs, at: at, type: '成績', name: $('.lg-task').value.trim() || '（未命名）',
      out: $('.lg-out'), prog: $('.lg-prog'),
      extra: { notFound: nf.length, notFriend: nfr.length, notFoundNames: nf.join('、'), notFriendNames: nfr.join('、') },
      /* 建立前再查一次這個 LINE 還在 */
      stillThere: async function (j) {
        var sn = j.it.student;
        if (!byStudent[sn]) { var m = {}; mergeList(await searchName(sn), j.it.split ? await searchSplit(sn) : []).forEach(function (x) { m[x.contactId] = displayName(x); }); byStudent[sn] = m; }
        return !!byStudent[sn][j.c.contactId];
      },
      setBusy: function (b) { state.busy = b; panel.querySelectorAll('button.lg-btn').forEach(function (x) { x.disabled = b; }); },
      /* 沒預約到的（包括已經過了預約時間）→ 改成立即發送，記成一筆新的發送紀錄 */
      sendNow: function (js) { if (OLHX) state.task = OLHX.newTask('成績', ($('.lg-task').value.trim() || '（未命名）') + '（預約沒成功，立即補發）', js.length); doSend(js); }
    });
  }

  async function doSend(resendJobs, resuming) {
    if (state.busy || !state.items) return;
    var jobs = [];
    if (resendJobs) jobs = resendJobs;
    else state.items.forEach(function (it) {
      if (it.block) return;
      it.contacts.forEach(function (c) { if (c.checked) jobs.push({ it: it, c: c }); });
    });
    if (!jobs.length) { alert('沒有勾選任何要發送的 LINE。'); return; }
    if (!resendJobs && !resuming && whenMode() === 'later') return doSchedule(jobs);
    var names = {}; jobs.forEach(function (j) { names[j.it.student] = 1; });
    var nStudents = Object.keys(names).length;
    var nRt = 0, nTu = 0; Object.keys(names).length && jobs.forEach(function (j) { if (j.it.retest) names[j.it.student] |= 2; if (j.it.tutor) names[j.it.student] |= 4; });
    Object.keys(names).forEach(function (k) { if (names[k] & 2) nRt++; if (names[k] & 4) nTu++; });
    var hourWarn = '';
    if (OLHX) {
      var hc = OLHX.hourCount();
      if (hc + jobs.length > OLHX.HOUR_LIMIT) hourWarn = '⚠ 提醒：這台電腦 1 小時內已發 ' + hc + ' 個聊天室，這次再發 ' + jobs.length + ' 個，可能超過 LINE「1 小時 200 個聊天室」的上限。' +
        '發到一半被擋的話，剩下的會自動保留，之後可以接著發。\n\n';
    }
    var ans = await askCount(hourWarn + '帳號：' + $('.lg-bot').textContent + '\n即將' + (resuming ? '繼續發送' : resendJobs ? '重發' : '發送') + ' ' + jobs.length + ' 則訊息，給 ' + nStudents + ' 位學生的家長。\n' +
      '補考／輔導：' + (state.rtq === 'yes' ? '要（' + nRt + ' 位）' : '不要') + '\n送出後無法收回。\n\n請在下面輸入數字 ' + jobs.length + ' 確認：', jobs.length, !!resendJobs);
    if (!ans) return;
    if (OLHX && (!resendJobs || !state.task || state.task.closed)) {
      if (!resendJobs) {
        state.task = OLHX.newTask('成績', $('.lg-task').value.trim() || '（未命名）', jobs.length); state.pendingId = null;
        /* 發不出去的原因也記到總表：找不到 LINE ／ 只有非好友（沒加入或已封鎖） */
        var nf = [], nfr = [];
        state.items.forEach(function (it) {
          if (it.block === '找不到 LINE') nf.push(it.student);
          else if (!it.block && it.contacts.length && it.contacts.every(function (c) { return c.notFriend; })) nfr.push(it.student);
        });
        state.task.notFound = nf.length; state.task.notFriend = nfr.length;
        state.task.notFoundNames = nf.join('、'); state.task.notFriendNames = nfr.join('、');
      }
      else if (state.task) state.task.closed = false;
    }
    state.limit = false; state.auth = false;

    state.busy = true; state.stop = false;
    panel.querySelectorAll('button.lg-btn').forEach(function (b) { b.disabled = true; });
    panel.querySelectorAll('.lg-out input[type=checkbox]').forEach(function (b) { b.disabled = true; });
    var stopBtn = $('.lg-stop'); stopBtn.style.display = 'inline-block'; stopBtn.disabled = false; stopBtn.textContent = '停止發送';

    /* 進度框：放在結果區最上面（按下面的「重發」時也看得到），有自己的停止按鈕 */
    var out = $('.lg-out'), sb = document.createElement('div');
    sb.className = 'lg-sendbox';
    sb.innerHTML = '<b class="lg-sb-t"></b><div class="lg-bar"><i></i><span></span></div><div class="lg-sb-s lg-muted"></div>' +
      '<button class="lg-btn lg-sec lg-sb-stop" style="color:#c62828;border-color:#c62828">停止發送</button>';
    out.insertBefore(sb, out.firstChild);
    sb.scrollIntoView({ block: 'nearest' });
    sb.querySelector('.lg-sb-stop').onclick = function () { stopBtn.onclick.call(stopBtn); this.disabled = true; this.textContent = '停止中…（這一則發完就停）'; };
    state.sbar = function (title, i, n, sub) {
      var p = n ? Math.round(i / n * 100) : 0;
      sb.querySelector('.lg-sb-t').textContent = title;
      sb.querySelector('.lg-bar i').style.width = p + '%';
      sb.querySelector('.lg-bar span').textContent = p + '%（' + i + ' / ' + n + '）';
      sb.querySelector('.lg-sb-s').textContent = sub || '';
      $('.lg-prog').textContent = title + ' ' + i + ' / ' + n + (sub ? '：' + sub : '');
    };
    var label = resendJobs ? '重發中' : '發送中';
    state.sbar(label, 0, jobs.length, '準備中…');
    /* 這個帳號另一個分頁正在發 → 先排隊，等它發完自動開始（同時發會被 LINE 擋，2026/11/23） */
    if (OLHX && OLHX.otherSending) {
      for (var o = OLHX.otherSending(); !state.stop; o = OLHX.otherSending()) {
        if (!o) { await sleep(300 + Math.random() * 1500); if (!OLHX.otherSending()) break; continue; }   /* 兩個分頁同時在等：錯開一點，只讓一個先開始 */
        state.sbar('排隊中', 0, jobs.length, '這個帳號另一個分頁正在發「' + o.name + '」' + (o.left ? '（還剩 ' + o.left + ' 則）' : '') + '，同時發會被 LINE 擋。等它發完會自動開始，不用按任何按鈕…');
        await sleep(3000);
      }
      OLHX.beginSend(state.task ? state.task.name : label, function () { return jobs.filter(function (j) { return !j.c.result; }).length; }, function () { return state.busy; });
    }

    var done = 0, byStudent = {}, gap = 3000, WAITS = [15000, 30000, 60000];   /* LINE 說太快：等 15、30、60 秒各再試一次，才當作真的到上限 */
    jobs.forEach(function (j) { j.c.result = ''; j.c.resend = ''; j.c.sendId = null; j.c.verify = ''; });
    /* 發一批（第一次發、自動重發都用這一段） */
    async function sendBatch(list, label, again) {
    for (var i = 0; i < list.length; i++) {
      var job = list[i], it = job.it, c = job.c;
      if (state.auth) { c.result = '未發送：LINE 後台登入可能過期（已保留）'; c.resend = 'safe'; continue; }
      if (state.limit) { c.result = '未發送：已達短時間上限（已保留）'; c.resend = 'safe'; continue; }
      if (state.stop) { c.result = '已停止（沒發）'; c.resend = 'safe'; continue; }
      state.sbar(label, i, list.length, '正在發：' + it.student + ' → ' + c.nick);
      try {
        if (!byStudent[it.student]) {
          byStudent[it.student] = {};
          mergeList(await searchName(it.student), it.split ? await searchSplit(it.student) : []).forEach(function (x) { byStudent[it.student][x.contactId] = displayName(x); });
        }
        var nowNick = byStudent[it.student][c.contactId];
        if (!nowNick || !(nameMatch(nowNick, it.student) || (it.split && splitMatch(nowNick, it.student)))) { c.result = '失敗：找不到這個 LINE（沒發）'; continue; }
        if (alreadySent(c.contactId, it.text)) { c.result = '略過：24 小時內已發過一樣的內容'; continue; }
        c.sendId = newSendId(); c.sentAt = Date.now();
        var st = await sendText(c.contactId, it.text, c.sendId), tries = 0;
        /* LINE 說太快（429＝確定沒送出）：等 15、30、60 秒再試，之後放慢成每 3 秒一則 */
        while (st === 429 && tries < WAITS.length && !state.stop) {
          gap = 3000;
          state.sbar(label, i, list.length, 'LINE 說發太快了，等 ' + (WAITS[tries] / 1000) + ' 秒再試一次…');
          await sleep(WAITS[tries]); tries++;
          c.sendId = newSendId(); c.sentAt = Date.now();
          st = await sendText(c.contactId, it.text, c.sendId);
        }
        if (st >= 200 && st < 300) { c.result = '成功'; markSent(c.contactId, it.text); done++; if (OLHX) OLHX.noteSent(c.contactId); }
        else if (st === 429) { c.result = '未發送：已達短時間上限（已保留）'; c.resend = 'safe'; c.sendId = null; state.limit = true; }
        else if (st === 401) { c.result = '未發送：LINE 後台登入可能過期（已保留）'; c.resend = 'safe'; c.sendId = null; state.auth = true; }   /* 登入過期：確定沒送出 */
        else { c.result = '失敗（代碼 ' + st + '），請到聊天室確認有沒有送出'; c.resend = 'unsure'; }
      } catch (e) {
        c.result = '失敗（連線錯誤），請到聊天室確認有沒有送出'; c.resend = 'unsure';
      }
      await sleep(gap);
    }
    }
    await sendBatch(jobs, label, false);
    state.sbar(label, jobs.length, jobs.length, state.stop ? '已停止' : '發送完畢，接著到聊天室確認送達…');
    sb.querySelector('.lg-sb-stop').style.display = 'none';
    stopBtn.style.display = 'none';
    await verifySent(jobs);
    /* 自動重發：發太快被擋、或聊天室裡找不到的，等一下自動再發，不用自己按。
       自動試 3 次（等 30 秒、60 秒、2 分鐘）還沒送出的，才算「未發送成功」。按「停止發送」就不再自動重發。 */
    var AUTO = [30000, 60000, 120000], sbStop = sb.querySelector('.lg-sb-stop');
    for (var ar = 0; ar < AUTO.length && !state.stop && !state.limit && !state.auth; ar++) {
      var again = jobs.filter(function (j) { return j.c.resend === 'safe'; });
      if (!again.length) break;
      sbStop.style.display = ''; sbStop.disabled = false; sbStop.textContent = '停止（不要自動重發）';
      var alabel = '自動重發（第 ' + (ar + 1) + ' / ' + AUTO.length + ' 次）';
      for (var w = AUTO[ar] / 1000; w > 0 && !state.stop; w--) {
        state.sbar(alabel, 0, again.length, '有 ' + again.length + ' 則還沒送出（可能發太快被 LINE 擋），' + w + ' 秒後自動重發，不用按任何按鈕…');
        await sleep(1000);
      }
      if (state.stop) break;
      again.forEach(function (j) { j.c.result = ''; j.c.resend = ''; j.c.verify = ''; j.c.sendId = null; });
      gap = Math.max(gap, 3000);
      await sendBatch(again, alabel, true);
      sbStop.style.display = 'none';
      state.sbar(alabel, again.length, again.length, '重發完畢，到聊天室確認送達…');
      await verifySent(again);
      state.autoRetried = (state.autoRetried || 0) + again.length;
    }
    if (ar) jobs.forEach(function (j) { if (j.c.resend === 'safe' && !state.stop && !state.limit && !state.auth) j.c.result = '未發送成功（已自動重發 ' + ar + ' 次）：' + j.c.result; });
    $('.lg-preview').disabled = false;
    if (OLHX && OLHX.endSend) OLHX.endSend();
    state.busy = false;
    updateTask(jobs, !!resendJobs);
    var limitHit = state.limit && OLHX, authHit = state.auth && OLHX && !limitHit;
    if (authHit) { await keepPending('LINE 後台登入可能過期'); state.task.status = '保留待補發（登入過期）'; state.task.closed = true; OLHX.saveTask(state.task); }
    if (limitHit) { await keepPending('已達短時間內可發送的訊息數量上限'); state.task.status = '保留待補發（已達上限）'; state.task.closed = true; OLHX.saveTask(state.task); }
    var okN = jobs.filter(function (j) { return j.c.result === '成功'; }).length;
    var vN = jobs.filter(function (j) { return j.c.verify === 'ok'; }).length;
    $('.lg-prog').textContent = (state.stop ? '已停止。' : (resendJobs ? '重發完成。' : '發送完成。')) + '這次成功 ' + okN + ' 則，其中 ' + vN + ' 則已在聊天室確認。';
    renderSendResult();
    if (limitHit) showLimitBox(jobs.filter(function (j) { return j.c.result === '成功'; }).length, remainingJobs().length);
    else if (authHit || state.auth) showAuthBox(jobs.filter(function (j) { return j.c.result === '成功'; }).length, remainingJobs().length);
    /* 有保留在最上面的工作：補發完更新保留內容；全部補發成功就從最上面拿掉（不用一直留著） */
    else if (OLHX && (resuming || state.pendingId)) keepPending(state.task.status);

    resetForm();   /* 發完就把表單清回原始狀態，避免下一批還用到這一批的班別／範本（結果表和重發按鈕保留） */
  }

  /* 發完之後到每個聊天室確認真的有這則訊息：
     - 「成功」的：找到＝✔ 已確認；找不到（等 2、5、15 秒各查一次都沒有）＝改成失敗，可以重發
     - 「不確定」的（連線錯誤等）：找到＝改成成功；找不到＝確定沒送出，可以重發 */
  async function verifySent(jobs) {
    var todo = jobs.filter(function (j) { return j.c.sendId && (j.c.result === '成功' || j.c.resend === 'unsure'); });
    var waits = [2000, 5000, 15000];
    for (var round = 0; round < waits.length && todo.length; round++) {
      state.sbar('送達確認' + (round ? '（第 ' + (round + 1) + ' 次）' : ''), 0, todo.length, '等 ' + (waits[round] / 1000) + ' 秒後到聊天室檢查…');
      await sleep(waits[round]);
      var left = [];
      for (var i = 0; i < todo.length; i++) {
        var j = todo[i], c = j.c;
        state.sbar('送達確認' + (round ? '（第 ' + (round + 1) + ' 次）' : ''), i + 1, todo.length, j.it.student + ' → ' + c.nick);
        var found = await inChat(c.contactId, c.sendId, j.it.text, c.sentAt);
        if (found === null) c.verify = 'error';
        else if (found) {
          c.verify = 'ok';
          if (c.result !== '成功') { c.result = '成功'; c.resend = ''; markSent(c.contactId, j.it.text); }
        } else left.push(j);
        await sleep(150);
      }
      todo = left;
    }
    todo.forEach(function (j) {
      j.c.verify = 'missing'; j.c.result = '失敗：聊天室裡找不到這則訊息（沒送出），可以按下面「重發」'; j.c.resend = 'safe';
      unmarkSent(j.c.contactId, j.it.text);
    });
  }

  function renderSendResult() {
    var items = state.items, ok = 0, verified = 0, fail = [], stopped = 0, skipped = [], notFound = [], unchecked = [], lines = ['學生\t發給\t結果'];
    var h = '<table><tr><th style="width:84px">學生</th><th>發給</th><th style="width:38%">結果</th></tr>';
    items.forEach(function (it) {
      var sent = it.contacts.filter(function (c) { return c.result; });
      if (it.block) { notFound.push(it.student + '（' + it.block + '）'); return; }
      if (!sent.length) { unchecked.push(it.student); return; }
      sent.forEach(function (c, k) {
        var cls = (c.result === '成功' || c.result.indexOf('已預約') === 0) ? 'color:#2e7d32;font-weight:bold' : (c.result.indexOf('略過') === 0 || c.result.indexOf('已停止') === 0 ? 'color:#e65100' : 'color:#c62828;font-weight:bold');
        if (c.result === '成功' || c.result.indexOf('已預約') === 0) ok++;   /* 已預約的（預約沒成功、改立即補發時）不算失敗 */
        else if (c.result.indexOf('已停止') === 0) stopped++;
        else if (c.result.indexOf('略過') === 0) skipped.push(it.student + '：' + c.nick);
        else fail.push(it.student + '：' + c.nick + '（' + c.result + '）');
        var vmark = c.verify === 'ok' ? '（✔ 已在聊天室確認）' : (c.verify === 'error' && c.result === '成功' ? '（無法確認，請到聊天室看一下）' : '');
        if (c.verify === 'ok') verified++;
        h += '<tr><td>' + (k ? '' : esc(it.student) + scoreTag(it)) + '</td><td>' + esc(c.nick) + '</td><td style="' + cls + '">' + esc(c.result) +
          (vmark ? '<div style="font-weight:normal;font-size:12px">' + esc(vmark) + '</div>' : '') + '</td></tr>';
        lines.push(it.student + '\t' + c.nick + '\t' + c.result + vmark);
      });
    });
    h += '</table>';
    var box = '<div class="lg-box"><b>發送結果</b>：成功 <b style="color:#2e7d32">' + ok + '</b> 則（其中 <b style="color:#2e7d32">' + verified + '</b> 則已在聊天室確認送達）' +
      (fail.length ? '，<span class="lg-red">失敗 ' + fail.length + ' 則</span>' : '') +
      (stopped ? '，<span class="lg-warn">停止沒發 ' + stopped + ' 則</span>' : '') +
      (skipped.length ? '，<span class="lg-warn">略過 ' + skipped.length + ' 則</span>' : '') + '</div>';
    var miss = '<h4 style="margin:14px 0 4px">漏發檢查</h4>';
    if (!fail.length && !stopped && !notFound.length && !unchecked.length) miss += '<div class="lg-box" style="color:#2e7d32">✔ 名單上每一位學生的家長都發到了。</div>';
    if (notFound.length) miss += '<div class="lg-box"><span class="lg-red">沒發到：找不到 LINE（' + notFound.length + ' 位）</span><br>' + esc(notFound.join('、')) + '</div>';
    if (unchecked.length) miss += '<div class="lg-box"><span class="lg-warn">沒發到：有 LINE 但沒勾選（' + unchecked.length + ' 位）</span><br>' + esc(unchecked.join('、')) + '</div>';
    if (fail.length) miss += '<div class="lg-box"><span class="lg-red">發送失敗（' + fail.length + ' 則）</span><br>' + fail.map(esc).join('<br>') + '</div>';
    if (stopped) miss += '<div class="lg-box"><span class="lg-warn">按了停止，還有 ' + stopped + ' 則沒發</span>。可以按下面「重發」。</div>';
    /* 重發：safe＝確定沒送出（LINE 擋下、按了停止）；unsure＝不確定有沒有送出，要先到聊天室確認 */
    var safeJobs = [], unsureJobs = [];
    items.forEach(function (it) { it.contacts.forEach(function (c) {
      if (c.resend === 'safe') safeJobs.push({ it: it, c: c });
      else if (c.resend === 'unsure') unsureJobs.push({ it: it, c: c });
    }); });
    var rs = '';
    if (safeJobs.length) rs += '<button class="lg-btn lg-resend-safe" style="background:#c62828;border-color:#c62828">重發沒送出的 ' + safeJobs.length + ' 則</button>';
    if (unsureJobs.length) rs += '<div class="lg-box" style="margin-top:8px"><span class="lg-warn">有 ' + unsureJobs.length + ' 則不確定有沒有送出</span>：請先到聊天室看家長有沒有收到。確認<b>沒收到</b>再按：<br>' +
      '<button class="lg-btn lg-sec lg-resend-unsure" style="color:#c62828;border-color:#c62828">我確認過沒收到，重發這 ' + unsureJobs.length + ' 則</button></div>';
    lines.push('', '沒發到（找不到 LINE）：' + (notFound.join('、') || '無'), '沒發到（沒勾選）：' + (unchecked.join('、') || '無'), '發送失敗：' + (fail.join('；') || '無'));
    /* 最上面的大橫幅：全部完成（綠）或還沒完成（紅，附重發按鈕） */
    var need = fail.length + stopped, notSent = notFound.length + unchecked.length;
    var banner = need
      ? '<div class="lg-done lg-done-bad">⚠ 還沒全部完成：有 ' + need + ' 則沒有確定送出' +
        (safeJobs.length ? '<br><button class="lg-btn lg-resend-safe2" style="background:#c62828;border-color:#c62828">重發沒送出的 ' + safeJobs.length + ' 則</button>' : '') +
        (unsureJobs.length ? '<div style="font-size:13px;font-weight:normal">另有 ' + unsureJobs.length + ' 則不確定，請看最下面。</div>' : '') + taskButtons(true) + '</div>'
      : '<div class="lg-done lg-done-ok">✔ 全部完成：' + ok + ' 則都已送出' + (ok && verified === ok ? '，也都在聊天室確認了' : '（其中 ' + verified + ' 則已在聊天室確認）') + taskButtons(false) + '</div>';
    if (notSent) banner += '<div class="lg-box lg-warn">另有 ' + notSent + ' 位學生沒有發（找不到 LINE 或沒勾選），請看下面「漏發檢查」。</div>';
    $('.lg-out').innerHTML = banner + box + h + miss + (rs ? '<div style="margin:8px 0">' + rs + '</div>' : '') + '<button class="lg-btn lg-sec lg-copy">複製結果（可貼到 Excel）</button>';
    if (safeJobs.length) $('.lg-resend-safe').onclick = $('.lg-resend-safe2').onclick = function () { doSend(safeJobs); };
    $('.lg-out').firstChild.scrollIntoView({ block: 'nearest' });
    wireTaskButtons();
    if (unsureJobs.length) $('.lg-resend-unsure').onclick = function () { doSend(unsureJobs); };
    $('.lg-copy').onclick = function () {
      var text = '帳號：' + $('.lg-bot').textContent + '\n' + lines.join('\n');
      navigator.clipboard.writeText(text).then(function () { alert('已複製！'); }, function () { prompt('請手動複製：', text); });
    };
  }

  window.LineGrades = { botId: botId, toTable: toTable, parseText: parseText, render: render, preview: preview, SEND_ENABLED: SEND_ENABLED };
})();

})(mount('grade'));

/* ===== line-leaves.js ===== */
(function (__mount) {
/*
  請假總表：家長在 LINE 傳來的請假訊息，補習班電腦上的機器人會自動整理成一筆一筆，
  這個分頁把它們列出來，櫃台可以打勾確認、改名字、加備註、手動新增、下載 Excel。
  「批次發訊息」選「缺課」範本時，也會用這裡的資料把有請假的同學改發「請假版」。
  資料不在這個檔案裡（檔案是公開的），放在補習班電腦上，要密碼（和回覆小幫手同一組）才拿得到。
  注意：本檔案只能用 區塊註解，不要用雙斜線註解（做成書籤時會壞掉）。
*/
(function () {
  'use strict';

  var PANEL_ID = 'll-panel-2026';
  var old = document.getElementById(PANEL_ID);
  if (old) { old.style.display = old.style.display === 'none' ? 'block' : 'none'; return; }

  var DEFAULT_SERVER = 'https://mirier-nontotalitarian-dia.ngrok-free.dev';
  var KEY_KEY = 'la-key', SERVER_KEY = 'la-server';   /* 和回覆小幫手共用 */
  function load(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }

  /* ========== 連線（補習班電腦上的機器人） ========== */
  function server() { return (load(SERVER_KEY) || DEFAULT_SERVER).replace(/\/+$/, ''); }
  function hdr(json) {
    var h = { 'X-Assist-Key': load(KEY_KEY), 'ngrok-skip-browser-warning': '1' };
    if (json) h['Content-Type'] = 'application/json';
    return h;
  }
  async function srv(path, body) {
    if (!load(KEY_KEY)) throw new Error('還沒輸入請假總表的密碼');
    var r;
    try {
      r = await fetch(server() + path, body ? { method: 'POST', headers: hdr(true), body: JSON.stringify(body) } : { headers: hdr(false) });
    } catch (e) { throw new Error('連不到補習班電腦（電腦或機器人可能沒開）'); }
    var j = null;
    try { j = await r.json(); } catch (e) { }
    /* 中間的 ngrok 有時會把錯誤代碼改成 200，所以看內容有沒有 error 判斷 */
    if (j && /密碼不對/.test(j.error || '')) { save(KEY_KEY, ''); if (typeof refreshSetup === 'function') refreshSetup(true); throw new Error('密碼不對：這台電腦記住的密碼和補習班電腦上的不一樣，已經清掉了，請在上面重新輸入。'); }
    if (!r.ok || !j || j.error) throw new Error((j && j.error) || ('補習班電腦回應錯誤 ' + r.status));
    return j;
  }
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function addDays(s, n) { var p = s.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + n); return ymd(d); }
  function md(s) { var p = String(s || '').split('-'); return p.length === 3 ? (+p[1]) + '/' + (+p[2]) : s; }

  /* 給「批次發訊息」用：某一天的請假（不含已取消），以及用學生姓名找人 */
  window.OLHLeaves = {
    forDate: async function (day) {
      var j = await srv('/leaves?from=' + day + '&to=' + day);
      return j.leaves.filter(function (x) { return !x.cancelled && x.kind === '請假'; });
    },
    /* 全名一樣最準；家長只寫名字（例如「小華」）時，名單上的全名結尾一樣也算，但會標「只對到名字」 */
    match: function (list, name) {
      var exact = list.filter(function (x) { return x.student && x.student === name; });
      if (exact.length) return { lv: exact[0], partial: false };
      var part = list.filter(function (x) { return x.student && x.student.length >= 2 && name.length > x.student.length && name.slice(-x.student.length) === x.student; });
      return part.length ? { lv: part[0], partial: true } : null;
    },
    hasKey: function () { return !!load(KEY_KEY); }
  };

  /* ========== 畫面 ========== */
  var P = '#' + PANEL_ID, MAIN = '#2e7d32';
  var css = '' +
    P + '{background:#fff;color:#222;font:14px/1.5 "Microsoft JhengHei","PingFang TC",sans-serif}' +
    P + ' *{box-sizing:border-box}' +
    P + ' .ll-body{padding:10px 12px}' +
    P + ' input[type=password],' + P + ' input[type=text],' + P + ' input[type=date],' + P + ' select{padding:3px 6px;border:1px solid #ccc;border-radius:6px;font-size:14px}' +
    P + ' button.ll-btn{padding:5px 12px;margin:3px 6px 0 0;border-radius:6px;border:1px solid ' + MAIN + ';background:' + MAIN + ';color:#fff;font-size:14px;cursor:pointer}' +
    P + ' button.ll-btn.sec{background:#fff;color:' + MAIN + '}' +
    P + ' button.ll-btn.on{background:' + MAIN + ';color:#fff}' +
    P + ' button:disabled{opacity:.4;cursor:not-allowed}' +
    P + ' .ll-box{background:#f5f7f8;border-radius:8px;padding:8px 10px;margin:6px 0}' +
    P + ' .ll-muted{color:#777;font-size:12px}' +
    P + ' .ll-err{background:#ffebee;color:#b71c1c;border-radius:8px;padding:6px 10px;margin:6px 0;font-weight:bold}' +
    P + ' table{width:100%;border-collapse:collapse;font-size:15px;margin-top:6px}' +
    P + ' th,' + P + ' td{border-bottom:1px solid #e3e8eb;padding:8px 6px;text-align:left;vertical-align:top}' +
    /* 確認那一格：整格都可以點，勾勾放大；確認過的那一列變淡綠色 */
    P + ' td.ll-okcell{padding:0;width:64px}' +
    P + ' label.ll-okl{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:56px;width:100%;cursor:pointer;user-select:none;font-size:12px;color:#999}' +
    P + ' label.ll-okl:hover{background:#f1f8e9}' +
    P + ' input.ll-ok{width:24px;height:24px;margin:0;cursor:pointer;accent-color:#2e7d32}' +
    P + ' tr.ll-done td{background:#f6fbf3}' + P + ' tr.ll-done label.ll-okl{color:#2e7d32;font-weight:bold}' +
    P + ' th{background:#f5f7f8;position:sticky;top:0}' +
    P + ' tr.ll-day td{background:#e8f5e9;font-weight:bold;color:#1b5e20}' +
    P + ' tr.ll-cx td{color:#999;text-decoration:line-through}' +
    P + ' tr.ll-cx td.ll-keep{text-decoration:none}' +
    P + ' td .ll-ed{width:100%;padding:3px 5px;border:1px solid transparent;border-radius:4px;font-size:15px;background:transparent;font-family:inherit;color:inherit}' +
    P + ' td textarea.ll-ed{resize:none;overflow:hidden;line-height:1.45;white-space:pre-wrap}' +
    P + ' td .ll-ed:hover,' + P + ' td .ll-ed:focus{border-color:#ccc;background:#fff}' +
    P + ' .ll-kind{display:inline-block;border-radius:10px;padding:0 7px;font-size:12px;color:#fff;background:#2e7d32}' +
    P + ' .ll-kind.k-遲到{background:#ef6c00}' + P + ' .ll-kind.k-早退{background:#6a1b9a}' + P + ' .ll-kind.k-線上{background:#1565c0}' +
    P + ' .ll-msg{white-space:pre-wrap;background:#f1f8e9;border-radius:6px;padding:5px 8px;margin-top:4px;font-size:14px;color:#33691e}' +
    P + ' .ll-x{cursor:pointer;border:none;background:none;color:#c62828;font-size:15px}';

  var panel = document.createElement('div');
  panel.id = PANEL_ID;
  panel.innerHTML = '<style>' + css + '</style>' +
    '<div class="ll-body">' +
    '<div class="ll-setup ll-box"><b class="ll-setup-t">第一次使用：輸入請假總表的密碼</b>（問管理者，每台電腦輸入一次就會記住）<br>' +
    '<input type="password" class="ll-key" placeholder="密碼" style="width:200px"> <button class="ll-btn ll-keysave">儲存</button>' +
    '<details style="margin-top:4px"><summary class="ll-muted">進階設定</summary>伺服器網址：<input type="text" class="ll-srv" style="width:330px"></details></div>' +
    '<div class="ll-muted"><button class="ll-btn sec ll-rekey" style="float:right;font-size:12px;padding:2px 8px">🔑 換密碼</button>家長在 <b>高群</b> LINE 傳請假訊息，機器人會自動記在這裡（約 10 秒內）。打勾＝櫃台已確認／已處理。</div>' +
    '<div style="margin-top:6px"><button class="ll-btn sec ll-r" data-r="today">今天</button><button class="ll-btn sec ll-r" data-r="tomorrow">明天</button>' +
    '<button class="ll-btn sec ll-r" data-r="week">這 7 天</button><button class="ll-btn sec ll-r" data-r="past">過去 30 天</button> ' +
    '<input type="date" class="ll-from"> ～ <input type="date" class="ll-to"> <button class="ll-btn ll-load">查詢</button>' +
    '<button class="ll-btn sec ll-refresh" title="重新用家長 LINE 名稱比對還沒有姓名的請假（會讀一次後台全部聯絡人，約 30 秒）">🔄 更新（重新比對姓名）</button></div>' +
    '<div style="margin-top:4px"><label style="cursor:pointer"><input type="checkbox" class="ll-showcx"> 顯示已取消的</label>　' +
    '<label style="cursor:pointer"><input type="checkbox" class="ll-onlyopen"> 只看還沒確認的</label>　' +
    '<button class="ll-btn sec ll-xlsx">⬇ 下載 Excel</button><button class="ll-btn sec ll-addbtn">＋ 手動新增</button></div>' +
    '<div class="ll-add ll-box" style="display:none">日期 <input type="date" class="ll-a-date"> 學生 <input type="text" class="ll-a-stu" style="width:80px"> ' +
    '班別 <input type="text" class="ll-a-cls" style="width:90px"> <select class="ll-a-kind"><option>請假</option><option>遲到</option><option>早退</option><option>線上</option></select><br>' +
    '原因 <input type="text" class="ll-a-rsn" style="width:140px"> <button class="ll-btn ll-a-save">新增</button></div>' +
    '<div class="ll-st ll-muted"></div>' +
    '<div class="ll-out"></div>' +
    '</div>';
  __mount(panel);

  var $ = function (s) { return panel.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); };
  var state = { rows: [], from: '', to: '' };

  function refreshSetup(wrong) {
    $('.ll-setup').style.display = load(KEY_KEY) ? 'none' : 'block';
    if (wrong) { $('.ll-setup-t').innerHTML = '<span style="color:#c62828">密碼不對，請重新輸入請假總表的密碼</span>'; $('.ll-key').focus(); }
    $('.ll-srv').value = server();
  }
  $('.ll-keysave').onclick = function () {
    var k = $('.ll-key').value.trim(); if (!k) return;
    save(KEY_KEY, k);
    var s = $('.ll-srv').value.trim(); if (s && s !== DEFAULT_SERVER) save(SERVER_KEY, s);
    $('.ll-key').value = ''; refreshSetup(); reload();
  };
  refreshSetup();
  $('.ll-rekey').onclick = function () { save(KEY_KEY, ''); $('.ll-setup-t').textContent = '重新輸入請假總表的密碼'; refreshSetup(); $('.ll-key').focus(); };

  function setRange(r) {
    var t = ymd(new Date()), f = t, to = t;
    if (r === 'tomorrow') f = to = addDays(t, 1);
    if (r === 'week') to = addDays(t, 6);
    if (r === 'past') { f = addDays(t, -30); to = t; }
    $('.ll-from').value = f; $('.ll-to').value = to;
    panel.querySelectorAll('.ll-r').forEach(function (b) { b.classList.toggle('on', b.dataset.r === r); });
    reload();
  }
  panel.querySelectorAll('.ll-r').forEach(function (b) { b.onclick = function () { setRange(this.dataset.r); }; });
  $('.ll-load').onclick = function () { panel.querySelectorAll('.ll-r').forEach(function (b) { b.classList.remove('on'); }); reload(); };
  $('.ll-showcx').onchange = $('.ll-onlyopen').onchange = function () { draw(); };
  /* 🔄 更新：重新讀這段日期，沒姓名的再比對一次；這時才會讀全部聯絡人（平常打開不讀，比較快） */
  $('.ll-refresh').onclick = function () { tried = {}; nickMap = null; try { sessionStorage.removeItem(NICK_KEY); } catch (e) { } reload(true); };

  async function reload(full) {
    var f = $('.ll-from').value, to = $('.ll-to').value;
    if (!f || !to) return;
    if (!load(KEY_KEY)) { $('.ll-out').innerHTML = ''; return; }
    $('.ll-st').textContent = '讀取中…';
    try {
      var j = await srv('/leaves?from=' + f + '&to=' + to);
      state.rows = j.leaves; state.from = f; state.to = to;
      $('.ll-st').textContent = '更新時間 ' + new Date().toTimeString().slice(0, 5);
      draw();
      guessNames(full === true).then(autoBackfill).then(syncNameMap);
    } catch (e) { $('.ll-st').textContent = ''; $('.ll-out').innerHTML = '<div class="ll-err">' + esc(e.message) + '</div>'; }
  }

  /* 沒寫學生姓名的：用家長的 LINE 名稱在後台搜尋聯絡人，把後台名稱（例如「118慈文王小美媽媽」）送去和學生名單比對。
     只在高群帳號做（請假只有高群的機器人在記）；只讀聯絡人，不會打開聊天室。每筆只試一次。 */
  var GAOQUN = 'U6e93b8aa5105cd6744edb4c7dc78923e', tried = {};
  /* 家長的 LINE 名稱（例如「韶音⭐️」）在後台搜尋常常找不到（搜尋只比對後台名稱），
     所以找不到時，改成讀一次全部聯絡人（只讀，約 10～30 秒），用家長的 LINE 名稱對到後台名稱。
     （後台的聯絡人 ID 和機器人收到的 LINE ID 不一樣，不能用 ID 對）
     讀到的對照表只放在這個分頁 30 分鐘（關掉分頁就清掉），不用每次都重讀。 */
  var NICK_KEY = 'll-nicks-' + GAOQUN, nickMap = null;
  /* LINE 名稱對照表存到補習班電腦（請假總表用）：一天自動更新一次，之後機器人收到請假，馬上就能用家長 LINE 名稱找到後台名稱 */
  var mapChecked = false;
  async function syncNameMap() {
    if (mapChecked || (location.pathname.split('/')[1] || '') !== GAOQUN) return;
    mapChecked = true;
    try {
      var info = await srv('/leaves/name-map');
      var age = info.updated ? Date.now() - new Date(info.updated.replace(' ', 'T') + ':00').getTime() : Infinity;
      if (info.count && age < 20 * 3600000) return;
      if (!nickMap) await nicksByName('', true);
      else await sendNameMap(nickMap);
    } catch (e) { }
  }
  async function sendNameMap(map) {
    try {
      var r = await srv('/leaves/name-map', { map: map });
      $('.ll-st').textContent = '更新時間 ' + new Date().toTimeString().slice(0, 5) + '　LINE 名稱對照表已更新（' + r.count + ' 筆）';
    } catch (e) { }
  }
  async function nicksByName(nm, force) {
    if (!nm && !force) return [];
    if (!nickMap) {
      try { var c = JSON.parse(sessionStorage.getItem(NICK_KEY) || 'null'); if (c && Date.now() - c.at < 30 * 60000) nickMap = c.map; } catch (e) { }
    }
    if (!nickMap) {
      var map = {}, next = null, guard = 0, n = 0;
      do {
        $('.ll-st').textContent = '正在讀後台聯絡人，用家長 LINE 找學生姓名… ' + n + ' 人';
        var res = await fetch('/api/v2/bots/' + GAOQUN + '/contacts?query=&limit=50' + (next ? '&next=' + encodeURIComponent(next) : ''), { headers: { 'Accept': 'application/json' }, credentials: 'same-origin' });
        if (!res.ok) break;
        var j = await res.json();
        (j.list || []).forEach(function (c) { n++; var p = c.profile || {}; if (p.nickname && p.name) (map[p.name] = map[p.name] || []).push(p.nickname); });
        next = j.next; guard++;
        await new Promise(function (r) { setTimeout(r, 120); });
      } while (next && guard < 1000);
      nickMap = map;
      try { sessionStorage.setItem(NICK_KEY, JSON.stringify({ at: Date.now(), map: map })); } catch (e) { }
      $('.ll-st').textContent = '更新時間 ' + new Date().toTimeString().slice(0, 5);
      if (!next && n) { mapChecked = true; await sendNameMap(map); }   /* 完整讀完才存，讀一半的不要蓋掉 */
    }
    return nm ? (nickMap[nm] || []).slice(0, 5) : [];
  }
  async function guessNames(full) {
    if ((location.pathname.split('/')[1] || '') !== GAOQUN) return;
    var todo = state.rows.filter(function (r) { return (!r.student || /可能是/.test(r.note || '')) && r.parent && !tried[r.id]; });
    var changed = false, needFull = 0;
    for (var i = 0; i < todo.length; i++) {
      var r = todo[i]; tried[r.id] = 1;
      try {
        var nicks = [];
        var res = await fetch('/api/v2/bots/' + GAOQUN + '/contacts?query=' + encodeURIComponent(r.parent) + '&limit=50', { headers: { 'Accept': 'application/json' }, credentials: 'same-origin' });
        if (res.ok) nicks = ((await res.json()).list || []).filter(function (c) { var p = c.profile || {}; return p.name === r.parent && p.nickname; })
          .map(function (c) { return c.profile.nickname; });
        /* 搜尋找不到時，要讀全部聯絡人才對得到：平常不讀（按「🔄 更新」才讀），已經讀過（30 分鐘內）就直接用 */
        if (!nicks.length && (full || nickMap || sessionStorage.getItem(NICK_KEY))) nicks = await nicksByName(r.parent);
        else if (!nicks.length) { needFull++; delete tried[r.id]; continue; }
        if (!nicks.length) continue;
        var g = await srv('/leaves/' + r.id + '/guess', { nicknames: nicks });
        if (g.student !== r.student || g.note !== r.note || g.cls !== r.cls) { r.student = g.student || ''; r.note = g.note || ''; r.cls = g.cls || ''; changed = true; }
      } catch (e) { }
    }
    if (changed) draw();
    if (needFull) $('.ll-st').textContent = '更新時間 ' + new Date().toTimeString().slice(0, 5) + '　有 ' + needFull + ' 筆還沒有姓名，按「🔄 更新」重新比對';
  }

  /* ========== 斷線補抓：補習班電腦連不上外面時漏掉的請假，打開請假總表時自動到 LINE 後台補回來 ==========
     補習班電腦每 30 分鐘檢查一次，連不進來的時段記下來（/leaves/outages）。這裡讀那段時間有家長傳訊息的聊天室，
     把家長傳的文字送回補習班電腦（/leaves/backfill），像請假的才判斷；機器人當時有收到、或櫃台已手動加的不會重複記。
     只讀紀錄，不會回覆、也不會打開聊天室畫面。只在高群帳號做。 */
  var bfRunning = false;
  function parseLocal(s) { var m = String(s || '').match(/(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime() : 0; }
  /* LINE 後台聊天室清單：釘選的排最前面，其他照 lastTalkedAt（最後有人講話，含櫃台群發）排。
     lastReceivedAt＝家長最後一次傳訊息的時間，比斷線開始還早的就不用讀。 */
  function talkedAt(c) { return c.lastTalkedAt || c.updatedAt || 0; }
  function receivedAt(c) { return c.lastReceivedAt || 0; }
  async function lineGet(path) {
    var r = await fetch(path, { headers: { 'Accept': 'application/json' }, credentials: 'same-origin' });
    if (!r.ok) throw new Error('LINE 後台回應 ' + r.status);
    return r.json();
  }
  async function chatTexts(chatId, from, to) {
    var out = [], next = null, guard = 0, oldest = Infinity;
    do {
      var j = await lineGet('/api/v3/bots/' + GAOQUN + '/chats/' + chatId + '/messages?limit=50' + (next ? '&backward=' + encodeURIComponent(next) : ''));
      (j.list || []).forEach(function (x) {
        if (x.timestamp < oldest) oldest = x.timestamp;
        if (x.type === 'message' && x.message && x.message.type === 'text' && x.timestamp >= from && x.timestamp <= to) out.push({ text: x.message.text, ts: x.timestamp });
      });
      next = j.backward; guard++;   /* 往前翻一頁用 backward */
    } while (next && oldest > from && guard < 8);
    return out;
  }
  function bfBanner(html, color) {
    var b = $('.ll-bf');
    if (!b) { b = document.createElement('div'); b.className = 'll-bf ll-box'; $('.ll-out').parentNode.insertBefore(b, $('.ll-out')); }
    b.style.cssText = 'border:2px solid ' + (color || '#1565c0') + ';background:#f3f8fe';
    b.innerHTML = html;
  }
  async function autoBackfill() {
    if (bfRunning || (location.pathname.split('/')[1] || '') !== GAOQUN) return;
    var list;
    try { list = (await srv('/leaves/outages')).outages || []; } catch (e) { return; }
    if (!list.length) return;
    bfRunning = true;
    var total = 0, dupTotal = 0;
    try {
      /* 每個聊天室只讀一次，同時挑出所有斷線時段（前後各多 10 分鐘）裡家長傳的文字 */
      var wins = list.map(function (o) { return [parseLocal(o.start) - 10 * 60000, parseLocal(o.end) + 10 * 60000]; });
      var from = Math.min.apply(null, wins.map(function (x) { return x[0]; }));
      var to = Math.max.apply(null, wins.map(function (x) { return x[1]; }));
      function inWin(ts) { return wins.some(function (x) { return ts >= x[0] && ts <= x[1]; }); }
      var label = list.map(function (o) { return md(o.start.slice(0, 10)) + ' ' + o.start.slice(11) + '～' + md(o.end.slice(0, 10)) + ' ' + o.end.slice(11); }).join('、');
      var msgs = [], next = null, guard = 0, nChats = 0;
      do {
        var j = await lineGet('/api/v2/bots/' + GAOQUN + '/chats?folderType=ALL&limit=25' + (next ? '&next=' + encodeURIComponent(next) : ''));
        for (var i = 0; i < (j.list || []).length; i++) {
          var c = j.list[i];
          /* 清單的順序不一定照時間（釘選、群發會打亂），所以整份清單都看過，只讀「家長在斷線開始後有傳過訊息」的聊天室 */
          if (c.chatType && c.chatType !== 'USER') continue;
          if (!receivedAt(c) || receivedAt(c) < from) continue;
          nChats++;
          bfBanner('🔄 <b>正在補抓斷線期間的請假</b>（補習班電腦斷線 ' + esc(label) + '）<br>讀 LINE 後台紀錄中… 第 ' + nChats + ' 個聊天室，找到 ' + msgs.length + ' 則家長訊息。' +
            '<div class="ll-muted">只讀紀錄，不會回覆、也不會打開聊天室。請先不要關掉小幫手（大約要幾分鐘）。</div>');
          var p = c.profile || {};
          try {
            (await chatTexts(c.chatId, from, to)).forEach(function (m) { if (inWin(m.ts)) msgs.push({ cid: c.chatId, name: p.name || '', nick: p.nickname || '', text: m.text, ts: m.ts }); });
          } catch (e) { }
          await new Promise(function (r) { setTimeout(r, 100); });
        }
        next = j.next; guard++;
      } while (next && guard < 300);
      for (var k = 0; k < msgs.length; k += 100) {
        var r = await srv('/leaves/backfill', { msgs: msgs.slice(k, k + 100) });
        total += r.queued || 0; dupTotal += r.duplicate || 0;
      }
      for (var w = 0; w < list.length; w++) await srv('/leaves/outages/' + list[w].id + '/done', { found: msgs.length });
      bfBanner('✔ <b>斷線補抓完成</b>：找到 ' + total + ' 則像請假的訊息，補習班電腦正在判斷，約 1～2 分鐘後會自動更新這張表' +
        (dupTotal ? '（另有 ' + dupTotal + ' 則機器人當時已經記過）' : '') + '。補回來的那幾筆，備註會寫「補抓」。', '#2e7d32');
      if (total) { setTimeout(reload, 60000); setTimeout(reload, 150000); }
    } catch (e) {
      bfBanner('⚠ 斷線補抓沒有完成：' + esc(e.message) + '。下次打開請假總表會再試一次。', '#c62828');
    }
    bfRunning = false;
  }

  function draw() {
    var showCx = $('.ll-showcx').checked, onlyOpen = $('.ll-onlyopen').checked;
    var rows = state.rows.filter(function (r) { return (showCx || !r.cancelled) && (!onlyOpen || !r.confirmed); });
    var n = state.rows.filter(function (r) { return !r.cancelled; }).length, open = state.rows.filter(function (r) { return !r.cancelled && !r.confirmed; }).length;
    var h = '<div class="ll-box">' + md(state.from) + (state.to !== state.from ? '～' + md(state.to) : '') + '：共 <b>' + n + '</b> 筆' +
      (open ? '，<b style="color:#c62828">' + open + '</b> 筆還沒確認' : '，全部確認了 ✔') + '</div>';
    if (!rows.length) { $('.ll-out').innerHTML = h + '<div class="ll-muted">這段時間沒有請假紀錄。</div>'; return; }
    h += '<table><tr><th style="width:64px;text-align:center">確認</th><th style="width:96px">學生</th><th style="width:150px">班別</th><th>類型／原因／家長訊息</th><th style="width:24px"></th></tr>';
    var day = '';
    rows.forEach(function (r) {
      if (r.date !== day) { day = r.date; h += '<tr class="ll-day"><td colspan="5">🗓 ' + md(day) + '（' + esc(r.wd) + '）</td></tr>'; }
      h += '<tr data-id="' + r.id + '" class="' + (r.cancelled ? 'll-cx' : '') + (r.confirmed ? ' ll-done' : '') + '">' +
        '<td class="ll-keep ll-okcell"><label class="ll-okl" title="' + (r.confirmed ? '確認時間 ' + esc(r.confirmed_at) : '點一下＝已確認') + '"><input type="checkbox" class="ll-ok"' + (r.confirmed ? ' checked' : '') + '><span>' + (r.confirmed ? '已確認' : '未確認') + '</span></label></td>' +
        '<td><input class="ll-ed" data-f="student" value="' + esc(r.student) + '" placeholder="（姓名？）"></td>' +
        /* 班別：一班一行，整個班名都看得到 */
        '<td><textarea class="ll-ed" data-f="cls" rows="' + Math.max(1, String(r.cls || '').split('、').length) + '" placeholder="班別">' + esc(String(r.cls || '').split('、').join('\n')) + '</textarea></td>' +
        '<td><span class="ll-kind k-' + esc(r.kind) + '">' + esc(r.kind) + '</span> ' + esc(r.reason) +
        (r.cancelled ? ' <b class="ll-keep" style="color:#c62828">已取消</b>' : '') +
        (r.parent ? '<div class="ll-muted">' + esc(r.parent) + '　' + esc(String(r.received).slice(5)) + '</div>' : '<div class="ll-muted">手動新增　' + esc(String(r.received).slice(5)) + '</div>') +
        (r.message ? '<div class="ll-msg">' + esc(r.message) + '</div>' : '') + '</td>' +
        '<td class="ll-keep"><button class="ll-x" title="刪除這筆（認錯的時候用）">✕</button></td></tr>';
    });
    $('.ll-out').innerHTML = h + '</table>';
  }

  function rowOf(el) { var tr = el.closest('tr[data-id]'); return tr ? state.rows.filter(function (r) { return String(r.id) === tr.dataset.id; })[0] : null; }
  async function update(r, body, el) {
    try { await srv('/leaves/' + r.id, body); for (var k in body) r[k] = body[k]; if (el) { el.style.background = '#e8f5e9'; setTimeout(function () { el.style.background = ''; }, 800); } }
    catch (e) { alert('沒有存到：' + e.message); reload(); }
  }
  $('.ll-out').addEventListener('change', function (e) {
    var r = rowOf(e.target); if (!r) return;
    if (e.target.classList.contains('ll-ok')) update(r, { confirmed: e.target.checked }).then(function () { if (e.target.checked) r.confirmed_at = '剛剛'; draw(); });
    else if (e.target.classList.contains('ll-ed')) update(r, (function (o) {
      var f = e.target.dataset.f, v = e.target.value.trim();
      o[f] = f === 'cls' ? v.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean).join('、') : v;   /* 一行一班 → 存成「、」分開 */
      return o; })({}), e.target)
      .then(function () { if (e.target.dataset.f === 'student') setTimeout(reload, 900); });   /* 改姓名後，伺服器會重帶班別 */
  });
  /* 班別打字時（按 Enter 加一班），高度跟著變 */
  $('.ll-out').addEventListener('input', function (e) {
    if (e.target.tagName === 'TEXTAREA') e.target.rows = Math.max(1, e.target.value.split('\n').length);
  });
  $('.ll-out').addEventListener('click', function (e) {
    if (!e.target.classList.contains('ll-x')) return;
    var r = rowOf(e.target); if (!r) return;
    var b = e.target;
    if (b.dataset.armed) { update(r, { deleted: true }).then(reload); return; }
    b.dataset.armed = '1'; b.textContent = '確定刪？'; b.style.fontSize = '12px';
    setTimeout(function () { delete b.dataset.armed; b.textContent = '✕'; b.style.fontSize = ''; }, 3000);
  });

  $('.ll-addbtn').onclick = function () { var a = $('.ll-add'); a.style.display = a.style.display === 'none' ? 'block' : 'none'; if (!$('.ll-a-date').value) $('.ll-a-date').value = ymd(new Date()); };
  $('.ll-a-save').onclick = async function () {
    var body = { date: $('.ll-a-date').value, student: $('.ll-a-stu').value.trim(), cls: $('.ll-a-cls').value.trim(),
      kind: $('.ll-a-kind').value, reason: $('.ll-a-rsn').value.trim(), note: '' };
    if (!body.date || !body.student) { alert('請填日期和學生姓名。'); return; }
    try { await srv('/leaves', body); ['.ll-a-stu', '.ll-a-cls', '.ll-a-rsn'].forEach(function (s) { $(s).value = ''; }); reload(); }
    catch (e) { alert('沒有存到：' + e.message); }
  };

  $('.ll-xlsx').onclick = async function () {
    var b = this; b.disabled = true;
    try {
      var r = await fetch(server() + '/leaves.xlsx?from=' + $('.ll-from').value + '&to=' + $('.ll-to').value, { headers: hdr(false) });
      var type = r.headers.get('Content-Type') || '';
      if (!r.ok || type.indexOf('spreadsheet') < 0) throw new Error('補習班電腦回應錯誤 ' + r.status);
      var url = URL.createObjectURL(await r.blob()), a = document.createElement('a');
      a.href = url; a.download = '請假總表_' + $('.ll-from').value + '_' + $('.ll-to').value + '.xlsx';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
    } catch (e) { alert('下載失敗：' + (e.message.indexOf('Failed to fetch') >= 0 ? '連不到補習班電腦' : e.message)); }
    b.disabled = false;
  };

  /* 分頁開著的時候每分鐘自動更新（正在打字時不更新） */
  setInterval(function () {
    if (!panel.offsetParent || panel.contains(document.activeElement) && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
    reload();
  }, 60000);
  setRange('week');
})();

})(mount('leave'));

  var first = load(TAB_KEY);
  showTab(TABS.some(function (t) { return t.key === first; }) ? first : TABS[0].key);
  refreshPending(); OLH.sync();
})();
