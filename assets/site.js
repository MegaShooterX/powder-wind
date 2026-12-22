// Interação do site: barra do topo, vídeo de abertura, brasas, trailer, vídeos que tocam ao aparecer, abas, senhores, carta com zoom,
// caça aos pedaços, vídeos em pé, faixas que se arrastam com o mouse e galeria.
(function () {
  var d = document, root = d.documentElement;
  root.classList.add('js');
  var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var economia = navigator.connection && navigator.connection.saveData;
  function all(sel, el) { return Array.prototype.slice.call((el || d).querySelectorAll(sel)); }

  // idioma escolhido à mão fica guardado (a raiz só manda para /pt ou /es quem nunca escolheu)
  all('a[data-lang]').forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem('pwLang', a.dataset.lang); } catch (e) {} });
  });

  // aviso curto no pé da tela
  var toast = d.getElementById('toast'), toastT;
  function avisar(texto) {
    if (!toast) return;
    toast.textContent = texto; toast.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('on'); }, 3200);
  }

  // barra do topo: transparente em cima do vídeo, sólida depois; no celular, o menu abre e fecha
  var topo = d.getElementById('topo'), nav = d.getElementById('nav'), menu = d.getElementById('menu-b');
  if (topo) {
    var marcar = function () { topo.classList.toggle('solida', window.scrollY > 30); };
    marcar(); addEventListener('scroll', marcar, { passive: true });
  }
  if (menu && nav) {
    var abrir = function (sim) { nav.classList.toggle('aberto', sim); menu.setAttribute('aria-expanded', sim ? 'true' : 'false'); if (sim && topo) topo.classList.add('solida'); };
    menu.addEventListener('click', function () { abrir(!nav.classList.contains('aberto')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) abrir(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') abrir(false); });
  }

  // vídeo do topo: em pé no celular, deitado no resto
  var hero = d.getElementById('hero-video');
  if (hero && !calmo && !economia) {
    var emPe = window.innerHeight > window.innerWidth * 1.05;
    if (emPe) hero.poster = hero.dataset.pv;
    hero.src = emPe ? hero.dataset.v : hero.dataset.h;
    var p = hero.play(); if (p && p.catch) p.catch(function () {});
  } else if (hero && window.innerHeight > window.innerWidth * 1.05) { hero.poster = hero.dataset.pv; }

  // brasas subindo no topo
  var tela = d.getElementById('brasas');
  if (tela && !calmo) {
    var ctx = tela.getContext('2d'), brasas = [], visivel = true, w = 0, h = 0;
    function medir() { w = tela.width = tela.clientWidth; h = tela.height = tela.clientHeight; }
    function nova(aoPe) {
      return { x: Math.random() * w, y: aoPe ? h + 10 : Math.random() * h, r: 0.8 + Math.random() * 2.2, vy: 0.25 + Math.random() * 0.9,
        vx: -0.25 + Math.random() * 0.7, f: Math.random() * 6.28, a: 0.25 + Math.random() * 0.6 };
    }
    function quadro() {
      if (visivel) {
        ctx.clearRect(0, 0, w, h);
        for (var i = 0; i < brasas.length; i++) {
          var b = brasas[i]; b.y -= b.vy; b.f += 0.03; b.x += b.vx + Math.sin(b.f) * 0.35;
          if (b.y < -10 || b.x > w + 10) brasas[i] = b = nova(true);
          var luz = b.a * (0.6 + 0.4 * Math.sin(b.f * 3));
          ctx.beginPath(); ctx.fillStyle = 'rgba(255,' + (120 + Math.round(90 * b.a)) + ',40,' + luz.toFixed(2) + ')';
          ctx.shadowColor = 'rgba(255,120,30,.9)'; ctx.shadowBlur = 8; ctx.arc(b.x, b.y, b.r, 0, 6.28); ctx.fill();
        }
      }
      requestAnimationFrame(quadro);
    }
    medir(); addEventListener('resize', medir);
    for (var n = 0; n < Math.min(46, Math.round(w / 26)); n++) brasas.push(nova(false));
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; }).observe(tela);
    requestAnimationFrame(quadro);
  }

  // trailer: o botão grande (ou o do topo) toca; o vídeo do topo descansa enquanto o trailer roda
  var trailer = d.getElementById('trailer-video'), tocarTrailer = d.getElementById('tocar-trailer');
  if (trailer) {
    var rodar = function () {
      trailer.controls = true; if (tocarTrailer) tocarTrailer.hidden = true;
      var p = trailer.play(); if (p && p.catch) p.catch(function () {});
    };
    if (tocarTrailer) tocarTrailer.addEventListener('click', rodar);
    all('a.ver').forEach(function (a) { a.addEventListener('click', rodar); });
    trailer.addEventListener('play', function () { if (hero) hero.pause(); });
    trailer.addEventListener('pause', function () { if (hero && hero.src) { var p = hero.play(); if (p && p.catch) p.catch(function () {}); } });
  }

  // vídeos curtos das seções: carregam e tocam (mudos) só enquanto aparecem na tela
  var curtos = all('video[data-auto]');
  if (curtos.length && !calmo && !economia && 'IntersectionObserver' in window) {
    var olho = new IntersectionObserver(function (itens) {
      itens.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.src) v.src = v.dataset.auto;
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (v.src) { v.pause(); }
      });
    }, { rootMargin: '120px 0px', threshold: 0.15 });
    curtos.forEach(function (v) { olho.observe(v); });
  }

  // fumaça de canhão nos botões das lojas
  all('.fogo').forEach(function (b) {
    b.addEventListener('pointerdown', function (e) {
      if (calmo) return;
      var r = b.getBoundingClientRect();
      for (var i = 0; i < 7; i++) {
        var s = d.createElement('span'); s.className = 'fumaca';
        s.style.left = (e.clientX - r.left - 9) + 'px'; s.style.top = (e.clientY - r.top - 9) + 'px';
        s.style.setProperty('--dx', (40 + Math.random() * 70) + 'px'); s.style.setProperty('--dy', (-50 + Math.random() * 70) + 'px');
        s.style.animationDelay = (i * 0.03) + 's';
        b.appendChild(s); setTimeout(function (x) { x.remove(); }, 900, s);
      }
    });
  });

  // abas (batalha e navios)
  all('[data-tabs]').forEach(function (caixa) {
    if (caixa.hasAttribute('data-mapa')) return;
    caixa.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]'); if (!b || !caixa.contains(b)) return;
      all('[data-tab]', caixa).forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      all('[data-pane]', caixa).forEach(function (x) { x.hidden = x.dataset.pane !== b.dataset.tab; });
    });
  });

  // a carta: tocar num mar abre a ficha dele e aproxima
  var carta = d.getElementById('carta');
  if (carta) {
    var caixaMapa = carta.closest('[data-mapa]'), inteira = d.getElementById('carta-inteira');
    var cheio = carta.getAttribute('viewBox').split(' ').map(Number), atual = cheio.slice(), anim;
    function irPara(alvo) {
      cancelAnimationFrame(anim);
      if (calmo) { carta.setAttribute('viewBox', alvo.join(' ')); atual = alvo.slice(); return; }
      var de = atual.slice(), t0 = performance.now();
      (function passo(agora) {
        var k = Math.min(1, (agora - t0) / 650); k = 1 - Math.pow(1 - k, 3);
        atual = de.map(function (v, i) { return v + (alvo[i] - v) * k; });
        carta.setAttribute('viewBox', atual.map(function (v) { return v.toFixed(1); }).join(' '));
        if (k < 1) anim = requestAnimationFrame(passo);
      })(t0);
    }
    function escolher(mar) {
      all('.mar', carta).forEach(function (m) { m.classList.toggle('sel', m === mar); });
      carta.classList.add('foco');
      all('[data-pane]', caixaMapa).forEach(function (x) { x.hidden = x.dataset.pane !== mar.dataset.mar; });
      irPara(mar.dataset.box.split(' ').map(Number));
      inteira.hidden = false;
    }
    carta.addEventListener('click', function (e) { var m = e.target.closest('.mar'); if (m) escolher(m); });
    carta.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var m = e.target.closest('.mar'); if (m) { e.preventDefault(); escolher(m); }
    });
    inteira.addEventListener('click', function () { carta.classList.remove('foco'); irPara(cheio); inteira.hidden = true; });
    var primeiro = carta.querySelector('.mar'); if (primeiro) primeiro.classList.add('sel');
    // "ver este mar na carta", na fala de um senhor: abre o mar dele
    all('[data-ir-mar]').forEach(function (c) {
      c.addEventListener('click', function () { var m = carta.querySelector('.mar[data-mar="' + c.dataset.irMar + '"]'); if (m) escolher(m); });
    });
  }

  // caça aos quatro pedaços da carta
  var botao = d.getElementById('hunt');
  if (botao) {
    var CHAVE = 'pwCarta', achados = [];
    try { achados = JSON.parse(localStorage.getItem(CHAVE) || '[]').filter(function (n) { return n >= 1 && n <= 4; }); } catch (e) {}
    var dicas = JSON.parse(botao.dataset.hints), segredo = d.getElementById('segredo');
    function pintar(revelando) {
      botao.querySelector('b').textContent = achados.length + '/4';
      botao.classList.toggle('cheia', achados.length === 4);
      all('.pedaco').forEach(function (p) { if (achados.indexOf(+p.dataset.p) >= 0 && !p.classList.contains('pega')) p.classList.add('ok'); });
      all('[data-slot]').forEach(function (s) { s.classList.toggle('ok', achados.indexOf(+s.dataset.slot) >= 0); });
      if (achados.length === 4 && segredo && segredo.hidden) {
        segredo.hidden = false;
        if (revelando) setTimeout(function () { segredo.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'center' }); }, 500);
      }
    }
    function pegar(p) {
      var n = +p.dataset.p; if (achados.indexOf(n) >= 0) return;
      achados.push(n); try { localStorage.setItem(CHAVE, JSON.stringify(achados)); } catch (e) {}
      p.classList.remove('pulsa'); p.classList.add('pega');
      setTimeout(function () { p.classList.remove('pega'); p.classList.add('ok'); }, 700);
      avisar(achados.length === 4 ? botao.dataset.done : botao.getAttribute('aria-label') + ' ' + achados.length + '/4');
      pintar(true);
    }
    d.addEventListener('click', function (e) { var p = e.target.closest('.pedaco'); if (p) { e.preventDefault(); e.stopPropagation(); pegar(p); } }, true);
    d.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('pedaco-carta')) { e.preventDefault(); pegar(e.target); }
    });
    botao.addEventListener('click', function () {
      if (achados.length === 4) { avisar(botao.dataset.done); segredo.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'center' }); return; }
      for (var n = 1; n <= 4; n++) if (achados.indexOf(n) < 0) { avisar(dicas[n - 1]); break; }
    });
    pintar(false);
  }

  // números contam ao aparecer; blocos sobem ao rolar
  if ('IntersectionObserver' in window) {
    var ver = new IntersectionObserver(function (itens) {
      itens.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target; ver.unobserve(el);
        if (el.classList.contains('rev')) { el.classList.add('in'); return; }
        var fim = +el.dataset.n, t0 = performance.now();
        if (calmo || !fim) return;
        (function conta(agora) {
          var k = Math.min(1, (agora - t0) / 900);
          el.textContent = Math.round(fim * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(conta);
        })(t0);
      });
    }, { threshold: 0.2 });
    all('.rev, [data-n]').forEach(function (el) { ver.observe(el); });
  } else { all('.rev').forEach(function (el) { el.classList.add('in'); }); }

  // vídeos em pé: um toque toca com som, outro pausa; só um por vez
  var reels = all('.reel');
  reels.forEach(function (fig) {
    var v = fig.querySelector('video');
    fig.addEventListener('click', function () {
      if (!v.src) v.src = v.dataset.src;
      if (v.paused) {
        reels.forEach(function (o) { if (o !== fig) { o.querySelector('video').pause(); o.classList.remove('on'); } });
        var p = v.play(); if (p && p.catch) p.catch(function () {});
        fig.classList.add('on');
      } else { v.pause(); fig.classList.remove('on'); }
    });
  });

  // imagem, vídeo e link não saem arrastados da página
  d.addEventListener('dragstart', function (e) { e.preventDefault(); });

  // faixas horizontais: no mouse, pegar e arrastar, com embalo e parada no item; no toque, a rolagem do próprio aparelho
  all('.pilares, .rostos, .navios .lista, .atos, .reels').forEach(function (faixa) {
    var dedo = null, x0 = 0, s0 = 0, andou = false, soltouEm = 0, rastro = [], anim = 0, encaixa = false;
    function medir() {
      if (faixa.classList.contains('pegou')) return;
      faixa.classList.toggle('arrasta', faixa.scrollWidth > faixa.clientWidth + 2);
      encaixa = (getComputedStyle(faixa).scrollSnapType || '').indexOf('x') >= 0;
    }
    function fim() { return Math.max(0, faixa.scrollWidth - faixa.clientWidth); }
    // onde a faixa para: no item mais perto do alvo, centrado como o encaixe da própria faixa
    function parada(alvo) {
      alvo = Math.max(0, Math.min(fim(), alvo));
      if (!encaixa) return alvo;
      var caixa = faixa.getBoundingClientRect(), melhor = alvo, menor = Infinity;
      Array.prototype.forEach.call(faixa.children, function (item) {
        var r = item.getBoundingClientRect();
        var pos = Math.max(0, Math.min(fim(), r.left - caixa.left + faixa.scrollLeft + r.width / 2 - faixa.clientWidth / 2));
        if (Math.abs(pos - alvo) < menor) { menor = Math.abs(pos - alvo); melhor = pos; }
      });
      return melhor;
    }
    function deslizar(ate) {
      cancelAnimationFrame(anim);
      var de = faixa.scrollLeft, ms = Math.max(240, Math.min(720, Math.abs(ate - de) * 1.5)), t0 = performance.now();
      if (calmo || Math.abs(ate - de) < 1) { faixa.scrollLeft = ate; faixa.classList.remove('pegou'); return; }
      (function passo(agora) {
        var k = Math.min(1, Math.max(0, (agora - t0) / ms));
        faixa.scrollLeft = de + (ate - de) * (1 - Math.pow(1 - k, 3));
        if (k < 1) anim = requestAnimationFrame(passo); else faixa.classList.remove('pegou');
      })(t0);
    }
    function soltar(e) {
      if (e.pointerId !== dedo) return;
      dedo = null;
      if (!andou) { if (faixa.classList.contains('pegou')) deslizar(parada(faixa.scrollLeft)); return; }
      soltouEm = performance.now();
      // embalo: a velocidade dos últimos instantes leva a faixa um pouco adiante, no máximo uma tela
      var a = rastro[0], b = rastro[rastro.length - 1], v = 0, tela = faixa.clientWidth;
      if (b.t > a.t && e.timeStamp - b.t < 90) v = (b.x - a.x) / (b.t - a.t);
      deslizar(parada(faixa.scrollLeft - Math.max(-tela, Math.min(tela, v * 280))));
    }
    faixa.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !faixa.classList.contains('arrasta')) return;
      cancelAnimationFrame(anim);
      dedo = e.pointerId; x0 = e.clientX; s0 = faixa.scrollLeft; andou = false; rastro = [{ x: e.clientX, t: e.timeStamp }];
    });
    faixa.addEventListener('pointermove', function (e) {
      if (e.pointerId !== dedo) return;
      if (!(e.buttons & 1)) { soltar(e); return; }   // o botão foi solto fora da faixa
      if (!andou) {
        if (Math.abs(e.clientX - x0) < 6) return;
        andou = true; faixa.classList.add('pegou');
        try { faixa.setPointerCapture(dedo); } catch (erro) {}
      }
      faixa.scrollLeft = s0 - (e.clientX - x0);
      rastro.push({ x: e.clientX, t: e.timeStamp }); if (rastro.length > 5) rastro.shift();
    });
    faixa.addEventListener('pointerup', soltar);
    faixa.addEventListener('pointercancel', soltar);
    // o clique que vem logo depois de arrastar não aciona o item que estava debaixo do cursor
    faixa.addEventListener('click', function (e) {
      if (performance.now() - soltouEm < 320) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    medir(); addEventListener('resize', medir); addEventListener('load', medir);
  });

  // galeria em tela cheia
  var luz = d.getElementById('luz'), fotos = all('#galeria a');
  if (luz && fotos.length && luz.showModal) {
    var img = luz.querySelector('img'), leg = luz.querySelector('figcaption'), qual = 0;
    function mostrar(i) { qual = (i + fotos.length) % fotos.length; img.src = fotos[qual].href; img.alt = leg.textContent = fotos[qual].dataset.cap; }
    fotos.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); mostrar(i); luz.showModal(); }); });
    luz.querySelector('.fechar').addEventListener('click', function () { luz.close(); });
    luz.querySelector('.ant').addEventListener('click', function () { mostrar(qual - 1); });
    luz.querySelector('.prox').addEventListener('click', function () { mostrar(qual + 1); });
    luz.addEventListener('click', function (e) { if (e.target === luz) luz.close(); });
    luz.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') mostrar(qual - 1); if (e.key === 'ArrowRight') mostrar(qual + 1); });
  }
})();
