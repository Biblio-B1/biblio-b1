// Site local de révision du DST de maths : accueil, cours, DST blanc, exercices et formulaire.
// Navigation par l'adresse (#/cours, #/exercices/log2…), progression gardée dans le navigateur.
(function () {
  const D = window.DST_DATA;
  const app = document.getElementById("app");
  const MARKS_KEY = "dst-maths:marks";
  const TIMER_KEY = "dst-maths:timer";

  const LESSON_ORDER = ["karnaugh", "fonction", "parite", "derivees", "limites", "reciproque", "puissances", "log2", "log10", "logprops", "logeq"];
  const lessons = Object.fromEntries(D.lessons.map((l) => [l.id, l]));
  const blanc = D.chapters.find((c) => c.id === "dst-blanc");
  const chapters = D.chapters.filter((c) => c.id !== "dst-blanc");
  const allExercises = D.chapters.flatMap((c) => c.exercises.map((ex) => ({ ex, c })));

  // ---------- outils ----------
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
  const key = (c, ex) => `${c.id}-${ex.id}`;
  const readMarks = () => {
    try {
      return JSON.parse(localStorage.getItem(MARKS_KEY) || "{}");
    } catch {
      return {};
    }
  };
  let marks = readMarks();
  const saveMarks = () => {
    try {
      localStorage.setItem(MARKS_KEY, JSON.stringify(marks));
    } catch {
      /* stockage indisponible : la progression n'est pas gardée */
    }
  };
  const pdfHref = (l) => (l.pdf ? encodeURI(l.pdf) + (l.page ? `#page=${l.page}` : "") : null);
  const LEVELS = { 1: "★ facile", 2: "★★ moyen", 3: "★★★ complet" };
  const daysLeft = () => {
    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const [y, m, d] = D.examDate.split("-").map(Number);
    return Math.round((Date.UTC(y, m - 1, d) - today) / 86400000);
  };
  const chapterOfLesson = (id) => chapters.filter((c) => c.lesson === id);
  const GROUPS = [
    { id: "karnaugh", title: "Karnaugh", chapters: ["karnaugh"] },
    { id: "fonctions", title: "Fonctions", chapters: ["fonctions", "parite", "derivees", "limites", "reciproque"] },
    { id: "logarithmes", title: "Logarithmes", chapters: ["puissances", "log2", "log10", "proprietes", "equations"] },
  ];
  const hrefOf = (c) => (c.id === "dst-blanc" ? "#/dst-blanc" : `#/exercices/${c.id}`);

  // Une correction ou un exemple : une ligne avec retour à la ligne est un tableau (texte à chasse fixe).
  const stepsHtml = (steps) =>
    `<ol>${steps.map((s) => (s.includes("\n") ? `<li class="pre"><pre>${esc(s)}</pre></li>` : `<li>${esc(s)}</li>`)).join("")}</ol>`;

  function lessonBody(l) {
    const href = pdfHref(l);
    return `
      <ul>${l.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
      ${l.example ? `<div class="example"><strong>Exemple corrigé.</strong> ${esc(l.example.q)}${stepsHtml(l.example.steps)}</div>` : ""}
      ${href ? `<p class="more">Dans le PDF : <a href="${href}" target="_blank">${esc(l.label)}${l.page ? `, page ${l.page}` : ""}</a></p>` : ""}`;
  }

  // ---------- carte d'exercice ----------
  function stateLabel(m) {
    return m === "ok" ? "✓ Réussi" : "À revoir";
  }

  function exerciseCard(c, ex, num, opts = {}) {
    const k = key(c, ex);
    const m = marks[k];
    const lesson = lessons[ex.lesson || c.lesson];
    return `
      <article class="ex ${m || ""}" id="${k}" data-key="${k}">
        <span class="in-margin" aria-hidden="true">${num}</span>
        <div class="ex-head">
          <h3><span class="sr-only">Exercice ${num} : </span>${esc(ex.title)}</h3>
          <span class="level">${LEVELS[ex.level] || ""}</span>
          ${ex.dst && !opts.noTag ? `<span class="tag">Type DST</span>` : ""}
          ${m ? `<span class="state ${m}">${stateLabel(m)}</span>` : ""}
        </div>
        <p class="statement">${esc(ex.statement)}</p>
        ${
          opts.locked
            ? `<p class="locked">Le cours, l'indice et la correction apparaissent quand tu cliques sur « J'ai fini ».</p>`
            : `<div class="row">
          ${lesson ? `<button class="btn" data-toggle="course" aria-pressed="false">Cours</button>` : ""}
          ${ex.hint ? `<button class="btn" data-toggle="hint" aria-pressed="false">Indice</button>` : ""}
          <button class="btn primary" data-toggle="solution" aria-pressed="false">Voir la correction</button>
        </div>
        ${
          lesson
            ? `<div class="panel course" data-panel="course" hidden>
          <h4>Rappel de cours : ${esc(lesson.title)}</h4>
          ${lessonBody(lesson)}
          <p class="more"><a href="#/cours/${lesson.id}">Ouvrir la fiche complète</a></p>
        </div>`
            : ""
        }
        ${ex.hint ? `<div class="panel hint" data-panel="hint" hidden><strong>Indice.</strong> ${esc(ex.hint)}</div>` : ""}
        <div class="panel solution" data-panel="solution" hidden>
          <h4>Correction</h4>
          ${stepsHtml(ex.solution)}
          <div class="row mark-row">
            <span class="muted">Tu l'avais ?</span>
            <button class="btn small" data-mark="ok" aria-pressed="${m === "ok"}">✓ Réussi</button>
            <button class="btn small" data-mark="review" aria-pressed="${m === "review"}">À revoir</button>
          </div>
        </div>`
        }
      </article>`;
  }

  function wireCards(root) {
    root.querySelectorAll("[data-toggle]").forEach((b) =>
      b.addEventListener("click", () => {
        const panel = b.closest(".ex").querySelector(`[data-panel="${b.dataset.toggle}"]`);
        panel.hidden = !panel.hidden;
        b.setAttribute("aria-pressed", String(!panel.hidden));
      }),
    );
    root.querySelectorAll("[data-mark]").forEach((b) =>
      b.addEventListener("click", () => {
        const card = b.closest(".ex");
        const k = card.dataset.key;
        if (marks[k] === b.dataset.mark) delete marks[k];
        else marks[k] = b.dataset.mark;
        saveMarks();
        // La correction reste ouverte : on met juste la carte à jour.
        card.classList.remove("ok", "review");
        if (marks[k]) card.classList.add(marks[k]);
        card.querySelectorAll("[data-mark]").forEach((x) => x.setAttribute("aria-pressed", String(marks[k] === x.dataset.mark)));
        let state = card.querySelector(".state");
        if (!marks[k]) {
          if (state) state.remove();
        } else {
          if (!state) {
            state = document.createElement("span");
            card.querySelector(".ex-head").appendChild(state);
          }
          state.className = `state ${marks[k]}`;
          state.textContent = stateLabel(marks[k]);
        }
      }),
    );
  }

  // ---------- pages ----------
  function home() {
    const total = allExercises.length;
    const done = allExercises.filter(({ c, ex }) => marks[key(c, ex)] === "ok").length;
    const review = allExercises.filter(({ c, ex }) => marks[key(c, ex)] === "review").length;
    const n = daysLeft();
    const date = new Date(`${D.examDate}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    const countdown = n > 0 ? `J-${n}` : n === 0 ? "Jour J" : "Passé";
    app.innerHTML = `
      <section class="hero">
        <p class="countdown" aria-label="${n > 0 ? `${n} jours avant le DST` : countdown}">${countdown}</p>
        <div>
          <h1>DST de maths</h1>
          <p>Le ${date}. Cinq exercices sur Karnaugh, les fonctions et les logarithmes.</p>
        </div>
      </section>

      <div class="progress">
        <div class="progress-head">
          <span><strong>${done} sur ${total}</strong> exercices réussis</span>
          ${review ? `<span>${review} à revoir</span>` : ""}
        </div>
        <div class="squares">
          ${allExercises
            .map(({ c, ex }) => {
              const m = marks[key(c, ex)];
              return `<a href="${hrefOf(c)}" class="${m || ""} ${c.id === "dst-blanc" ? "blanc" : ""}" title="${esc(c.title)} : ${esc(ex.title)}" aria-label="${esc(c.title)} : ${esc(ex.title)}${m ? `, ${m === "ok" ? "réussi" : "à revoir"}` : ""}"></a>`;
            })
            .join("")}
        </div>
        <div class="legend"><span><i class="ok"></i>réussi</span><span><i class="review"></i>à revoir</span><span><i></i>pas encore fait</span><span>Un carreau par exercice, les 5 premiers sont le DST blanc.</span></div>
      </div>

      <h2>Le sujet, exercice par exercice</h2>
      <p class="source">Du DS IA, seuls les tableaux de Karnaugh reviennent. Numération, calcul binaire, logique et algèbre de Boole ne tombent pas.</p>
      <ol class="programme">
        <li><span class="in-margin" aria-hidden="true">1</span><strong>Un problème de Karnaugh.</strong> Traduire l'énoncé en table de vérité, remplir le tableau, faire les paquets, donner l'équation simplifiée.</li>
        <li><span class="in-margin" aria-hidden="true">2</span><strong>Fonctions.</strong> Image, antécédent, domaine de définition, parité.</li>
        <li><span class="in-margin" aria-hidden="true">3</span><strong>Dérivées, variations et limites.</strong> Tableau de variation, extremums, asymptotes.</li>
        <li><span class="in-margin" aria-hidden="true">4</span><strong>Logarithmes.</strong> Puissances de 2, log₂, log décimal et règles de calcul (produit, quotient, inverse, puissance).</li>
        <li><span class="in-margin" aria-hidden="true">5</span><strong>Équations avec des logarithmes,</strong> et l'inconnue en exposant (2ˣ = b).</li>
      </ol>

      <h2>Réviser</h2>
      <div class="paths">
        <a href="#/cours"><h3>Cours</h3><p>${D.lessons.length} fiches, chacune avec la méthode et un exemple corrigé.</p></a>
        <a href="#/dst-blanc"><h3>DST blanc</h3><p>Les 5 exercices du sujet, chronométrés, corrigés à la fin.</p></a>
        <a href="#/exercices"><h3>Exercices</h3><p>${total - blanc.exercises.length} exercices par chapitre, avec indice, rappel de cours et correction.</p></a>
        <a href="#/formulaire"><h3>Formulaire</h3><p>Ce qui s'apprend par cœur, sur une page à imprimer.</p></a>
      </div>

      <h2>Les PDF du cours</h2>
      <div class="docs">
        <a class="btn" href="${encodeURI(D.pdfFonctions)}" target="_blank">Fonctions, dérivées et limites</a>
        <a class="btn" href="${encodeURI(D.soutien)}" target="_blank">Série de soutien n°1</a>
        <a class="btn" href="${encodeURI(D.pdfBoole)}" target="_blank">Algèbre booléenne</a>
      </div>
      <p class="muted">Les logarithmes n'ont pas de PDF : les fiches du site couvrent ce qui est demandé.</p>`;
  }

  function cours(focus) {
    app.innerHTML = `
      <h1>Cours</h1>
      <p class="lead">Une fiche par notion, dans l'ordre du sujet. Chacune finit par un exemple corrigé et renvoie aux exercices du chapitre.</p>
      <div class="chips">${LESSON_ORDER.map((id) => `<a href="#/cours/${id}" class="${focus === id ? "on" : ""}">${esc(lessons[id].title)}</a>`).join("")}</div>
      ${LESSON_ORDER.map((id) => {
        const l = lessons[id];
        const chaps = chapterOfLesson(id);
        return `<section class="lesson" id="lesson-${id}">
          <h2>${esc(l.title)}</h2>
          ${lessonBody(l)}
          ${chaps.length ? `<p class="row" style="margin:16px 0 0">${chaps.map((c) => `<a class="btn small" href="#/exercices/${c.id}">S'entraîner : ${esc(c.title)}</a>`).join("")}</p>` : ""}
        </section>`;
      }).join("")}`;
    if (focus) {
      const el = document.getElementById(`lesson-${focus}`);
      if (el) el.scrollIntoView();
    }
  }

  // Chronomètre du DST blanc : temps écoulé, gardé même si on recharge la page.
  function readTimer() {
    try {
      return JSON.parse(localStorage.getItem(TIMER_KEY) || "null") || { elapsed: 0, startedAt: null, finished: false };
    } catch {
      return { elapsed: 0, startedAt: null, finished: false };
    }
  }
  function saveTimer(t) {
    try {
      localStorage.setItem(TIMER_KEY, JSON.stringify(t));
    } catch {
      /* rien */
    }
  }
  let tick = null;

  function dstBlanc() {
    const t = readTimer();
    const elapsed = () => t.elapsed + (t.startedAt ? Date.now() - t.startedAt : 0);
    const fmt = (ms) => {
      const s = Math.floor(ms / 1000);
      return `${Math.floor(s / 3600)} h ${String(Math.floor((s % 3600) / 60)).padStart(2, "0")} min ${String(s % 60).padStart(2, "0")} s`;
    };
    app.innerHTML = `
      <h1>DST blanc</h1>
      <p class="lead">Cinq exercices, dans l'ordre du sujet du 17 décembre. Fais-les sur papier, sans calculatrice sauf quand l'énoncé donne log 2 ou log 3. Quand tu as tout fini, les corrections s'affichent et tu te notes exercice par exercice.</p>
      <div class="sticky-tools row">
        <span class="timer" id="timer" role="timer">${fmt(elapsed())}</span>
        <button class="btn" id="t-start">${t.startedAt ? "Pause" : elapsed() ? "Reprendre" : "Démarrer le chrono"}</button>
        <button class="btn" id="t-reset">Remettre à zéro</button>
        <span class="spacer"></span>
        ${t.finished ? `<button class="btn" id="t-again">Recommencer le sujet</button>` : `<button class="btn primary" id="t-finish">J'ai fini</button>`}
      </div>
      ${blanc.exercises.map((ex, i) => exerciseCard(blanc, ex, i + 1, { locked: !t.finished, noTag: true })).join("")}
      ${t.finished ? `<p class="muted">Temps total : ${fmt(elapsed())}. Pour retravailler un point faible, va dans <a href="#/exercices">Exercices</a>.</p>` : ""}`;
    const timerEl = document.getElementById("timer");
    clearInterval(tick);
    tick = setInterval(() => {
      if (timerEl.isConnected) timerEl.textContent = fmt(elapsed());
      else clearInterval(tick);
    }, 500);
    document.getElementById("t-start").addEventListener("click", () => {
      if (t.startedAt) {
        t.elapsed = elapsed();
        t.startedAt = null;
      } else t.startedAt = Date.now();
      saveTimer(t);
      dstBlanc();
    });
    document.getElementById("t-reset").addEventListener("click", () => {
      saveTimer({ elapsed: 0, startedAt: null, finished: t.finished });
      dstBlanc();
    });
    const finish = document.getElementById("t-finish");
    if (finish)
      finish.addEventListener("click", () => {
        t.elapsed = elapsed();
        t.startedAt = null;
        t.finished = true;
        saveTimer(t);
        dstBlanc();
      });
    const again = document.getElementById("t-again");
    if (again)
      again.addEventListener("click", () => {
        blanc.exercises.forEach((ex) => delete marks[key(blanc, ex)]);
        saveMarks();
        saveTimer({ elapsed: 0, startedAt: null, finished: false });
        dstBlanc();
      });
    wireCards(app);
  }

  // Un groupe par partie du DST. On accepte aussi un id de chapitre dans l'adresse (#/exercices/log2).
  function exercices(arg) {
    const only = sessionStorage.getItem("dst-maths:only") === "1";
    const fromChapter = GROUPS.find((g) => g.chapters.includes(arg));
    const groupId = fromChapter ? fromChapter.id : arg;
    const shown = GROUPS.filter((g) => !groupId || g.id === groupId);
    app.innerHTML = `
      <h1>Exercices</h1>
      <p class="lead">Les trois parties du DST, du plus simple au plus complet. « Cours » rappelle la méthode, « Indice » donne une piste, la correction détaille chaque étape.</p>
      <div class="chips">
        <a href="#/exercices" class="${groupId ? "" : "on"}">Tout</a>
        ${GROUPS.map((g) => `<a href="#/exercices/${g.id}" class="${groupId === g.id ? "on" : ""}">${g.title}</a>`).join("")}
      </div>
      <label class="check"><input type="checkbox" id="only" ${only ? "checked" : ""}/> Masquer les exercices réussis</label>
      ${shown
        .map((g) => {
          const chaps = g.chapters.map((id) => chapters.find((c) => c.id === id));
          const all = chaps.flatMap((c) => c.exercises.map((ex) => ({ c, ex })));
          const done = all.filter(({ c, ex }) => marks[key(c, ex)] === "ok").length;
          let num = 0;
          const body = chaps
            .map((c) => {
              const list = c.exercises.map((ex) => ({ ex, n: ++num })).filter(({ ex }) => !only || marks[key(c, ex)] !== "ok");
              return `<div id="chap-${c.id}">
                ${chaps.length > 1 ? `<h3 class="subchapter">${esc(c.title)} <a class="muted" href="#/cours/${c.lesson}">fiche de cours</a></h3>` : ""}
                ${list.map(({ ex, n }) => exerciseCard(c, ex, n)).join("")}
              </div>`;
            })
            .join("");
          return `<section class="chapter">
            <h2>${g.title} <span class="muted">${done} sur ${all.length} réussis</span></h2>
            ${chaps.length === 1 ? `<p class="source">D'après ${esc(chaps[0].source)}. <a href="#/cours/${chaps[0].lesson}">Relire la fiche de cours</a></p>` : ""}
            ${only && done === all.length ? `<p class="locked">Tout est réussi dans cette partie.</p>` : body}
          </section>`;
        })
        .join("")}`;
    document.getElementById("only").addEventListener("change", (e) => {
      sessionStorage.setItem("dst-maths:only", e.target.checked ? "1" : "0");
      exercices(arg);
    });
    wireCards(app);
    if (fromChapter) {
      const el = document.getElementById(`chap-${arg}`);
      if (el) setTimeout(() => el.scrollIntoView(), 0);
    } else window.scrollTo(0, 0);
  }


  function formulaire() {
    const tr = (cells, th) => `<tr>${cells.map((x) => (th ? `<th>${x}</th>` : `<td>${x}</td>`)).join("")}</tr>`;
    const table = (head, rows, cls = "") => `<div class="table-scroll"><table class="${cls}">${tr(head, true)}${rows.map((r) => tr(r)).join("")}</table></div>`;
    app.innerHTML = `
      <div class="formulaire">
        <h1>Formulaire</h1>
        <p class="lead">Ce qui s'apprend par cœur pour le DST. <button class="btn small" onclick="window.print()">Imprimer</button></p>

        <h2>Karnaugh</h2>
        ${table(
          ["Règle", "À retenir"],
          [
            ["Nombre de lignes", "n variables → 2ⁿ lignes"],
            ["Ordre des cases", "00, 01, 11, 10 (code de Gray)"],
            ["Disposition", "3 variables : lignes A, colonnes BC ; 4 variables : lignes AB, colonnes CD"],
            ["Paquets", "1, 2, 4, 8 ou 16 cases, rectangles, les plus grands possibles"],
            ["Bords", "la 1re et la dernière colonne (ou ligne) sont voisines ; les 4 coins aussi"],
            ["Lecture", "on garde les variables qui ne changent pas : 1 → A, 0 → Ā"],
          ],
        )}

        <h2>Domaine de définition</h2>
        ${table(
          ["Expression", "Condition"],
          [
            ["A(x) / B(x)", "B(x) ≠ 0"],
            ["√A(x)", "A(x) ≥ 0"],
            ["log A(x), log₂ A(x)", "A(x) > 0"],
          ],
        )}

        <h2>Parité</h2>
        ${table(
          ["", "Paire", "Impaire"],
          [
            ["Définition", "f(−x) = f(x)", "f(−x) = −f(x)"],
            ["Courbe", "symétrique par rapport à l'axe vertical", "symétrique par rapport à l'origine"],
            ["Exemples", "x², x⁴, |x|", "x, x³, 1/x"],
          ],
        )}

        <h2>Dérivées</h2>
        ${table(
          ["f(x)", "f'(x)"],
          [
            ["k (constante)", "0"],
            ["x", "1"],
            ["xⁿ", "n·xⁿ⁻¹"],
            ["1/x", "−1/x²"],
            ["√x", "1/(2√x)"],
            ["eˣ", "eˣ"],
            ["ln x", "1/x"],
            ["u + v", "u' + v'"],
            ["k·u", "k·u'"],
            ["u·v", "u'v + uv'"],
            ["u/v", "(u'v − uv')/v²"],
            ["f(ax + b)", "a·f'(ax + b)"],
          ],
        )}
        <p>f' &gt; 0 : f croissante. f' &lt; 0 : f décroissante. Si f' s'annule en changeant de signe, f a un extremum.</p>

        <h2>Limites</h2>
        ${table(
          ["Cas", "Méthode"],
          [
            ["Formes indéterminées", "∞ − ∞, 0 × ∞, ∞/∞, 0/0"],
            ["Polynôme en ±∞", "limite du terme de plus haut degré"],
            ["Fraction en ±∞", "quotient des termes de plus haut degré"],
            ["0/0 en a", "factoriser par (x − a) puis simplifier"],
            ["nombre/0 en a", "signe du dénominateur à gauche et à droite → asymptote x = a"],
            ["f(x) → ℓ en ±∞", "asymptote horizontale y = ℓ"],
            ["Racines", "quantité conjuguée : (√A − √B)(√A + √B) = A − B"],
          ],
        )}

        <h2>Puissances de 2</h2>
        ${table(
          ["n", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "16", "20"],
          [["2ⁿ", "1", "2", "4", "8", "16", "32", "64", "128", "256", "512", "1 024", "65 536", "≈ 10⁶"]],
          "pow",
        )}
        <p>aⁿ × aᵐ = aⁿ⁺ᵐ ; aⁿ / aᵐ = aⁿ⁻ᵐ ; (aⁿ)ᵐ = aⁿˣᵐ ; a⁰ = 1 ; a⁻ⁿ = 1/aⁿ. Avec n bits, on code 2ⁿ valeurs (de 0 à 2ⁿ − 1).</p>

        <h2>Logarithmes</h2>
        ${table(
          ["Règle", "Formule (a > 0, b > 0)"],
          [
            ["Définition (base 2)", "log₂(x) = y ⟺ 2ʸ = x"],
            ["Définition (base 10)", "log(x) = y ⟺ 10ʸ = x"],
            ["Valeurs", "log 1 = 0 ; log 10 = 1 ; log 10ⁿ = n ; log₂ 2ⁿ = n"],
            ["Produit → somme", "log(ab) = log a + log b"],
            ["Quotient → différence", "log(a/b) = log a − log b"],
            ["Inverse", "log(1/a) = −log a"],
            ["Puissance → produit", "log(aⁿ) = n log a"],
            ["Changement de base", "log₂ x = log x / log 2"],
            ["Valeurs utiles", "log 2 ≈ 0,301 ; log 3 ≈ 0,477 ; log 5 ≈ 0,699"],
          ],
        )}
        <p>Pièges : log(a + b) ≠ log a + log b ; log(a/b) ≠ log a / log b ; log n'existe que pour x &gt; 0.</p>

        <h2>Équations avec des logarithmes</h2>
        ${table(
          ["Équation", "Solution"],
          [
            ["log A = k", "A = 10ᵏ (avec A > 0)"],
            ["log₂ A = k", "A = 2ᵏ"],
            ["log A = log B", "A = B (avec A > 0 et B > 0)"],
            ["log A + log B = k", "log(AB) = k, puis AB = 10ᵏ"],
            ["2ˣ = b", "x = log₂ b = log b / log 2"],
            ["2ⁿ ≥ b", "n ≥ log₂ b (log est croissant, le sens ne change pas)"],
          ],
        )}
        <p>Écris toujours les conditions d'existence avant de résoudre, et vérifie les solutions à la fin.</p>
      </div>`;
  }

  // ---------- routeur ----------
  function route() {
    const [page, arg] = location.hash.replace(/^#\/?/, "").split("/");
    document.querySelectorAll("[data-nav]").forEach((a) => {
      const on = a.dataset.nav === (page || "accueil");
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    clearInterval(tick);
    if (page === "cours") cours(arg);
    else if (page === "dst-blanc") dstBlanc();
    else if (page === "exercices") exercices(arg);
    else if (page === "formulaire") formulaire();
    else home();
    if (!((page === "cours" || page === "exercices") && arg)) window.scrollTo(0, 0);
    document.title = `DST de maths · ${({ cours: "cours", "dst-blanc": "DST blanc", exercices: "exercices", formulaire: "formulaire" })[page] || "révisions"}`;
  }
  window.addEventListener("hashchange", route);
  route();
})();
