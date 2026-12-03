/* 백악기 사파리 탐험대 — 2단계: 트리케라톱스의 하루 (공룡 체험) */
(function(){
  'use strict';
  var G = window.__gm, W = window.__world; if (!G || !W) return;
  var el = G.el, toast = G.toast, stars = G.stars;
  function S(){ return G.state(); }

  /* ---------- 등급별 설정 ---------- */
  var TIER = {
    easy: { eat:7,  drink:5,  herd:12, arrow:'always', near:999, trexAt:[-48, 62], hold:36, near2:14, decay:0.22 },
    mid:  { eat:12, drink:8,  herd:20, arrow:'near',   near:42,  trexAt:[-44, 52], hold:32, near2:11, decay:0.30 },
    hard: { eat:18, drink:10, herd:28, arrow:'none',   near:0,   trexAt:[-40, 46], hold:28, near2:9,  decay:0.38 }
  };
  var TIERS = G.TIERS;
  var PUDDLES = [{ x:-16, z:14, R:3.6 }, { x:20, z:18, R:3.6 }, { x:-4, z:42, R:4.2 }];
  var HERD0 = { x:-20, z:22 }, HERD_OFF = [[0, 0], [3.4, 1.6], [-2.8, 3.2]];
  var PATH = [{ x:-20, z:22 }, { x:-6, z:32 }, { x:10, z:40 }, { x:22, z:34 }];
  var PHASES = [
    { name:'아침', icon:'🌅', env:'morning', task:'먹이 찾기', text:'고사리 덤불 가까이 가서 <b>E 키를 꾹</b> 눌러(터치는 <b>먹기</b> 버튼 꾹) 식물을 먹어요.' },
    { name:'낮', icon:'☀️', env:'day', task:'물 마시기', text:'파란 <b>물웅덩이</b>에 가서 <b>E 키를 꾹</b> 눌러 물을 마셔요.' },
    { name:'오후', icon:'⛅', env:'cloudy', task:'무리와 이동', text:'트리케라톱스 무리를 따라가요. 무리 곁에 있으면 시간이 쌓여요.' },
    { name:'저녁', icon:'🌇', env:'sunset', task:'위험 신호', text:'멀리 <b>티라노사우루스</b>가 나타났어요! 무리 곁으로 가서 <b>R 키</b>(터치는 <b>울음</b> 버튼)로 신호를 보내요.' }
  ];
  var CARDS = [
    { t:'트리케라톱스의 식사', fact:'트리케라톱스의 입은 새의 부리처럼 생겼고, 안쪽에는 질긴 식물을 자르는 이빨이 줄지어 있어요.', guess:'어떤 식물을 가장 좋아했는지, 하루에 얼마나 먹었는지는 추정이에요.' },
    { t:'공룡도 물이 필요해요', fact:'헬크릭 지역은 강과 물웅덩이가 많은 범람원이었다는 것이 지층으로 확인돼요.', guess:'공룡이 물을 어떻게 마셨는지는 몸의 구조로 짐작한 거예요.' },
    { t:'무리 생활일까요?', fact:'여러 마리의 트리케라톱스 화석이 함께 발견된 곳도 있어요.', guess:'하지만 혼자 발견되는 화석이 훨씬 많아서, 무리를 지어 살았는지는 학자들 사이에서 아직 의견이 갈려요.' },
    { t:'티라노사우루스와 트리케라톱스', fact:'두 공룡은 같은 시대, 같은 지역에 살았어요. 트리케라톱스 뼈에 티라노사우루스 이빨 자국으로 보이는 흔적이 남은 화석도 있어요.', guess:'실제로 어떻게 마주쳤는지는 추정이에요. 이 게임에서는 힘을 합쳐 위험을 지나가게 했어요.' }
  ];

  /* ---------- 상태 ---------- */
  var rippleT2 = 0, run = null, wf = { W:1000, H:600, fx:0, fz:1, rx:1, rz:0 }, lastAct = '', hintUntil = 0, acc = 0;
  function tier(){ return TIER[S().tier] || TIER.easy; }
  function paused(){ return !!document.querySelector('.gm-ov'); }

  /* ---------- 화면 조각 ---------- */
  var css = document.createElement('style'); css.textContent = [
    '#g2-hud{position:fixed;left:10px;top:44px;z-index:300;width:min(340px,60vw);font-family:system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;display:none}',
    '#g2-hud .card{background:rgba(251,246,230,.95);border:2px solid #c9a24d;border-radius:12px;padding:8px 11px;box-shadow:0 3px 10px rgba(0,0,0,.3);color:#2b2a1f;font-size:13.5px;line-height:1.4}',
    '#g2-hud b.t{color:#5a3d12;font-size:14.5px}#g2-bar{height:10px;border-radius:6px;background:#e6d9ae;overflow:hidden;margin:5px 0 2px}#g2-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#78b44f,#4f8a3c);transition:width .2s}',
    '#g2-gauges{display:grid;grid-template-columns:auto 1fr;gap:2px 7px;align-items:center;margin-top:5px;font-size:12.5px}#g2-gauges .g{height:9px;border-radius:5px;background:#e6d9ae;overflow:hidden}#g2-gauges .g i{display:block;height:100%;transition:width .25s}',
    '#g2-gauges .low i{animation:g2pulse .8s infinite alternate}@keyframes g2pulse{from{opacity:1}to{opacity:.35}}',
    '#g2-row{display:flex;gap:5px;margin-top:6px;flex-wrap:wrap}#g2-row button{font:inherit;font-weight:700;font-size:12.5px;border:2px solid #c9a24d;background:rgba(251,246,230,.96);color:#4a3710;border-radius:16px;padding:3px 10px;cursor:pointer}',
    '#g2-arrow{position:fixed;left:50%;top:50px;transform:translateX(-50%);z-index:300;width:64px;text-align:center;pointer-events:none;display:none;font-family:system-ui,sans-serif}',
    '#g2-arrow .a{display:block;margin:0 auto;width:0;height:0;border-left:15px solid transparent;border-right:15px solid transparent;border-bottom:34px solid #ffcf3d;filter:drop-shadow(0 1px 3px rgba(0,0,0,.7));transition:transform .15s}#g2-arrow .d{display:block;margin-top:2px;font-size:12px;font-weight:700;color:#fff;text-shadow:0 1px 3px #000}',
    '#g2-warn{position:fixed;left:50%;top:12%;transform:translateX(-50%);z-index:420;display:none;background:rgba(190,60,40,.95);color:#fff;border-radius:16px;padding:10px 22px;font:700 20px system-ui,"Malgun Gothic",sans-serif;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.5);max-width:92vw}#g2-warn small{display:block;font-size:14px;font-weight:600;margin-top:3px}',
    '@media (max-width:700px){#g2-hud{top:40px;width:58vw}#g2-hud .card{font-size:12px}}'
  ].join('\n'); document.head.appendChild(css);
  var hud = el('div'); hud.id = 'g2-hud'; hud.innerHTML = '<div class="card"><b class="t" id="g2-title"></b><div id="g2-text"></div><div id="g2-bar"><i></i></div><div id="g2-gauges"><span>🌿</span><div class="g" id="g2-gf"><i style="background:#6fa84a"></i></div><span>💧</span><div class="g" id="g2-gw"><i style="background:#4f93c6"></i></div><span>🛡</span><div class="g" id="g2-gs"><i style="background:#d9a22b"></i></div></div></div><div id="g2-row"><button id="g2-b-camp">🏕 캠프</button><button id="g2-b-hint" style="display:none">💡 힌트</button></div>';
  var arrow = el('div'); arrow.id = 'g2-arrow'; arrow.innerHTML = '<span class="a"></span><span class="d"></span>';
  var warn = el('div'); warn.id = 'g2-warn';
  document.body.appendChild(hud); document.body.appendChild(arrow); document.body.appendChild(warn);
  var $ = function(id){ return document.getElementById(id); };

  /* ---------- 캠프 ---------- */
  function openCamp(first){
    var ov = el('div', 'gm-ov'), s = S(); s.s2 = s.s2 || {};
    if (false){
      ov.innerHTML = '<div class="gm-card"><h1>🦕 트리케라톱스의 하루</h1><p class="gm-sub">2단계 · 공룡 체험</p><div class="gm-story">이 모드는 <b>사파리에서 트리케라톱스를 사진으로 찍으면</b> 열려요. 먼저 사파리로 가서 트리케라톱스를 찾아 사진을 찍어 보세요!</div><div style="text-align:center"><button class="gm-btn gm-go" id="g2-to1">🚙 사파리로 가기</button></div></div>';
      document.body.appendChild(ov); $('g2-to1').onclick = function(){ location.href = 'world.html?sp=truck&game=1'; }; return;
    }
    var tiers = ''; Object.keys(TIERS).forEach(function(k){ var t = TIERS[k], d = s.s2[k] && s.s2[k].done; var desc = k === 'easy' ? '화살표가 늘 길을 알려 줘요. 시간이 짧아요.' : k === 'mid' ? '가까이 가면 화살표가 나타나요.' : '화살표 없이 단서만 줘요. 시간이 길어요.'; tiers += '<div class="gm-tier ' + (s.tier === k ? 'on' : '') + '" data-t="' + k + '"><b>' + t.icon + ' ' + t.label + ' <small>(' + t.grade + ')</small>' + (d ? ' ✅' : '') + '</b><span>' + desc + '</span></div>'; });
    var tl = PHASES.map(function(p, i){ return '<li>' + p.icon + ' <b>' + p.name + '</b> · ' + p.task + '</li>'; }).join('');
    ov.innerHTML = '<div class="gm-card"><h1>🦕 트리케라톱스의 하루</h1><p class="gm-sub">2단계 · 공룡 체험</p>' +
      (first ? '<div class="gm-story">이번에는 사파리 트럭에서 내려, <b>트리케라톱스가 되어 하루</b>를 살아 볼 거예요. 아침에는 식물을 먹고, 낮에는 물을 마시고, 오후에는 무리와 이동하고, 저녁에는 멀리 나타난 티라노사우루스를 조심해야 해요.<br>이 게임에서는 <b>아무도 다치지 않아요.</b> 힘을 합치면 위험은 지나가요!</div>' : '') +
      '<h2>탐험 등급</h2><div class="gm-tiers">' + tiers + '</div><h2>오늘의 하루</h2><ul class="gm-mlist">' + tl + '</ul>' +
      '<div class="gm-story" style="font-size:13px">조종: 방향키(터치는 왼쪽 화살표) · 먹기·마시기: <b>E 키를 꾹</b>(터치는 먹기 버튼 꾹) · 신호 보내기: <b>R 키</b>(터치는 울음 버튼) · 시점 돌리기: 마우스로 끌기</div>' +
      '<div class="gm-foot"><button class="gm-btn gm-go" id="g2-go">하루 시작!</button><br><button class="gm-btn gm-small" id="g2-home">🏠 본부</button><button class="gm-btn gm-small" id="g2-to1b">🚙 사파리로</button><button class="gm-btn gm-small" id="g2-dex">📖 탐험 일지</button><button class="gm-btn gm-small" id="g2-to3">🔬 관찰 조사</button><button class="gm-btn gm-small" id="g2-to4">🕵 흔적 탐정</button></div></div>';
    document.body.appendChild(ov);
    ov.querySelectorAll('.gm-tier').forEach(function(t){ t.onclick = function(){ S().tier = t.getAttribute('data-t'); G.save(); ov.remove(); openCamp(false); }; });
    $('g2-go').onclick = function(){ ov.remove(); startDay(); };
    $('g2-to1b').onclick = function(){ location.href = 'world.html?sp=truck&game=1'; };
    $('g2-dex').onclick = function(){ G.openDex(); };
    $('g2-to3').onclick = function(){ location.href = 'world.html?sp=truck&game=3'; };
    $('g2-to4').onclick = function(){ location.href = 'world.html?sp=truck&game=4'; };
    $('g2-home').onclick = function(){ location.href = 'index.html'; };
  }
  $('g2-b-camp').onclick = function(){ if (!document.querySelector('.gm-ov')) openCamp(false); };

  /* ---------- 무대: 무리, 티라노 ---------- */
  function mkActor(sp, file, x, z){ var a = W.spawn({ sp:sp, file:file, kind:'ext', view:'side', rate:0.9 }); if (!a) return null; a.x = x; a.z = z; a.dir = 1; a.flip = 1; a.cur = file; a.hidden = false; return a; }
  function setClip(a, file){ if (!a || a.cur === file) return; a.cur = file; a.v.src = file; var pr = a.v.play(); if (pr && pr.catch) pr.catch(function(){}); }
  function face(a, vx, vz){ var side = vx * wf.rx + vz * wf.rz; if (Math.abs(side) > 0.02) a.flip = side > 0 ? 1 : -1; }
  function moveTo(a, tx, tz, sp, dt){ var dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz); if (d < 0.15) return 0; var k = Math.min(1, sp * dt / d); a.x += dx * k; a.z += dz * k; face(a, dx, dz); return d; }
  function herdCenter(){ var c = { x:0, z:0 }, n = 0; run.herd.forEach(function(a){ c.x += a.x; c.z += a.z; n++; }); c.x /= n; c.z /= n; return c; }

  /* ---------- 하루 시작 ---------- */
  function startDay(){
    resetWater(); run = { phase:0, t:0, eatT:0, drinkT:0, stay:0, wp:0, food:45, water:50, safe:100, herd:[], trex:null, trexState:'', gather:null, done:false, hold:0, totalEat:0, totalDrink:0, totalStay:0, signal:false };
    var spawned = HERD_OFF.map(function(o){ return mkActor('tri', 'eat.webm', HERD0.x + o[0], HERD0.z + o[1]); }); run.herd = spawned.filter(Boolean);
    W.cam.dist = 9; hud.style.display = 'block'; enterPhase(0);
    var s = W.st; s.wx = 0; s.wz = 0; toast('🌅 좋은 아침이에요! 트리케라톱스의 하루가 시작돼요.');
  }
  function enterPhase(i){
    run.phase = i; var P = PHASES[i]; if (P.env) try { W.setEnv(P.env); } catch (e) {} run.t = 0;
    $('g2-title').textContent = P.icon + ' ' + P.name + ' · ' + (i + 1) + '/4 ' + P.task; $('g2-text').innerHTML = P.text;
    $('g2-b-hint').style.display = tier().arrow === 'always' ? 'none' : '';
    if (i === 2){ run.wp = 0; }
    if (i === 3) startDanger();
  }
  function progress(){
    var T = tier(), v = 0; if (run.phase === 0) v = run.eatT / T.eat; else if (run.phase === 1) v = run.drinkT / T.drink; else if (run.phase === 2) v = run.stay / T.herd; else v = run.signal ? 1 : 0;
    $('g2-bar').firstChild.style.width = Math.round(Math.max(0, Math.min(1, v)) * 100) + '%';
  }

  /* ---------- 위험 사건 (아무도 다치지 않아요) ---------- */
  function startDanger(){
    var T = tier(), c = herdCenter(); run.gather = { x:c.x, z:c.z };
    run.trex = mkActor('trex', 'trex_side_walk.webm', T.trexAt[0], T.trexAt[1]); run.trexState = 'come';
    var s = S(); s.dex.trex = s.dex.trex || { best:0, n:1, beh:{ seen:1 } }; G.save();
    warn.innerHTML = '⚠ 티라노사우루스가 나타났어요!<small>무리 곁으로 가서 <b>R 키</b>(울음 버튼)로 신호를 보내요</small>'; warn.style.display = 'block'; setTimeout(function(){ warn.style.display = 'none'; }, 5200);
    try { var au = new Audio('roar_trex.mp3'); au.volume = 0.4; au.play().catch(function(){}); } catch (e) {}
  }

  /* ---------- 카드와 마무리 ---------- */
  function showCard(i, next){
    var C = CARDS[i], ov = el('div', 'gm-ov'); ov.innerHTML = '<div class="gm-card" style="max-width:min(560px,94vw)"><h2>📘 알아보기 · ' + C.t + '</h2><p><span class="gm-ok">✅ 확인된 것</span><br>' + C.fact + '</p><p><span class="gm-gs">❓ 추정이거나 아직 모르는 것</span><br>' + C.guess + '</p><div style="text-align:right"><button class="gm-btn gm-go" id="g2-next">' + (i < 3 ? '계속' : '하루 마무리') + '</button></div></div>';
    document.body.appendChild(ov); $('g2-next').onclick = function(){ ov.remove(); if (next) next(); };
  }
  function finishPhase(){ var i = run.phase; showCard(i, i < 3 ? function(){ enterPhase(i + 1); } : endDay); }
  function endDay(){
    try { W.setEnv('night'); } catch (e) {}
    var s = S(); s.s2 = s.s2 || {}; s.s2[s.tier] = { done:true, stars:3 }; G.save(); run.done = true; hud.style.display = 'none'; arrow.style.display = 'none';
    var ov = el('div', 'gm-ov'); ov.innerHTML = '<div class="gm-card" style="text-align:center;max-width:min(600px,94vw)"><h1>🌙 오늘 하루도 무사히!</h1><p class="gm-sub">트리케라톱스의 하루 일기</p><p style="font-size:42px;margin:4px 0;color:#f0a81a">★★★</p>' +
      '<div class="gm-story" style="text-align:left;line-height:1.7">🌿 식물을 먹은 시간 <b>' + Math.round(run.totalEat) + '초</b><br>💧 물을 마신 시간 <b>' + Math.round(run.totalDrink) + '초</b><br>👥 무리와 함께한 시간 <b>' + Math.round(run.totalStay) + '초</b><br>🛡 위험 신호 보내기 <b>성공!</b><br>🦖 탐험 일지에 <b>티라노사우루스</b>가 새로 등록됐어요.</div>' +
      '<button class="gm-btn gm-go" id="g2-again">다시 하기</button><br><button class="gm-btn gm-small" id="g2-safari">🚙 사파리로 돌아가기</button><button class="gm-btn gm-small" id="g2-dex2">📖 탐험 일지</button></div>';
    document.body.appendChild(ov);
    $('g2-again').onclick = function(){ ov.remove(); cleanup(); try { W.setEnv('day'); } catch (e) {} openCamp(false); };
    $('g2-safari').onclick = function(){ try { W.setEnv('day'); } catch (e) {} location.href = 'world.html?sp=truck&game=1'; };
    $('g2-dex2').onclick = function(){ G.openDex(); };
  }
  function cleanup(){ resetWater(); if (!run) return; run.herd.forEach(function(a){ a.hidden = true; }); if (run.trex) run.trex.hidden = true; PLANTS_RESET(); run = null; hud.style.display = 'none'; arrow.style.display = 'none'; }
  function PLANTS_RESET(){ try { W.plants.list.forEach(function(p){ p.mul = null; }); } catch (e) {} }

  /* ---------- 화살표와 힌트 ---------- */
  function nearestPlant(px, pz, maxd){ var best = null, bd = maxd || 1e9; W.plants.list.forEach(function(p){ if (p.mul != null && p.mul <= 0.25) return; var d = Math.hypot(p.x - px, p.z - pz); if (d < bd){ bd = d; best = p; } }); return best ? { p:best, d:bd } : null; }
  function nearestPud(px, pz){ var best = null, bd = 1e9; PUDDLES.forEach(function(q){ var d = Math.hypot(q.x - px, q.z - pz); if (d < bd){ bd = d; best = q; } }); return { q:best, d:bd }; }
  function targetPoint(){
    var s = W.st, ph = run.phase;
    if (ph === 0){ var n = nearestPlant(s.wx, s.wz); return n ? { x:n.p.x, z:n.p.z } : null; }
    if (ph === 1){ var q = nearestPud(s.wx, s.wz).q; return { x:q.x, z:q.z }; }
    var c = ph === 3 && run.gather ? run.gather : herdCenter(); return { x:c.x, z:c.z };
  }
  function dirWords(t){
    var s = W.st, vx = t.x - s.wx, vz = t.z - s.wz, f = vx * wf.fx + vz * wf.fz, r = vx * wf.rx + vz * wf.rz, d = Math.hypot(vx, vz), ang = Math.atan2(r, f) * 180 / Math.PI;
    var w = Math.abs(ang) < 25 ? '앞쪽' : Math.abs(ang) > 155 ? '뒤쪽' : ang > 0 ? (Math.abs(ang) < 70 ? '오른쪽 앞' : Math.abs(ang) < 115 ? '오른쪽' : '오른쪽 뒤') : (Math.abs(ang) < 70 ? '왼쪽 앞' : Math.abs(ang) < 115 ? '왼쪽' : '왼쪽 뒤');
    return { ang:ang, dist:d, words:w + (d < 15 ? ' 가까운 곳' : d < 40 ? ' 조금 먼 곳' : ' 먼 곳') };
  }
  function updateArrow(){
    if (!run || run.done){ arrow.style.display = 'none'; return; }
    var T = tier(), t = targetPoint(); if (!t){ arrow.style.display = 'none'; return; }
    var info = dirWords(t), show = T.arrow === 'always' || (T.arrow === 'near' && info.dist < T.near) || performance.now() < hintUntil;
    if (run.phase === 2 && info.dist < 8) show = false;
    if (!show){ arrow.style.display = 'none'; return; }
    arrow.style.display = 'block'; arrow.firstChild.style.transform = 'rotate(' + info.ang.toFixed(0) + 'deg)'; arrow.lastChild.textContent = Math.round(info.dist) + ' m';
  }
  $('g2-b-hint').onclick = function(){ if (!run) return; var t = targetPoint(); if (!t) return; hintUntil = performance.now() + 7000; toast('💡 힌트: ' + dirWords(t).words + '에 있어요. 화살표가 잠깐 나타나요.'); updateArrow(); };

  /* ---------- 물웅덩이: 바닥 위의 3D 물체 (가장자리는 울퉁불퉁, 마시면 줄어들고 물결이 퍼져요) ---------- */
  var THREE_ = window.THREE, scene3 = W.scene(), RIP = [], rippleT = 0, walkRipT = 0, puddleMeshes = [];
  function lcg(seed){ var v = seed; return function(){ v = (v * 16807) % 2147483647; return v / 2147483647; }; }
  function puddleTexture(seed){
    var R = lcg(seed), ph = [R() * 6.28, R() * 6.28, R() * 6.28, R() * 6.28], c = document.createElement('canvas'); c.width = c.height = 512;
    var g = c.getContext('2d'), img = g.createImageData(512, 512), d = img.data, x, y;
    for (y = 0; y < 512; y++) for (x = 0; x < 512; x++){
      var dx = (x - 255.5) / 256, dy = (y - 255.5) / 256, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
      var rr = 0.60 + 0.075 * Math.sin(2 * th + ph[0]) + 0.05 * Math.sin(3 * th + ph[1]) + 0.035 * Math.sin(5 * th + ph[2]) + 0.02 * Math.sin(9 * th + ph[3]);          // 울퉁불퉁한 가장자리
      var water = Math.max(0, Math.min(1, (rr - r) / 0.05)), mud = Math.max(0, Math.min(1, (rr + 0.13 - r) / 0.13)) * (1 - water);                                    // 물 / 젖은 흙 테두리
      var depth = Math.max(0, Math.min(1, (rr - r) / rr)), refl = 0.5 + 0.5 * Math.sin(x * 0.045 + Math.sin(y * 0.031) * 2.2), nz = (Math.random() - 0.5) * 5, i = (y * 512 + x) * 4;
      var wr = 74 + depth * 78 + refl * 12 + nz, wg = 112 + depth * 70 + refl * 11 + nz, wb = 130 + depth * 64 + refl * 9 + nz;                                              // 가장자리는 어둡고 가운데는 하늘빛
      var mr = 84 + nz, mg = 76 + nz, mb = 66 + nz;
      d[i] = mr * (1 - water) + wr * water; d[i + 1] = mg * (1 - water) + wg * water; d[i + 2] = mb * (1 - water) + wb * water; d[i + 3] = Math.max(water * 0.92, mud * 0.55) * 255;
    }
    g.putImageData(img, 0, 0); var t = new THREE_.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  function ringTexture(){
    var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'), img = g.createImageData(256, 256), d = img.data, x, y;
    for (y = 0; y < 256; y++) for (x = 0; x < 256; x++){ var r = Math.hypot(x - 127.5, y - 127.5) / 128, a = Math.exp(-Math.pow((r - 0.78) / 0.07, 2)) * (r < 1 ? 1 : 0), i = (y * 256 + x) * 4; d[i] = 226; d[i + 1] = 240; d[i + 2] = 248; d[i + 3] = a * 235; }
    g.putImageData(img, 0, 0); return new THREE_.CanvasTexture(c);
  }
  function waterMat(tex){
    return new THREE_.ShaderMaterial({ transparent:true, depthWrite:false, side:THREE_.DoubleSide, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4,
      uniforms:{ map:{ value:tex }, uOp:{ value:1 }, uTint:W.ENVU.tint, uBright:W.ENVU.bright, uSat:W.ENVU.sat },
      vertexShader:'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader:'uniform sampler2D map; uniform float uOp; uniform vec3 uTint; uniform float uBright; uniform float uSat; varying vec2 vUv;\nvec3 grade(vec3 c){ c *= uBright; float g = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(g), c, uSat); return c * uTint; }\nvoid main(){ vec4 t = texture2D(map, vUv); gl_FragColor = vec4(grade(t.rgb), t.a * uOp); }' });
  }
  (function buildWater(){
    if (!THREE_ || !scene3) return;
    var geo = new THREE_.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    PUDDLES.forEach(function(q, i){
      q.level = 1; q.drunk = 0; q.sx = 1 + 0.16 * Math.sin(i * 2.3 + 1); q.sz = 1 - 0.13 * Math.cos(i * 1.7);
      var m = new THREE_.Mesh(geo, waterMat(puddleTexture(917 + i * 131))); m.renderOrder = 4; m.position.set(q.x, 0.03, q.z); m.visible = false; scene3.add(m); q.mesh = m; puddleMeshes.push(m);
    });
    var rt = ringTexture(); for (var k = 0; k < 10; k++){ var rm = new THREE_.Mesh(geo, waterMat(rt)); rm.renderOrder = 5; rm.position.y = 0.05; rm.visible = false; scene3.add(rm); RIP.push({ mesh:rm, age:0, life:1.7, size:1, active:false }); }
  })();
  function effR(q){ return q.R * (0.6 + 0.4 * q.level); }
  function ripple(x, z, size, delay){
    for (var i = 0; i < RIP.length; i++){ var r = RIP[i]; if (!r.active){ r.active = true; r.age = -(delay || 0); r.size = size; r.life = 1.7; r.mesh.position.x = x; r.mesh.position.z = z; r.mesh.visible = false; return; } }
  }
  function resetWater(){ PUDDLES.forEach(function(q){ q.level = 1; q.drunk = 0; }); }
  function updateWater(dt, tt){
    PUDDLES.forEach(function(q){
      if (!q.mesh) return; q.mesh.visible = !!run;
      var base = q.R * 2 / 0.6 * (0.6 + 0.4 * q.level);       // 물이 줄면 웅덩이도 조금씩 작아져요
      q.mesh.scale.set(base * q.sx, 1, base * q.sz); q.mesh.material.uniforms.uOp.value = (0.8 + 0.2 * q.level) * (run && run.phase === 1 ? 0.94 + 0.06 * Math.sin(tt * 2.2) : 1);
    });
    RIP.forEach(function(r){
      if (!r.active) return; r.age += dt; if (r.age < 0) return; var t = r.age / r.life; if (t >= 1){ r.active = false; r.mesh.visible = false; return; }
      var e = 1 - Math.pow(1 - t, 2.2), sc = 0.35 + r.size * 2.4 * e; r.mesh.visible = true; r.mesh.scale.set(sc, 1, sc); r.mesh.material.uniforms.uOp.value = 0.8 * Math.pow(1 - t, 1.3);
    });
  }

  /* ---------- 매 프레임 ---------- */
  window.__gameFrame = function(dt, Wd, Hd, fx, fz, rx, rz){
    wf.W = Wd; wf.H = Hd; wf.fx = fx; wf.fz = fz; wf.rx = rx; wf.rz = rz; dt = Math.min(dt * (window.__g2speed || 1), window.__g2dtmax || 0.1);
    rippleT += dt; updateWater(dt, performance.now() / 1000); if (!run || run.done) return; var T = tier(), s = W.st, act = s.action, ph = run.phase, mod = paused(), i;
    acc += dt; if (acc > 0.15){ acc = 0; updateArrow(); }
    // 무리 움직임 (카드가 떠 있어도 부드럽게)
    var hc = herdCenter();
    if (ph < 2 || ph === 4){ run.herd.forEach(function(a, k){ moveTo(a, HERD0.x + HERD_OFF[k][0], HERD0.z + HERD_OFF[k][1], 1.2, dt); setClip(a, 'eat.webm'); }); }
    else if (ph === 2){
      var dp = Math.hypot(s.wx - hc.x, s.wz - hc.z), wp = PATH[Math.min(run.wp, PATH.length - 1)];
      if (dp > 18 || run.wp >= PATH.length - 1){ run.herd.forEach(function(a){ setClip(a, 'eat.webm'); }); }
      else if (!mod){ var cd = Math.hypot(wp.x - hc.x, wp.z - hc.z); if (cd < 1.5 && run.wp < PATH.length - 1) run.wp++; run.herd.forEach(function(a, k){ var d = moveTo(a, wp.x + HERD_OFF[k][0], wp.z + HERD_OFF[k][1], 1.3, dt); setClip(a, d > 0.4 ? 'walk.webm' : 'eat.webm'); }); }
    } else if (ph === 3){
      var g = run.gather; run.herd.forEach(function(a, k){ var ang = k / run.herd.length * Math.PI * 2, d = moveTo(a, g.x + Math.cos(ang) * 2.4, g.z + Math.sin(ang) * 2.4, 2.2, dt); setClip(a, d > 0.4 ? 'walk.webm' : 'idle.webm'); });
    }
    if (mod) return;
    run.t += dt;
    // 배고픔·목마름은 아주 천천히 줄어요 (바닥이어도 벌은 없어요)
    run.food = Math.max(0, run.food - T.decay * dt); run.water = Math.max(0, run.water - T.decay * 1.2 * dt);
    var eating = act === 'eat';
    if (ph === 0 && eating){ var n = nearestPlant(s.wx, s.wz, 3.8); if (n){ run.eatT += dt; run.totalEat += dt; run.food = Math.min(100, run.food + 9 * dt); n.p.mul = Math.max(0, (n.p.mul == null ? 1 : n.p.mul) - 0.09 * dt); if (n.p.mul < 0.25) n.p.mul = 0; } }
    if (ph === 1 && eating){
      var pd = nearestPud(s.wx, s.wz), er = effR(pd.q);
      if (pd.d < er + 2.4){
        run.drinkT += dt; run.totalDrink += dt; run.water = Math.min(100, run.water + 12 * dt); pd.q.drunk += dt; pd.q.level = Math.max(0.25, 1 - pd.q.drunk / (T.drink * 1.3));          // 마신 만큼 웅덩이가 줄어요
        rippleT2 += dt; if (rippleT2 > 0.42){ rippleT2 = 0; var cx = s.wx, cz = s.wz, dd = Math.hypot(cx - pd.q.x, cz - pd.q.z); if (dd > er * 0.85){ cx = pd.q.x + (cx - pd.q.x) / dd * er * 0.85; cz = pd.q.z + (cz - pd.q.z) / dd * er * 0.85; } cx += (Math.random() - 0.5) * 0.5; cz += (Math.random() - 0.5) * 0.5; ripple(cx, cz, 0.55, 0); ripple(cx, cz, 0.85, 0.2); }
      }
    } else rippleT2 = 0.3;
    if (ph <= 1 && (act === 'walk' || act === 'rev' || act === 'fast')){ var pw = nearestPud(s.wx, s.wz); if (pw.d < effR(pw.q) * 0.9){ walkRipT += dt; if (walkRipT > 0.5){ walkRipT = 0; ripple(s.wx, s.wz, 0.4, 0); } } }
    if (ph >= 2){ var dd = Math.hypot(s.wx - hc.x, s.wz - hc.z); if (ph === 2 && dd < 12){ run.stay += dt; run.totalStay += dt; } }
    // 안전 표시
    if (ph === 3 && run.trex){ var td = Math.hypot(run.trex.x - hc.x, run.trex.z - hc.z), near = Math.hypot(s.wx - hc.x, s.wz - hc.z) < T.near2 + 4; run.safe = near ? 100 : Math.max(30, Math.min(100, (td - 18) * 2.2)); } else run.safe = 100;
    // 티라노: 다가오다가 멈춰요 → 신호를 받으면 물러나요
    if (ph === 3 && run.trex){
      var tr = run.trex;
      if (run.trexState === 'come'){ var dl = Math.hypot(hc.x - tr.x, hc.z - tr.z); if (dl > 32){ moveTo(tr, hc.x, hc.z, 2.4, dt); setClip(tr, 'trex_side_walk.webm'); } else { run.trexState = 'wait'; } }
      else if (run.trexState === 'wait'){ var a2 = run.t * 0.25; moveTo(tr, hc.x + Math.cos(a2) * 32, hc.z + Math.sin(a2) * 32, 0.9, dt); }
      else if (run.trexState === 'leave'){ var ax = tr.x - hc.x, az = tr.z - hc.z, ln = Math.hypot(ax, az) || 1; tr.x += ax / ln * 3 * dt; tr.z += az / ln * 3 * dt; face(tr, ax, az); run.hold += dt; if (run.hold > 6){ tr.hidden = true; run.trexState = 'gone'; } }
    }
    // 울음 신호 (키보드와 터치 버튼 모두 '울음' 동작으로 알아봐요)
    if (act === 'roar' && lastAct !== 'roar' && ph === 3 && !run.signal && run.trexState !== 'leave'){
      var dn = Math.hypot(s.wx - hc.x, s.wz - hc.z);
      if (dn <= T.near2 + 4){ run.signal = true; run.trexState = 'leave'; run.hold = 0; toast('🛡 무리가 모여 함께 신호를 보내자 티라노사우루스가 물러나요!'); setTimeout(function(){ if (run && !run.done) finishPhase(); }, 3200); }
      else toast('무리 곁으로 더 가까이 가서 신호를 보내요!');
    }
    lastAct = act;
    // 일과 완료
    if (ph === 0 && run.eatT >= T.eat){ run.eatT = T.eat; progress(); finishPhase(); }
    else if (ph === 1 && run.drinkT >= T.drink){ run.drinkT = T.drink; progress(); finishPhase(); }
    else if (ph === 2 && run.stay >= T.herd){ run.stay = T.herd; progress(); finishPhase(); }
    progress();
    $('g2-gf').firstChild.style.width = Math.round(run.food) + '%'; $('g2-gw').firstChild.style.width = Math.round(run.water) + '%'; $('g2-gs').firstChild.style.width = Math.round(run.safe) + '%';
    $('g2-gf').className = 'g' + (run.food < 25 ? ' low' : ''); $('g2-gw').className = 'g' + (run.water < 25 ? ' low' : ''); $('g2-gs').className = 'g' + (run.safe < 55 ? ' low' : '');
  };
  window.__game2 = { ripples:function(){ return RIP.filter(function(r){ return r.active && r.age >= 0; }).length; }, start:startDay, camp:openCamp, run:function(){ return run; }, PHASES:PHASES, TIER:TIER, PUDDLES:PUDDLES, enter:enterPhase };
  var firstTime = !S().seenIntro2; S().seenIntro2 = true; G.save(); openCamp(firstTime);
})();
