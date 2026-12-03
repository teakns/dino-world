/* 백악기 사파리 탐험대 — 자유 탐험 (점수·미션 없이 조용히 구경하고 사진 찍기) */
(function(){
  'use strict';
  var W = window.__world; if (!W) return;
  var SCN = { plain:'🏞 범람원', coast:'🌊 해안 삼각주', swamp:'🌲 습지숲', volcano:'🌋 화산 평원' };
  var ENV = [['day', '☀ 낮'], ['morning', '🌅 아침'], ['sunset', '🌇 저녁'], ['cloudy', '⛅ 흐림'], ['rain', '🌧 비'], ['night', '🌙 밤']];
  var q = new URLSearchParams(location.search), sp = q.get('sp') || 'tri';
  var css = document.createElement('style'); css.textContent = [
    '#fr{position:fixed;left:10px;top:10px;z-index:300;max-width:min(560px,92vw);font-family:system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}',
    '#fr .bar{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:5px}',
    '#fr button{font:inherit;font-weight:700;font-size:12.5px;border:2px solid #c9a24d;background:rgba(251,246,230,.95);color:#4a3710;border-radius:16px;padding:3px 10px;cursor:pointer}',
    '#fr button.on{background:#e8f3d8;border-color:#78a84a}#fr button.home{background:#4a6b2f;color:#fff;border-color:#34501f}',
    '#fr .more{display:none}#fr.open .more{display:block}',
    '@media (max-width:700px){#fr button{font-size:11.5px;padding:2px 8px}}'
  ].join('\n'); document.head.appendChild(css);
  var box = document.createElement('div'); box.id = 'fr';
  var h = '<div class="bar"><button class="home" id="fr-home">🏠 본부</button><button id="fr-tog">🎛 장소·날씨·동물</button></div><div class="more">';
  h += '<div class="bar" id="fr-sc">'; W.sceneKeys().forEach(function(k){ h += '<button data-sc="' + k + '">' + (SCN[k] || k) + '</button>'; }); h += '</div>';
  h += '<div class="bar" id="fr-env">'; ENV.forEach(function(e){ h += '<button data-env="' + e[0] + '">' + e[1] + '</button>'; }); h += '</div>';
  h += '<div class="bar" id="fr-sp">'; var sel = document.getElementById('selSp'); if (sel) Array.prototype.forEach.call(sel.options, function(o){ h += '<button data-sp="' + o.value + '">' + o.textContent + '</button>'; }); h += '</div></div>';
  box.innerHTML = h; document.body.appendChild(box);
  function mark(){
    box.querySelectorAll('[data-sc]').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-sc') === W.place()); });
    box.querySelectorAll('[data-env]').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-env') === W.env()); });
    box.querySelectorAll('[data-sp]').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-sp') === sp); });
  }
  box.querySelector('#fr-home').onclick = function(){ location.href = 'index.html'; };
  box.querySelector('#fr-tog').onclick = function(){ box.classList.toggle('open'); };
  box.querySelectorAll('[data-sc]').forEach(function(b){ b.onclick = function(){ try { W.setScene(b.getAttribute('data-sc')); } catch (e) {} mark(); }; });
  box.querySelectorAll('[data-env]').forEach(function(b){ b.onclick = function(){ try { W.setEnv(b.getAttribute('data-env')); } catch (e) {} mark(); }; });
  box.querySelectorAll('[data-sp]').forEach(function(b){ b.onclick = function(){ location.href = 'world.html?sp=' + b.getAttribute('data-sp') + '&free=1&scene=' + W.place(); }; });
  W.AMB.big = Math.max(W.AMB.big || 2, 3); W.cam.dist = 9;
  document.body.classList.add('full'); window.dispatchEvent(new Event('resize'));
  setInterval(mark, 800); mark();
})();
