/* 백악기 사파리 탐험대 — 1단계: 관찰 탐험 (베이스캠프 · 미션 3개 · 사진 점수 · 탐험 일지) */
(function(){
  'use strict';
  var SAVE_KEY = 'dinoGame1', MODE = parseInt((location.search.match(/[?&]game=(\d)/) || [])[1], 10) || 1;
  var BW = { tri:[590,284], edmo:[460,174], anky:[466,172], ptero:[324,186], boreal:[409,91], basil:[320,171], apalone:[427,137], frog:[246,170], didel:[414,158], alpha:[421,144], menis:[401,164], cimol:[409,121] };   // 클립 속 몸의 너비·높이(px)
  var CLS = { tri:'big', edmo:'big', anky:'big', ptero:'fly', frog:'tiny', cimol:'tiny', alpha:'tiny' };                                      // 나머지는 small
  var SIZE = { big:{ min:0.12, ideal:[0.20, 0.60], max:0.90 }, fly:{ min:0.035, ideal:[0.06, 0.35], max:0.6 }, small:{ min:0.03, ideal:[0.05, 0.45], max:0.8 }, tiny:{ min:0.02, ideal:[0.035, 0.45], max:0.8 } };   // 화면 높이에 대한 동물 키 비율
  var TOUCHY = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || /[?&]touch=1/.test(location.search);
  var VF = TOUCHY ? { w:0.56, h:0.62 } : { w:0.66, h:0.66 };
  var photo = false, zoom = 2.2, BASE_FOV = 45, pkeys = {};                                                                       // 사진틀(화면 가운데) 크기
  var DINOS = ['tri', 'anky', 'edmo'], SMALL = ['boreal', 'basil', 'apalone', 'frog', 'didel', 'alpha', 'menis', 'cimol'], WATER = ['boreal', 'basil', 'apalone', 'frog'];
  var ORDER = ['tri', 'anky', 'edmo', 'ptero', 'boreal', 'basil', 'apalone', 'frog', 'didel', 'alpha', 'menis', 'cimol', 'trex'];
  var INFO = {
    tri:   { name:'트리케라톱스', group:'공룡 · 초식', size:'길이 약 8~9 m', diet:'낮은 식물 (고사리·소철 같은 식물을 먹었다고 봐요)', feat:'코 위에 뿔 1개, 눈 위에 뿔 2개, 목을 덮는 넓은 프릴', fact:'뿔과 프릴은 화석 두개골로 확인돼요. 헬크릭 지층에서 아주 많이 발견돼요.', guess:'피부 색과 무늬, 울음소리는 알 수 없어요. 이 게임의 모습은 상상이에요.', hint:'고사리 덤불 사이에서 식물을 먹고 있어요. 왼쪽 앞을 살펴보세요.' },
    anky:  { name:'안킬로사우루스', group:'공룡 · 초식', size:'길이 약 6~8 m', diet:'낮은 식물 (고사리·소철 같은 식물을 먹었다고 봐요)', feat:'등을 덮은 뼈 갑옷(골판)과 꼬리 끝의 곤봉', fact:'꼬리 곤봉과 골판은 화석으로 확인돼요.', guess:'곤봉을 휘둘러 방어했을 거라고 추정해요. 색과 소리는 추정이에요.', hint:'오른쪽 멀리, 고사리 덤불 사이에서 식물을 먹고 있어요.' },
    edmo:  { name:'에드몬토사우루스', group:'공룡 · 초식', size:'길이 약 9~12 m', diet:'식물(잎과 가지)', feat:'오리처럼 넓은 부리, 입안 가득한 이빨', fact:'피부 무늬가 남아 있는 화석이 발견되었어요.', guess:'무리 지어 살았는지, 어떤 소리를 냈는지는 추정이에요.', hint:'멀리서 느릿느릿 걸어 다녀요. 앞쪽 먼 곳을 살펴보세요.' },
    ptero: { name:'익룡 (헬크릭 아즈다르키드)', group:'익룡', size:'크기는 추정 (화석이 부서져 있어요)', diet:'작은 동물(추정)', feat:'긴 목, 긴 부리, 가죽 같은 날개막', fact:'헬크릭 지층에서 이 무리의 화석 조각이 발견돼요.', guess:'정확한 종류와 먹이, 울음소리는 추정이에요.', hint:'하늘 높이 날아서 지나가요. 하늘을 올려다보세요.' },
    boreal:{ name:'보레알로수쿠스', group:'물가 동물 · 악어 친척', size:'길이 약 3~4 m (추정)', diet:'물고기와 작은 동물(추정)', feat:'긴 주둥이, 등을 덮은 단단한 비늘', fact:'헬크릭 지층에서 악어 무리의 화석이 발견돼요.', guess:'정확한 색과 행동은 추정이에요.', hint:'출발점 오른쪽 가까운 곳, 땅 위를 기어 다녀요.' },
    basil: { name:'바실레미스', group:'물가 동물 · 거북', size:'등딱지 수십 cm~1 m (추정)', diet:'식물(추정)', feat:'두껍고 울퉁불퉁한 등딱지', fact:'등딱지 화석이 헬크릭 지층에서 발견돼요.', guess:'색과 먹이는 추정이에요.', hint:'출발점 왼쪽 가까운 곳에서 천천히 걸어요.' },
    apalone:{ name:'자라 무리', group:'물가 동물 · 거북', size:'등딱지 수십 cm (추정)', diet:'물고기와 곤충(추정)', feat:'가죽 같은 부드러운 등딱지, 긴 목과 뾰족한 코', fact:'자라 무리의 화석이 헬크릭 지층에서 발견돼요.', guess:'정확한 종과 색은 추정이에요.', hint:'왼쪽 멀리, 물가에서 걷고 있어요.' },
    frog:  { name:'개구리 무리', group:'물가 동물 · 양서류', size:'몸길이 수 cm (추정)', diet:'곤충(추정)', feat:'튼튼한 뒷다리와 넓은 입', fact:'작은 개구리 화석이 발견돼요.', guess:'색과 울음소리는 추정이에요.', hint:'출발점 가까이에서 가만히 앉아 있어요. 아주 작아요!' },
    didel: { name:'디델포돈', group:'작은 포유류 · 유대류 친척', size:'몸길이 수십 cm (추정)', diet:'단단한 먹이도 깨 먹었을 것으로 추정(이빨 모양)', feat:'튼튼한 턱과 크고 날카로운 이빨', fact:'턱뼈와 이빨 화석이 발견돼요.', guess:'털 색과 생김새는 상상이에요.', hint:'오른쪽 멀리에서 걸어 다녀요.' },
    alpha: { name:'알파돈', group:'작은 포유류 · 유대류 친척', size:'쥐~다람쥐보다 큰 정도 (추정)', diet:'곤충과 과일(추정)', feat:'뾰족한 주둥이와 긴 꼬리', fact:'작은 턱과 이빨 화석이 발견돼요.', guess:'털 색과 생김새는 상상이에요.', hint:'왼쪽 앞 먼 곳에서 걸어 다녀요.' },
    menis: { name:'메니스코에수스', group:'작은 포유류 · 다구치류', size:'쥐~다람쥐 정도 (추정)', diet:'식물과 곤충(추정)', feat:'큰 앞니와 넓은 어금니', fact:'이빨 화석이 아주 많이 발견돼요.', guess:'털 색과 생김새는 상상이에요.', hint:'오른쪽 앞 먼 곳에서 걸어 다녀요.' },
    trex:  { name:'티라노사우루스', group:'공룡 · 육식', size:'길이 약 12 m까지 (추정)', diet:'다른 동물의 고기', feat:'튼튼한 턱과 큰 이빨, 아주 작은 두 팔', fact:'헬크릭 지층에서 발견되는 가장 유명한 육식 공룡이에요. 트리케라톱스와 같은 시대, 같은 지역에 살았어요.', guess:'색깔, 깃털이 있었는지, 울음소리는 추정이에요. 이 게임의 소리는 상상이에요.', hint:'공룡 체험 모드의 저녁에 멀리서 나타나요. 트리케라톱스가 되어 만나 보세요!' },
    cimol: { name:'키몰레스테스', group:'작은 포유류', size:'쥐보다 작은 정도 (추정)', diet:'곤충(추정)', feat:'뾰족한 주둥이', fact:'턱과 이빨 화석이 발견돼요.', guess:'털 색과 생김새는 상상이에요.', hint:'출발점 오른쪽 아주 가까운 곳에서 빠르게 걸어요.' }
  };
  var TIERS = {
    easy: { label:'초급', grade:'4학년', icon:'🌱', desc:'힌트가 많아요. 방향 화살표가 늘 보여요.' },
    mid:  { label:'중급', grade:'5학년', icon:'🌿', desc:'가까이 가면 화살표가 나타나요. 별 2개를 노려 보세요.' },
    hard: { label:'고급', grade:'6학년', icon:'🌳', desc:'단서만 줘요. 추리해서 찾아보세요.' }
  };
  var MISSIONS = {
    easy: [
      { title:'뿔이 세 개인 공룡 찾기', text:'뿔이 세 개 달린 공룡을 찾아 사진을 찍어 보세요.', targets:['tri'], need:1, stars:1, hint:'always' },
      { title:'먹는 모습 찍기', text:'고사리 같은 식물을 먹고 있는 공룡의 사진을 찍어 보세요.', targets:DINOS, behavior:'eat', need:1, stars:1, hint:'always' },
      { title:'작은 동물 찾기', text:'작은 동물 2종류의 사진을 찍어 보세요.', targets:SMALL, need:2, distinct:true, stars:1, hint:'always' }
    ],
    mid: [
      { title:'덩치 큰 초식 공룡', text:'덩치가 큰 초식 공룡을 찾아 사진을 찍어 보세요. (별 2개 이상)', targets:DINOS, need:1, stars:2, hint:'near' },
      { title:'먹는 모습 찍기', text:'식물을 먹는 모습을 사진으로 남겨 보세요. (별 2개 이상)', targets:DINOS, behavior:'eat', need:1, stars:2, hint:'near' },
      { title:'작은 동물 찾기', text:'작은 동물 3종류의 사진을 찍어 보세요. (별 2개 이상)', targets:SMALL, need:3, distinct:true, stars:2, hint:'near' }
    ],
    hard: [
      { title:'수수께끼 공룡', text:'단서: 등에는 뼈 갑옷, 꼬리 끝에는 곤봉! 이 공룡을 찾아 사진을 찍어 보세요. (별 2개 이상)', targets:['anky'], need:1, stars:2, hint:'none' },
      { title:'먹는 모습 두 종류', text:'서로 다른 공룡 2종이 식물을 먹는 모습을 찍어 보세요. (별 2개 이상)', targets:DINOS, behavior:'eat', need:2, distinct:true, stars:2, hint:'none' },
      { title:'물가의 작은 동물', text:'물가에 사는 작은 동물 2종류를 찾아 사진을 찍어 보세요. (악어 친척, 거북, 자라, 개구리 중) (별 2개 이상)', targets:WATER, need:2, distinct:true, stars:2, hint:'none' }
    ]
  };

  /* ---------- 저장 ---------- */
  var S = load();
  function blank(){ return { tier:'easy', mi:0, prog:{}, dex:{}, done:[], stars:0, seenIntro:false }; }
  function load(){ try { var o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (o && o.dex) return o; } catch (e) {} return blank(); }
  function save(){ try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- 화면 ---------- */
  var css = document.createElement('style'); css.textContent = [
    '.gm-ov{position:fixed;inset:0;z-index:400;display:flex;align-items:center;justify-content:center;background:rgba(22,30,24,.72);font-family:system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#2b2a1f}',
    '.gm-card{background:#fbf6e6;border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.45);padding:22px 26px;max-width:min(860px,94vw);max-height:92vh;overflow:auto;border:3px solid #c9a24d}',
    '.gm-card h1{margin:0 0 4px;font-size:26px;color:#5a3d12}.gm-card h2{margin:0 0 8px;font-size:20px;color:#5a3d12}.gm-sub{color:#7a6a45;margin:0 0 14px;font-size:14px}',
    '.gm-btn{font:inherit;font-weight:700;border:0;border-radius:12px;padding:11px 18px;cursor:pointer;background:#e6d9ae;color:#4a3710;margin:4px}.gm-btn:hover{filter:brightness(1.05)}.gm-go{background:#4f8a3c;color:#fff;font-size:18px;padding:13px 28px}.gm-small{padding:7px 12px;font-size:13px}.gm-foot{position:sticky;bottom:-22px;background:linear-gradient(#fbf6e600,#fbf6e6 22%);padding:10px 0 2px;text-align:center}',
    '.gm-tiers{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}.gm-tier{flex:1 1 200px;border:3px solid #d8c88f;border-radius:14px;padding:10px 12px;background:#fffdf3;cursor:pointer;text-align:left}.gm-tier.on{border-color:#4f8a3c;background:#eaf5df}.gm-tier b{font-size:17px}.gm-tier span{display:block;font-size:12.5px;color:#6b5d3a;margin-top:3px}',
    '.gm-story{background:#f1e7c4;border-radius:12px;padding:10px 14px;margin:8px 0;font-size:14.5px;line-height:1.55}',
    '.gm-mlist{margin:6px 0 0;padding:0;list-style:none;font-size:14px}.gm-mlist li{padding:3px 0}',
    '#gm-hud{position:fixed;left:10px;top:44px;z-index:300;width:min(330px,60vw);font-family:system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;pointer-events:none}',
    '#gm-mission{background:rgba(251,246,230,.94);border:2px solid #c9a24d;border-radius:12px;padding:8px 11px;box-shadow:0 3px 10px rgba(0,0,0,.3);color:#2b2a1f;font-size:13.5px;line-height:1.4}',
    '#gm-mission b{color:#5a3d12;font-size:14.5px}#gm-mission .gm-prog{margin-top:4px;font-weight:700;color:#3d7a2c}',
    '#gm-row{display:flex;gap:5px;margin-top:5px;pointer-events:auto;flex-wrap:wrap}#gm-row button{font:inherit;font-weight:700;font-size:12.5px;border:2px solid #c9a24d;background:rgba(251,246,230,.96);color:#4a3710;border-radius:16px;padding:3px 10px;cursor:pointer}',
    '#gm-arrow{position:fixed;left:50%;top:48px;transform:translateX(-50%);z-index:300;width:64px;text-align:center;pointer-events:none;display:none;font-family:system-ui,sans-serif}',
    '#gm-arrow .a{display:block;margin:0 auto;width:0;height:0;border-left:15px solid transparent;border-right:15px solid transparent;border-bottom:34px solid #ffcf3d;filter:drop-shadow(0 1px 3px rgba(0,0,0,.7));transition:transform .15s}',
    '#gm-arrow .d{display:block;margin-top:2px;font-size:12px;font-weight:700;color:#fff;text-shadow:0 1px 3px #000}',
    '#gm-vf{position:fixed;z-index:250;pointer-events:none;border:0;display:none;box-shadow:0 0 0 4000px rgba(10,14,10,.30)}body.gm-photo #gm-vf{display:block}body.gm-photo #dino{visibility:hidden !important}body.gm-photo #tpad,body.gm-photo #tact{display:none !important}',
    '#gm-exit{position:fixed;left:16px;bottom:16px;z-index:330;display:none;font:inherit;font-weight:700;border:3px solid #fff;background:rgba(40,36,24,.88);color:#fff;border-radius:22px;padding:8px 16px;font-size:15px;cursor:pointer}body.gm-photo #gm-exit{display:block}',
    '#gm-zoom{position:fixed;right:14px;top:50%;transform:translateY(-50%);z-index:330;display:none;flex-direction:column;gap:8px;align-items:center;font-family:system-ui,sans-serif;color:#fff;font-weight:700;text-shadow:0 1px 3px #000}body.gm-photo #gm-zoom{display:flex}#gm-zoom button{width:46px;height:46px;border-radius:50%;border:3px solid #fff;background:rgba(40,36,24,.88);color:#fff;font-size:24px;line-height:1;cursor:pointer}',
    '#gm-pb{position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:330;display:none;background:rgba(40,36,24,.88);color:#fff;border-radius:16px;padding:5px 14px;font:13px system-ui,"Malgun Gothic",sans-serif;white-space:nowrap}body.gm-photo #gm-pb{display:block}',
    '#gm-vf i{position:absolute;width:26px;height:26px;border:3px solid rgba(255,255,255,.85);filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}',
    '#gm-vf i:nth-child(1){left:0;top:0;border-right:0;border-bottom:0}#gm-vf i:nth-child(2){right:0;top:0;border-left:0;border-bottom:0}#gm-vf i:nth-child(3){left:0;bottom:0;border-right:0;border-top:0}#gm-vf i:nth-child(4){right:0;bottom:0;border-left:0;border-top:0}',
    '#gm-vf u{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border:0;text-decoration:none}#gm-vf u:before,#gm-vf u:after{content:"";position:absolute;background:rgba(255,255,255,.7)}#gm-vf u:before{left:8px;top:0;width:2px;height:18px}#gm-vf u:after{top:8px;left:0;height:2px;width:18px}',
    '#gm-snap{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:320;width:74px;height:74px;border-radius:50%;border:5px solid #fff;background:#d94b3a;color:#fff;font-size:30px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.5)}#gm-snap:active{transform:translateX(-50%) scale(.94)}',
    '#gm-flash{position:fixed;inset:0;background:#fff;z-index:420;opacity:0;pointer-events:none}',
    '#gm-result{position:fixed;left:50%;top:9%;transform:translateX(-50%);z-index:410;display:none;width:min(400px,92vw);font-family:system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}',
    '#gm-result .gm-card{padding:14px 18px;text-align:center}#gm-result .stars{font-size:34px;letter-spacing:4px;color:#f0a81a}#gm-result .stars s{color:#cdbf94;text-decoration:none}#gm-result p{margin:5px 0;font-size:14.5px;line-height:1.45}',
    '#gm-result img{height:64px;vertical-align:middle;margin-right:8px}.gm-new{display:inline-block;background:#4f8a3c;color:#fff;border-radius:10px;padding:2px 9px;font-size:13px;font-weight:700;margin-left:6px}',
    '.gm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin:10px 0}.gm-dc{background:#fffdf3;border:3px solid #d8c88f;border-radius:12px;padding:8px;text-align:center;cursor:pointer}.gm-dc.got{border-color:#4f8a3c}.gm-dc .pic{height:70px;display:flex;align-items:center;justify-content:center}.gm-dc img{max-width:100%;max-height:70px}.gm-dc.lock img{filter:brightness(0) opacity(.55)}.gm-dc b{display:block;font-size:13.5px;margin-top:4px}.gm-dc .st{color:#f0a81a;font-size:15px}.gm-dc .st s{color:#cdbf94;text-decoration:none}',
    '.gm-meter{height:14px;border-radius:8px;background:#e6d9ae;overflow:hidden;margin:6px 0 2px}.gm-meter i{display:block;height:100%;background:linear-gradient(90deg,#78b44f,#4f8a3c)}',
    '.gm-det{display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start}.gm-pb{width:min(260px,100%);background:#efe3b8;border-radius:12px;padding:10px;box-sizing:border-box}.gm-pb img{width:100%;display:block}.gm-det dl{margin:0;flex:1 1 260px;font-size:14.5px;line-height:1.5}.gm-det dt{font-weight:700;color:#5a3d12;margin-top:6px}.gm-det dd{margin:0}.gm-ok{color:#2f6a22}.gm-gs{color:#8a5a12}',
    '@media (pointer:coarse){body.gm-photo #gm-hud{display:none}}',
    'body.gm-m3 #gm-hud,body.gm-m3 #gm-arrow{display:none !important}',
    'body.gm-m2 #gm-hud,body.gm-m2 #gm-snap,body.gm-m2 #gm-vf,body.gm-m2 #gm-arrow,body.gm-m2 #gm-pb,body.gm-m2 #gm-zoom,body.gm-m2 #gm-exit{display:none !important}',
    '@media (max-width:700px){#gm-hud{top:40px;width:56vw}#gm-mission{font-size:12px}#gm-snap{width:64px;height:64px;font-size:26px;bottom:10px}.gm-card{padding:14px 14px}}'
  ].join('\n'); document.head.appendChild(css);

  function el(tag, cls, html){ var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function stars(n){ var o = ''; for (var i = 0; i < 3; i++) o += i < n ? '★' : '<s>★</s>'; return o; }
  function nearbyWorld(){ return window.__world; }

  if (MODE >= 2) document.body.classList.add('gm-m' + MODE);
  var hud = el('div'); hud.id = 'gm-hud'; var mission = el('div'); mission.id = 'gm-mission'; hud.appendChild(mission);
  var bar = el('div'); bar.id = 'gm-row'; bar.innerHTML = '<button id="gm-b-camp">🏕 캠프</button><button id="gm-b-dex">📖 일지 <span id="gm-dexn"></span></button><button id="gm-b-hint" style="display:none">💡 힌트</button>'; hud.appendChild(bar);
  var arrow = el('div'); arrow.id = 'gm-arrow'; arrow.innerHTML = '<span class="a"></span><span class="d"></span>';
  var vf = el('div'); vf.id = 'gm-vf'; vf.innerHTML = '<i></i><i></i><i></i><i></i><u></u>';
  var snap = el('button'); snap.id = 'gm-snap'; snap.innerHTML = '📷'; snap.title = '사진 찍기 (P)';
  var flash = el('div'); flash.id = 'gm-flash'; var result = el('div'); result.id = 'gm-result';
  var exitB = el('button'); exitB.id = 'gm-exit'; exitB.textContent = '✕ 나가기'; var zoomB = el('div'); zoomB.id = 'gm-zoom'; zoomB.innerHTML = '<button id="gm-zin" aria-label="확대">＋</button><span id="gm-zv">×2.2</span><button id="gm-zout" aria-label="축소">－</button>';
  var pb = el('div'); pb.id = 'gm-pb'; pb.textContent = TOUCHY ? '📷 사진 모드' : '📷 사진 모드 · 방향키나 끌어서 둘러보고, 휠·＋/－로 확대하세요';
  [hud, arrow, vf, snap, flash, result, exitB, zoomB, pb].forEach(function(e){ document.body.appendChild(e); });

  /* ---------- 미션 ---------- */
  function cur(){ var arr = MISSIONS[S.tier]; return S.mi < arr.length ? arr[S.mi] : null; }
  function progressCount(){ var m = cur(); if (!m) return 0; var p = S.prog[S.tier + S.mi]; return p ? p.length : 0; }
  function renderMission(){
    var m = cur(), n = Object.keys(S.dex).length;
    document.getElementById('gm-dexn').textContent = n + '/' + ORDER.length;
    if (!m){ mission.innerHTML = '<b>🎉 1단계 완료!</b><div>탐험 일지를 열어 보세요. 캠프에서 다른 등급에 도전할 수도 있어요.</div>'; document.getElementById('gm-b-hint').style.display = 'none'; return; }
    pb.textContent = TOUCHY ? '📷 ' + m.title : pb.textContent;
    mission.innerHTML = '<b>미션 ' + (S.mi + 1) + '/3 · ' + m.title + '</b><div>' + m.text + '</div><div class="gm-prog">진행 ' + progressCount() + ' / ' + m.need + '</div>';
    document.getElementById('gm-b-hint').style.display = (m.hint === 'none' || m.hint === 'near') ? '' : 'none';
  }
  function targetAnimals(m){
    var W = nearbyWorld(); if (!W || !m) return [];
    return W.AMB.list.filter(function(a){
      if (m.targets.indexOf(a.d.sp) < 0) return false;
      if (m.behavior === 'eat' && !(a.d.kind === 'graze' && /eat/.test(a.d.file))) return false;
      var p = S.prog[S.tier + S.mi]; if (m.distinct && p && p.indexOf(a.d.sp) >= 0) return false;
      return true;
    });
  }
  var wf = { W:1000, H:600, fx:0, fz:1, rx:1, rz:0 }, hintOn = false, hintUntil = 0;
  function dirWords(a){
    var W = nearbyWorld(), vx = a.x - W.st.wx, vz = a.z - W.st.wz, f = vx * wf.fx + vz * wf.fz, r = vx * wf.rx + vz * wf.rz, d = Math.hypot(vx, vz);
    var ang = Math.atan2(r, f) * 180 / Math.PI, w = Math.abs(ang) < 25 ? '앞쪽' : Math.abs(ang) > 155 ? '뒤쪽' : ang > 0 ? (Math.abs(ang) < 70 ? '오른쪽 앞' : Math.abs(ang) < 115 ? '오른쪽' : '오른쪽 뒤') : (Math.abs(ang) < 70 ? '왼쪽 앞' : Math.abs(ang) < 115 ? '왼쪽' : '왼쪽 뒤');
    return { ang:ang, dist:d, words:w + (d < 20 ? ' 가까운 곳' : d < 50 ? ' 조금 먼 곳' : ' 먼 곳') };
  }
  function updateArrow(){
    var m = cur(), W = nearbyWorld(); if (MODE >= 2 || !m || !W || !W.st){ arrow.style.display = 'none'; return; }
    var cand = targetAnimals(m); if (!cand.length){ arrow.style.display = 'none'; return; }
    var best = null, bd = 1e9; cand.forEach(function(a){ var d = Math.hypot(a.x - W.st.wx, a.z - W.st.wz); if (d < bd){ bd = d; best = a; } });
    var show = m.hint === 'always' || (m.hint === 'near' && bd < 55) || (performance.now() < hintUntil);
    if (!show){ arrow.style.display = 'none'; return; }
    var info = dirWords(best); arrow.style.display = 'block'; arrow.firstChild.style.transform = 'rotate(' + info.ang.toFixed(0) + 'deg)'; arrow.lastChild.textContent = Math.round(info.dist) + ' m';
  }
  document.getElementById('gm-b-hint').onclick = function(){
    var m = cur(), W = nearbyWorld(); if (!m || !W) return; var cand = targetAnimals(m); if (!cand.length){ toast('이 미션에 필요한 동물이 지금은 화면 근처에 없어요. 조금 돌아다녀 보세요.'); return; }
    var best = null, bd = 1e9; cand.forEach(function(a){ var d = Math.hypot(a.x - W.st.wx, a.z - W.st.wz); if (d < bd){ bd = d; best = a; } });
    hintUntil = performance.now() + 7000; toast('💡 힌트: ' + dirWords(best).words + '에 있어요. 화살표가 잠깐 나타나요.'); updateArrow();
  };
  var toastEl = el('div'); toastEl.style.cssText = 'position:fixed;left:50%;top:15%;transform:translateX(-50%);z-index:430;background:rgba(40,36,24,.92);color:#fff;border-radius:12px;padding:9px 16px;font:14px system-ui,"Malgun Gothic",sans-serif;display:none;max-width:90vw;text-align:center'; document.body.appendChild(toastEl);
  var toastT = 0; function toast(t){ toastEl.textContent = t; toastEl.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(function(){ toastEl.style.display = 'none'; }, 3200); }

  /* ---------- 사진 점수 ---------- */
  function behaviorOf(a){ var d = a.d; return d.kind === 'fly' ? 'fly' : (d.kind === 'graze' ? (/eat/.test(d.file) ? 'eat' : 'rest') : 'walk'); }
  var BEHNAME = { eat:'식물을 먹는 모습', walk:'걷는 모습', fly:'날아가는 모습', rest:'쉬는 모습' };
  function vfRect(){ var W = wf.W, H = wf.H, vw = W * VF.w, vh = H * VF.h; return { x0:(W - vw) / 2, y0:(H - vh) / 2, x1:(W + vw) / 2, y1:(H + vh) / 2, vw:vw, vh:vh }; }
  function evalAnimal(a){
    if (!a.scr) return null; var sp = a.d.sp, bw = BW[sp]; if (!bw) return null;
    var ah = a.scr.ah, refH = a.refH, bwd = ah * bw[0] / refH, bht = ah * bw[1] / refH, x0 = a.scr.x - bwd / 2, x1 = a.scr.x + bwd / 2, y1 = a.scr.y, y0 = y1 - bht, R = vfRect();
    var ix = Math.max(0, Math.min(x1, R.x1) - Math.max(x0, R.x0)), iy = Math.max(0, Math.min(y1, R.y1) - Math.max(y0, R.y0)), frac = (ix * iy) / Math.max(1, bwd * bht);
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, dx = (cx - wf.W / 2) / (R.vw / 2), dy = (cy - wf.H / 2) / (R.vh / 2), off = Math.max(Math.abs(dx), Math.abs(dy));
    var ratio = ah / wf.H, cls = CLS[sp] || 'small', sz = SIZE[cls], sizeState = ratio < sz.min ? 'far' : ratio > sz.max ? 'near' : (ratio >= sz.ideal[0] && ratio <= sz.ideal[1] ? 'ideal' : 'ok');
    var whole = frac >= 0.97 && x0 >= 0 && x1 <= wf.W && y0 >= 0 && y1 <= wf.H, centered = off <= 0.5;
    var res = { a:a, sp:sp, frac:frac, off:off, ratio:ratio, sizeState:sizeState, whole:whole, centered:centered, beh:behaviorOf(a), stars:0, msg:[] };
    if (frac < 0.4){ res.msg.push('동물이 사진틀 안에 거의 없어요.'); return res; }
    if (sizeState === 'far'){ res.msg.push('너무 멀어요. 조금 더 가까이 가 보세요.'); return res; }
    if (sizeState === 'near'){ res.msg.push('너무 가까워요. 조금만 뒤로 가 보세요.'); return res; }
    res.stars = 1;
    if (!whole) res.msg.push('몸이 잘렸어요. 동물 전체가 사진틀 안에 들어오게 해 보세요.');
    else if (!centered) res.msg.push('가운데에 더 가깝게 담아 보세요.');
    if (whole && centered) res.stars++;
    if (res.stars >= 2 && sizeState === 'ideal') res.stars++;
    else if (res.stars >= 2) res.msg.push(ratio < sz.ideal[0] ? '잘 찍었어요! 조금 더 가까이 가면 별 3개!' : '잘 찍었어요! 조금만 뒤로 가면 별 3개!');
    return res;
  }
  function bestShot(){
    var W = nearbyWorld(); if (!W) return null; var best = null;
    W.AMB.list.forEach(function(a){ var r = evalAnimal(a); if (!r) return; var key = r.stars * 10 + r.frac * 3 - r.off; r.key = key; if (!best || key > best.key) best = r; });
    return best;
  }
  var audioCtx = null;
  function shutter(){ try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); var c = audioCtx, t = c.currentTime, b = c.createBuffer(1, c.sampleRate * 0.09, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); var s = c.createBufferSource(); s.buffer = b; var g = c.createGain(); g.gain.value = 0.35; s.connect(g); g.connect(c.destination); s.start(t); var o = c.createOscillator(), og = c.createGain(); o.frequency.value = 1400; og.gain.setValueAtTime(0.12, t + 0.05); og.gain.exponentialRampToValueAtTime(0.001, t + 0.13); o.connect(og); og.connect(c.destination); o.start(t + 0.05); o.stop(t + 0.14); } catch (e) {} }
  var resultT = 0;
  function takePhoto(){
    if (document.querySelector('.gm-ov')) return;
    if (!photo){ enterPhoto(); return; }
    shutter(); flash.style.transition = 'none'; flash.style.opacity = '0.9'; requestAnimationFrame(function(){ flash.style.transition = 'opacity .45s'; flash.style.opacity = '0'; });
    var r = bestShot(), html;
    if (!r){ html = '<div class="gm-card"><p><b>📷 찰칵!</b></p><p>사진틀 안에 동물이 없어요. 동물 쪽으로 가서 가운데에 담아 보세요.</p></div>'; }
    else if (r.stars === 0){ html = '<div class="gm-card"><div class="stars">' + stars(0) + '</div><p><b>' + INFO[r.sp].name + '</b></p><p>' + r.msg.join(' ') + '</p></div>'; }
    else {
      var info = INFO[r.sp], old = S.dex[r.sp], isNew = !old, up = old && r.stars > old.best;
      var rec = old || (S.dex[r.sp] = { best:0, n:0, beh:{} }); rec.n++; rec.best = Math.max(rec.best, r.stars); rec.beh[r.beh] = 1; if (isNew) S.stars += 0; 
      html = '<div class="gm-card"><div class="stars">' + stars(r.stars) + '</div><p><img src="dex_' + r.sp + '.png" alt=""><b>' + info.name + '</b>' + (isNew ? '<span class="gm-new">도감에 새로 등록!</span>' : (up ? '<span class="gm-new">별 갱신!</span>' : '')) + '</p><p>📸 ' + BEHNAME[r.beh] + '</p>' + (r.msg.length ? '<p>' + r.msg.join(' ') + '</p>' : '<p>완벽한 사진이에요! 👏</p>') + '</div>';
      checkMission(r); if (MODE === 3 && window.__gm3) window.__gm3.onShot(r); if (MODE === 4 && window.__gm4) window.__gm4.onShot(r);
    }
    result.innerHTML = html; result.style.display = 'block'; clearTimeout(resultT); resultT = setTimeout(function(){ result.style.display = 'none'; }, 3600); save(); renderMission();
  }
  result.onclick = function(){ result.style.display = 'none'; };
  snap.onclick = takePhoto;
  function setZoom(z){ zoom = Math.max(1, Math.min(5, z)); document.getElementById('gm-zv').textContent = '×' + zoom.toFixed(1); }
  function enterPhoto(){
    if (photo || document.querySelector('.gm-ov')) return; photo = true; document.body.classList.add('gm-photo'); result.style.display = 'none';
    ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'W', 'Shift'].forEach(function(k){ window.dispatchEvent(new KeyboardEvent('keyup', { key:k })); });          // 달리던 트럭은 멈춰요
    var W = nearbyWorld(); if (W && W.shadow && W.shadow()) W.shadow().visible = false; setZoom(zoom);
  }
  function exitPhoto(){ if (!photo) return; photo = false; pkeys = {}; document.body.classList.remove('gm-photo'); var W = nearbyWorld(); if (W && W.shadow && W.shadow()) W.shadow().visible = true; }
  exitB.onclick = exitPhoto; document.getElementById('gm-zin').onclick = function(){ setZoom(zoom * 1.25); }; document.getElementById('gm-zout').onclick = function(){ setZoom(zoom / 1.25); };
  window.addEventListener('keydown', function(e){
    if (photo && /^Arrow(Up|Down|Left|Right)$/.test(e.key)){ pkeys[e.key] = true; e.preventDefault(); e.stopImmediatePropagation(); return; }          // 사진 모드에서 방향키는 트럭이 아니라 시선을 돌려요
    if (photo && (e.key === 'w' || e.key === 'W' || e.key === 'Shift')){ e.stopImmediatePropagation(); return; }
    if (e.key === 'Escape' && photo){ exitPhoto(); return; }
    if (MODE !== 2 && (e.key === 'p' || e.key === 'P') && !e.repeat && !e.ctrlKey && !e.metaKey) takePhoto();
  }, true);
  window.addEventListener('keyup', function(e){ if (photo && pkeys[e.key]){ pkeys[e.key] = false; e.stopImmediatePropagation(); } }, true);
  (function(){ var st = document.getElementById('stage'); if (st) st.addEventListener('wheel', function(e){ if (!photo) return; e.preventDefault(); e.stopImmediatePropagation(); setZoom(zoom * (e.deltaY > 0 ? 0.9 : 1.1)); }, { capture:true, passive:false }); })();
  window.__camHook = function(dt, fx, fz){
    var W = nearbyWorld(); if (!W) return; var cam = W.cam, camera = W.camera, f = photo ? BASE_FOV / zoom : BASE_FOV;
    if (photo){
      var turn = ((pkeys.ArrowLeft ? 1 : 0) - (pkeys.ArrowRight ? 1 : 0)) * 1.0 * dt / Math.sqrt(zoom), look = ((pkeys.ArrowUp ? 1 : 0) - (pkeys.ArrowDown ? 1 : 0)) * 28 * dt / Math.sqrt(zoom);
      cam.yaw += turn; cam.pitch = Math.max(-20, Math.min(50, cam.pitch + look));
      var eye = 2.4; camera.position.set(cam.tx + fx * 0.5, eye, cam.tz + fz * 0.5); camera.lookAt(cam.tx + fx * 80, eye + Math.tan((cam.pitch - 4) * Math.PI / 180) * 80, cam.tz + fz * 80);
    }
    if (Math.abs(camera.fov - f) > 0.01){ camera.fov = f; camera.updateProjectionMatrix(); }
  };

  function checkMission(r){
    if (MODE === 3) return;
    var m = cur(); if (!m) return;
    if (m.targets.indexOf(r.sp) < 0 || r.stars < m.stars) return;
    if (m.behavior && r.beh !== m.behavior) return;
    var key = S.tier + S.mi, p = S.prog[key] || (S.prog[key] = []);
    if (m.distinct ? p.indexOf(r.sp) >= 0 : p.length >= m.need) return;
    p.push(r.sp);
    if (p.length >= m.need){
      S.done.push(key); S.stars += 3; S.mi++; save();
      setTimeout(function(){ missionDone(m); }, 1400);
    }
  }
  function missionDone(m){
    result.style.display = 'none'; var all = !cur();
    var ov = el('div', 'gm-ov'); ov.innerHTML = '<div class="gm-card" style="text-align:center"><h1>🎉 미션 완료!</h1><p class="gm-sub">' + m.title + '</p><p style="font-size:42px;margin:6px 0;color:#f0a81a">★★★</p>' + (all ? '<div class="gm-story"><b>1단계 관찰 탐험을 모두 마쳤어요!</b><br>사진으로 모은 증거가 탐험 일지에 쌓였어요. 일지에서 동물 카드를 눌러 \'확인된 사실\'과 \'추정\'을 비교해 보세요.<br><br>이제 캠프의 <b>🦕 공룡 체험 모드</b> 버튼으로 <b>트리케라톱스가 되어 하루를 살아 볼</b> 수 있고, <b>🔬 관찰 조사</b> 버튼으로 <b>날씨와 장소를 비교하는 3단계</b>에 도전할 수 있어요!</div>' : '<p>다음 미션으로 가 볼까요?</p>') + '<button class="gm-btn gm-go" id="gm-ok">' + (all ? '일지 보기' : '다음 미션') + '</button></div>';
    document.body.appendChild(ov); document.getElementById('gm-ok').onclick = function(){ ov.remove(); renderMission(); if (all) openDex(); };
  }

  /* ---------- 탐험 일지(도감) ---------- */
  function openDex(){
    var ov = el('div', 'gm-ov'), n = Object.keys(S.dex).length, pct = Math.round(100 * n / ORDER.length), cards = '';
    ORDER.forEach(function(sp){ var d = S.dex[sp]; cards += '<div class="gm-dc ' + (d ? 'got' : 'lock') + '" data-sp="' + sp + '"><div class="pic"><img src="dex_' + sp + '.png" alt=""></div><b>' + (d ? INFO[sp].name : '???') + '</b>' + (d ? '<div class="st">' + (sp === 'trex' ? '발견!' : stars(d.best)) + '</div>' : '<div style="font-size:12px;color:#8a7a52">' + (sp === 'trex' ? '공룡 체험 모드에서 만나요' : '아직 못 찾았어요') + '</div>') + '</div>'; });
    ov.innerHTML = '<div class="gm-card" style="width:min(860px,94vw)"><h2>📖 탐험 일지</h2><div>찾은 동물 <b>' + n + ' / ' + ORDER.length + '</b> (' + pct + '%)</div><div class="gm-meter"><i style="width:' + pct + '%"></i></div><div class="gm-grid">' + cards + '</div><p class="gm-sub">※ \'추정\'이라고 쓴 것은 과학자들이 화석으로 짐작한 거예요. 색깔과 소리는 대부분 추정이에요.</p><div style="text-align:right"><button class="gm-btn" id="gm-dex-close">닫기</button></div></div>';
    document.body.appendChild(ov); document.getElementById('gm-dex-close').onclick = function(){ ov.remove(); };
    ov.querySelectorAll('.gm-dc').forEach(function(c){ c.onclick = function(){ openDetail(c.getAttribute('data-sp')); }; });
  }
  function openDetail(sp){
    var i = INFO[sp], d = S.dex[sp], ov = el('div', 'gm-ov'); ov.style.zIndex = 410;
    if (!d){ ov.innerHTML = '<div class="gm-card"><h2>???</h2><div class="gm-det"><div class="gm-pb"><img src="dex_' + sp + '.png" alt="" style="filter:brightness(0) opacity(.55)"></div><dl><dt>힌트</dt><dd>' + i.hint + '</dd></dl></div><div style="text-align:right"><button class="gm-btn" id="gm-dt-x">닫기</button></div></div>'; }
    else { var behs = Object.keys(d.beh || {}).map(function(b){ return BEHNAME[b]; }).join(', ');
      ov.innerHTML = '<div class="gm-card"><h2>' + i.name + (sp === 'trex' ? '' : ' <span style="color:#f0a81a">' + stars(d.best) + '</span>') + '</h2><div class="gm-det"><div class="gm-pb"><img src="dex_' + sp + '.png" alt=""></div><dl><dt>분류</dt><dd>' + i.group + '</dd><dt>크기</dt><dd>' + i.size + '</dd><dt>먹이</dt><dd>' + i.diet + '</dd><dt>몸의 특징</dt><dd>' + i.feat + '</dd><dt class="gm-ok">✅ 화석으로 확인된 것</dt><dd>' + i.fact + '</dd><dt class="gm-gs">❓ 추정이거나 상상인 것</dt><dd>' + i.guess + '</dd>' + (sp === 'trex' ? '<dt>만난 곳</dt><dd>공룡 체험 모드의 저녁</dd>' : '<dt>내가 찍은 모습</dt><dd>' + (behs || '-') + ' (사진 ' + d.n + '장)</dd>') + '</dl></div><div style="text-align:right"><button class="gm-btn" id="gm-dt-x">닫기</button></div></div>'; }
    document.body.appendChild(ov); document.getElementById('gm-dt-x').onclick = function(){ ov.remove(); };
  }
  document.getElementById('gm-b-dex').onclick = openDex;

  /* ---------- 베이스캠프 ---------- */
  function openCamp(first){
    var ov = el('div', 'gm-ov'), tiers = '';
    Object.keys(TIERS).forEach(function(k){ var t = TIERS[k]; tiers += '<div class="gm-tier ' + (S.tier === k ? 'on' : '') + '" data-t="' + k + '"><b>' + t.icon + ' ' + t.label + ' <small>(' + t.grade + ')</small></b><span>' + t.desc + '</span></div>'; });
    var ml = MISSIONS[S.tier].map(function(m, i){ var done = S.done.indexOf(S.tier + i) >= 0; return '<li>' + (done ? '✅' : '⬜') + ' ' + m.title + '</li>'; }).join('');
    ov.innerHTML = '<div class="gm-card"><h1>🦖 백악기 사파리 탐험대</h1><p class="gm-sub">1단계 · 관찰 탐험</p>' +
      (first ? '<div class="gm-story">탐험대원 여러분, 환영해요! 우리는 약 6600만 년 전 <b>백악기</b>의 강가에 도착했어요.<br>사파리 트럭을 몰고 다니며 <b>사진으로 증거</b>를 모아 탐험 일지를 채워 주세요. 동물을 놀라게 하지 말고 조용히 다가가면 더 좋은 사진을 찍을 수 있어요!<br>참, 백악기에는 지금 같은 넓은 풀밭이 없었어요. 초식 공룡은 <b>고사리, 소철</b> 같은 식물을 먹었다고 봐요.</div>' : '') +
      '<h2>탐험 등급</h2><div class="gm-tiers">' + tiers + '</div><h2>이번 등급의 미션</h2><ul class="gm-mlist">' + ml + '</ul>' +
      '<div class="gm-story" style="font-size:13px">조종: 방향키(터치는 왼쪽 화살표) · 사진 찍기: <b>📷 버튼</b>(또는 <b>P</b> 키)을 누르면 <b>사진 모드</b>가 열려요. 트럭이 사라지고 화면이 확대돼요. 방향키나 화면 끌기로 둘러보고, <b>마우스 휠 또는 ＋/－</b>로 확대한 뒤 사진틀 가운데에 동물 전체를 담아 다시 📷를 누르세요. 가까운 동물은 위아래로도 돌려서(↑↓ 또는 화면 끌기) 가운데에 맞춰 보세요. 나가기는 <b>✕</b> 또는 <b>Esc</b>.</div>' +
      '<div class="gm-foot"><button class="gm-btn gm-go" id="gm-go">' + (S.mi > 0 || Object.keys(S.dex).length ? '탐험 계속하기' : '출발!') + '</button><br><button class="gm-btn gm-small" id="gm-home">🏠 본부</button><button class="gm-btn gm-small" id="gm-to2">🦕 공룡 체험 모드</button><button class="gm-btn gm-small" id="gm-to3">🔬 관찰 조사</button><button class="gm-btn gm-small" id="gm-to4">🕵 흔적 탐정</button><button class="gm-btn gm-small" id="gm-camp-dex">📖 탐험 일지</button><button class="gm-btn gm-small" id="gm-reset">🔄 처음부터 다시</button></div></div>';
    document.body.appendChild(ov); S.seenIntro = true; save();
    ov.querySelectorAll('.gm-tier').forEach(function(t){ t.onclick = function(){ var k = t.getAttribute('data-t'); if (k !== S.tier){ S.tier = k; S.mi = 0; save(); } ov.remove(); openCamp(false); renderMission(); }; });
    document.getElementById('gm-go').onclick = function(){ ov.remove(); renderMission(); };
    document.getElementById('gm-camp-dex').onclick = function(){ openDex(); };
    document.getElementById('gm-home').onclick = function(){ location.href = 'index.html'; };
    document.getElementById('gm-to3').onclick = function(){ location.href = 'world.html?sp=truck&game=3'; };
    document.getElementById('gm-to4').onclick = function(){ location.href = 'world.html?sp=truck&game=4'; };
    document.getElementById('gm-to2').onclick = function(){ location.href = 'world.html?sp=tri&game=2'; };
    document.getElementById('gm-reset').onclick = function(){ if (confirm('모든 사진과 미션 기록이 지워져요. 처음부터 다시 시작할까요?')){ var t = S.tier; S = blank(); S.tier = t; save(); ov.remove(); openCamp(true); renderMission(); } };
  }
  document.getElementById('gm-b-camp').onclick = function(){ if (!document.querySelector('.gm-ov')) openCamp(false); };

  /* ---------- 월드와 연결 ---------- */
  var acc = 0, dbgN = 0, dbgDt = 0, dbgU = 0;
  window.__gameFrame = function(dt, W, H, fx, fz, rx, rz){
    wf.W = W; wf.H = H; wf.fx = fx; wf.fz = fz; wf.rx = rx; wf.rz = rz; var R = vfRect(), sr = (document.getElementById('stage') || document.body).getBoundingClientRect();
    vf.style.left = (sr.left + R.x0) + 'px'; vf.style.top = (sr.top + R.y0) + 'px'; vf.style.width = R.vw + 'px'; vf.style.height = R.vh + 'px';
    acc += dt; dbgN++; dbgDt = dt; if (acc > 0.15){ acc = 0; dbgU++; updateArrow(); }
  };
  window.__game = { enter:function(){ enterPhoto(); }, exit:function(){ exitPhoto(); }, zoom:function(z){ setZoom(z); }, isPhoto:function(){ return photo; }, evalAll:function(){ var W = nearbyWorld(); return W.AMB.list.map(evalAnimal).filter(Boolean); }, snap:takePhoto, state:function(){ return S; }, cfg:{ SIZE:SIZE, VF:VF }, camp:openCamp, dex:openDex, dbg:function(){ var m = cur(); return { hintUntil:hintUntil, now:performance.now(), cand:m ? targetAnimals(m).map(function(a){ return a.d.sp + ':' + Math.round(a.x) + ',' + Math.round(a.z); }) : null, arrowDisp:arrow.style.display, frames:dbgN, lastDt:dbgDt, arrowUpdates:dbgU, acc:acc }; }, arrow:updateArrow };
  /* 게임 모드의 시작 설정: 작은 동물은 3배, 카메라는 조금 가깝게 (휠이나 두 손가락으로 더 당길 수 있어요) */
  (function(){ var W = nearbyWorld(); if (W){ W.AMB.big = Math.max(W.AMB.big || 2, 3); W.cam.dist = 9; } document.body.classList.add('full'); window.dispatchEvent(new Event('resize')); })();
  window.__gm = { state:function(){ return S; }, save:save, INFO:INFO, ORDER:ORDER, TIERS:TIERS, openDex:openDex, toast:toast, stars:stars, el:el, nearbyWorld:nearbyWorld };
  renderMission();
  if (MODE >= 2 && MODE <= 4){ var sc2 = document.createElement('script'); sc2.src = 'game' + MODE + '.js'; document.head.appendChild(sc2); }
  else openCamp(!S.seenIntro);
})();
