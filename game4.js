/* 백악기 사파리 탐험대 — 4단계: 흔적 탐정단 (발자국 추리 · 발소리 추리 · 화석 발굴 · 먹이 미끼와 숨어서 관찰) */
(function(){
  'use strict';
  var G = window.__gm, W = window.__world; if (!G || !W) return;
  var el = G.el, toast = function(t){ G.toast(String(t).replace(/<[^>]+>/g, '')); }, INFO = G.INFO, TIERS = G.TIERS;
  function S(){ return G.state(); }
  var HERB = ['tri', 'anky', 'edmo'];
  var T4 = {
    easy: { cases:2, steps:1, digs:1, hint:true,  desc:'발자국 2건 · 발소리 1건 · 화석 1개. 단서를 모두 보여 줘요.' },
    mid:  { cases:3, steps:2, digs:2, hint:true,  desc:'발자국 3건 · 발소리 2건 · 화석 2개. 틀리면 힌트를 줘요.' },
    hard: { cases:4, steps:3, digs:2, hint:false, desc:'발자국 4건 · 발소리 3건 · 화석 2개. 단서만 보고 추리해요.' }
  };
  function tier(){ return T4[S().s4 && S().s4.tier] || T4.easy; }
  function st4(){ var s = S(); s.s4 = s.s4 || {}; var a = s.s4; a.tier = a.tier || 'easy'; a.trace = a.trace || {}; a.steps = a.steps || {}; a.digs = a.digs || {}; a.bait = a.bait || 0; a.ann = a.ann || {}; return a; }

  /* ---------- 사건 자료 (발자국은 걷는 방식·크기·발가락 모양으로 추리해요. 종을 확정하기는 어려워서 '추정'이라고 알려 줘요) ---------- */
  var CASES = [
    { id:'c1', kind:'biped', size:'사람 발의 세 배쯤', clues:['발자국이 <b>두 줄</b>로만 길게 이어져요. 손(앞발) 자국은 없어요.', '발가락은 셋, 끝마다 <b>날카로운 발톱</b> 자국이 있어요.', '걸음 사이가 아주 넓어요.'], opts:['trex', 'tri', 'boreal'], ans:'trex',
      why:'두 발로 걷는 큰 육식 공룡의 발자국이에요. 같은 시대·같은 지층에서 알려진 가장 큰 육식 공룡이 티라노사우루스라서 가장 유력하다고 <b>추리</b>해요. 발자국만으로 종을 확정하기는 어려워요.', hint:'네 발이 아니라 두 발로 걸었는지 보세요.' },
    { id:'c2', kind:'hoof', size:'사람 발의 두 배쯤', clues:['<b>네 발</b>이 모두 찍혀 있어요. 뒷발이 앞발보다 커요.', '발가락 끝이 <b>뭉툭하고 둥글어요</b>. 발톱 자국은 없어요.', '땅이 깊이 눌린 걸 보면 아주 무거운 동물이에요.'], opts:['tri', 'ptero', 'basil'], ans:'tri',
      why:'네 발로 걷는 무거운 초식 공룡의 발자국이에요. 뭉툭한 발가락은 몸무게를 받치는 튼튼한 발 모양이에요. 트리케라톱스가 가장 어울린다고 <b>추리</b>해요.', hint:'크기와 발가락 끝 모양을 함께 보세요.' },
    { id:'c3', kind:'croc', size:'사람 손바닥만', clues:['발가락 다섯 개가 퍼져 있고 사이에 <b>물갈퀴</b> 자국이 보여요.', '발자국 가운데로 <b>긴 줄 하나</b>가 끌려가요.', '젖은 진흙 위, 물가에서 찾았어요.'], opts:['boreal', 'didel', 'anky'], ans:'boreal',
      why:'긴 꼬리를 끌며 물가를 다니는 동물의 흔적이에요. 악어 친척인 보레알로수쿠스가 어울려요. 정확한 종은 <b>추정</b>이에요.', hint:'가운데 줄은 무엇이 끌린 걸까요?' },
    { id:'c4', kind:'ptero', size:'사람 손바닥 정도', clues:['앞쪽에 가늘고 긴 <b>손가락 세 개</b> 자국, 뒤쪽에 작은 발자국이 짝을 이뤄요.', '<b>네 발</b>로 걷고 있어요.', '발자국이 몸집에 비해 작아요.'], opts:['ptero', 'edmo', 'alpha'], ans:'ptero',
      why:'익룡은 땅에서 날개 끝의 손가락과 뒷발로 네 발 걷기를 했어요. 이런 발자국 화석은 실제로 여러 곳에서 발견돼요. 헬크릭 시대 익룡이라면 아즈다르키드 무리가 어울려요(추정).', hint:'앞쪽의 가는 손가락 세 개가 열쇠예요.' },
    { id:'c5', kind:'turtle', size:'주먹만', clues:['폭이 넓은 홈이 길게 끌리고 양옆에 <b>짧은 발톱 점</b>이 찍혀요.', '걸음이 아주 <b>느리고 짧아요</b>.', '물가에서 육지로 올라온 길이에요.'], opts:['basil', 'tri', 'frog'], ans:'basil',
      why:'무거운 등딱지가 땅을 쓸고 간 자국이에요. 거북 무리(바실레미스 같은)의 흔적이라고 <b>추리</b>해요.', hint:'넓은 홈은 몸통이 끌린 자국이에요.' }
  ];
  var STEPS = [
    { id:'s1', gaps:[1.1,1.1,1.1,1.1,1.1,1.1], tone:70,  big:1, say:'쿵…… 쿵…… 쿵…… 느리고 무거운 두 박자가 번갈아 와요.', opts:['trex', 'didel', 'tri'], ans:'trex', why:'다리가 긴 큰 동물은 한 걸음이 길어서 걸음 사이가 길어요. 두 박자로 고르게 번갈아 걷는 건 두 발 동물이에요.', hint:'걸음 사이가 길고, 두 박자예요.' },
    { id:'s2', gaps:[0.3,1.0,0.3,1.0,0.3,1.0], tone:90,  big:1, say:'쿵쿵…… 쿵쿵…… 두 번씩 묶여 무겁게 울려요.', opts:['tri', 'trex', 'cimol'], ans:'tri', why:'네 발 동물은 발이 닿는 소리가 짝을 지어 묶여 들려요. 무겁고 느리니 덩치 큰 네 발 초식 공룡이에요.', hint:'두 번씩 짝지어 들려요.' },
    { id:'s3', gaps:[0.18,0.18,0.18,0.18,0.18,0.18,0.18,0.18], tone:420, big:0, say:'톡톡톡톡 빠르고 가볍게 이어져요.', opts:['didel', 'edmo', 'trex'], ans:'didel', why:'몸이 작은 동물은 다리가 짧아서 걸음이 빠르고 소리도 가벼워요. 작은 포유류 디델포돈이 어울려요(추정).', hint:'소리가 가볍고 아주 빠르게 이어져요.' }
  ];
  var DIGS = [
    { id:'d1', kind:'saw',  title:'톱니 모양의 이빨', q:'이 이빨의 주인은 무엇을 먹었을까요?', opts:['고기를 베어 먹었어요', '질긴 식물을 갈아 먹었어요', '물만 마셨어요'], ans:0, why:'가장자리가 톱처럼 생긴 뾰족한 이빨은 고기를 베는 데 알맞아요. <b>이빨 모양은 확인된 증거</b>예요. 대신 무슨 색이었는지는 알 수 없어요.' },
    { id:'d2', kind:'flat', title:'납작하게 닳은 이빨 덩어리', q:'이 이빨의 주인은 무엇을 먹었을까요?', opts:['고기를 베어 먹었어요', '질긴 식물을 갈아 먹었어요', '물만 마셨어요'], ans:1, why:'납작하고 촘촘한 이빨 여러 개가 맞물려 있으면 식물을 갈아 먹기에 알맞아요. 에드몬토사우루스 같은 초식 공룡이 이런 이빨을 가졌어요.' }
  ];
  /* 현장 위치 (트럭 출발점 기준) — 가까이 가면 조사 카드가 열려요 */
  var SITES = [
    { type:'trace', i:0, x:34,  z:46,  name:'발자국 현장 ①' }, { type:'trace', i:1, x:-52, z:30, name:'발자국 현장 ②' },
    { type:'trace', i:2, x:60,  z:-34, name:'발자국 현장 ③' }, { type:'trace', i:3, x:-30, z:-60, name:'발자국 현장 ④' },
    { type:'trace', i:4, x:20,  z:84,  name:'발자국 현장 ⑤' }, { type:'dig', i:0, x:-70, z:-8, name:'발굴 현장 ①' }, { type:'dig', i:1, x:76, z:18, name:'발굴 현장 ②' }
  ];

  /* ---------- 할 일 ---------- */
  function cnt(o){ return Object.keys(o).length; }
  function tasks(){
    var a = st4(), T = tier();
    return [
      { id:'trace', icon:'🐾', text:'발자국 사건 ' + T.cases + '건 해결', now:Math.min(T.cases, cnt(a.trace)), need:T.cases },
      { id:'steps', icon:'👂', text:'발소리 추리 ' + T.steps + '건', now:Math.min(T.steps, cnt(a.steps)), need:T.steps },
      { id:'dig',   icon:'🦴', text:'화석 발굴 ' + T.digs + '개', now:Math.min(T.digs, cnt(a.digs)), need:T.digs },
      { id:'bait',  icon:'🌿', text:'먹이 미끼로 숨어서 초식 공룡 사진 1장', now:Math.min(1, a.bait), need:1 },
      { id:'report', icon:'📋', text:'수사 보고서 쓰기', now:a.report ? 1 : 0, need:1 }
    ];
  }
  function ready4(){ return tasks().slice(0, 4).every(function(t){ return t.now >= t.need; }); }

  /* ---------- 화면 조각 ---------- */
  var css = document.createElement('style'); css.textContent = [
    '#g4-hud{position:fixed;left:10px;top:44px;z-index:300;width:min(350px,64vw);display:none;font-family:system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}',
    '#g4-hud .card{background:rgba(251,246,230,.95);border:2px solid #c9a24d;border-radius:12px;padding:8px 11px;box-shadow:0 3px 10px rgba(0,0,0,.3);color:#2b2a1f;font-size:13px;line-height:1.4}',
    '#g4-hud b.t{color:#5a3d12;font-size:14.5px}#g4-pt{margin:4px 0;font-weight:700;color:#7a4a12}#g4-tr{display:none;grid-template-columns:auto 1fr auto;gap:6px;align-items:center;margin:4px 0}#g4-trb{height:11px;border-radius:6px;background:#e6d9ae;overflow:hidden}#g4-trb i{display:block;height:100%;width:0;background:#78a84a;transition:width .2s}',
    '#g4-list{margin:3px 0 0;padding:0;list-style:none;font-size:12.5px}#g4-list li{padding:1px 0}#g4-list li.ok{color:#2f6b25;font-weight:700}',
    '#g4-row{display:flex;gap:5px;margin-top:6px;flex-wrap:wrap}#g4-row button{font:inherit;font-weight:700;font-size:12.5px;border:2px solid #c9a24d;background:rgba(251,246,230,.96);color:#4a3710;border-radius:16px;padding:3px 9px;cursor:pointer}#g4-row button:disabled{opacity:.45;cursor:default}',
    '#g4-bait{position:fixed;z-index:250;pointer-events:none;font-size:26px;transform:translate(-50%,-70%);display:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}',
    '.g4-opt{display:block;width:100%;margin:5px 0;font:inherit;font-weight:700;border:2px solid #c9a24d;background:#fffaf0;color:#4a3710;border-radius:12px;padding:8px 12px;cursor:pointer;text-align:left}.g4-opt:hover{background:#f6edcb}.g4-opt img{height:34px;vertical-align:middle;margin-right:8px;border-radius:6px}',
    '.g4-clue{margin:4px 0;padding:6px 10px;border-left:4px solid #c9a24d;background:#fbf3d6;border-radius:6px;font-size:14px}',
    '.g4-svg{display:block;margin:6px auto;background:#a68a5f;border-radius:10px;border:2px solid #7a6238}',
    '.g4-beat{display:flex;align-items:center;justify-content:center;gap:0;height:46px;margin:8px 0;background:#fbf3d6;border-radius:10px;overflow:hidden}.g4-beat i{display:block;border-radius:50%;background:#7a4a12;flex:none}',
    '#g4-dig{display:block;margin:6px auto;border-radius:10px;border:2px solid #7a6238;touch-action:none;cursor:crosshair;max-width:100%}',
    '@media (max-width:700px){#g4-hud{top:40px;width:62vw}#g4-hud .card{font-size:11.5px}#g4-list{font-size:11.5px}}'
  ].join('\n'); document.head.appendChild(css);
  var hud = el('div'); hud.id = 'g4-hud';
  hud.innerHTML = '<div class="card"><b class="t">🕵 흔적 탐정단</b><div id="g4-pt"></div><div id="g4-tr"><span>🌿</span><div id="g4-trb"><i></i></div><small id="g4-trt"></small></div><ul id="g4-list"></ul></div>' +
    '<div id="g4-row"><button id="g4-camp">🏕 캠프</button><button id="g4-look" disabled>🔎 조사</button><button id="g4-ear">👂 녹음기</button><button id="g4-bt">🌿 먹이 놓기</button><button id="g4-rep" disabled>📋 보고서</button></div>';
  document.body.appendChild(hud);
  var baitEl = el('div'); baitEl.id = 'g4-bait'; baitEl.textContent = '🌿'; document.body.appendChild(baitEl);
  var $ = function(id){ return document.getElementById(id); };

  /* ---------- 월드와 연결: 현장 안내 · 소리 게이지 · 먹이 미끼 ---------- */
  var noise = 0, nearSite = null, opened = {}, trust = 0, bait = null, uiT = 0, arrows = ['⬆', '↗', '➡', '↘', '⬇', '↙', '⬅', '↖'];
  function unsolved(s){ var a = st4(); return s.type === 'trace' ? (s.i < tier().cases && !a.trace[CASES[s.i].id]) : (s.i < tier().digs && !a.digs[DIGS[s.i].id]); }
  function frame(dt, Wd, Hd, fx, fz, rx, rz){
    dt = Math.min(dt * (window.__g4speed || 1), 0.1); var s = W.st, act = s.action, i, d;
    var target = act === 'fast' ? 1 : (act === 'walk' || act === 'rev') ? 0.55 : 0.05; noise += (target - noise) * Math.min(1, dt * 2.2);
    var best = null, bd = 1e9; SITES.forEach(function(p){ if (!unsolved(p)) return; d = Math.hypot(p.x - s.wx, p.z - s.wz); if (d < bd){ bd = d; best = p; } });
    nearSite = (best && bd < 10) ? best : null;
    if (best){ var vx = best.x - s.wx, vz = best.z - s.wz, f = vx * fx + vz * fz, r = vx * rx + vz * rz, k = ((Math.round(Math.atan2(r, f) / (Math.PI / 4)) % 8) + 8) % 8; $('g4-pt').textContent = '🧭 ' + best.name + ' ' + arrows[k] + ' ' + Math.round(bd) + ' m'; }
    else $('g4-pt').textContent = ready4() ? '✅ 현장을 모두 조사했어요' : '🧭 남은 현장이 없어요';
    if (best && bd < 10 && !opened[best.name] && !document.querySelector('.gm-ov')){ opened[best.name] = 1; openSite(best); }
    if (!nearSite) for (var nm in opened) { var q = SITES.filter(function(p){ return p.name === nm; })[0]; if (q && Math.hypot(q.x - s.wx, q.z - s.wz) > 16) delete opened[nm]; }
    /* 먹이 미끼: 조용히 떨어져 기다리면 신뢰가 올라가고, 초식 공룡이 슬슬 다가와요 */
    if (bait){
      var db = Math.hypot(bait.x - s.wx, bait.z - s.wz), herb = null, hd = 1e9;
      W.AMB.list.forEach(function(a){ if (a.d.kind !== 'walk' || a.hidden || HERB.indexOf(a.d.sp) < 0) return; var dd = Math.hypot(a.x - bait.x, a.z - bait.z); if (dd < hd){ hd = dd; herb = a; } });
      var ok = noise < 0.35 && db >= 16 && db <= 70;
      if (ok) trust = Math.min(100, trust + dt * 8); else if (noise > 0.6 || db < 10) trust = Math.max(0, trust - dt * 12);
      if (herb && trust > 15 && hd > 7){ var sp = Math.min(hd, 2.5 * dt * (trust / 100) * 6); herb.hx = bait.x; herb.hz = bait.z; herb.x += (bait.x - herb.x) / hd * sp; herb.z += (bait.z - herb.z) / hd * sp; }
      if (trust >= 100 && !bait.ready){ bait.ready = true; toast('🦕 초식 공룡이 먹이 가까이 왔어요! 📷 조용히 사진을 찍어 보세요.'); }
      var P = W.proj(bait.x, 0.4, bait.z, Wd, Hd), front = (bait.x - s.wx) * fx + (bait.z - s.wz) * fz > 0, sr = (document.getElementById('stage') || document.body).getBoundingClientRect();
      baitEl.style.display = front ? 'block' : 'none'; baitEl.style.left = (sr.left + P.x) + 'px'; baitEl.style.top = (sr.top + P.y) + 'px';
    } else baitEl.style.display = 'none';
    uiT += dt; if (uiT > 0.2){ uiT = 0; renderHud(); }
  }
  var prevFrame = window.__gameFrame;
  window.__gameFrame = function(){ if (prevFrame) prevFrame.apply(this, arguments); frame.apply(this, arguments); };

  function renderHud(){
    var li = ''; tasks().forEach(function(t){ var ok = t.now >= t.need; li += '<li class="' + (ok ? 'ok' : '') + '">' + (ok ? '✅' : '⬜') + ' ' + t.icon + ' ' + t.text + (t.need > 1 ? ' <small>(' + t.now + '/' + t.need + ')</small>' : '') + '</li>'; });
    $('g4-list').innerHTML = li;
    $('g4-look').disabled = !nearSite; $('g4-rep').disabled = !ready4() && !st4().report;
    $('g4-bt').textContent = bait ? '🌿 미끼 거두기' : '🌿 먹이 놓기';
    $('g4-tr').style.display = bait ? 'grid' : 'none';
    if (bait){ $('g4-trb').firstChild.style.width = Math.round(trust) + '%'; $('g4-trt').textContent = bait.ready ? '다가왔어요! 📷' : (noise > 0.35 ? '조용히!' : '기다리는 중'); }
  }
  $('g4-camp').onclick = function(){ if (!document.querySelector('.gm-ov')) openCamp(false); };
  $('g4-look').onclick = function(){ if (nearSite && !document.querySelector('.gm-ov')) openSite(nearSite); };
  $('g4-ear').onclick = function(){ if (!document.querySelector('.gm-ov')) openSteps(); };
  $('g4-rep').onclick = function(){ if (!document.querySelector('.gm-ov')) openReport(); };
  $('g4-bt').onclick = function(){
    if (bait){ bait = null; trust = 0; toast('🌿 먹이 미끼를 거두었어요.'); renderHud(); return; }
    if (noise > 0.5){ toast('트럭이 멈춘 뒤에 놓아 보세요.'); return; }
    var s = W.st, fx = Math.sin(W.cam.yaw), fz = Math.cos(W.cam.yaw); bait = { x:s.wx + fx * 18, z:s.wz + fz * 18, ready:false }; trust = 0;
    toast('🌿 먹이를 놓았어요. 트럭을 <b>멀리(16~70m)</b> 두고 <b>조용히</b> 기다려 보세요. 달리면 동물이 놀라요.'); renderHud();
  };

  /* ---------- 사진 기록: 미끼가 준비된 뒤 초식 공룡 사진 ---------- */
  function onShot(r){
    if (!r || !(r.stars > 0) || !bait || !bait.ready || HERB.indexOf(r.sp) < 0) return;
    var a = st4(); a.bait = 1; G.save(); bait = null; trust = 0; renderHud();
    setTimeout(function(){ toast('✅ 숨어서 관찰 성공! 조용히 기다렸더니 공룡이 편안하게 다가왔어요.'); showBaitNote(); }, 1200);
  }
  function showBaitNote(){
    var o = el('div', 'gm-ov'); o.innerHTML = '<div class="gm-card" style="max-width:min(560px,94vw)"><h2>🌿 숨어서 관찰하기</h2><div class="gm-story">공룡이 다가온 건 먹이 냄새만이 아니에요. <b>소리가 나지 않았고, 트럭이 멀리 있었기 때문</b>이에요.<br><br><b>⚠ 실제로는요?</b> 야생동물에게 사람이 먹이를 주면 사람을 따르거나 위험해지고, 원래 먹이를 찾는 습관이 사라져요. 그래서 <b>진짜 숲에서는 먹이를 주지 않아요.</b> 대신 조용히 멀리서 기다리며 관찰해요.</div><div style="text-align:center"><button class="gm-btn gm-go" id="g4-nb">알겠어요</button></div></div>';
    document.body.appendChild(o); $('g4-nb').onclick = function(){ o.remove(); };
  }

  /* ---------- 캠프 ---------- */
  function cleared(){ return true; }
  function openCamp(first){
    var ov = el('div', 'gm-ov'), a = st4();
    if (!cleared()){
      ov.innerHTML = '<div class="gm-card"><h1>🕵 흔적 탐정단</h1><p class="gm-sub">4단계</p><div class="gm-story">이 단계는 <b>1단계 사파리 미션을 한 등급이라도 모두 마치면</b> 열려요.</div><div style="text-align:center"><button class="gm-btn gm-go" id="g4-to1">🚙 1단계로 가기</button></div></div>';
      document.body.appendChild(ov); $('g4-to1').onclick = function(){ location.href = 'world.html?sp=truck&game=1'; }; return;
    }
    var tiers = ''; Object.keys(TIERS).forEach(function(k){ var t = TIERS[k]; tiers += '<div class="gm-tier ' + (a.tier === k ? 'on' : '') + '" data-t="' + k + '"><b>' + t.icon + ' ' + t.label + ' <small>(' + t.grade + ')</small></b><span>' + T4[k].desc + '</span></div>'; });
    var li = tasks().map(function(t){ return '<li>' + (t.now >= t.need ? '✅' : '⬜') + ' ' + t.icon + ' ' + t.text + '</li>'; }).join('');
    ov.innerHTML = '<div class="gm-card"><h1>🕵 흔적 탐정단</h1><p class="gm-sub">4단계 · 흔적으로 공룡 추리하기</p>' +
      (first ? '<div class="gm-story">공룡은 사라졌지만 <b>흔적</b>은 남아요. 발자국, 발소리, 땅속의 뼈와 이빨. 탐험대가 <b>탐정단</b>이 되어 흔적만 보고 누구의 것인지 추리해 보세요.<br>그리고 마지막에는 <b>확인된 것</b>과 <b>추정인 것</b>을 구분하는 <b>수사 보고서</b>를 써요.</div>' : '') +
      '<h2>탐험 등급</h2><div class="gm-tiers">' + tiers + '</div><h2>수사 할 일</h2><ul class="gm-mlist" style="list-style:none;padding-left:4px">' + li + '</ul>' +
      '<div class="gm-story" style="font-size:13px">🧭 위쪽 안내에 가장 가까운 <b>현장</b>의 방향과 거리가 나와요. 트럭으로 가까이 가면 조사 카드가 열려요. 👂 <b>녹음기</b>로 발소리 추리를, 🌿 <b>먹이 놓기</b>로 숨어서 관찰하기를 할 수 있어요. 사진은 <b>P 키</b>나 📷 단추예요.</div>' +
      '<div class="gm-foot"><button class="gm-btn gm-go" id="g4-go">수사 시작!</button><br><button class="gm-btn gm-small" id="g4-home">🏠 본부</button><button class="gm-btn gm-small" id="g4-to1b">🚙 1단계</button><button class="gm-btn gm-small" id="g4-to2">🦕 체험 모드</button><button class="gm-btn gm-small" id="g4-to3">🔬 관찰 조사</button><button class="gm-btn gm-small" id="g4-dex">📖 탐험 일지</button></div></div>';
    document.body.appendChild(ov);
    ov.querySelectorAll('.gm-tier').forEach(function(t){ t.onclick = function(){ st4().tier = t.getAttribute('data-t'); G.save(); ov.remove(); openCamp(false); }; });
    $('g4-go').onclick = function(){ ov.remove(); hud.style.display = 'block'; renderHud(); };
    $('g4-home').onclick = function(){ location.href = 'index.html'; };
    $('g4-to1b').onclick = function(){ location.href = 'world.html?sp=truck&game=1'; };
    $('g4-to2').onclick = function(){ location.href = 'world.html?sp=tri&game=2'; };
    $('g4-to3').onclick = function(){ location.href = 'world.html?sp=truck&game=3'; };
    $('g4-dex').onclick = function(){ G.openDex(); };
  }

  /* ---------- 현장 열기 ---------- */
  function openSite(p){ if (p.type === 'trace') openTrace(CASES[p.i]); else openDig(DIGS[p.i]); }
  function optHtml(list){ return list.map(function(sp, i){ return '<button class="g4-opt" data-i="' + i + '" data-sp="' + sp + '"><img src="dex_' + sp + '.png" alt="">' + INFO[sp].name + ' <small style="font-weight:400">(' + INFO[sp].group.split(' · ').pop() + ')</small></button>'; }).join(''); }

  function trackSvg(kind){
    var o = '', ex = function(x, y, rx, ry, rot, f){ return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + (rot || 0) + ' ' + x + ' ' + y + ')" fill="' + (f || '#5a4527') + '" opacity=".9"/>'; };
    var claw = function(x, y, rot){ return '<path d="M' + (x - 4) + ' ' + y + ' L' + x + ' ' + (y - 22) + ' L' + (x + 4) + ' ' + y + 'Z" transform="rotate(' + rot + ' ' + x + ' ' + y + ')" fill="#5a4527"/>'; };
    if (kind === 'biped'){ [[60, 100], [190, 50], [320, 100]].forEach(function(p){ o += ex(p[0], p[1] + 8, 12, 13, 0) + claw(p[0] - 16, p[1] + 4, -20) + claw(p[0], p[1] - 4, 0) + claw(p[0] + 16, p[1] + 4, 20); }); }
    else if (kind === 'hoof'){ [[50, 96, 1.3], [120, 52, 1], [190, 100, 1.3], [260, 56, 1], [330, 100, 1.3]].forEach(function(p){ var s = p[2]; o += ex(p[0] - 11 * s, p[1], 8 * s, 10 * s, 0) + ex(p[0], p[1] - 4 * s, 8 * s, 10 * s, 0) + ex(p[0] + 11 * s, p[1], 8 * s, 10 * s, 0); }); }
    else if (kind === 'croc'){ o += '<path d="M0 98 Q100 110 200 96 T400 100" stroke="#6b5530" stroke-width="9" fill="none" opacity=".7"/>'; [[80, 56], [240, 56], [160, 142], [330, 142]].forEach(function(p){ for (var i = -2; i <= 2; i++) o += ex(p[0] + i * 7, p[1] - Math.abs(i) * 2, 3, 8, i * 14) ; o += '<path d="M' + (p[0] - 14) + ' ' + (p[1] - 4) + ' Q' + p[0] + ' ' + (p[1] + 8) + ' ' + (p[0] + 14) + ' ' + (p[1] - 4) + '" stroke="#6b5530" stroke-width="2" fill="none"/>'; }); }
    else if (kind === 'ptero'){ [[60, 60], [170, 100], [280, 60]].forEach(function(p){ o += '<path d="M' + p[0] + ' ' + p[1] + ' l-26 -22 M' + p[0] + ' ' + p[1] + ' l4 -30 M' + p[0] + ' ' + p[1] + ' l24 -14" stroke="#5a4527" stroke-width="4" stroke-linecap="round"/>' + ex(p[0] + 34, p[1] + 14, 7, 5, 0) + ex(p[0] + 44, p[1] + 18, 4, 3, 0); }); }
    else { o += '<path d="M0 100 Q150 90 400 102" stroke="#7a6238" stroke-width="34" fill="none" opacity=".55"/>'; [60, 140, 220, 300].forEach(function(x){ o += ex(x, 78, 3, 3) + ex(x + 8, 80, 3, 3) + ex(x, 126, 3, 3) + ex(x + 8, 124, 3, 3); }); }
    return '<svg class="g4-svg" viewBox="0 0 400 160" width="400" style="max-width:100%">' + o + '</svg>';
  }

  function ask(ov, c, onOk){
    var wrong = 0;
    ov.querySelectorAll('.g4-opt').forEach(function(b){ b.onclick = function(){
      if (b.getAttribute('data-sp') === c.ans){ onOk(); return; } wrong++;
      toast(tier().hint ? ('💭 힌트: ' + c.hint) : '다시 한 번 단서를 읽어 보세요.'); b.style.opacity = .4; b.disabled = true;
    }; });
  }
  function reveal(c, title, extra, after){
    var o = el('div', 'gm-ov'); o.innerHTML = '<div class="gm-card" style="max-width:min(560px,94vw)"><h2>✅ ' + title + '</h2><div class="gm-story">' + c.why + (extra || '') + '</div><div style="text-align:center"><button class="gm-btn gm-go" id="g4-rv">계속 수사하기</button></div></div>';
    document.body.appendChild(o); $('g4-rv').onclick = function(){ o.remove(); if (after) after(); renderHud(); };
  }
  function openTrace(c){
    var ov = el('div', 'gm-ov'), a = st4();
    ov.innerHTML = '<div class="gm-card" style="max-width:min(560px,95vw)"><h2>🐾 발자국 사건</h2>' + trackSvg(c.kind) + '<p style="text-align:center;font-size:13px;color:#6b5a2a">발자국 하나의 크기: <b>' + c.size + '</b></p>' +
      c.clues.map(function(t){ return '<div class="g4-clue">' + t + '</div>'; }).join('') + '<h3 style="margin:8px 0 2px">이 흔적의 주인은 누구일까요?</h3>' + optHtml(c.opts) + '<div style="text-align:center"><button class="gm-btn gm-small" id="g4-x">나중에 풀게요</button></div></div>';
    document.body.appendChild(ov); $('g4-x').onclick = function(){ ov.remove(); };
    ask(ov, c, function(){ ov.remove(); a.trace[c.id] = 1; G.save(); reveal(c, '정답: ' + INFO[c.ans].name, '<br><small>📌 발자국으로 알 수 있는 것은 걷는 방식(두 발/네 발), 대략적인 크기, 발 모양이에요. 몸 색이나 정확한 종은 알 수 없어요.</small>'); });
  }

  /* ---------- 발소리 추리 ---------- */
  var AC = null;
  function playGaps(c){
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    var t = AC.currentTime + 0.05; c.gaps.forEach(function(g){
      var o = AC.createOscillator(), v = AC.createGain(); o.type = c.big ? 'sine' : 'triangle'; o.frequency.setValueAtTime(c.tone, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, c.tone * 0.5), t + 0.18);
      v.gain.setValueAtTime(c.big ? 0.9 : 0.35, t); v.gain.exponentialRampToValueAtTime(0.001, t + (c.big ? 0.4 : 0.12)); o.connect(v); v.connect(AC.destination); o.start(t); o.stop(t + 0.45); t += g;
    });
  }
  function beatHtml(c){ var h = ''; c.gaps.forEach(function(g, i){ var sz = c.big ? 22 : 11; h += '<i style="width:' + sz + 'px;height:' + sz + 'px;margin-right:' + Math.round(g * 60 - sz) + 'px"></i>'; }); return '<div class="g4-beat">' + h + '</div>'; }
  function openSteps(){
    var a = st4(), T = tier(), c = null, i;
    for (i = 0; i < T.steps; i++) if (!a.steps[STEPS[i].id]){ c = STEPS[i]; break; }
    if (!c){ toast('이번 등급의 발소리 추리는 모두 마쳤어요!'); return; }
    var ov = el('div', 'gm-ov');
    ov.innerHTML = '<div class="gm-card" style="max-width:min(560px,95vw)"><h2>👂 발소리 추리</h2><div class="gm-story">숲속 어딘가에서 발소리가 들려요. <small>(소리가 안 나면 점의 <b>크기</b>와 <b>간격</b>으로 추리해 보세요)</small></div>' + beatHtml(c) +
      '<div style="text-align:center"><button class="gm-btn gm-go" id="g4-play">▶ 소리 듣기</button></div><div class="g4-clue">' + c.say + '</div><h3 style="margin:8px 0 2px">누구의 발소리일까요?</h3>' + optHtml(c.opts) + '<div style="text-align:center"><button class="gm-btn gm-small" id="g4-x">닫기</button></div></div>';
    document.body.appendChild(ov); $('g4-x').onclick = function(){ ov.remove(); }; $('g4-play').onclick = function(){ playGaps(c); };
    ask(ov, c, function(){ ov.remove(); a.steps[c.id] = 1; G.save(); reveal(c, '정답: ' + INFO[c.ans].name, '<br><small>📌 걸음 사이가 길수록, 소리가 무거울수록 몸이 커요. 실제 공룡이 어떤 소리를 냈는지는 화석만으로는 알 수 없어요. 이 소리는 상상이에요.</small>'); });
  }

  /* ---------- 화석 발굴: 붓질로 흙을 털어요 ---------- */
  function drawFossil(ctx, kind){
    ctx.save(); ctx.fillStyle = '#d9cdb0'; ctx.strokeStyle = '#8a7a55'; ctx.lineWidth = 2;
    if (kind === 'saw'){ ctx.beginPath(); ctx.moveTo(110, 170); ctx.quadraticCurveTo(120, 60, 175, 30); ctx.quadraticCurveTo(200, 90, 196, 170); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#6b5a32'; ctx.lineWidth = 3; ctx.beginPath(); for (var i = 0; i < 9; i++){ var y = 40 + i * 14; ctx.moveTo(172 + i * 2.5, y); ctx.lineTo(180 + i * 2.5, y + 5); ctx.lineTo(172 + i * 2.5, y + 10); } ctx.stroke(); }
    else { for (var j = 0; j < 6; j++){ ctx.fillStyle = j % 2 ? '#d0c3a2' : '#ddd1b4'; ctx.fillRect(70 + j * 26, 70 + (j % 2) * 4, 22, 78); ctx.strokeRect(70 + j * 26, 70 + (j % 2) * 4, 22, 78); } }
    ctx.restore();
  }
  function openDig(c){
    var ov = el('div', 'gm-ov'), a = st4(), done = false;
    ov.innerHTML = '<div class="gm-card" style="max-width:min(480px,95vw)"><h2>🦴 화석 발굴</h2><div class="gm-story">손가락(마우스)으로 <b>흙을 살살 문질러</b> 털어 내세요. 세게 파면 화석이 깨지니, 붓으로 쓸듯이 천천히!</div><canvas id="g4-dig" width="300" height="200"></canvas><div id="g4-dp" style="text-align:center;font-size:13px">발굴 진행 0%</div><div id="g4-q"></div><div style="text-align:center"><button class="gm-btn gm-small" id="g4-x">나중에</button></div></div>';
    document.body.appendChild(ov); $('g4-x').onclick = function(){ ov.remove(); };
    var cv = $('g4-dig'), ctx = cv.getContext('2d'), dirt = document.createElement('canvas'); dirt.width = 300; dirt.height = 200; var dx = dirt.getContext('2d');
    ctx.fillStyle = '#b9a47a'; ctx.fillRect(0, 0, 300, 200); drawFossil(ctx, c.kind);
    dx.fillStyle = '#8a6a43'; dx.fillRect(0, 0, 300, 200); for (var i = 0; i < 700; i++){ dx.fillStyle = 'rgba(' + (90 + Math.random() * 60 | 0) + ',' + (65 + Math.random() * 40 | 0) + ',40,.6)'; dx.fillRect(Math.random() * 300, Math.random() * 200, 3 + Math.random() * 5, 3 + Math.random() * 5); }
    function paint(){ ctx.fillStyle = '#b9a47a'; ctx.fillRect(0, 0, 300, 200); drawFossil(ctx, c.kind); ctx.drawImage(dirt, 0, 0); }
    paint();
    var down = false;
    function brush(e){ var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * 300 / r.width, y = (e.clientY - r.top) * 200 / r.height; dx.globalCompositeOperation = 'destination-out'; dx.beginPath(); dx.arc(x, y, 16, 0, 7); dx.fill(); dx.globalCompositeOperation = 'source-over'; paint(); check(); }
    function check(){
      if (done) return; var d = dx.getImageData(0, 0, 300, 200).data, n = 0, tot = 0; for (var yy = 20; yy < 180; yy += 6) for (var xx = 60; xx < 240; xx += 6){ tot++; if (d[(yy * 300 + xx) * 4 + 3] < 40) n++; }
      var pct = Math.min(100, Math.round(n / tot * 100 / 0.75)); $('g4-dp').textContent = '발굴 진행 ' + pct + '%';
      if (pct >= 100){ done = true; dx.clearRect(0, 0, 300, 200); paint(); showQ(); }
    }
    function showQ(){
      var q = $('g4-q'); q.innerHTML = '<div class="g4-clue">발굴 성공! 나온 것은 <b>' + c.title + '</b>이에요.</div><h3 style="margin:6px 0 2px">' + c.q + '</h3>' + c.opts.map(function(t, i){ return '<button class="g4-opt" data-i="' + i + '">' + t + '</button>'; }).join('');
      q.querySelectorAll('.g4-opt').forEach(function(b){ b.onclick = function(){
        if (+b.getAttribute('data-i') !== c.ans){ toast(tier().hint ? '💭 힌트: 이빨 모양은 먹이를 어떻게 먹는지 알려 줘요.' : '다시 생각해 보세요.'); b.disabled = true; b.style.opacity = .4; return; }
        ov.remove(); a.digs[c.id] = 1; G.save(); reveal({ why:c.why }, c.title + ' 발굴 완료', '<br><small>📌 화석에서 확인되는 것은 뼈와 이빨의 모양이에요. 살의 색이나 울음소리는 남지 않아요.</small>');
      }; });
    }
    cv.onpointerdown = function(e){ down = true; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); brush(e); }; cv.onpointermove = function(e){ if (down) brush(e); }; cv.onpointerup = cv.onpointercancel = function(){ down = false; };
  }

  /* ---------- 수사 보고서 ---------- */
  function openReport(){
    var a = st4(), ov = el('div', 'gm-ov'), done = Object.keys(a.trace).map(function(k){ var c = CASES.filter(function(x){ return x.id === k; })[0]; return c ? '<li>🐾 ' + INFO[c.ans].name + ' <small>(' + c.clues[0].replace(/<[^>]+>/g, '').slice(0, 24) + '…)</small></li>' : ''; }).join('');
    ov.innerHTML = '<div class="gm-card" style="max-width:min(600px,95vw)"><h1>📋 수사 보고서</h1><p class="gm-sub">내가 추리한 흔적들</p><ul class="gm-mlist" style="list-style:none;padding-left:4px">' + done + '<li>👂 발소리 추리 ' + cnt(a.steps) + '건 · 🦴 화석 ' + cnt(a.digs) + '개 · 🌿 숨어서 관찰 ' + (a.bait ? '성공' : '아직') + '</li></ul>' +
      '<h2>마지막 질문</h2><p>이 흔적들 중 <b>화석으로 확인된 것이 아니라 추정(상상)인 것</b>은 무엇인가요?</p><button class="g4-opt" data-a="0">발자국의 모양과 발가락 수</button><button class="g4-opt" data-a="1">이빨의 모양 (톱니 / 납작한 이빨)</button><button class="g4-opt" data-a="2">공룡이 걸을 때 났을 발소리의 높낮이</button></div>';
    document.body.appendChild(ov);
    ov.querySelectorAll('.g4-opt').forEach(function(b){ b.onclick = function(){ if (b.getAttribute('data-a') !== '2'){ toast('화석에 남아 있는 것은 모양이에요. 소리는 남지 않아요.'); return; } ov.remove(); finish(); }; });
  }
  function finish(){
    var a = st4(); a.report = true; a.done = true; G.save(); renderHud();
    var o = el('div', 'gm-ov'); o.innerHTML = '<div class="gm-card" style="text-align:center;max-width:min(600px,94vw)"><h1>🎉 흔적 탐정단 완료!</h1><p class="gm-sub">4단계 · 흔적으로 공룡 추리하기</p><p style="font-size:42px;margin:4px 0;color:#f0a81a">★★★</p>' +
      '<div class="gm-story" style="text-align:left"><b>✅ 내가 확인한 것</b><br>발자국의 모양과 크기, 이빨의 모양으로 어떤 동물이었는지 추리했어요.<br><br><b>❓ 아직 모르는 것</b><br>소리, 색, 정확한 행동은 화석에 남지 않아서 상상으로 채운 부분이에요. 과학자들도 이런 부분은 <b>"추정"</b>이라고 불러요.</div><button class="gm-btn gm-go" id="g4-ok">계속 수사하기</button><br><button class="gm-btn gm-small" id="g4-d">📖 탐험 일지</button></div>';
    document.body.appendChild(o); $('g4-ok').onclick = function(){ o.remove(); }; $('g4-d').onclick = function(){ G.openDex(); };
  }

  window.__gm4 = { onShot:onShot, tasks:tasks, noise:function(){ return noise; }, trust:function(){ return trust; }, bait:function(){ return bait; }, camp:openCamp, report:openReport, steps:openSteps, trace:function(i){ openTrace(CASES[i]); }, dig:function(i){ openDig(DIGS[i]); }, sites:SITES, tier:tier };
  var first = !st4().seen; st4().seen = true; G.save(); openCamp(first);
})();
