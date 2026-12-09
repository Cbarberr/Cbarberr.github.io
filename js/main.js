/* Portfólio · efeitos de "descobrir dados"
   Sem bibliotecas: Canvas para o k-means, SVG para o gráfico, CSS para o resto. */
(() => {
  "use strict";

  const REDUZIR = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmt = (n, casas = 0) =>
    n.toLocaleString("pt-PT", { minimumFractionDigits: casas, maximumFractionDigits: casas });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NOME_CURTO = { retail: "Retail", economia: "Economia", censo: "Censo 2024", biblioteca: "Biblioteca", parque: "Parque" };
  const TOTAL_REGISTOS = PROJECTOS.reduce((s, p) => s + (p.registos || 0), 0);

  /* ---------- efeito "descodificar" ---------- */
  const GLIFOS = "01#$%&*<>/\\{}[]=+ABCDEF0123456789";
  function decode(el, texto, duracao = 900) {
    if (REDUZIR) { el.textContent = texto; return Promise.resolve(); }
    return new Promise((fim) => {
      const t0 = performance.now();
      const passo = (t) => {
        const p = Math.min(1, (t - t0) / duracao);
        const resolvidos = Math.floor(p * texto.length);
        let out = "";
        for (let i = 0; i < texto.length; i++) {
          const c = texto[i];
          if (i < resolvidos || c === " ") out += c;
          else out += GLIFOS[(Math.random() * GLIFOS.length) | 0];
        }
        el.textContent = out;
        if (p < 1) requestAnimationFrame(passo); else { el.textContent = texto; fim(); }
      };
      requestAnimationFrame(passo);
    });
  }

  function contar(el, alvo, { casas = 0, prefixo = "", sufixo = "", duracao = 1400 } = {}) {
    if (REDUZIR) { el.textContent = prefixo + fmt(alvo, casas) + sufixo; return; }
    const t0 = performance.now();
    const passo = (t) => {
      const p = Math.min(1, (t - t0) / duracao);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = prefixo + fmt(alvo * e, casas) + sufixo;
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }

  function quandoVisivel(el, fn, limiar = 0.25) {
    const io = new IntersectionObserver((ents) => {
      ents.forEach((e) => { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } });
    }, { threshold: limiar });
    io.observe(el);
  }

  /* ---------- arranque ---------- */
  function arranque() {
    const boot = $("#boot");
    if (REDUZIR || sessionStorage.getItem("boot-visto")) { boot.classList.add("done"); return Promise.resolve(); }
    sessionStorage.setItem("boot-visto", "1");
    const log = $("#boot-log"), barra = $("#boot-fill");
    const linhas = [
      ["> a ligar a github.com/Cbarberr", " ok"],
      ["> a carregar 5 datasets", " ok"],
      [`> a ler ${fmt(TOTAL_REGISTOS)} registos`, " ok"],
      ["> a remover ruído e duplicados", " ok"],
      ["> a procurar padrões", " ..."],
    ];
    return new Promise((fim) => {
      let acabou = false, i = 0;
      const terminar = () => {
        if (acabou) return; acabou = true;
        boot.classList.add("done");
        removeEventListener("keydown", terminar); boot.removeEventListener("click", terminar);
        fim();
      };
      addEventListener("keydown", terminar); boot.addEventListener("click", terminar);
      const seguinte = () => {
        if (acabou) return;
        if (i >= linhas.length) { setTimeout(terminar, 350); return; }
        const [txt, st] = linhas[i++];
        log.insertAdjacentHTML("beforeend", `<span class="hl">${esc(txt)}</span><span class="ok">${st}</span>\n`);
        barra.style.width = (i / linhas.length) * 100 + "%";
        setTimeout(seguinte, 260 + Math.random() * 180);
      };
      seguinte();
    });
  }

  /* ---------- hero ---------- */
  function hero() {
    $("#nav-name").textContent = PERFIL.nome;
    $("#hero-local").textContent = PERFIL.local;
    $("#hero-github").href = PERFIL.github;
    $("#hero-summary").textContent = PERFIL.resumo;
    document.title = `${PERFIL.nome} · Data Analyst`;

    decode($("#hero-name"), PERFIL.nome, 1100)
      .then(() => decode($("#hero-role"), PERFIL.papel, 700))
      .then(escreverSQL)
      .then(() => { $("#hero-summary").classList.add("in"); $(".hero-cta").classList.add("in"); });

    $$("[data-count]").forEach((el) =>
      quandoVisivel(el, () => contar(el, parseFloat(el.dataset.count), {
        casas: +(el.dataset.decimals || 0), sufixo: el.dataset.suffix || "",
      }))
    );
  }

  function escreverSQL() {
    const el = $("#hero-sql");
    const sql = "SELECT insight, impacto\nFROM   dados_brutos\nWHERE  ruído = 0\nORDER  BY impacto DESC;";
    const realce = (s) => esc(s)
      .replace(/\b(SELECT|FROM|WHERE|ORDER|BY|DESC)\b/g, '<span class="kw">$1</span>')
      .replace(/\b(0)\b/g, '<span class="str">$1</span>');
    if (REDUZIR) { el.innerHTML = realce(sql); return Promise.resolve(); }
    return new Promise((fim) => {
      let i = 0;
      const passo = () => {
        i++;
        el.innerHTML = realce(sql.slice(0, i)) + '<span class="cursor">&nbsp;</span>';
        if (i < sql.length) setTimeout(passo, sql[i - 1] === "\n" ? 140 : 22 + Math.random() * 30);
        else { setTimeout(() => { el.innerHTML = realce(sql) + '\n<span class="muted">-- ' + PROJECTOS.length + ' linhas devolvidas · ver abaixo</span>'; fim(); }, 300); }
      };
      passo();
    });
  }

  /* ---------- k-means no fundo do hero ---------- */
  function kmeans() {
    const cv = $("#hero-canvas"), ctx = cv.getContext("2d");
    const status = $("#km-status"), cursorLbl = $("#km-cursor");
    const CORES = ["#338ced", "#e76624", "#00a888", "#9887ef"];
    const K = 4, N = window.innerWidth < 700 ? 140 : 260;
    let W = 0, H = 0, dpr = 1, pts = [], cents = [], iter = 0, fase = "assign", tFase = 0, visivel = true;
    const rato = { x: -1e4, y: -1e4, dentro: false };

    const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

    function dimensionar() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = cv.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function novosDados(primeira) {
      const x0 = W < 700 ? 0.1 : 0.48;
      const blobs = Array.from({ length: K }, () => ({
        x: W * (x0 + Math.random() * (0.92 - x0)), y: H * (0.18 + Math.random() * 0.6),
        s: 30 + Math.random() * 45,
      }));
      for (let i = 0; i < N; i++) {
        const ruido = Math.random() < 0.12;
        const b = blobs[i % K];
        const tx = ruido ? W * (x0 + Math.random() * (0.95 - x0)) : b.x + gauss() * b.s;
        const ty = ruido ? H * (0.1 + Math.random() * 0.8) : b.y + gauss() * b.s * 0.8;
        if (primeira) pts[i] = { x: W * Math.random(), y: H * Math.random(), tx, ty, c: -1, a: 0, ox: 0, oy: 0 };
        else Object.assign(pts[i], { tx, ty, c: -1 });
      }
      cents = Array.from({ length: K }, () => {
        const p = pts[(Math.random() * N) | 0];
        return { x: p.tx, y: p.ty, tx: p.tx, ty: p.ty };
      });
      iter = 0; fase = "chegar"; tFase = performance.now();
    }

    function atribuir() {
      let mudou = 0;
      for (const p of pts) {
        let best = 0, bd = Infinity;
        cents.forEach((c, k) => { const d = (p.tx - c.tx) ** 2 + (p.ty - c.ty) ** 2; if (d < bd) { bd = d; best = k; } });
        if (p.c !== best) { mudou++; p.c = best; }
      }
      return mudou;
    }
    function moverCentroides() {
      cents.forEach((c, k) => {
        let sx = 0, sy = 0, n = 0;
        for (const p of pts) if (p.c === k) { sx += p.tx; sy += p.ty; n++; }
        if (n) { c.tx = sx / n; c.ty = sy / n; }
      });
    }
    const inercia = () => pts.reduce((s, p) => s + ((p.tx - cents[p.c].tx) ** 2 + (p.ty - cents[p.c].ty) ** 2) / 1e3, 0);

    function logica(t) {
      const dt = t - tFase;
      if (fase === "chegar" && dt > 1400) { fase = "assign"; tFase = t; }
      else if (fase === "assign" && dt > 650) {
        const mudou = atribuir(); iter++;
        status.textContent = `k-means · k=${K} · iter ${iter} · ${mudou} pontos reatribuídos`;
        fase = mudou === 0 && iter > 1 ? "convergiu" : "move"; tFase = t;
        if (fase === "convergiu") status.textContent = `k-means · convergiu em ${iter} iterações · inércia ${fmt(inercia(), 0)}`;
      } else if (fase === "move" && dt > 650) { moverCentroides(); fase = "assign"; tFase = t; }
      else if (fase === "convergiu" && dt > 4200) { status.textContent = "a carregar novo lote de dados…"; novosDados(false); }
    }

    function desenhar(t) {
      ctx.clearRect(0, 0, W, H);
      cents.forEach((c) => { c.x += (c.tx - c.x) * 0.08; c.y += (c.ty - c.y) * 0.08; });
      const ligar = fase === "move" || fase === "convergiu";
      for (const p of pts) {
        p.x += (p.tx - p.x) * 0.05; p.y += (p.ty - p.y) * 0.05;
        // o rato afasta os pontos (como um "pincel" de selecção)
        const dx = p.x - rato.x, dy = p.y - rato.y, d2 = dx * dx + dy * dy;
        if (d2 < 8100) { const f = (1 - Math.sqrt(d2) / 90) * 18; const d = Math.sqrt(d2) || 1; p.ox += (dx / d * f - p.ox) * 0.2; p.oy += (dy / d * f - p.oy) * 0.2; }
        else { p.ox *= 0.9; p.oy *= 0.9; }
        p.a = Math.min(1, p.a + 0.02);
        const x = p.x + p.ox, y = p.y + p.oy;
        if (ligar && p.c >= 0) {
          ctx.strokeStyle = CORES[p.c] + "22"; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(cents[p.c].x, cents[p.c].y); ctx.stroke();
        }
        ctx.globalAlpha = p.a * (p.c < 0 ? 0.45 : 0.85);
        ctx.fillStyle = p.c < 0 ? "#5e6a77" : CORES[p.c];
        ctx.beginPath(); ctx.arc(x, y, p.c < 0 ? 2 : 2.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (fase !== "chegar") cents.forEach((c, k) => {
        ctx.strokeStyle = CORES[k]; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(c.x - 9, c.y); ctx.lineTo(c.x + 9, c.y); ctx.moveTo(c.x, c.y - 9); ctx.lineTo(c.x, c.y + 9); ctx.stroke();
        ctx.beginPath(); ctx.arc(c.x, c.y, 5 + Math.sin(t / 300 + k) * 1.5, 0, Math.PI * 2); ctx.stroke();
      });
      if (rato.dentro) {
        ctx.strokeStyle = "rgba(154,166,178,.18)"; ctx.setLineDash([3, 5]); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(rato.x, 0); ctx.lineTo(rato.x, H); ctx.moveTo(0, rato.y); ctx.lineTo(W, rato.y); ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    function loop(t) {
      if (visivel) { logica(t); desenhar(t); }
      requestAnimationFrame(loop);
    }

    dimensionar(); novosDados(true);
    if (REDUZIR) { pts.forEach((p) => { p.x = p.tx; p.y = p.ty; p.a = 1; }); for (let i = 0; i < 10; i++) { atribuir(); moverCentroides(); } fase = "estatico"; cents.forEach((c) => { c.x = c.tx; c.y = c.ty; }); desenhar(0); status.textContent = `k-means · k=${K}`; return; }
    new ResizeObserver(() => { const oW = W, oH = H; dimensionar(); if (!oW || !oH) return; pts.forEach((p) => { p.tx *= W / oW; p.ty *= H / oH; }); cents.forEach((c) => { c.tx *= W / oW; c.ty *= H / oH; }); }).observe(cv);
    const hero = $(".hero");
    hero.addEventListener("pointermove", (e) => {
      const r = cv.getBoundingClientRect();
      rato.x = e.clientX - r.left; rato.y = e.clientY - r.top; rato.dentro = true;
      cursorLbl.textContent = `x: ${fmt(rato.x / W, 3)}  y: ${fmt(1 - rato.y / H, 3)}`;
    });
    hero.addEventListener("pointerleave", () => { rato.x = rato.y = -1e4; rato.dentro = false; cursorLbl.textContent = "x: — y: —"; });
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(hero);
    requestAnimationFrame(loop);
  }

  /* ---------- gráfico de projectos (cada ponto = 1 projecto) ---------- */
  let seleccionar = () => {};
  function graficoProjectos() {
    const tip = $("#tooltip");
    const W = 640, H = 430, M = { l: 58, r: 24, t: 20, b: 50 };
    const X = [540, 900], Y = [1400, 3200];
    const sx = (v) => M.l + ((v - X[0]) / (X[1] - X[0])) * (W - M.l - M.r);
    const sy = (v) => H - M.b - ((v - Y[0]) / (Y[1] - Y[0])) * (H - M.t - M.b);
    const raio = (p) => (p.registos ? 10 + Math.sqrt(p.registos / 1.1e6) * 30 : 9);
    const ns = "http://www.w3.org/2000/svg";
    const svgEl = (tag, attrs = {}, pai) => { const e = document.createElementNS(ns, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (pai) pai.appendChild(e); return e; };

    // legenda
    $("#legend").innerHTML = Object.values(DOMINIOS).map((d) => `<span><i style="background:${d.cor}"></i>${esc(d.nome)}</span>`).join("");

    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Gráfico de dispersão dos projectos: linhas de SQL contra linhas de código" });
    const gGrid = svgEl("g", { class: "axis" }, svg);
    [600, 700, 800, 900].forEach((v) => {
      svgEl("line", { class: "gridline", x1: sx(v), x2: sx(v), y1: M.t, y2: H - M.b }, gGrid);
      svgEl("text", { x: sx(v), y: H - M.b + 18, "text-anchor": "middle" }, gGrid).textContent = fmt(v);
    });
    [1500, 2000, 2500, 3000].forEach((v) => {
      svgEl("line", { class: "gridline", x1: M.l, x2: W - M.r, y1: sy(v), y2: sy(v) }, gGrid);
      svgEl("text", { x: M.l - 10, y: sy(v) + 4, "text-anchor": "end" }, gGrid).textContent = fmt(v);
    });
    svgEl("line", { class: "baseline", x1: M.l, x2: W - M.r, y1: H - M.b, y2: H - M.b }, svg);
    svgEl("text", { class: "axis-title", x: (W + M.l) / 2, y: H - 8, "text-anchor": "middle" }, svg).textContent = "Linhas de SQL →";
    svgEl("text", { class: "axis-title", x: 14, y: (H - M.b + M.t) / 2, "text-anchor": "middle", transform: `rotate(-90 14 ${(H - M.b + M.t) / 2})` }, svg).textContent = "Linhas de Python / JS / DAX →";

    const gCross = svgEl("g", { class: "crosshair", opacity: 0 }, svg);
    const chV = svgEl("line", {}, gCross), chH = svgEl("line", {}, gCross);
    const chX = svgEl("text", { "text-anchor": "middle" }, gCross), chY = svgEl("text", { "text-anchor": "end" }, gCross);

    // os maiores primeiro, para os pequenos ficarem por cima
    const ordem = [...PROJECTOS].sort((a, b) => raio(b) - raio(a));
    const nos = {};
    ordem.forEach((p) => {
      const cx = sx(p.sql), cy = sy(p.codigo), r = raio(p), cor = DOMINIOS[p.dominio].cor;
      const g = svgEl("g", { class: "bubble", tabindex: 0, role: "button", "aria-label": `${p.titulo}: ${p.sql} linhas de SQL, ${p.codigo} linhas de código` }, svg);
      svgEl("circle", { class: "halo", cx, cy, r: r + 5, stroke: cor }, g);
      const c = svgEl("circle", { class: "mark", cx, cy, r: 0, fill: cor }, g);
      const acima = cy - r - 10 > M.t + 8;
      svgEl("text", { x: cx, y: acima ? cy - r - 9 : cy + r + 18, "text-anchor": "middle" }, g).textContent = NOME_CURTO[p.id];
      nos[p.id] = { g, c, r, cx, cy };

      const mostrar = (ev) => {
        const vol = p.registos ? fmt(p.registos) : "—";
        tip.innerHTML = `<b>${esc(p.titulo)}</b>
          <div class="row"><span>Linhas de SQL</span><span>${fmt(p.sql)}</span></div>
          <div class="row"><span>Linhas de código</span><span>${fmt(p.codigo)}</span></div>
          <div class="row"><span>Registos</span><span>${vol}</span></div>
          <div class="hint">clica para drill-down →</div>`;
        tip.hidden = false; posicionar(ev);
        chV.setAttribute("x1", cx); chV.setAttribute("x2", cx); chV.setAttribute("y1", cy + r); chV.setAttribute("y2", H - M.b);
        chH.setAttribute("x1", M.l); chH.setAttribute("x2", cx - r); chH.setAttribute("y1", cy); chH.setAttribute("y2", cy);
        chX.setAttribute("x", cx); chX.setAttribute("y", H - M.b - 6); chX.textContent = fmt(p.sql);
        chY.setAttribute("x", M.l + 44); chY.setAttribute("y", cy - 6); chY.textContent = fmt(p.codigo);
        gCross.setAttribute("opacity", 1);
      };
      const esconder = () => { tip.hidden = true; gCross.setAttribute("opacity", 0); };
      const posicionar = (ev) => {
        let x, y;
        if (ev && ev.clientX) { x = ev.clientX + 16; y = ev.clientY + 16; }
        else { const b = c.getBoundingClientRect(); x = b.right + 10; y = b.top; }
        const tw = tip.offsetWidth, th = tip.offsetHeight;
        if (x + tw > innerWidth - 8) x -= tw + 32;
        if (y + th > innerHeight - 8) y -= th + 32;
        tip.style.left = x + "px"; tip.style.top = y + "px";
      };
      g.addEventListener("pointerenter", mostrar);
      g.addEventListener("pointermove", posicionar);
      g.addEventListener("pointerleave", esconder);
      g.addEventListener("focus", () => mostrar());
      g.addEventListener("blur", esconder);
      g.addEventListener("click", () => seleccionar(p.id));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); seleccionar(p.id); } });
    });
    $("#scatter").appendChild(svg);

    // os pontos "aparecem" quando o gráfico entra no ecrã
    quandoVisivel($("#scatter"), () => {
      ordem.slice().reverse().forEach((p, i) => {
        const n = nos[p.id];
        setTimeout(() => n.c.setAttribute("r", n.r), REDUZIR ? 0 : 200 + i * 180);
      });
    }, 0.3);

    // slicer (filtro por tecnologia)
    const techs = ["Todos", ...new Set(PROJECTOS.flatMap((p) => p.stack))];
    const slicer = $("#slicer");
    slicer.innerHTML = techs.map((t, i) => `<button class="chip" aria-pressed="${i === 0}" data-t="${esc(t)}">${esc(t)}</button>`).join("");
    slicer.addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      $$(".chip", slicer).forEach((c) => c.setAttribute("aria-pressed", c === b));
      const t = b.dataset.t;
      PROJECTOS.forEach((p) => nos[p.id].g.classList.toggle("dim", t !== "Todos" && !p.stack.includes(t)));
      $$("#project-table tbody tr").forEach((tr) => {
        const p = PROJECTOS.find((x) => x.id === tr.dataset.id);
        tr.hidden = t !== "Todos" && !p.stack.includes(t);
      });
    });

    // vista de tabela (os mesmos dados, para quem prefere ler números)
    $("#project-table").innerHTML = `<table>
      <thead><tr><th>Projecto</th><th>Área</th><th class="num">SQL</th><th class="num">Código</th><th class="num">Registos</th></tr></thead>
      <tbody>${PROJECTOS.map((p) => `<tr data-id="${p.id}"><td><a href="#projectos" data-open="${p.id}">${esc(p.titulo)}</a></td><td>${esc(DOMINIOS[p.dominio].nome)}</td>
        <td class="num">${fmt(p.sql)}</td><td class="num">${fmt(p.codigo)}</td><td class="num">${p.registos ? fmt(p.registos) : "—"}</td></tr>`).join("")}</tbody></table>`;
    $("#project-table").addEventListener("click", (e) => { const a = e.target.closest("[data-open]"); if (a) { e.preventDefault(); seleccionar(a.dataset.open); } });
    $("#toggle-table").addEventListener("click", (e) => {
      const tabela = $("#project-table"), aberto = tabela.hidden;
      tabela.hidden = !aberto; $("#scatter").hidden = aberto;
      e.currentTarget.setAttribute("aria-pressed", aberto);
      e.currentTarget.textContent = aberto ? "Ver como gráfico" : "Ver como tabela";
    });

    // drill-down
    seleccionar = (id) => {
      const p = PROJECTOS.find((x) => x.id === id); if (!p) return;
      Object.entries(nos).forEach(([k, n]) => n.g.classList.toggle("selected", k === id));
      const d = DOMINIOS[p.dominio];
      const drill = $("#drill");
      drill.innerHTML = `<div class="drill-anim">
        <span class="drill-tag"><i style="background:${d.cor}"></i>${esc(d.nome)}</span>
        <h3 data-t="${esc(p.titulo)}"></h3>
        <p class="q">${esc(p.pergunta)}</p>
        <div class="drill-kpis">${p.kpis.map((k, i) => `<div><b data-k="${i}">0</b><span>${esc(k.label)}</span></div>`).join("")}</div>
        ${p.imagem ? `<img class="drill-img" src="${p.imagem}" alt="Dashboard Power BI do projecto ${esc(p.titulo)}" loading="lazy">` : ""}
        <ul>${p.insights.map((t) => `<li data-t="${esc(t)}"></li>`).join("")}</ul>
        <p class="drill-meta mono">fonte: ${esc(p.dados)} · ${esc(p.registosLabel)}</p>
        <div class="stack">${p.stack.map((s) => `<span>${esc(s)}</span>`).join("")}</div>
        <a class="btn primary small" href="${p.repo}" target="_blank" rel="noopener">Ver repositório ↗</a>
      </div>`;
      decode($("h3", drill), p.titulo, 600);
      p.kpis.forEach((k, i) => contar($(`[data-k="${i}"]`, drill), k.valor, { casas: k.casas || 0, prefixo: k.prefixo || "", sufixo: k.sufixo || "", duracao: 1000 }));
      $$("li", drill).forEach((li, i) => setTimeout(() => { li.classList.add("in"); decode(li, li.dataset.t, 500); }, REDUZIR ? 0 : 250 + i * 220));
      if (innerWidth < 900) drill.scrollIntoView({ behavior: REDUZIR ? "auto" : "smooth", block: "start" });
    };
  }

  /* ---------- heatmap competências × projectos ---------- */
  function heatmap() {
    const { linhas, colunas, valores } = COMPETENCIAS;
    const NIVEL = ["não usado", "pontual", "relevante", "central"];
    const el = $("#heatmap"), tip = $("#tooltip");
    el.style.gridTemplateColumns = `minmax(190px, 1.4fr) repeat(${colunas.length}, minmax(70px, 1fr))`;
    let html = "<div></div>" + colunas.map((c, j) => `<div class="hcol" data-j="${j}">${esc(NOME_CURTO[c])}</div>`).join("");
    linhas.forEach((l, i) => {
      html += `<div class="hrow" data-i="${i}">${esc(l)}</div>`;
      colunas.forEach((c, j) => {
        const v = valores[i][j];
        html += `<div class="cell v${v}" style="background:var(--q${v})" data-i="${i}" data-j="${j}" aria-label="${esc(l)} em ${esc(NOME_CURTO[c])}: ${NIVEL[v]}">${v}</div>`;
      });
    });
    el.innerHTML = html;
    const cells = $$(".cell", el);
    quandoVisivel(el, () => cells.forEach((c) => setTimeout(() => c.classList.add("in"), REDUZIR ? 0 : (+c.dataset.i + +c.dataset.j) * 45)), 0.2);

    el.addEventListener("pointerover", (e) => {
      const c = e.target.closest(".cell"); if (!c) return;
      const i = +c.dataset.i, j = +c.dataset.j;
      $$(".hrow, .hcol", el).forEach((h) => h.classList.toggle("hl", +h.dataset.i === i || +h.dataset.j === j));
      cells.forEach((x) => x.classList.toggle("fade", x.dataset.i != i && x.dataset.j != j));
      const p = PROJECTOS.find((x) => x.id === colunas[j]);
      tip.innerHTML = `<b>${esc(linhas[i])}</b><div class="row"><span>${esc(p.titulo)}</span><span>${NIVEL[valores[i][j]]}</span></div><div class="hint">clica para abrir o projecto</div>`;
      tip.hidden = false;
      const b = c.getBoundingClientRect();
      let x = b.right + 10; if (x + tip.offsetWidth > innerWidth - 8) x = b.left - tip.offsetWidth - 10;
      tip.style.left = x + "px"; tip.style.top = b.top + "px";
    });
    el.addEventListener("pointerleave", () => {
      tip.hidden = true;
      $$(".hl", el).forEach((h) => h.classList.remove("hl"));
      cells.forEach((x) => x.classList.remove("fade"));
    });
    el.addEventListener("click", (e) => {
      const c = e.target.closest(".cell, .hcol"); if (!c) return;
      tip.hidden = true;
      seleccionar(colunas[+c.dataset.j]);
      $("#projectos").scrollIntoView({ behavior: REDUZIR ? "auto" : "smooth" });
    });
  }

  /* ---------- pipeline ---------- */
  function pipeline() {
    const ol = $("#jobs");
    ol.innerHTML = FILA.map((j, i) => `<li class="job ${j.progresso > 0 ? "running" : ""}">
      <span class="id">job_${String(PROJECTOS.length + i + 1).padStart(3, "0")}</span>
      <div><div class="name">${esc(j.titulo)}</div><div class="bar"><span data-p="${j.progresso}"></span></div></div>
      <span class="state">${esc(j.estado)}${j.progresso > 0 ? " · " + Math.round(j.progresso * 100) + "%" : ""}</span>
    </li>`).join("");
    $$(".job", ol).forEach((li, i) => quandoVisivel(li, () => setTimeout(() => {
      li.classList.add("in");
      const b = $(".bar span", li); b.style.width = b.dataset.p * 100 + "%";
    }, REDUZIR ? 0 : i * 120), 0.3));
  }

  /* ---------- contacto ---------- */
  function contacto() {
    const links = [
      PERFIL.github && `<a class="btn primary" href="${PERFIL.github}" target="_blank" rel="noopener">GitHub ↗</a>`,
      PERFIL.linkedin && `<a class="btn" href="${PERFIL.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a>`,
      PERFIL.email && `<a class="btn" href="mailto:${PERFIL.email}">${esc(PERFIL.email)}</a>`,
      PERFIL.cv && `<a class="btn" href="${PERFIL.cv}" download>Descarregar CV</a>`,
    ].filter(Boolean);
    $("#contact-links").innerHTML = links.join("");
    $("#year").textContent = new Date().getFullYear();
    const log = $("#export-log");
    quandoVisivel(log, () => {
      const linhas = [
        `> EXPORT perfil TO 'contacto.csv'`,
        `  ${PROJECTOS.length} projectos · ${COMPETENCIAS.linhas.length} competências · ${fmt(TOTAL_REGISTOS)} registos`,
        `<span class="ok">  ✓ exportado com sucesso</span>`,
      ];
      linhas.forEach((l, i) => setTimeout(() => { log.innerHTML += (l.startsWith("<") ? l : esc(l)) + "\n"; }, REDUZIR ? 0 : i * 500));
    }, 0.5);
  }

  /* ---------- scroll: progresso da "query" e navegação ---------- */
  function scroll() {
    const fill = $("#qp-fill"), lbl = $("#qp-label"), nav = $(".nav");
    const seccoes = $$("main section[id]"), navLinks = $$(".nav nav a");
    let pendente = false;
    const actualizar = () => {
      pendente = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, scrollY / max) : 0;
      fill.style.width = p * 100 + "%";
      lbl.textContent = `${fmt(Math.round(p * TOTAL_REGISTOS))} / ${fmt(TOTAL_REGISTOS)} linhas lidas`;
      nav.classList.toggle("scrolled", scrollY > 20);
      let actual = "";
      seccoes.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) actual = s.id; });
      navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + actual));
    };
    addEventListener("scroll", () => { if (!pendente) { pendente = true; requestAnimationFrame(actualizar); } }, { passive: true });
    actualizar();
  }

  /* ---------- títulos das secções descodificam ao entrar no ecrã ---------- */
  function titulos() {
    $$("h2[data-decode]").forEach((h) => {
      const texto = h.textContent;
      if (!REDUZIR) h.textContent = texto.replace(/\S/g, "·");
      quandoVisivel(h, () => decode(h, texto, 800), 0.6);
    });
  }

  // arranque
  titulos(); kmeans(); graficoProjectos(); heatmap(); pipeline(); contacto(); scroll();
  arranque().then(hero);
})();
