/**
 * epa-nav.js v2.1
 * Injected features: nav bar, dark mode, font-size toggle, print optimization,
 * keyboard shortcuts, mobile responsive, error notebook
 */
(function() {
  var CHAPTER_LIST = [
    {id:"ch1",idx:1,label:"第一讲 基础电路",file:"第一讲 基础电路.html"},
    {id:"ch2",idx:2,label:"第二讲 STM32与最小系统",file:"第二讲 STM32与最小系统.html"},
    {id:"ch3",idx:3,label:"第三讲 电机驱动与H桥",file:"第三讲 电机驱动与H桥.html"},
    {id:"ch4",idx:4,label:"第四讲 STM32外设与通信",file:"第四讲 STM32外设与通信.html"},
    {id:"ch5",idx:5,label:"第五讲 底盘控制",file:"第五讲 底盘控制.html"},
    {id:"ch6",idx:6,label:"第六讲 编码器与PID",file:"第六讲 编码器与PID.html"},
    {id:"ch7",idx:7,label:"第七讲 方舟比赛系统",file:"第七讲 方舟比赛系统.html"}
  ];

  var currentIdx = 1;
  var titleEl = document.querySelector('h1');
  if (titleEl) {
    var title = titleEl.textContent.trim();
    for (var i = 0; i < CHAPTER_LIST.length; i++) {
      if (title.indexOf(CHAPTER_LIST[i].label) >= 0 || title === CHAPTER_LIST[i].label) {
        currentIdx = CHAPTER_LIST[i].idx; break;
      }
    }
  }
  var current = CHAPTER_LIST[currentIdx - 1];
  var prev = CHAPTER_LIST[currentIdx - 2] || null;
  var next = CHAPTER_LIST[currentIdx] || null;

  // ── NAV BAR ──
  var navHtml = '<div id="epa-global-nav" class="epa-no-print" style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;margin-bottom:10px;border-bottom:1px solid #d6c8a8;font-size:0.85em;flex-wrap:wrap;gap:6px;">';
  navHtml += '<div id="epa-nav-prev" style="min-width:80px;">';
  if (prev) navHtml += '<a href="' + prev.file + '" style="color:#2563eb;text-decoration:none;">← ' + prev.label + '</a>';
  navHtml += '</div>';
  navHtml += '<div id="epa-nav-ctr" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">';
  navHtml += '<a href="index.html" style="color:#2563eb;text-decoration:none;">🏠</a>';
  navHtml += '<button id="epaDarkBtn" style="border:1px solid #d6c8a8;background:#fef9ef;border-radius:4px;padding:2px 8px;cursor:pointer;font-family:inherit;">🌙</button>';
  navHtml += '<button id="epaFsBtn" style="border:1px solid #d6c8a8;background:#fef9ef;border-radius:4px;padding:2px 8px;cursor:pointer;font-family:inherit;">A</button>';
  navHtml += '<button id="epaNoteBtn" style="border:1px solid #d6c8a8;background:#fef9ef;border-radius:4px;padding:2px 8px;cursor:pointer;font-family:inherit;" title="查看错题本" onclick="window.epaOpenNotebook()">📒</button>';
  navHtml += '</div>';
  navHtml += '<div id="epa-nav-next" style="min-width:80px;text-align:right;">';
  if (next) navHtml += '<a href="' + next.file + '" style="color:#2563eb;text-decoration:none;">' + next.label + ' →</a>';
  navHtml += '</div></div>';

  var header = document.getElementById('exampass-header');
  if (header) { header.insertAdjacentHTML('afterend', navHtml); }
  else {
    var banner = document.querySelector('header');
    if (banner) { banner.insertAdjacentHTML('afterend', navHtml); }
    else { var h1 = document.querySelector('h1'); if (h1) h1.insertAdjacentHTML('beforebegin', navHtml); }
  }

  // ── DARK MODE ──
  window.epaToggleDark = function() {
    var btn = document.getElementById('epaDarkBtn');
    if (document.body.classList.toggle('epa-dark')) {
      btn.textContent = '☀️'; localStorage.setItem('epa_dark','1');
    } else { btn.textContent = '🌙'; localStorage.setItem('epa_dark','0'); }
  };
  var darkCSS = document.createElement('style');
  darkCSS.textContent = 'body.epa-dark{background:#1a1a2e!important;color:#e0e0e0!important}body.epa-dark h1,body.epa-dark h2,body.epa-dark h3{color:#f0f0f0!important}body.epa-dark blockquote{background:#252540!important;border-left-color:#ef4444!important}body.epa-dark td,body.epa-dark th{border-color:#3d3d5c!important}body.epa-dark th{background:#2d2d4a!important}body.epa-dark .kp{color:#f0f0f0!important}body.epa-dark .exp{color:#ccc!important}body.epa-dark code{background:#2d2d4a!important;color:#fbbf24!important}body.epa-dark pre{background:#0d0d1a!important;border-color:#3d3d5c!important}body.epa-dark #epa-global-nav{border-bottom-color:#3d3d5c!important}body.epa-dark #epaDarkBtn,body.epa-dark #epaFsBtn,body.epa-dark #epaNoteBtn{background:#252540!important;border-color:#3d3d5c!important;color:#e0e0e0!important}';
  document.head.appendChild(darkCSS);

  // ── FONT SIZE ──
  var FS_SIZES = ['13pt','15pt','18pt'];
  window.epaToggleFs = function() {
    var cur = parseInt(localStorage.getItem('epa_fs')||'1');
    var next = (cur + 1) % 3;
    document.body.style.fontSize = FS_SIZES[next];
    localStorage.setItem('epa_fs',String(next));
    updateFsBtn(next);
  };
  function updateFsBtn(idx) {
    var fb = document.getElementById('epaFsBtn');
    if (fb) fb.textContent = ['A+','A','A-'][idx];
  }
  var savedFs = parseInt(localStorage.getItem('epa_fs')||'1');
  if (savedFs !== 1) document.body.style.fontSize = FS_SIZES[savedFs];
  updateFsBtn(savedFs);

  // ── KEYBOARD SHORTCUTS ──
  document.addEventListener('keydown', function(e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowLeft' && prev) { window.location.href = prev.file; }
    if (e.key === 'ArrowRight' && next) { window.location.href = next.file; }
    if (e.key === 'd' && !e.ctrlKey && !e.metaKey) { window.epaToggleDark(); }
    if (e.key === 'h' && !e.ctrlKey && !e.metaKey) { window.location.href = 'index.html'; }
  });

  // ── PRINT CSS ──
  var printCSS = document.createElement('style');
  printCSS.textContent = '@media print{.epa-no-print{display:none!important}#epa-global-nav{display:none!important}#exampass-header{display:none!important}.header-divider{display:none!important}#epa-tabs{display:none!important}.no-print{display:none!important}body{font-size:10pt!important;max-width:100%!important;padding:0!important;background:#fff!important}h1,h2,h3{page-break-after:avoid}pre,table,blockquote{page-break-inside:avoid}}';
  document.head.appendChild(printCSS);

  // ── MOBILE RESPONSIVE ──
  var mobileCSS = document.createElement('style');
  mobileCSS.textContent = '@media(max-width:640px){body{padding:12px!important;font-size:12pt!important}#epa-global-nav{font-size:0.75em!important}#epa-nav-prev,#epa-nav-next{min-width:50px!important}#epa-nav-ctr{gap:4px!important}table{font-size:0.8em!important}td,th{padding:3px 5px!important}pre{font-size:0.75em!important;padding:8px!important}}';
  document.head.appendChild(mobileCSS);

  // ── ERROR NOTEBOOK ──
  window.epaOpenNotebook = function() {
    var errors = JSON.parse(localStorage.getItem('epa_errors')||'[]');
    var w = window.open('', 'epa_notebook', 'width=500,height=600');
    w.document.write('<html><head><meta charset=utf-8><title>错题本</title><style>body{font-family:"Microsoft YaHei",sans-serif;padding:16px;line-height:1.8;max-width:500px;margin:auto}h2{text-align:center}.err-card{background:#fef9ef;border:1px solid #e8dcc8;border-radius:6px;padding:12px;margin:12px 0}.err-q{font-weight:700;margin-bottom:6px}.err-ans{font-size:0.9em;color:#888}.err-expl{font-size:0.85em;margin-top:8px;color:#555}.toolbar{text-align:center;margin:12px 0}.toolbar button{padding:6px 14px;border-radius:4px;border:1px solid #ccc;background:#fff;cursor:pointer;margin:0 4px;font-family:inherit}</style></head><body>');
    w.document.write('<h2>📒 错题本</h2><div class="toolbar"><button onclick="window.opener.epaClearErrors();location.reload()">清空</button><button onclick="window.print()">打印</button></div>');
    if (errors.length === 0) {
      w.document.write('<p style="text-align:center;color:#888;margin-top:40px;">暂无错题。做完综合测试并交卷后，错题会自动收集到这里。</p>');
    } else {
      errors.forEach(function(err, i) {
        w.document.write('<div class="err-card">');
        w.document.write('<div class="err-q">' + (i+1) + '. ' + err.question + '</div>');
        w.document.write('<div class="err-ans">你的答案：' + (err.userAnswer||'空') + ' | 正确答案：' + (err.correctAnswer||'') + '</div>');
        w.document.write('<div class="err-expl">' + (err.explanation||'') + '</div>');
        w.document.write('</div>');
      });
    }
    w.document.write('</body></html>');
  };

  // ── ERROR COLLECTOR (hooks into 综合测试 page) ──
  window.epaSaveErrors = function(errors) {
    var existing = JSON.parse(localStorage.getItem('epa_errors')||'[]');
    existing = existing.concat(errors).slice(-100); // keep last 100
    localStorage.setItem('epa_errors', JSON.stringify(existing));
  };
  window.epaClearErrors = function() {
    localStorage.removeItem('epa_errors');
  };

  // ── APPLY SAVED SETTINGS ──
  if (localStorage.getItem('epa_dark')==='1') {
    document.body.classList.add('epa-dark');
    var db = document.getElementById('epaDarkBtn'); if (db) db.textContent='☀️';
  }

  // ── MARK VISITED ──
  if (current && current.id) {
    var visits = JSON.parse(localStorage.getItem('epa_visits')||'{}');
    visits[current.id] = (visits[current.id]||0) + 1;
    localStorage.setItem('epa_visits', JSON.stringify(visits));
  }

  // ── FOOTER NOTE PANEL (inject at bottom of page) ──
  var footer = document.createElement('div');
  footer.className = 'epa-no-print';
  footer.style.cssText = 'margin-top:40px;padding:16px;background:#fef9ef;border:1px solid #e8dcc8;border-radius:6px;';
  footer.innerHTML = '<h3 style="margin-top:0;">📝 学习笔记</h3>' +
    '<textarea id="epaNoteText" style="width:100%;min-height:80px;padding:8px;border:1px solid #e8dcc8;border-radius:4px;background:#fff;font-family:inherit;font-size:0.9em;" placeholder="在这里写下你的学习笔记..."></textarea>' +
    '<div style="margin-top:8px;display:flex;gap:8px;">' +
    '<button onclick="epaSaveNote()" style="padding:6px 14px;border-radius:4px;background:#2563eb;color:#fff;border:none;cursor:pointer;font-family:inherit;">保存</button>' +
    '<button onclick="epaExportNote()" style="padding:6px 14px;border-radius:4px;border:1px solid #ccc;background:#fff;cursor:pointer;font-family:inherit;">导出 txt</button>' +
    '<span id="epaNoteSaved" style="color:#22c55e;font-size:0.85em;display:none;align-self:center;">已保存 ✓</span></div>';

  var mainContent = document.querySelector('body');
  if (mainContent) {
    mainContent.appendChild(footer);
    // Load saved note
    var noteKey = 'epa_note_' + (current ? current.id : 'unknown');
    var savedNote = localStorage.getItem(noteKey);
    if (savedNote) document.getElementById('epaNoteText').value = savedNote;
  }

  window.epaSaveNote = function() {
    var noteKey = 'epa_note_' + (current ? current.id : 'unknown');
    var text = document.getElementById('epaNoteText').value;
    localStorage.setItem(noteKey, text);
    var s = document.getElementById('epaNoteSaved');
    if (s) { s.style.display = 'inline'; setTimeout(function(){ s.style.display = 'none'; }, 2000); }
  };

  window.epaExportNote = function() {
    var text = document.getElementById('epaNoteText').value;
    var label = current ? current.label : 'unknown';
    var blob = new Blob(['=== ' + label + ' 学习笔记 ===\n\n' + text], {type:'text/plain'});
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = label + '_笔记.txt';
    a.click();
  };

})();
