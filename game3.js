/* 백악기 사파리 탐험대 — 3단계: 관찰 조사 (조용히 다가가기 · 날씨 · 두 장소 비교) */
(function(){
  'use strict';
  var G = window.__gm, W = window.__world; if (!G || !W) return;
  var el = G.el, toast = G.toast, INFO = G.INFO, TIERS = G.TIERS;
  function S(){ return G.state(); }
  var DINOS = ['tri', 'anky', 'edmo', 'ptero'];
  var T3 = {
    easy: { quiet:0.55, kinds:3, stars:1, desc:'조금 시끄러워도 괜찮아요. 동물 3종류씩 기록해요.' },
    mid:  { quiet:0.42, kinds:4, stars:2, desc:'더 조용해야 해요. 별 2개 이상, 동물 4종류씩 기록해요.' },
    hard: { quiet:0.30, kinds:5, stars:2, desc:'아주 조용히! 별 2개 이상, 동물 5종류씩 기록해요.' }
  };
  var ENVNAME = { day:'☀ 낮', morning:'🌅 아침', sunset:'🌇 저녁', cloudy:'⛅ 흐림', rain:'🌧 비', night:'🌙 밤' };
  function coastKey(){ return 'coast'; }
  function plainKey(){ var k = W.sceneKeys().filter(function(x){ return x !== 'coast'; }); return k[0] || 'plain'; }
  function placeOf(key){ return key === 'coast' ? 'coast' : 'plain'; }
  function placeName(p){ return p === 'coast' ? '🌊 해안 삼각주' : '🏞 범람원'; }
  function tier(){ return T3[S().s3 && S().s3.tier] || T3.easy; }
  function st3(){ var s = S(); s.s3 = s.s3 || {}; var a = s.s3; a.tier = a.tier || 'easy'; a.quiet = a.quiet || 0; a.env = a.env || {}; a.log = a.log || { plain:{}, coast:{} }; a.log.plain = a.log.plain || {}; a.log.coast = a.log.coast || {}; a.ann = a.ann || {}; return a; }
  function kinds(p){ return Object.keys(st3().log[p]).length; }

  /* ---------- 할 일 목록 (기록에서 바로 계산해요) ---------- */
  function tasks(){
    var a = st3(), T = tier();
    return [
      { id:'quiet', icon:'🤫', text:'조용히 다가가 공룡 사진 찍기', now:Math.min(1, a.quiet), need:1 },
      { id:'rain',  icon:'🌧', text:'비 오는 날 사진 찍기', now:Math.min(1, a.env.rain || 0), need:1 },
      { id:'night', icon:'🌙', text:'밤에 사진 찍기', now:Math.min(1, a.env.night || 0), need:1 },
      { id:'plain', icon:'🏞', text:'범람원에서 동물 ' + T.kinds + '종류 기록', now:Math.min(T.kinds, kinds('plain')), need:T.kinds },
      { id:'coast', icon:'🌊', text:'해안 삼각주에서 동물 ' + T.kinds + '종류 기록', now:Math.min(T.kinds, kinds('coast')), need:T.kinds },
      { id:'report', icon:'📋', text:'두 장소 비교 보고서 쓰기', now:a.report ? 1 : 0, need:1 }
    ];
  }
  function ready5(){ return tasks().slice(0, 5).every(function(t){ return t.now >= t.need; }); }

  /* ---------- 화면 조각 ---------- */
  var css = document.createElement('style'); css.textContent = [
    '#g3-hud{position:fixed;left:10px;top:44px;z-index:300;width:min(340px,62vw);display:none;font-family:system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}',
    '#g3-hud .card{background:rgba(251,246,230,.95);border:2px solid #c9a24d;border-radius:12px;padding:8px 11px;box-shadow:0 3px 10px rgba(0,0,0,.3);color:#2b2a1f;font-size:13px;line-height:1.4}',
    '#g3-hud b.t{color:#5a3d12;font-size:14.5px}#g3-nz{display:grid;grid-template-columns:auto 1fr auto;gap:6px;align-items:center;margin:5px 0 4px}#g3-nzb{height:11px;border-radius:6px;background:#e6d9ae;overflow:hidden}#g3-nzb i{display:block;height:100%;width:0;transition:width .2s,background .2s}',
    '#g3-list{margin:3px 0 0;padding:0;list-style:none;font-size:12.5px}#g3-list li{padding:1px 0}#g3-list li.ok{color:#2f6b25;font-weight:700}',
    '#g3-row{display:flex;gap:5px;margin-top:6px;flex-wrap:wrap}#g3-row button{font:inherit;font-weight:700;font-size:12.5px;border:2px solid #c9a24d;background:rgba(251,246,230,.96);color:#4a3710;border-radius:16px;padding:3px 9px;cursor:pointer}#g3-row button.on{background:#e8f3d8;border-color:#78a84a}#g3-row button:disabled{opacity:.45;cursor:default}',
    '.g3-tab{width:100%;border-collapse:collapse;margin:6px 0;font-size:13.5px}.g3-tab th,.g3-tab td{border:1px solid #d8c68c;padding:3px 8px;text-align:center}.g3-tab th{background:#f1e6bd}.g3-tab td:first-child{text-align:left}',
    '.g3-opt{display:block;width:100%;margin:5px 0;font:inherit;font-weight:700;border:2px solid #c9a24d;background:#fffaf0;color:#4a3710;border-radius:12px;padding:8px 12px;cursor:pointer;text-align:left}.g3-opt:hover{background:#f6edcb}',
    '@media (max-width:700px){#g3-hud{top:40px;width:60vw}#g3-hud .card{font-size:11.5px}#g3-list{font-size:11.5px}}'
  ].join('\n'); document.head.appendChild(css);
  var hud = el('div'); hud.id = 'g3-hud';
  hud.innerHTML = '<div class="card"><b class="t" id="g3-title"></b><div id="g3-nz"><span>🔊</span><div id="g3-nzb"><i></i></div><small id="g3-nzt"></small></div><ul id="g3-list"></ul></div>' +
    '<div id="g3-row"><button id="g3-camp">🏕 캠프</button><button data-env="day">☀</button><button data-env="rain">🌧</button><button data-env="night">🌙</button><button id="g3-plain">🏞</button><button id="g3-coast">🌊</button><button id="g3-rep" disabled>📋 보고서</button></div>';
  document.body.appendChild(hud);
  var $ = function(id){ return document.getElementById(id); };

  /* ---------- 소리 게이지: 달리면 커지고, 멈추면 천천히 줄어요 ---------- */
  var noise = 0, recent = 0, fleeT = 0, uiT = 0, wasLoud = false;
  function noiseLabel(v){ return v < 0.3 ? '조용해요' : v < 0.7 ? '보통이에요' : '시끄러워요'; }
  function noiseColor(v){ return v < 0.3 ? '#6fa84a' : v < 0.7 ? '#e3a72f' : '#c9503c'; }
  function frame(dt, Wd, Hd, fx, fz, rx, rz){
    dt = Math.min(dt * (window.__g3speed || 1), 0.1); var s = W.st, act = s.action;
    var target = act === 'fast' ? 1 : (act === 'walk' || act === 'rev') ? 0.55 : 0.05;
    noise += (target - noise) * Math.min(1, dt * 2.2); recent = Math.max(noise, recent - dt * 0.1);            // 다가오는 동안 가장 시끄러웠던 정도가 한동안 남아요
    fleeT -= dt;
    if (fleeT <= 0 && recent > 0.8){                                                                              // 너무 시끄러우면 가까운 동물이 슬슬 피해 가요 (다치지는 않아요)
      fleeT = 1.5; var any = false;
      W.AMB.list.forEach(function(a){ if (a.d.kind !== 'walk' || a.hidden) return; var d = Math.hypot(a.x - s.wx, a.z - s.wz); if (d > 40) return; any = true; a.dir = ((a.x - s.wx) * rx + (a.z - s.wz) * rz) >= 0 ? 1 : -1; });
      if (any && !wasLoud){ toast('🐾 소리가 커서 동물들이 슬금슬금 피해 가요. 천천히, 조용히 다가가 보세요.'); } wasLoud = any;
    } else if (recent < 0.6) wasLoud = false;
    uiT += dt; if (uiT > 0.2){ uiT = 0; renderHud(); }
  }
  var prevFrame = window.__gameFrame;
  window.__gameFrame = function(){ if (prevFrame) prevFrame.apply(this, arguments); frame.apply(this, arguments); };

  function renderHud(){
    var a = st3(), p = placeOf(W.place()), li = '', T = tier();
    $('g3-title').textContent = '🔬 관찰 조사 · ' + placeName(p) + ' · ' + (ENVNAME[W.env()] || W.env());
    var bar = $('g3-nzb').firstChild; bar.style.width = Math.round(Math.max(noise, 0.04) * 100) + '%'; bar.style.background = noiseColor(noise);
    $('g3-nzt').textContent = noiseLabel(noise) + (recent > T.quiet ? ' (아직 시끄러워요)' : '');
    tasks().forEach(function(t){ var ok = t.now >= t.need; li += '<li class="' + (ok ? 'ok' : '') + '">' + (ok ? '✅' : '⬜') + ' ' + t.icon + ' ' + t.text + (t.need > 1 ? ' <small>(' + t.now + '/' + t.need + ')</small>' : '') + '</li>'; });
    $('g3-list').innerHTML = li;
    hud.querySelectorAll('[data-env]').forEach(function(b){ b.className = b.getAttribute('data-env') === W.env() ? 'on' : ''; });
    $('g3-plain').className = p === 'plain' ? 'on' : ''; $('g3-coast').className = p === 'coast' ? 'on' : ''; $('g3-plain').disabled = p === 'plain'; $('g3-coast').disabled = p === 'coast';
    $('g3-rep').disabled = !ready5() && !a.report;
  }
  hud.querySelectorAll('[data-env]').forEach(function(b){ b.onclick = function(){ try { W.setEnv(b.getAttribute('data-env')); } catch (e) {} renderHud(); }; });
  $('g3-plain').title = '범람원으로'; $('g3-coast').title = '해안 삼각주로';
  $('g3-plain').onclick = function(){ location.href = 'world.html?sp=truck&game=3&scene=' + plainKey(); };
  $('g3-coast').onclick = function(){ location.href = 'world.html?sp=truck&game=3&scene=' + coastKey(); };
  $('g3-camp').onclick = function(){ if (!document.querySelector('.gm-ov')) openCamp(false); };
  $('g3-rep').onclick = function(){ if (!document.querySelector('.gm-ov')) openReport(); };

  /* ---------- 사진이 찍힐 때마다 기록해요 ---------- */
  function onShot(r){
    if (!r || !(r.stars > 0)) return; var a = st3(), p = placeOf(W.place()), e = W.env(), T = tier(), before = tasks().map(function(t){ return t.now >= t.need; });
    a.log[p][r.sp] = (a.log[p][r.sp] || 0) + 1; a.env[e] = (a.env[e] || 0) + 1;
    var msg = '';
    if (DINOS.indexOf(r.sp) >= 0 && r.stars >= T.stars){
      if (recent <= T.quiet){ a.quiet++; msg = '🤫 조용히 다가가서 편안한 모습을 담았어요!'; } else msg = '🔊 소리가 컸어요. 멈추고 잠깐 기다린 뒤 다시 찍어 보세요. (소리 게이지가 ' + Math.round(T.quiet * 100) + '% 아래일 때)';
    }
    G.save(); renderHud();
    var after = tasks(); after.forEach(function(t, i){ if (!before[i] && t.now >= t.need && t.id !== 'report'){ msg = '✅ 할 일 완료: ' + t.icon + ' ' + t.text; } });
    if (ready5() && !a.ann.ready){ a.ann.ready = 1; G.save(); msg = '📋 조사가 모였어요! 🔬 보고서 단추로 두 장소를 비교해 보세요.'; }
    if (msg) setTimeout(function(){ toast(msg); }, 1200);
  }

  /* ---------- 캠프 ---------- */
  function cleared(){ return true; }
  function openCamp(first){
    var ov = el('div', 'gm-ov'), a = st3();
    if (!cleared()){
      ov.innerHTML = '<div class="gm-card"><h1>🔬 관찰 조사</h1><p class="gm-sub">3단계</p><div class="gm-story">이 단계는 <b>1단계 사파리 미션을 한 등급이라도 모두 마치면</b> 열려요. 먼저 사파리에서 사진 미션 3개를 해결해 보세요!</div><div style="text-align:center"><button class="gm-btn gm-go" id="g3-to1">🚙 1단계로 가기</button></div></div>';
      document.body.appendChild(ov); $('g3-to1').onclick = function(){ location.href = 'world.html?sp=truck&game=1'; }; return;
    }
    var tiers = ''; Object.keys(TIERS).forEach(function(k){ var t = TIERS[k]; tiers += '<div class="gm-tier ' + (a.tier === k ? 'on' : '') + '" data-t="' + k + '"><b>' + t.icon + ' ' + t.label + ' <small>(' + t.grade + ')</small></b><span>' + T3[k].desc + '</span></div>'; });
    var li = tasks().map(function(t){ var ok = t.now >= t.need; return '<li>' + (ok ? '✅' : '⬜') + ' ' + t.icon + ' ' + t.text + '</li>'; }).join('');
    ov.innerHTML = '<div class="gm-card"><h1>🔬 관찰 조사</h1><p class="gm-sub">3단계 · 날씨와 장소 비교</p>' +
      (first ? '<div class="gm-story">탐험대가 <b>조사단</b>이 되었어요! 날씨가 달라지면, 장소가 달라지면 어떤 동물을 만날까요? 그리고 <b>조용히 다가가면</b> 사진이 더 잘 나올까요?<br>직접 사진으로 <b>증거를 모으고</b>, 마지막에 <b>두 장소를 비교하는 보고서</b>를 써 보세요.<br><small>※ 이 게임의 비·밤 모습은 상상으로 꾸민 것이고, 실제 공룡이 날씨에 어떻게 행동했는지는 대부분 추정이에요.</small></div>' : '') +
      '<h2>탐험 등급</h2><div class="gm-tiers">' + tiers + '</div><h2>조사 할 일</h2><ul class="gm-mlist" style="list-style:none;padding-left:4px">' + li + '</ul>' +
      '<div class="gm-story" style="font-size:13px">📷 사진은 <b>P 키</b>나 📷 단추로 찍어요. 위쪽 단추로 <b>날씨(☀🌧🌙)</b>와 <b>장소(🏞🌊)</b>를 바꿀 수 있어요. 🔊 소리 게이지는 트럭이 달리면 올라가고, 멈추면 천천히 내려가요.</div>' +
      '<div class="gm-foot"><button class="gm-btn gm-go" id="g3-go">조사 시작!</button><br><button class="gm-btn gm-small" id="g3-home">🏠 본부</button><button class="gm-btn gm-small" id="g3-to1b">🚙 1단계 캠프</button><button class="gm-btn gm-small" id="g3-to2">🦕 체험 모드</button><button class="gm-btn gm-small" id="g3-to4">🕵 흔적 탐정</button><button class="gm-btn gm-small" id="g3-dex">📖 탐험 일지</button></div></div>';
    document.body.appendChild(ov);
    ov.querySelectorAll('.gm-tier').forEach(function(t){ t.onclick = function(){ st3().tier = t.getAttribute('data-t'); G.save(); ov.remove(); openCamp(false); }; });
    $('g3-go').onclick = function(){ ov.remove(); hud.style.display = 'block'; renderHud(); };
    $('g3-home').onclick = function(){ location.href = 'index.html'; };
    $('g3-to1b').onclick = function(){ location.href = 'world.html?sp=truck&game=1'; };
    $('g3-to2').onclick = function(){ location.href = 'world.html?sp=tri&game=2'; };
    $('g3-to4').onclick = function(){ location.href = 'world.html?sp=truck&game=4'; };
    $('g3-dex').onclick = function(){ G.openDex(); };
  }

  /* ---------- 두 장소 비교 보고서 ---------- */
  function openReport(){
    var a = st3(), ov = el('div', 'gm-ov'), sp = {}, k;
    ['plain', 'coast'].forEach(function(p){ Object.keys(a.log[p]).forEach(function(x){ sp[x] = 1; }); });
    var rows = Object.keys(sp).map(function(x){ return '<tr><td>' + (INFO[x] ? INFO[x].name : x) + '</td><td>' + (a.log.plain[x] ? a.log.plain[x] + '장' : '–') + '</td><td>' + (a.log.coast[x] ? a.log.coast[x] + '장' : '–') + '</td></tr>'; }).join('');
    var kp = kinds('plain'), kc = kinds('coast'), ans = kp > kc ? 'plain' : kc > kp ? 'coast' : 'same';
    var nights = (a.env.rain || 0) + ' · ' + (a.env.night || 0);
    ov.innerHTML = '<div class="gm-card" style="max-width:min(620px,95vw)"><h1>📋 두 장소 비교 보고서</h1><p class="gm-sub">내가 사진으로 모은 증거</p>' +
      '<table class="g3-tab"><tr><th>동물</th><th>🏞 범람원</th><th>🌊 해안 삼각주</th></tr>' + rows + '<tr><th>찍은 종류</th><th>' + kp + '종류</th><th>' + kc + '종류</th></tr></table>' +
      '<p style="font-size:13px;color:#6b5a2a">🌧 비 오는 날 사진 ' + (a.env.rain || 0) + '장 · 🌙 밤 사진 ' + (a.env.night || 0) + '장 · 🤫 조용히 찍은 공룡 사진 ' + a.quiet + '장</p>' +
      '<div id="g3-q"><h2>질문 1</h2><p>내가 만난 동물의 <b>종류가 더 많은 곳</b>은 어디인가요?</p>' +
      '<button class="g3-opt" data-a="plain">🏞 범람원</button><button class="g3-opt" data-a="coast">🌊 해안 삼각주</button><button class="g3-opt" data-a="same">🤝 같아요</button></div></div>';
    document.body.appendChild(ov);
    var q = ov.querySelector('#g3-q');
    q.querySelectorAll('.g3-opt').forEach(function(b){ b.onclick = function(){
      if (b.getAttribute('data-a') !== ans){ toast('표에서 "찍은 종류" 줄을 다시 비교해 보세요.'); return; }
      q.innerHTML = '<h2>질문 2</h2><p>비 오는 날이나 밤에 사진을 찍을 때, <b>내가 겪은 가장 큰 차이</b>는 무엇이었나요?</p><button class="g3-opt" data-b="1">화면이 어두워서 동물이 잘 안 보였어요</button><button class="g3-opt" data-b="2">분위기가 달라서 더 긴장됐어요</button><button class="g3-opt" data-b="3">크게 다르지 않았어요</button>';
      q.querySelectorAll('.g3-opt').forEach(function(c){ c.onclick = function(){ finish(ov); }; });
    }; });
  }
  function finish(ov){
    var a = st3(); a.report = true; a.done = true; G.save(); ov.remove(); renderHud();
    var o = el('div', 'gm-ov'); o.innerHTML = '<div class="gm-card" style="text-align:center;max-width:min(600px,94vw)"><h1>🎉 관찰 조사 완료!</h1><p class="gm-sub">3단계 · 날씨와 장소 비교</p><p style="font-size:42px;margin:4px 0;color:#f0a81a">★★★</p>' +
      '<div class="gm-story" style="text-align:left"><b>✅ 내가 확인한 것</b><br>내가 찍은 사진과 기록으로 두 장소를 비교했어요. 조용히 다가가는 법도 익혔어요.<br><br><b>❓ 아직 모르는 것</b><br>이 게임의 날씨와 밤 모습은 상상으로 꾸민 거예요. 실제 공룡이 비 오는 날이나 밤에 어떻게 행동했는지는 화석만으로는 알기 어려워서 대부분 <b>추정</b>이에요. 그래서 과학자들은 여러 증거를 모아 조심스럽게 비교해요.</div>' +
      '<button class="gm-btn gm-go" id="g3-ok">계속 조사하기</button><br><button class="gm-btn gm-small" id="g3-d">📖 탐험 일지</button><button class="gm-btn gm-small" id="g3-t">🦕 체험 모드</button></div>';
    document.body.appendChild(o); $('g3-ok').onclick = function(){ o.remove(); }; $('g3-d').onclick = function(){ G.openDex(); }; $('g3-t').onclick = function(){ location.href = 'world.html?sp=tri&game=2'; };
  }

  window.__gm3 = { onShot:onShot, tasks:tasks, noise:function(){ return { noise:noise, recent:recent }; }, report:openReport, camp:openCamp, tier:tier };
  var first = !st3().seen; st3().seen = true; G.save(); openCamp(first);
})();
