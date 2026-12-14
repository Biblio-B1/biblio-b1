// Entraînement au DST de Mathématiques pour l'informatique (17 décembre 2026). Le DST compte
// 5 exercices : un problème de tableaux de Karnaugh, les fonctions (dérivées, variations, limites)
// et les logarithmes (puissances de 2, log décimal, propriétés de calcul, équations). Rien d'autre
// du sujet de DS IA n'y figure. On propose donc un DST blanc de 5 exercices, puis des exercices
// complets par chapitre, tirés du cours « Fonctions, dérivées et limites », de sa série de soutien et
// des séries d'algèbre de Boole. Chaque exercice a un indice, une correction détaillée et un lien
// vers un cours rapide (avec le document complet dans Biblio quand il existe).

export type MathExercise = {
  id: string;
  title: string;
  /** 1 : application directe ; 2 : plusieurs étapes ; 3 : approfondissement. */
  level: 1 | 2 | 3;
  /** Même forme qu'un exercice du DST. */
  dst?: boolean;
  statement: string;
  /** Code ou pseudo-code de l'énoncé, en police à chasse fixe. */
  code?: string;
  hint?: string;
  /** Correction, étape par étape. */
  solution: string[];
  /** Cours rapide à revoir (sinon celui du chapitre). */
  lesson?: string;
};

export type MathChapter = {
  id: string;
  title: string;
  source: string;
  /** Cours rapide associé au chapitre. */
  lesson: string;
  exercises: MathExercise[];
};

/** Un cours rapide : l'essentiel pour résoudre l'exercice, et où le revoir en entier dans Biblio. */
export type MathLesson = {
  id: string;
  title: string;
  points: string[];
  doc?: { id: string; title: string; where?: string };
};

export type RevisionSet = {
  id: string;
  title: string;
  subjectLabel: string;
  matches: (s: { name: string; slug: string }) => boolean;
  /** Date du contrôle (AAAA-MM-JJ) : épinglé jusqu'à ce jour inclus. Sans date : toujours épinglé. */
  examDate?: string;
  lessons: Record<string, MathLesson>;
  chapters: MathChapter[];
};

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export const isMathsSubject = (s: { name: string; slug: string }) => fold(`${s.name} ${s.slug}`).includes("math");

// Documents de la matière dans Biblio.
const COURS_FONCTIONS = { id: "a8b0c493-62be-437e-a8b5-9cc05bced935", title: "Cours - Fonctions, dérivées et limites" };
const COURS_BOOLE = { id: "2ace9094-0d9d-47c6-9992-951777ea2ecc", title: "Cours Algèbre booléenne (30.10.2026)" };

const LESSONS: MathLesson[] = [
  {
    id: "karnaugh",
    title: "Tableaux de Karnaugh",
    points: [
      "Table de vérité : avec n variables d'entrée, il y a 2ⁿ lignes (3 variables → 8, 4 variables → 16).",
      "Somme de produits : un produit par ligne où S = 1 ; une variable qui vaut 0 est barrée (Ā), une variable qui vaut 1 est écrite telle quelle (A).",
      "Le tableau : 3 variables → lignes A, colonnes BC ; 4 variables → lignes AB, colonnes CD. Ordre de Gray : 00, 01, 11, 10 (une seule variable change d'une case à sa voisine).",
      "Regrouper les 1 par paquets de 1, 2, 4, 8 ou 16 cases (des rectangles), les plus grands possibles et le moins de paquets possible. Une case peut servir dans plusieurs paquets.",
      "Les bords se touchent : la 1re et la dernière colonne sont voisines, la 1re et la dernière ligne aussi, et les 4 coins forment un paquet.",
      "Pour chaque paquet, on garde seulement les variables qui ne changent pas : 1 → A, 0 → Ā. Un paquet de 2 élimine 1 variable, de 4 en élimine 2, de 8 en élimine 3.",
      "L'équation simplifiée est la somme (OU, +) des produits de tous les paquets.",
      "Méthode pour un problème : 1) nommer les entrées et la sortie ; 2) traduire chaque phrase de l'énoncé en conditions ; 3) table de vérité ; 4) tableau de Karnaugh ; 5) paquets et équation ; 6) vérifier l'équation sur une ou deux lignes de la table.",
    ],
    doc: { ...COURS_BOOLE, where: "partie sur les tableaux de Karnaugh" },
  },
  {
    id: "fonction",
    title: "Image, antécédent, domaine de définition",
    points: [
      "Image de a : on calcule f(a) en remplaçant x par a (parenthèses autour des nombres négatifs). Un nombre a une seule image.",
      "Antécédents de b : on résout l'équation f(x) = b. Il peut y en avoir 0, 1 ou plusieurs.",
      "Équation produit nul : A × B = 0 ⟺ A = 0 ou B = 0. Ne jamais diviser par x : on factorise.",
      "Domaine : les x pour lesquels on peut calculer f(x). Interdits : un dénominateur nul (B(x) ≠ 0), une racine carrée d'un négatif (A(x) ≥ 0), un logarithme d'un nombre ≤ 0 (A(x) > 0).",
      "Exemples : 1/(x − 3) → ℝ \\ {3} ; √(x + 2) → [−2 ; +∞[ ; log(5 − x) → ]−∞ ; 5[.",
      "Fonction affine f(x) = ax + b : droite, a = pente (a > 0 croissante, a < 0 décroissante), b = f(0). Par deux points A et B : a = (yB − yA)/(xB − xA), puis b = yA − a × xA.",
    ],
    doc: { ...COURS_FONCTIONS, where: "§ 1.2 à 1.4, pages 3 à 6" },
  },
  {
    id: "parite",
    title: "Fonctions paires et impaires",
    points: [
      "1) Vérifier que le domaine est symétrique par rapport à 0 (si x est dedans, −x aussi). Sinon : ni paire ni impaire.",
      "2) Calculer f(−x) en remplaçant x par (−x), avec les parenthèses : (−x)² = x², (−x)³ = −x³.",
      "3) f(−x) = f(x) → paire (courbe symétrique par rapport à l'axe vertical). f(−x) = −f(x) → impaire (symétrique par rapport à l'origine).",
      "4) Sinon, un contre-exemple : comparer f(1) et f(−1).",
      "Puissances : xⁿ est paire si n est pair, impaire si n est impair.",
      "Produit ou quotient : paire × paire = paire ; impaire × impaire = paire ; paire × impaire = impaire (règle des signes).",
    ],
    doc: { ...COURS_FONCTIONS, where: "§ 1.5, pages 6 et 7" },
  },
  {
    id: "derivees",
    title: "Dérivées et variations",
    points: [
      "Dérivées à connaître : k → 0 ; x → 1 ; xⁿ → n·xⁿ⁻¹ ; 1/x → −1/x² ; √x → 1/(2√x) ; eˣ → eˣ ; ln x → 1/x.",
      "Règles : (k·u)' = k·u' ; (u + v)' = u' + v' ; (u·v)' = u'v + uv' ; (u/v)' = (u'v − uv')/v² ; f(ax + b) se dérive en a × f'(ax + b).",
      "Lien avec les variations : f' > 0 → f croissante ; f' < 0 → f décroissante ; f' s'annule en changeant de signe → extremum (maximum si + puis −, minimum si − puis +).",
      "Méthode en 5 étapes : 1) domaine ; 2) calculer f'(x) et le factoriser ; 3) tableau de signes de f'(x) ; 4) tableau de variation (↗ si f' > 0, ↘ si f' < 0) ; 5) calculer f aux extremums et aux bornes.",
      "Second degré ax² + bx + c : f'(x) = 2ax + b s'annule en x = −b/(2a), le sommet de la parabole.",
    ],
    doc: { ...COURS_FONCTIONS, where: "§ 2.1 à 2.3, pages 10 à 13" },
  },
  {
    id: "limites",
    title: "Limites",
    points: [
      "Limites de référence : en +∞, xⁿ → +∞ et 1/xⁿ → 0. En 0⁺, 1/x → +∞ ; en 0⁻, 1/x → −∞.",
      "On calcule « morceau par morceau ». Formes indéterminées : ∞ − ∞, 0 × ∞, ∞/∞ et 0/0. Il faut alors transformer l'expression.",
      "En ±∞, un polynôme a la limite de son terme de plus haut degré. Une fraction : on garde le quotient des termes de plus haut degré (degré du haut < degré du bas → 0 ; degrés égaux → quotient des coefficients ; degré du haut > degré du bas → ±∞).",
      "Forme 0/0 en un réel a : factoriser le numérateur et le dénominateur par (x − a), simplifier, puis remplacer x par a.",
      "Forme « nombre / 0 » : regarder le signe du dénominateur à gauche (a⁻) et à droite (a⁺) → ±∞ : la droite x = a est une asymptote verticale.",
      "Si f(x) → ℓ en ±∞, la droite y = ℓ est une asymptote horizontale.",
      "Racines : multiplier et diviser par la quantité conjuguée, car (√A − √B)(√A + √B) = A − B.",
      "Croissances comparées en +∞ : l'exponentielle l'emporte sur les puissances, qui l'emportent sur le logarithme (ln x / x → 0).",
    ],
    doc: { ...COURS_FONCTIONS, where: "séance 3, pages 16 à 19" },
  },
  {
    id: "reciproque",
    title: "Composition et fonction réciproque",
    points: [
      "(g ∘ f)(x) = g(f(x)) : on applique f d'abord, puis g. En général g ∘ f ≠ f ∘ g : l'ordre compte.",
      "Réciproque : poser y = f(x), isoler x en fonction de y, puis renommer la variable : f⁻¹(x) = …",
      "Vérifier : f⁻¹(f(x)) = x. Les courbes de f et f⁻¹ sont symétriques par rapport à la droite y = x.",
      "Exemples : ax + b → (x − b)/a ; x² sur [0 ; +∞[ → √x ; 2ˣ → log₂ x ; 10ˣ → log x.",
      "Attention : f⁻¹ n'est pas 1/f. Pour f(x) = 2x, f⁻¹(x) = x/2 mais 1/f(x) = 1/(2x).",
    ],
    doc: { ...COURS_FONCTIONS, where: "§ 2.4 et 2.5, pages 13 et 14" },
  },
  {
    id: "puissances",
    title: "Puissances et puissances de 2",
    points: [
      "aⁿ × aᵐ = aⁿ⁺ᵐ ; aⁿ / aᵐ = aⁿ⁻ᵐ ; (aⁿ)ᵐ = aⁿˣᵐ ; a⁰ = 1 ; a⁻ⁿ = 1/aⁿ ; (a × b)ⁿ = aⁿ × bⁿ.",
      "Puissances de 2 : 2⁰ = 1, 2¹ = 2, 2² = 4, 2³ = 8, 2⁴ = 16, 2⁵ = 32, 2⁶ = 64, 2⁷ = 128, 2⁸ = 256, 2⁹ = 512, 2¹⁰ = 1 024, 2¹⁶ = 65 536, 2²⁰ ≈ 10⁶, 2³⁰ ≈ 10⁹.",
      "Écrire 4 = 2², 8 = 2³, 16 = 2⁴, 32 = 2⁵… pour tout ramener à des puissances de 2.",
      "Avec n bits on forme 2ⁿ valeurs, de 0 à 2ⁿ − 1 (8 bits → 256 valeurs, de 0 à 255).",
      "Unités : 1 ko = 10³ octets mais 1 Kio = 2¹⁰ = 1 024 octets ; 1 Mio = 2²⁰ octets ; 1 Gio = 2³⁰ octets. 1 octet = 8 bits.",
    ],
    doc: { ...COURS_FONCTIONS, where: "§ 1.1, page 2" },
  },
  {
    id: "log2",
    title: "Logarithme de base 2",
    points: [
      "Définition : pour x > 0, log₂(x) est l'exposant y tel que 2ʸ = x. Autrement dit : log₂(x) = y ⟺ 2ʸ = x.",
      "Donc log₂(2ⁿ) = n : log₂(1) = 0, log₂(2) = 1, log₂(8) = 3, log₂(1 024) = 10, log₂(1/2) = −1, log₂(1/8) = −3.",
      "log₂ n'existe que pour x > 0 et il est croissant : si 2ⁿ ≤ x < 2ⁿ⁺¹, alors n ≤ log₂(x) < n + 1 (ex. 64 < 100 < 128 → 6 < log₂ 100 < 7).",
      "log₂ et 2ˣ se « défont » : log₂(2ˣ) = x et 2^(log₂ x) = x. C'est la réciproque de 2ˣ.",
      "En informatique : il faut n bits pour coder N valeurs, avec n le plus petit entier tel que 2ⁿ ≥ N, soit n ≥ log₂ N. Une recherche dichotomique sur N éléments fait environ log₂ N étapes.",
      "Avec la calculatrice : log₂(x) = log(x) / log(2) ≈ log(x) / 0,301.",
    ],
  },
  {
    id: "log10",
    title: "Logarithme décimal (log)",
    points: [
      "Définition : pour x > 0, log(x) (logarithme décimal, parfois noté lg) est l'exposant y tel que 10ʸ = x : log(x) = y ⟺ 10ʸ = x.",
      "Donc log(10ⁿ) = n : log(1) = 0 ; log(10) = 1 ; log(1 000) = 3 ; log(0,01) = −2 ; log(√10) = 1/2.",
      "log n'existe que pour x > 0 : log(0) et log(−5) n'existent pas. log est croissant, négatif sur ]0 ; 1[, positif sur ]1 ; +∞[.",
      "Valeurs utiles : log 2 ≈ 0,301 ; log 3 ≈ 0,477 ; log 5 = log(10/2) = 1 − log 2 ≈ 0,699.",
      "Nombre de chiffres d'un entier N : partie entière de log(N), plus 1 (ex. log(2 024) ≈ 3,3 → 4 chiffres).",
    ],
  },
  {
    id: "logprops",
    title: "Propriétés de calcul des logarithmes",
    points: [
      "Pour a > 0 et b > 0 (vrai pour log, log₂ et ln) :",
      "Produit → somme : log(a × b) = log(a) + log(b).",
      "Quotient → différence : log(a / b) = log(a) − log(b).",
      "Inverse : log(1 / a) = −log(a).",
      "Puissance → produit : log(aⁿ) = n × log(a) (et log(√a) = ½ log(a)).",
      "Changement de base : log₂(x) = log(x) / log(2).",
      "Pièges : log(a + b) ≠ log(a) + log(b) ; log(a / b) ≠ log(a) / log(b) ; (log a)² ≠ 2 log(a).",
      "Pour simplifier une somme de logs : tout regrouper en un seul log avec les règles, puis calculer (ex. log 4 + log 25 = log 100 = 2).",
    ],
  },
  {
    id: "logeq",
    title: "Résoudre des équations avec des logarithmes",
    points: [
      "1) Conditions d'existence d'abord : tout ce qui est dans un log doit être > 0. On garde seulement les solutions qui les respectent.",
      "log(A) = k ⟺ A = 10ᵏ ; log₂(A) = k ⟺ A = 2ᵏ.",
      "log(A) = log(B) ⟺ A = B (avec A > 0 et B > 0).",
      "Somme de logs : log(A) + log(B) = log(A × B), puis on se ramène à log(A × B) = k.",
      "Inconnue en exposant : 2ˣ = b ⟺ x = log₂(b) = log(b) / log(2) ; 10ˣ = b ⟺ x = log(b). Si b est une puissance de 2, on compare les exposants (2ˣ = 32 = 2⁵ → x = 5).",
      "Inéquations : log et log₂ sont croissants, donc on garde le sens : 2ⁿ ≥ b ⟺ n ≥ log₂(b) ; log(x) < k ⟺ 0 < x < 10ᵏ.",
      "Toujours vérifier la solution dans l'équation de départ.",
    ],
  },
];

const CHAPTERS: MathChapter[] = [
  {
    id: "dst-blanc",
    title: "DST blanc (5 exercices)",
    source: "Même forme que le DST du 17 décembre : Karnaugh en problème, fonctions, logarithmes",
    lesson: "karnaugh",
    exercises: [
      {
        id: "dst1",
        title: "Exercice 1 — L'alarme de la salle serveurs (Karnaugh)",
        level: 3,
        dst: true,
        lesson: "karnaugh",
        statement:
          "Une alarme surveille une salle serveurs grâce à quatre capteurs : T (température trop élevée), V (ventilateur en panne), C (charge processeur > 90 %) et M (mode maintenance activé). Chaque capteur vaut 1 si la situation est vraie.\nL'alarme sonne (S = 1) :\n• hors maintenance, dès que la température est trop élevée ;\n• hors maintenance, si le ventilateur est en panne et que la charge est élevée ;\n• en maintenance, seulement si la température est trop élevée et que le ventilateur est en panne.\n1. Préciser les variables d'entrée, la variable de sortie et le nombre de lignes de la table de vérité.\n2. Donner les lignes (TVCM) où S = 1.\n3. Compléter le tableau de Karnaugh de S (lignes TV, colonnes CM).\n4. Faire les regroupements les plus grands possibles et en déduire l'équation simplifiée de S.\n5. Vérifier l'équation pour T = 0, V = 1, C = 1, M = 1.",
        hint: "Traduire chaque phrase : « hors maintenance » = M̄. Les colonnes CM = 00 et CM = 10 (M = 0) sont voisines par le bord.",
        solution: [
          "1. Entrées : T, V, C, M (4 variables) ; sortie : S ; 2⁴ = 16 lignes.",
          "2. Hors maintenance et T = 1 : 1000, 1010, 1100, 1110. Hors maintenance, V = 1 et C = 1 : 0110, 1110. En maintenance, T = 1 et V = 1 : 1101, 1111. Au total S = 1 pour 0110, 1000, 1010, 1100, 1101, 1110, 1111 (7 lignes).",
          "3. Tableau de Karnaugh :\nTV \\ CM   00  01  11  10\n   00      0   0   0   0\n   01      0   0   0   1\n   11      1   1   1   1\n   10      1   0   0   1",
          "4. Paquet de 4 : la ligne TV = 11 entière → T·V.",
          "Paquet de 4 : lignes TV = 11 et 10 (T = 1), colonnes 00 et 10 (M = 0, voisines par le bord) → T·M̄.",
          "Paquet de 2 : la case 0110 avec la case 1110 (colonne 10, lignes 01 et 11) → V·C·M̄.",
          "S = T·V + T·M̄ + V·C·M̄.",
          "5. T = 0, V = 1, C = 1, M = 1 : T·V = 0, T·M̄ = 0, V·C·M̄ = 1·1·0 = 0, donc S = 0. C'est bien la ligne 0111 de la table (en maintenance sans surchauffe, l'alarme ne sonne pas).",
        ],
      },
      {
        id: "dst2",
        title: "Exercice 2 — Domaine, images, antécédents, parité",
        level: 2,
        dst: true,
        lesson: "fonction",
        statement:
          "1. Donner le domaine de définition de g(x) = 2/(x − 5), h(x) = √(8 − 2x) et k(x) = log(x + 3).\n2. On pose f(x) = x² − 4x + 3.\na) Calculer f(0), f(−1) et f(1/2).\nb) Déterminer les antécédents de 3 par f.\nc) Vérifier que f(x) = (x − 1)(x − 3), puis donner les antécédents de 0.\n3. Étudier la parité de p(x) = x⁴ − 3x², q(x) = x³ + 2x et r(x) = x² + x.",
        hint: "Domaines : dénominateur ≠ 0, racine ≥ 0, log > 0. Antécédents de 3 : résoudre f(x) = 3, puis factoriser.",
        solution: [
          "1. g : x − 5 ≠ 0 → Dg = ℝ \\ {5}. h : 8 − 2x ≥ 0 → x ≤ 4 → Dh = ]−∞ ; 4]. k : x + 3 > 0 → x > −3 → Dk = ]−3 ; +∞[.",
          "2. a) f(0) = 3 ; f(−1) = 1 + 4 + 3 = 8 ; f(1/2) = 1/4 − 2 + 3 = 5/4.",
          "b) f(x) = 3 ⟺ x² − 4x = 0 ⟺ x(x − 4) = 0 ⟺ x = 0 ou x = 4. Les antécédents de 3 sont 0 et 4.",
          "c) (x − 1)(x − 3) = x² − 3x − x + 3 = x² − 4x + 3 ✓. f(x) = 0 ⟺ x = 1 ou x = 3.",
          "3. p(−x) = (−x)⁴ − 3(−x)² = x⁴ − 3x² = p(x) : p est paire.",
          "q(−x) = (−x)³ + 2(−x) = −x³ − 2x = −q(x) : q est impaire.",
          "r(1) = 2 et r(−1) = 1 − 1 = 0 : ni égaux, ni opposés, r n'est ni paire ni impaire.",
        ],
      },
      {
        id: "dst3",
        title: "Exercice 3 — Dérivée, variations et limites",
        level: 3,
        dst: true,
        lesson: "derivees",
        statement:
          "Soit f(x) = x³ − 3x + 1 définie sur ℝ.\n1. Calculer f'(x) et montrer que f'(x) = 3(x − 1)(x + 1).\n2. Dresser le tableau de signes de f'(x) et le tableau de variation de f (avec les limites en −∞ et +∞).\n3. Donner les extremums locaux de f.\n4. Soit g(x) = (x + 1)/(x − 2) sur ℝ \\ {2}. Calculer les limites de g en 2⁻, en 2⁺ et en +∞. En déduire les asymptotes de sa courbe.",
        hint: "3x² − 3 = 3(x² − 1) : identité remarquable. Pour g en 2, le numérateur tend vers 3 : regarder le signe de x − 2.",
        solution: [
          "1. f'(x) = 3x² − 3 = 3(x² − 1) = 3(x − 1)(x + 1).",
          "2. f'(x) s'annule en −1 et en 1 ; f'(x) > 0 sur ]−∞ ; −1[ et ]1 ; +∞[, f'(x) < 0 sur ]−1 ; 1[.",
          "f(−1) = −1 + 3 + 1 = 3 ; f(1) = 1 − 3 + 1 = −1. En ±∞, f a la limite de x³ : −∞ en −∞, +∞ en +∞.",
          "x      −∞        −1        1        +∞\nf'(x)       +     0    −    0    +\nf(x)   −∞   ↗    3    ↘   −1   ↗   +∞",
          "3. Maximum local 3 en x = −1 ; minimum local −1 en x = 1.",
          "4. En 2, x + 1 → 3. En 2⁻, x − 2 → 0⁻ donc g(x) → −∞ ; en 2⁺, x − 2 → 0⁺ donc g(x) → +∞.",
          "En +∞ : g(x) a la limite de x/x = 1.",
          "Asymptotes : verticale x = 2, horizontale y = 1.",
        ],
      },
      {
        id: "dst4",
        title: "Exercice 4 — Puissances de 2, log et propriétés",
        level: 2,
        dst: true,
        lesson: "logprops",
        statement:
          "1. Sans calculatrice : log₂(32), log₂(1/8), log₂(1 024), log(1 000), log(0,01), log(1).\n2. On donne log 2 ≈ 0,301 et log 3 ≈ 0,477. Calculer log 6, log 1,5, log 8, log(1/9) et log 20.\n3. Écrire sous la forme d'un seul logarithme, puis calculer :\nA = log 5 + log 4 − log 2\nB = 3 log 2 + log 125\nC = log₂ 48 − log₂ 3",
        hint: "Écrire chaque nombre comme une puissance de 2 ou de 10. Produit → somme, quotient → différence, puissance → produit.",
        solution: [
          "1. log₂(32) = log₂(2⁵) = 5 ; log₂(1/8) = log₂(2⁻³) = −3 ; log₂(1 024) = 10 ; log(1 000) = 3 ; log(0,01) = log(10⁻²) = −2 ; log(1) = 0.",
          "2. log 6 = log(2 × 3) = log 2 + log 3 ≈ 0,778.",
          "log 1,5 = log(3/2) = log 3 − log 2 ≈ 0,176.",
          "log 8 = log(2³) = 3 log 2 ≈ 0,903.",
          "log(1/9) = −log 9 = −2 log 3 ≈ −0,954.",
          "log 20 = log(2 × 10) = log 2 + 1 ≈ 1,301.",
          "3. A = log(5 × 4 / 2) = log 10 = 1.",
          "B = log(2³) + log 125 = log(8 × 125) = log 1 000 = 3.",
          "C = log₂(48/3) = log₂ 16 = 4.",
        ],
      },
      {
        id: "dst5",
        title: "Exercice 5 — Équations avec des logarithmes",
        level: 3,
        dst: true,
        lesson: "logeq",
        statement:
          "Résoudre :\n1. 2ˣ = 64\n2. 2ˣ = 1/16\n3. log(x) = 3\n4. log(2x − 4) = 1\n5. log(x) + log(x − 3) = 1\n6. 2ˣ = 10 (valeur approchée au centième, avec log 2 ≈ 0,301)\n7. Combien de bits faut-il au minimum pour numéroter 1 000 objets différents ?",
        hint: "Commencer par les conditions d'existence (5 : x > 3). log(A) = k ⟺ A = 10ᵏ.",
        solution: [
          "1. 64 = 2⁶, donc x = 6.",
          "2. 1/16 = 2⁻⁴, donc x = −4.",
          "3. log(x) = 3 ⟺ x = 10³ = 1 000.",
          "4. Condition : 2x − 4 > 0 ⟺ x > 2. log(2x − 4) = 1 ⟺ 2x − 4 = 10 ⟺ x = 7 (7 > 2 ✓).",
          "5. Conditions : x > 0 et x − 3 > 0, donc x > 3. log(x(x − 3)) = 1 ⟺ x² − 3x = 10 ⟺ x² − 3x − 10 = 0 ⟺ (x − 5)(x + 2) = 0.",
          "x = 5 ou x = −2 ; seul x = 5 respecte x > 3. S = {5}.",
          "6. x = log₂(10) = log(10)/log(2) = 1/0,301 ≈ 3,32.",
          "7. Il faut 2ⁿ ≥ 1 000, soit n ≥ log₂(1 000) ≈ 9,97. Donc n = 10 bits (2⁹ = 512 ne suffit pas, 2¹⁰ = 1 024 suffit).",
        ],
      },
    ],
  },
  {
    id: "karnaugh",
    title: "Karnaugh en problème",
    source: "Cours Algèbre booléenne (30.10), séries du 04/11 et de soutien (B5 à B8), DS",
    lesson: "karnaugh",
    exercises: [
      {
        id: "k1",
        title: "Vote à la majorité (3 juges)",
        level: 2,
        statement: "Trois juges A, B, C votent (1 = oui). Le candidat est admis (M = 1) si au moins deux juges votent oui.\na) Table de vérité de M.\nb) Somme de produits.\nc) Équation simplifiée par Karnaugh (lignes A, colonnes BC).",
        hint: "M = 1 pour 011, 101, 110, 111. Chaque 1 peut servir dans plusieurs regroupements.",
        solution: [
          "a) M = 1 pour ABC = 011, 101, 110 et 111 ; 0 sinon.",
          "b) M = Ā·B·C + A·B̄·C + A·B·C̄ + A·B·C.",
          "c) Karnaugh :\nA \\ BC   00  01  11  10\n  0       0   0   1   0\n  1       0   1   1   1",
          "Trois paquets de 2 autour de la case 111 : B·C (colonne 11), A·C (ligne 1, colonnes 01-11), A·B (ligne 1, colonnes 11-10).",
          "M = A·B + A·C + B·C.",
        ],
      },
      {
        id: "k2",
        title: "De la table de vérité à l'équation",
        level: 2,
        statement: "La fonction T(A, B, C) vaut 1 uniquement pour les lignes 1, 2, 3 et 7 de sa table (ABC = numéro de la ligne en binaire).\na) Donner les lignes ABC où T = 1.\nb) Écrire T sous forme de somme de produits.\nc) Simplifier T par Karnaugh (lignes A, colonnes BC).",
        hint: "1 = 001, 2 = 010, 3 = 011, 7 = 111. La case 011 peut servir trois fois.",
        solution: [
          "a) T = 1 pour ABC = 001, 010, 011, 111.",
          "b) T = Ā·B̄·C + Ā·B·C̄ + Ā·B·C + A·B·C.",
          "c) Karnaugh :\nA \\ BC   00  01  11  10\n  0       0   1   1   1\n  1       0   0   1   0",
          "Paquets de 2 : 001-011 → Ā·C ; 011-010 → Ā·B ; 011-111 → B·C.",
          "T = Ā·C + Ā·B + B·C.",
        ],
      },
      {
        id: "k3",
        title: "Accès à la salle informatique",
        level: 3,
        statement:
          "La porte d'une salle informatique s'ouvre (O = 1) selon B (badge valide), C (code correct), H (heure d'ouverture du campus), P (enseignant présent). Elle s'ouvre :\n• si le badge est valide et le code correct, pendant les heures d'ouverture ;\n• ou, à toute heure, si le badge est valide et qu'un enseignant est présent.\na) Donner les lignes BCHP où O = 1.\nb) Construire le tableau de Karnaugh (lignes BC, colonnes HP).\nc) Donner l'équation simplifiée de O, puis la factoriser.",
        hint: "Première règle : B·C·H ; deuxième : B·P. La porte ne s'ouvre jamais sans badge.",
        solution: [
          "a) B·C·H : 1110, 1111. B·P : 1001, 1011, 1101, 1111. Donc O = 1 pour 1001, 1011, 1101, 1110, 1111.",
          "b) Karnaugh :\nBC \\ HP   00  01  11  10\n   00      0   0   0   0\n   01      0   0   0   0\n   11      0   1   1   1\n   10      0   1   1   0",
          "c) Paquet de 4 : lignes 11 et 10 (B = 1), colonnes 01 et 11 (P = 1) → B·P. Paquet de 2 : ligne 11, colonnes 11 et 10 → B·C·H.",
          "O = B·P + B·C·H = B·(P + C·H).",
        ],
      },
      {
        id: "k4",
        title: "Le comité de quatre membres (sujet de DS)",
        level: 3,
        dst: true,
        statement:
          "Un comité A (président), B, C, D vote (1 = pour). La décision est adoptée (S = 1) si au moins trois membres votent pour, ou si exactement deux votent pour dont le président A.\na) Variables d'entrée, de sortie, nombre de lignes.\nb) Lignes où S = 1.\nc) Tableau de Karnaugh (lignes AB, colonnes CD) et équation simplifiée.",
        hint: "Quand A vote pour, il suffit qu'un seul autre membre vote pour.",
        solution: [
          "a) Entrées A, B, C, D ; sortie S ; 2⁴ = 16 lignes.",
          "b) Au moins trois « pour » : 0111, 1011, 1101, 1110, 1111. Exactement deux dont A : 1100, 1010, 1001. Donc S = 1 pour toutes les lignes où A = 1 sauf 1000, et pour 0111.",
          "c) Karnaugh :\nAB \\ CD   00  01  11  10\n   00      0   0   0   0\n   01      0   0   1   0\n   11      1   1   1   1\n   10      0   1   1   1",
          "Paquets : la ligne AB = 11 → A·B ; lignes 11 et 10, colonnes 01-11 (D = 1) → A·D ; lignes 11 et 10, colonnes 11-10 (C = 1) → A·C ; 0111 avec 1111 → B·C·D.",
          "S = A·B + A·C + A·D + B·C·D.",
        ],
      },
      {
        id: "k5",
        title: "Regroupements qui traversent les bords",
        level: 3,
        statement:
          "Donner l'équation simplifiée de chaque fonction (lignes AB, colonnes CD = 00 01 11 10).\nG1 : AB=00 : 1 0 0 1 ; AB=01 : 0 1 1 0 ; AB=11 : 0 1 1 0 ; AB=10 : 1 0 0 1\nG2 : AB=00 : 1 1 1 1 ; AB=01 : 1 0 0 1 ; AB=11 : 1 0 0 1 ; AB=10 : 1 1 1 1\nG3 : AB=00 : 0 1 1 0 ; AB=01 : 1 1 1 1 ; AB=11 : 0 1 1 0 ; AB=10 : 0 1 1 0",
        hint: "La 1re et la dernière ligne (ou colonne) sont voisines ; les 4 coins forment un paquet.",
        solution: [
          "G1 : les 4 coins (B = 0, D = 0) → B̄·D̄ ; le carré central (B = 1, D = 1) → B·D. G1 = B̄·D̄ + B·D.",
          "G2 : lignes 00 et 10 entières (B = 0) → B̄ (paquet de 8) ; colonnes 00 et 10 entières (D = 0) → D̄ (paquet de 8). G2 = B̄ + D̄.",
          "G3 : colonnes 01 et 11 entières (D = 1) → D (paquet de 8) ; la ligne 01 entière (A = 0, B = 1) → Ā·B. G3 = D + Ā·B.",
        ],
      },
      {
        id: "k6",
        title: "Karnaugh à 3 variables avec bords",
        level: 2,
        statement: "S(A, B, C) vaut 1 pour les lignes 0, 2, 4, 5 et 6 de sa table (ABC = numéro en binaire).\nConstruire le tableau de Karnaugh (lignes A, colonnes BC) et donner l'équation simplifiée.",
        hint: "Les colonnes 00 et 10 sont voisines (le tableau « se replie »).",
        solution: [
          "Lignes à 1 : 000, 010, 100, 101, 110.",
          "Karnaugh :\nA \\ BC   00  01  11  10\n  0       1   0   0   1\n  1       1   1   0   1",
          "Paquet de 4 : colonnes 00 et 10 sur les deux lignes → C̄.",
          "Paquet de 2 restant : 100 et 101 → A·B̄.",
          "S = C̄ + A·B̄.",
        ],
      },
    ],
  },
  {
    id: "fonctions",
    title: "Fonctions : image, domaine, affine",
    source: "Cours Fonctions, dérivées et limites (séance 1) et série de soutien n°1 (ex. 5 à 7)",
    lesson: "fonction",
    exercises: [
      {
        id: "fn1",
        title: "Images et antécédents",
        level: 1,
        statement: "On donne f(x) = x² − 3x.\na) Calculer f(0), f(−2) et f(1/2).\nb) Déterminer les antécédents de 0 par f.\nc) Vérifier que x² − 3x + 2 = (x − 1)(x − 2). En déduire les antécédents de −2 par f.",
        hint: "b) Factoriser par x. c) f(x) = −2 ⟺ x² − 3x + 2 = 0.",
        solution: [
          "a) f(0) = 0 ; f(−2) = (−2)² − 3 × (−2) = 4 + 6 = 10 ; f(1/2) = 1/4 − 3/2 = −5/4.",
          "b) x² − 3x = 0 ⟺ x(x − 3) = 0 ⟺ x = 0 ou x = 3.",
          "c) (x − 1)(x − 2) = x² − 2x − x + 2 = x² − 3x + 2 ✓.",
          "f(x) = −2 ⟺ x² − 3x + 2 = 0 ⟺ (x − 1)(x − 2) = 0 : les antécédents de −2 sont 1 et 2.",
        ],
      },
      {
        id: "fn2",
        title: "Domaines de définition",
        level: 2,
        statement: "Donner le domaine de définition (en intervalles) de :\na) g(x) = 3/(x + 4)\nb) h(x) = √(x − 6)\nc) k(x) = log₂(2x + 10)\nd) f(x) = 1/(x² − 4x)\ne) u(x) = √(6 − 2x)\nf) v(x) = √(x + 2)/(x − 1)\ng) m(x) = 1/log₂(x)",
        hint: "Deux conditions possibles à la fois (racine et dénominateur, log et dénominateur). log₂(x) = 0 pour x = 1.",
        solution: [
          "a) x + 4 ≠ 0 → ℝ \\ {−4}.",
          "b) x − 6 ≥ 0 → [6 ; +∞[.",
          "c) 2x + 10 > 0 → x > −5 → ]−5 ; +∞[.",
          "d) x² − 4x = x(x − 4) ≠ 0 → ℝ \\ {0 ; 4}.",
          "e) 6 − 2x ≥ 0 → x ≤ 3 → ]−∞ ; 3].",
          "f) x + 2 ≥ 0 et x ≠ 1 → [−2 ; 1[ ∪ ]1 ; +∞[.",
          "g) x > 0 (log) et log₂(x) ≠ 0, soit x ≠ 1 → ]0 ; 1[ ∪ ]1 ; +∞[.",
        ],
      },
      {
        id: "fn3",
        title: "Un abonnement cloud (fonction affine)",
        level: 1,
        statement: "Un service de stockage facture 5 € par mois plus 0,02 € par Go stocké. On note x le nombre de Go et C(x) le coût mensuel.\na) Exprimer C(x). Quelle est la nature de C ?\nb) Calculer C(100) et C(500).\nc) Un étudiant dispose de 12 € par mois. Écrire l'inéquation et la résoudre.\nd) Combien de Go peut-il stocker au maximum ?",
        hint: "Coût fixe + prix unitaire × quantité : c'est une fonction affine.",
        solution: [
          "a) C(x) = 0,02x + 5 : fonction affine (a = 0,02, b = 5), croissante car a > 0.",
          "b) C(100) = 2 + 5 = 7 € ; C(500) = 10 + 5 = 15 €.",
          "c) 0,02x + 5 ≤ 12 ⟺ 0,02x ≤ 7 ⟺ x ≤ 350.",
          "d) Au maximum 350 Go.",
        ],
      },
      {
        id: "fn4",
        title: "Choisir une offre de stockage",
        level: 2,
        statement: "Offre A : 15 € par mois, quel que soit le volume. Offre B : 5 € par mois plus 0,50 € par Go. On note x le nombre de Go.\na) Écrire A(x) et B(x). Nature de ces fonctions ?\nb) Calculer B(10) et B(30).\nc) Pour quel volume les deux offres ont-elles le même prix ?\nd) Quelle offre choisir pour 25 Go ?",
        hint: "c) Résoudre A(x) = B(x).",
        solution: [
          "a) A(x) = 15 (fonction constante) ; B(x) = 0,5x + 5 (fonction affine croissante).",
          "b) B(10) = 10 € ; B(30) = 20 €.",
          "c) 0,5x + 5 = 15 ⟺ 0,5x = 10 ⟺ x = 20 Go.",
          "d) B(25) = 17,50 € > 15 € : pour 25 Go, l'offre A est la moins chère (au-delà de 20 Go, A est meilleure).",
        ],
      },
      {
        id: "fn5",
        title: "Fonction affine par deux points",
        level: 2,
        statement: "a) Trouver la fonction affine dont la droite passe par A(1 ; 3) et B(4 ; 9).\nb) Même question avec C(0 ; 5) et D(2 ; 1). Est-elle croissante ou décroissante ?\nc) Résoudre −2x + 5 ≥ 0 et dresser le tableau de signes de −2x + 5.",
        hint: "a = (yB − yA)/(xB − xA), puis b = yA − a × xA.",
        solution: [
          "a) a = (9 − 3)/(4 − 1) = 2 ; b = 3 − 2 × 1 = 1 → f(x) = 2x + 1. Vérif. : f(4) = 9 ✓.",
          "b) a = (1 − 5)/(2 − 0) = −2 ; b = 5 → g(x) = −2x + 5, décroissante car a < 0.",
          "c) −2x + 5 ≥ 0 ⟺ −2x ≥ −5 ⟺ x ≤ 5/2 (on divise par −2 : le sens change). S = ]−∞ ; 5/2].",
          "Signe : + avant 5/2, 0 en 5/2, − après.",
        ],
      },
      {
        id: "fn6",
        title: "Tableau de valeurs et lecture graphique",
        level: 1,
        statement: "f(x) = x² − 2x − 3.\na) Compléter le tableau de valeurs pour x = −2, −1, 0, 1, 2, 3, 4.\nb) Quels sont les antécédents de 0 ?\nc) Quel est le minimum de f ?\nd) Résoudre f(x) ≤ 0.",
        hint: "Remplacer x par chaque valeur ; la courbe est une parabole symétrique.",
        solution: [
          "a) f(−2) = 5, f(−1) = 0, f(0) = −3, f(1) = −4, f(2) = −3, f(3) = 0, f(4) = 5.",
          "b) f(x) = 0 pour x = −1 et x = 3 (en effet x² − 2x − 3 = (x + 1)(x − 3)).",
          "c) Le minimum vaut −4, atteint en x = 1 (axe de symétrie de la parabole).",
          "d) La courbe est sous l'axe entre les deux antécédents de 0 : S = [−1 ; 3].",
        ],
      },
    ],
  },
  {
    id: "parite",
    title: "Parité",
    source: "Cours Fonctions (§ 1.5) et série de soutien n°1 (ex. 8 et 15)",
    lesson: "parite",
    exercises: [
      {
        id: "p1",
        title: "Paire ou impaire ?",
        level: 1,
        statement: "Pour chaque fonction définie sur ℝ, calculer f(−x), comparer avec f(x) et conclure.\na) f(x) = 3x² + 1\nb) g(x) = 2x³ − x\nc) h(x) = x + 1 (calculer h(1) et h(−1))\nd) Une fonction paire f vérifie f(2) = 5. Que vaut f(−2) ? Même question si f est impaire.",
        hint: "(−x)² = x² et (−x)³ = −x³.",
        solution: [
          "a) f(−x) = 3(−x)² + 1 = 3x² + 1 = f(x) : paire.",
          "b) g(−x) = 2(−x)³ − (−x) = −2x³ + x = −g(x) : impaire.",
          "c) h(1) = 2 et h(−1) = 0 : ni égaux ni opposés, h n'est ni paire ni impaire.",
          "d) Paire : f(−2) = f(2) = 5. Impaire : f(−2) = −f(2) = −5.",
        ],
      },
      {
        id: "p2",
        title: "Parité : démontrer",
        level: 2,
        statement: "Étudier la parité (vérifier d'abord le domaine) :\na) f(x) = x²/(x⁴ + 1) sur ℝ\nb) g(x) = (x³ − x)/(x² + 2) sur ℝ\nc) h(x) = √(x² + 1) − x² sur ℝ\nd) k(x) = 1/(x − 2) sur ℝ \\ {2}\ne) Montrer que le produit d'une fonction paire f et d'une fonction impaire g est impaire. Vérifier avec x² et x³.",
        hint: "d) Le domaine contient −2 mais pas 2 : est-il symétrique ?",
        solution: [
          "a) f(−x) = (−x)²/((−x)⁴ + 1) = x²/(x⁴ + 1) = f(x) : paire.",
          "b) g(−x) = (−x³ + x)/(x² + 2) = −(x³ − x)/(x² + 2) = −g(x) : impaire.",
          "c) h(−x) = √((−x)² + 1) − (−x)² = √(x² + 1) − x² = h(x) : paire.",
          "d) −2 est dans le domaine mais pas 2 : le domaine n'est pas symétrique, k n'est ni paire ni impaire.",
          "e) p(−x) = f(−x) × g(−x) = f(x) × (−g(x)) = −p(x) : p est impaire. Exemple : x² × x³ = x⁵, impaire.",
        ],
      },
      {
        id: "p3",
        title: "Parité et opérations",
        level: 2,
        statement: "Compléter : la somme de deux fonctions paires est … ; la somme de deux fonctions impaires est … ; le produit de deux fonctions impaires est … ; le produit d'une fonction paire et d'une impaire est …",
        hint: "Tester avec x² (paire) et x³ (impaire) : x³ × x³ = x⁶.",
        solution: ["paire + paire = paire ; impaire + impaire = impaire.", "impaire × impaire = paire (ex. x³ × x³ = x⁶).", "paire × impaire = impaire (ex. x² × x³ = x⁵).", "Attention : paire + impaire n'a en général pas de parité (ex. x² + x)."],
      },
    ],
  },
  {
    id: "derivees",
    title: "Dérivées et variations",
    source: "Cours Fonctions (séance 2) et série de soutien n°1 (ex. 9, 10, 18 à 20, 22, 23)",
    lesson: "derivees",
    exercises: [
      {
        id: "d1",
        title: "Dérivées usuelles",
        level: 1,
        statement: "Calculer la dérivée de :\na) f(x) = 4x³ − 5x + 2\nb) g(x) = 3/x\nc) h(x) = 2√x\nd) k(x) = x⁴/4 − x²\ne) m(x) = (x + 2)(x − 1) (développer d'abord)\nf) p(x) = (5x − 1)²",
        hint: "(xⁿ)' = n·xⁿ⁻¹ ; (1/x)' = −1/x² ; (√x)' = 1/(2√x) ; f(ax + b) se dérive en a × f'(ax + b).",
        solution: [
          "a) f'(x) = 12x² − 5.",
          "b) g'(x) = 3 × (−1/x²) = −3/x².",
          "c) h'(x) = 2 × 1/(2√x) = 1/√x.",
          "d) k'(x) = x³ − 2x.",
          "e) m(x) = x² + x − 2, donc m'(x) = 2x + 1.",
          "f) p'(x) = 5 × 2(5x − 1) = 10(5x − 1) = 50x − 10.",
        ],
      },
      {
        id: "d2",
        title: "Dériver un quotient, une composée",
        level: 2,
        statement: "Calculer la dérivée de :\na) f(x) = (x + 3)/(x − 1)\nb) g(x) = (3x² + 1)/x (écrire g(x) = 3x + 1/x)\nc) h(x) = √(4x + 1)\nd) k(x) = 1/(x² + 1)",
        hint: "(u/v)' = (u'v − uv')/v². Pour c), √(ax + b) se dérive en a/(2√(ax + b)).",
        solution: [
          "a) u = x + 3, u' = 1 ; v = x − 1, v' = 1. f'(x) = [(x − 1) − (x + 3)]/(x − 1)² = −4/(x − 1)².",
          "b) g'(x) = 3 − 1/x² = (3x² − 1)/x².",
          "c) h'(x) = 4/(2√(4x + 1)) = 2/√(4x + 1).",
          "d) u = 1, u' = 0 ; v = x² + 1, v' = 2x. k'(x) = −2x/(x² + 1)².",
        ],
      },
      {
        id: "d3",
        title: "Variations d'un polynôme du second degré",
        level: 1,
        statement: "a) Soit f(x) = x² − 6x + 2. Calculer f'(x), étudier son signe, dresser le tableau de variation et donner le minimum de f.\nb) Même travail avec g(x) = −x² + 4x (donner son maximum).",
        hint: "f'(x) = 2x − 6 s'annule en 3.",
        solution: [
          "a) f'(x) = 2x − 6 : négatif pour x < 3, nul en 3, positif pour x > 3.",
          "f est décroissante sur ]−∞ ; 3], croissante sur [3 ; +∞[. Minimum f(3) = 9 − 18 + 2 = −7.",
          "b) g'(x) = −2x + 4 : positif pour x < 2, négatif pour x > 2.",
          "g est croissante sur ]−∞ ; 2], décroissante sur [2 ; +∞[. Maximum g(2) = −4 + 8 = 4.",
        ],
      },
      {
        id: "d4",
        title: "Étude complète de variations",
        level: 2,
        statement: "Soit f(x) = 2x³ − 3x² − 12x + 5 sur ℝ.\na) Calculer f'(x) et vérifier que f'(x) = 6(x + 1)(x − 2).\nb) Tableau de signes de f'(x), puis tableau de variation de f (avec f(−1), f(2) et les limites).\nc) Extremums locaux.\nd) Calculer f(−2) et f(3). Maximum et minimum de f sur [−2 ; 3] ?",
        hint: "6(x + 1)(x − 2) = 6(x² − x − 2).",
        solution: [
          "a) f'(x) = 6x² − 6x − 12 = 6(x² − x − 2) = 6(x + 1)(x − 2).",
          "b) f' > 0 sur ]−∞ ; −1[, f' < 0 sur ]−1 ; 2[, f' > 0 sur ]2 ; +∞[.",
          "f(−1) = −2 − 3 + 12 + 5 = 12 ; f(2) = 16 − 12 − 24 + 5 = −15. Limites : −∞ en −∞, +∞ en +∞ (terme 2x³).",
          "x      −∞        −1         2        +∞\nf'(x)       +     0    −     0    +\nf(x)   −∞   ↗   12    ↘   −15   ↗   +∞",
          "c) Maximum local 12 en x = −1 ; minimum local −15 en x = 2.",
          "d) f(−2) = −16 − 12 + 24 + 5 = 1 ; f(3) = 54 − 27 − 36 + 5 = −4. Sur [−2 ; 3] : maximum 12 (en −1), minimum −15 (en 2).",
        ],
      },
      {
        id: "d5",
        title: "Fixer le prix d'une application",
        level: 2,
        statement: "Le bénéfice (en milliers d'euros) en vendant une application au prix x (en €) est B(x) = −x² + 60x − 500, pour x ∈ [10 ; 50].\na) Calculer B(10) et B(50). Interpréter.\nb) Calculer B'(x) et étudier son signe.\nc) Dresser le tableau de variation de B.\nd) Quel prix maximise le bénéfice ? Quel est ce bénéfice ?",
        hint: "B'(x) = −2x + 60 s'annule en 30.",
        solution: [
          "a) B(10) = −100 + 600 − 500 = 0 et B(50) = −2 500 + 3 000 − 500 = 0 : à 10 € ou à 50 €, le bénéfice est nul.",
          "b) B'(x) = −2x + 60 : positif sur [10 ; 30[, nul en 30, négatif sur ]30 ; 50].",
          "c) B est croissante sur [10 ; 30] (de 0 à 400), puis décroissante sur [30 ; 50] (de 400 à 0).",
          "d) B(30) = −900 + 1 800 − 500 = 400 : au prix de 30 €, le bénéfice maximal est 400 milliers d'euros, soit 400 000 €.",
        ],
      },
      {
        id: "d6",
        title: "Minimiser un coût moyen",
        level: 3,
        statement: "Une start-up produit x centaines de serveurs (x > 0). Le coût total est C(x) = x² + 100 (en milliers d'euros) et le coût moyen M(x) = C(x)/x.\na) Montrer que M(x) = x + 100/x.\nb) Montrer que M'(x) = (x − 10)(x + 10)/x².\nc) Tableau de variation de M sur ]0 ; +∞[ avec les limites en 0⁺ et +∞.\nd) Quelle production minimise le coût moyen ? Quel est ce coût minimal ?",
        hint: "M'(x) = 1 − 100/x² ; sur ]0 ; +∞[, x + 10 > 0 et x² > 0 : le signe est celui de x − 10.",
        solution: [
          "a) M(x) = (x² + 100)/x = x²/x + 100/x = x + 100/x.",
          "b) M'(x) = 1 − 100/x² = (x² − 100)/x² = (x − 10)(x + 10)/x².",
          "c) M' < 0 sur ]0 ; 10[ et M' > 0 sur ]10 ; +∞[ : M décroît puis croît. En 0⁺, 100/x → +∞ donc M → +∞ ; en +∞, M → +∞.",
          "d) Minimum en x = 10 : M(10) = 10 + 10 = 20. Pour 1 000 serveurs (10 centaines), le coût moyen minimal est 20 milliers d'euros par centaine.",
        ],
      },
      {
        id: "d7",
        title: "Étude complète d'une fonction rationnelle",
        level: 3,
        lesson: "limites",
        statement: "Soit f(x) = (x² + 3)/(x − 1) sur ℝ \\ {1}.\na) Limites de f en −∞, +∞, 1⁻ et 1⁺. Conséquence pour la courbe ?\nb) Montrer que f'(x) = (x + 1)(x − 3)/(x − 1)².\nc) Tableau de variation complet et extremums locaux.\nd) Vérifier que f(x) = x + 1 + 4/(x − 1). Que se passe-t-il quand x → +∞ ?",
        hint: "En 1, le numérateur tend vers 4 : regarder le signe de x − 1. Pour b), formule du quotient.",
        solution: [
          "a) En ±∞, f(x) a la limite de x²/x = x : −∞ en −∞, +∞ en +∞. En 1⁻, 4/0⁻ → −∞ ; en 1⁺, 4/0⁺ → +∞ : asymptote verticale x = 1.",
          "b) f'(x) = [2x(x − 1) − (x² + 3)]/(x − 1)² = (x² − 2x − 3)/(x − 1)² = (x + 1)(x − 3)/(x − 1)².",
          "c) f croissante sur ]−∞ ; −1], décroissante sur [−1 ; 1[ et sur ]1 ; 3], croissante sur [3 ; +∞[.",
          "f(−1) = 4/(−2) = −2 (maximum local) ; f(3) = 12/2 = 6 (minimum local).",
          "d) x + 1 + 4/(x − 1) = [(x + 1)(x − 1) + 4]/(x − 1) = (x² + 3)/(x − 1) ✓. Quand x → +∞, 4/(x − 1) → 0⁺ : la courbe se rapproche de la droite y = x + 1 en restant au-dessus.",
        ],
      },
    ],
  },
  {
    id: "limites",
    title: "Limites",
    source: "Cours Fonctions (séance 3) et série de soutien n°1 (ex. 11 et 21)",
    lesson: "limites",
    exercises: [
      {
        id: "li1",
        title: "Formes indéterminées",
        level: 1,
        statement: "Parmi ces formes, lesquelles sont indéterminées ?\n+∞ + (+∞) ; +∞ + (−∞) ; 0 × (+∞) ; ℓ / ±∞ ; 0 / 0 ; ±∞ / ±∞",
        hint: "Il y en a quatre.",
        solution: ["Indéterminées : +∞ + (−∞) (« ∞ − ∞ »), 0 × ∞, 0/0 et ∞/∞.", "Déterminées : +∞ + (+∞) = +∞ ; ℓ / ±∞ = 0."],
      },
      {
        id: "li2",
        title: "Limites par le terme dominant",
        level: 1,
        statement: "Calculer :\na) lim (x→+∞) (2x³ − 7x + 1)\nb) lim (x→−∞) (4x² − x + 3)\nc) lim (x→+∞) (6x² + 1)/(3x² − x)\nd) lim (x→+∞) (5x + 2)/(x² + 1)\ne) lim (x→−∞) (x³ + 1)/(2x − 1)\nf) lim (x→+∞) (3 + 1/x)",
        hint: "Polynôme : terme de plus haut degré. Fraction : quotient des termes de plus haut degré.",
        solution: [
          "a) Limite de 2x³ : +∞.",
          "b) Limite de 4x² : +∞ (x² est positif même en −∞).",
          "c) 6x²/(3x²) = 2 : la limite vaut 2.",
          "d) 5x/x² = 5/x → 0.",
          "e) x³/(2x) = x²/2 → +∞ en −∞.",
          "f) 1/x → 0, donc la limite vaut 3.",
        ],
      },
      {
        id: "li3",
        title: "Formes 0/0 et asymptotes",
        level: 2,
        statement: "a) lim (x→3) (x² − 9)/(x − 3)\nb) lim (x→1) (x² − 3x + 2)/(x − 1)\nc) Soit f(x) = (2x + 1)/(x − 4). Limites en 4⁻, 4⁺, +∞ et −∞. En déduire les asymptotes.",
        hint: "Forme 0/0 : factoriser par (x − a). x² − 3x + 2 = (x − 1)(x − 2).",
        solution: [
          "a) x² − 9 = (x − 3)(x + 3), donc pour x ≠ 3 l'expression vaut x + 3 → 6.",
          "b) (x − 1)(x − 2)/(x − 1) = x − 2 → −1.",
          "c) En 4, 2x + 1 → 9. En 4⁻, x − 4 → 0⁻ : f → −∞. En 4⁺ : f → +∞.",
          "En ±∞ : 2x/x = 2, f → 2.",
          "Asymptote verticale x = 4 ; asymptote horizontale y = 2.",
        ],
      },
      {
        id: "li4",
        title: "Quantité conjuguée",
        level: 3,
        statement: "Calculer :\na) lim (x→+∞) (√(x + 4) − √x)\nb) lim (x→+∞) (√(x² + x) − x)",
        hint: "Multiplier et diviser par la somme des deux termes : (√A − √B)(√A + √B) = A − B.",
        solution: [
          "a) √(x + 4) − √x = (x + 4 − x)/(√(x + 4) + √x) = 4/(√(x + 4) + √x). Le dénominateur → +∞, donc la limite vaut 0.",
          "b) √(x² + x) − x = (x² + x − x²)/(√(x² + x) + x) = x/(√(x² + x) + x).",
          "On factorise par x : = 1/(√(1 + 1/x) + 1) → 1/(1 + 1) = 1/2.",
        ],
      },
      {
        id: "li5",
        title: "Croissances comparées et complexité",
        level: 2,
        statement: "a) lim (x→+∞) (eˣ − x³)\nb) lim (x→+∞) ln(x)/x\nc) Deux algorithmes font A(n) = log₂(n) et B(n) = n opérations. Que vaut lim A(n)/B(n) quand n → +∞ ? Lequel est le plus efficace pour de grandes données ?",
        hint: "L'exponentielle l'emporte sur les puissances, qui l'emportent sur le logarithme.",
        solution: [
          "a) Forme ∞ − ∞ : eˣ − x³ = eˣ(1 − x³/eˣ) ; x³/eˣ → 0, donc la limite vaut +∞.",
          "b) Croissances comparées : ln(x)/x → 0.",
          "c) log₂(n)/n → 0 : A devient négligeable devant B. L'algorithme en log₂(n) est bien plus rapide pour de grandes données.",
        ],
      },
    ],
  },
  {
    id: "reciproque",
    title: "Composition et réciproque",
    source: "Cours Fonctions (§ 2.4 et 2.5) et série de soutien n°1 (ex. 16, 17, 25)",
    lesson: "reciproque",
    exercises: [
      {
        id: "c1",
        title: "Composition de fonctions",
        level: 1,
        statement: "On donne f(x) = 2x + 1 et g(x) = x².\na) Exprimer (f ∘ g)(x) et (g ∘ f)(x).\nb) Les calculer pour x = −1. Que remarque-t-on ?",
        hint: "(f ∘ g)(x) = f(g(x)) : on applique g d'abord.",
        solution: ["a) (f ∘ g)(x) = f(x²) = 2x² + 1 ; (g ∘ f)(x) = g(2x + 1) = (2x + 1)².", "b) (f ∘ g)(−1) = 3 et (g ∘ f)(−1) = (−1)² = 1.", "Les résultats sont différents : l'ordre de composition compte."],
      },
      {
        id: "c2",
        title: "TVA et remise : l'ordre compte",
        level: 1,
        statement: "Un site applique une TVA de 20 % (multiplier par 1,2) et une remise de 5 €. Calculer le prix final d'un article à 100 € HT si la remise est faite avant la TVA, puis après. Conclure.",
        hint: "Remise puis TVA : g(f(x)) avec f(x) = x − 5 et g(x) = 1,2x.",
        solution: ["Remise avant : (100 − 5) × 1,2 = 114 €.", "Remise après : 100 × 1,2 − 5 = 115 €.", "g ∘ f ≠ f ∘ g : faire la remise avant la TVA est plus avantageux pour le client."],
      },
      {
        id: "c3",
        title: "Réciproques : conversions et fonction affine",
        level: 2,
        statement: "a) F(c) = 1,8c + 32 convertit des °C en °F. Déterminer la conversion °F → °C.\nb) Convertir 98,6 °F et 451 °F en °C (au dixième).\nc) Déterminer la réciproque de f(x) = 4 − 2x, puis calculer f⁻¹(0) et vérifier.",
        hint: "Poser y = …, isoler la variable.",
        solution: [
          "a) F = 1,8c + 32 ⟺ c = (F − 32)/1,8.",
          "b) (98,6 − 32)/1,8 = 66,6/1,8 = 37,0 °C ; (451 − 32)/1,8 = 419/1,8 ≈ 232,8 °C.",
          "c) y = 4 − 2x ⟺ 2x = 4 − y ⟺ x = (4 − y)/2. Donc f⁻¹(x) = (4 − x)/2 = 2 − x/2.",
          "f⁻¹(0) = 2, et f(2) = 4 − 4 = 0 ✓.",
        ],
      },
      {
        id: "c4",
        title: "Réciproque d'une fraction et de 2ˣ",
        level: 3,
        lesson: "log2",
        statement: "a) Soit f(x) = (2x + 1)/(x − 3) sur ℝ \\ {3}. Résoudre y = f(x) en exprimant x en fonction de y. En déduire f⁻¹ et son domaine. Vérifier que f⁻¹(f(4)) = 4.\nb) Soit g(x) = 2ˣ − 3 sur ℝ. Justifier que g est strictement croissante, donner l'ensemble de ses valeurs, puis g⁻¹. Calculer g⁻¹(5) et g⁻¹(29).",
        hint: "b) 2ˣ = y + 3 ⟺ x = log₂(y + 3).",
        solution: [
          "a) y(x − 3) = 2x + 1 ⟺ xy − 3y = 2x + 1 ⟺ x(y − 2) = 3y + 1 ⟺ x = (3y + 1)/(y − 2).",
          "f⁻¹(x) = (3x + 1)/(x − 2), définie sur ℝ \\ {2}. f(4) = 9/1 = 9 et f⁻¹(9) = 28/7 = 4 ✓.",
          "b) 2ˣ est strictement croissante, donc 2ˣ − 3 aussi. Comme 2ˣ > 0, g(x) > −3 : g prend toutes les valeurs de ]−3 ; +∞[.",
          "y = 2ˣ − 3 ⟺ 2ˣ = y + 3 ⟺ x = log₂(y + 3). Donc g⁻¹(x) = log₂(x + 3) sur ]−3 ; +∞[.",
          "g⁻¹(5) = log₂(8) = 3 ; g⁻¹(29) = log₂(32) = 5.",
        ],
      },
    ],
  },
  {
    id: "puissances",
    title: "Puissances de 2",
    source: "Cours Fonctions (§ 1.1) et rappels indispensables (sem. 48)",
    lesson: "puissances",
    exercises: [
      {
        id: "pw1",
        title: "Règles de calcul",
        level: 1,
        statement: "Écrire sous la forme d'une seule puissance, puis calculer :\na) 2⁵ × 2³\nb) 2¹⁰ / 2⁴\nc) (2³)²\nd) 2⁻³\ne) 10³ × 10⁻⁵\nf) 4³ (en puissance de 2)\ng) 8² × 2 (en puissance de 2)\nh) (2⁷ × 4³)/8²",
        hint: "4 = 2² et 8 = 2³. Produit → on ajoute les exposants ; quotient → on les soustrait.",
        solution: [
          "a) 2⁸ = 256. b) 2⁶ = 64. c) 2⁶ = 64. d) 1/2³ = 1/8.",
          "e) 10⁻² = 0,01.",
          "f) 4³ = (2²)³ = 2⁶ = 64. g) 8² × 2 = 2⁶ × 2¹ = 2⁷ = 128.",
          "h) (2⁷ × 2⁶)/2⁶ = 2⁷ = 128.",
        ],
      },
      {
        id: "pw2",
        title: "Unités informatiques",
        level: 2,
        statement: "a) Combien d'octets dans 1 Kio ? dans 1 Mio ? (avec une puissance de 2)\nb) Un fichier pèse 3 Mio. Combien d'octets ?\nc) Un disque vendu 1 To = 10¹² octets : combien de Gio affiche le système ? (au dixième)\nd) Une connexion à 100 Mb/s (mégabits) : combien de Mo par seconde au maximum ?",
        hint: "1 Gio = 2³⁰ = 1 073 741 824 octets ; 1 octet = 8 bits.",
        solution: [
          "a) 1 Kio = 2¹⁰ = 1 024 octets ; 1 Mio = 2²⁰ = 1 048 576 octets.",
          "b) 3 × 2²⁰ = 3 145 728 octets.",
          "c) 10¹² / 2³⁰ = 10¹² / 1 073 741 824 ≈ 931,3 Gio (c'est pour ça qu'un disque de « 1 To » affiche environ 931 Go).",
          "d) 100 / 8 = 12,5 Mo/s.",
        ],
      },
      {
        id: "pw3",
        title: "Bits et nombre de valeurs",
        level: 2,
        statement: "a) Combien de valeurs différentes peut-on coder avec 8 bits ? 16 bits ? Quelle est la plus grande valeur avec 8 bits ?\nb) Un SSD fait 256 Gio. Exprimer sa capacité en octets sous la forme 2ⁿ.\nc) Combien de fichiers de 2 Mio peut-il contenir au maximum ?",
        hint: "256 = 2⁸ ; 2 Mio = 2¹ × 2²⁰.",
        solution: ["a) 2⁸ = 256 valeurs (de 0 à 255) ; 2¹⁶ = 65 536 valeurs. La plus grande sur 8 bits : 255.", "b) 256 Gio = 2⁸ × 2³⁰ = 2³⁸ octets.", "c) 2³⁸ / 2²¹ = 2¹⁷ = 131 072 fichiers."],
      },
    ],
  },
  {
    id: "log2",
    title: "Logarithme de base 2",
    source: "Cours sur les logarithmes (log₂) et lien avec l'informatique",
    lesson: "log2",
    exercises: [
      {
        id: "lg1",
        title: "Calculer des log₂",
        level: 1,
        statement: "Sans calculatrice :\na) log₂(1)\nb) log₂(2)\nc) log₂(8)\nd) log₂(64)\ne) log₂(1 024)\nf) log₂(1/2)\ng) log₂(1/32)\nh) log₂(√2)",
        hint: "Écrire le nombre sous la forme 2ⁿ : alors log₂(2ⁿ) = n. √2 = 2^(1/2).",
        solution: ["a) 0 (2⁰ = 1). b) 1. c) 3 (2³ = 8). d) 6.", "e) 10 (2¹⁰ = 1 024).", "f) −1 (1/2 = 2⁻¹). g) −5 (1/32 = 2⁻⁵).", "h) 1/2 (√2 = 2^(1/2))."],
      },
      {
        id: "lg2",
        title: "Encadrer un log₂",
        level: 2,
        statement: "Encadrer par deux entiers consécutifs :\na) log₂(100)\nb) log₂(1 000)\nc) log₂(5)\nd) log₂(0,3)",
        hint: "Chercher les deux puissances de 2 qui entourent le nombre ; log₂ est croissant.",
        solution: [
          "a) 64 = 2⁶ < 100 < 128 = 2⁷, donc 6 < log₂(100) < 7.",
          "b) 512 = 2⁹ < 1 000 < 1 024 = 2¹⁰, donc 9 < log₂(1 000) < 10 (≈ 9,97).",
          "c) 4 < 5 < 8, donc 2 < log₂(5) < 3.",
          "d) 1/4 = 0,25 < 0,3 < 0,5 = 1/2, donc −2 < log₂(0,3) < −1.",
        ],
      },
      {
        id: "lg3",
        title: "Combien de bits ?",
        level: 2,
        statement: "Combien de bits faut-il au minimum pour donner un numéro différent à :\na) 26 lettres ?\nb) 200 élèves ?\nc) 1 000 000 de clients ?\nd) Avec 12 bits, combien d'objets peut-on numéroter ?",
        hint: "Chercher le plus petit n tel que 2ⁿ ≥ N, c'est-à-dire n ≥ log₂(N).",
        solution: [
          "a) 2⁴ = 16 < 26 ≤ 32 = 2⁵ → 5 bits.",
          "b) 2⁷ = 128 < 200 ≤ 256 = 2⁸ → 8 bits.",
          "c) 2¹⁹ = 524 288 < 1 000 000 ≤ 1 048 576 = 2²⁰ → 20 bits.",
          "d) 2¹² = 4 096 objets.",
        ],
      },
      {
        id: "lg4",
        title: "Recherche dichotomique",
        level: 2,
        statement: "Pour chercher un nom dans une liste triée, on regarde le milieu et on élimine la moitié de la liste à chaque étape.\na) Combien d'étapes au maximum pour une liste de 1 024 noms ?\nb) Et pour 1 000 000 de noms ?\nc) Si la liste double de taille, combien d'étapes de plus ?",
        hint: "Le nombre d'étapes est le nombre de fois qu'on peut diviser N par 2 : log₂(N).",
        solution: [
          "a) 1 024 = 2¹⁰ : 10 étapes (on passe de 1 024 à 512, 256, …, 1).",
          "b) log₂(1 000 000) ≈ 19,9 : 20 étapes au maximum.",
          "c) log₂(2N) = log₂(2) + log₂(N) = 1 + log₂(N) : une seule étape de plus.",
        ],
      },
    ],
  },
  {
    id: "log10",
    title: "Logarithme décimal",
    source: "Cours sur les logarithmes (log décimal)",
    lesson: "log10",
    exercises: [
      {
        id: "ld1",
        title: "Calculer des log",
        level: 1,
        statement: "Sans calculatrice :\na) log(1 000)\nb) log(0,001)\nc) log(1)\nd) log(10⁷)\ne) log(√10)\nf) log(10⁻² × 10⁵)\ng) log(0)",
        hint: "log(10ⁿ) = n. 0,001 = 10⁻³.",
        solution: ["a) 3. b) −3. c) 0. d) 7.", "e) √10 = 10^(1/2), donc 1/2.", "f) 10⁻² × 10⁵ = 10³, donc 3.", "g) log(0) n'existe pas (log n'est défini que pour x > 0)."],
      },
      {
        id: "ld2",
        title: "Avec log 2 et log 3",
        level: 2,
        lesson: "logprops",
        statement: "On donne log 2 ≈ 0,301 et log 3 ≈ 0,477. Calculer :\na) log 4\nb) log 5\nc) log 12\nd) log 0,2\ne) log 300\nf) log 1,5",
        hint: "5 = 10/2 ; 12 = 2² × 3 ; 0,2 = 2/10 ; 300 = 3 × 10².",
        solution: [
          "a) log 4 = 2 log 2 ≈ 0,602.",
          "b) log 5 = log 10 − log 2 ≈ 1 − 0,301 = 0,699.",
          "c) log 12 = 2 log 2 + log 3 ≈ 0,602 + 0,477 = 1,079.",
          "d) log 0,2 = log 2 − log 10 ≈ −0,699.",
          "e) log 300 = log 3 + 2 ≈ 2,477.",
          "f) log 1,5 = log 3 − log 2 ≈ 0,176.",
        ],
      },
      {
        id: "ld3",
        title: "Nombre de chiffres d'un grand nombre",
        level: 3,
        lesson: "logprops",
        statement: "Un entier N a k chiffres quand 10^(k−1) ≤ N < 10^k.\na) Montrer que k = (partie entière de log N) + 1.\nb) Combien de chiffres a 2⁶⁴ ? (log 2 ≈ 0,30103)\nc) Et 2¹⁰⁰ ?",
        hint: "Appliquer log (croissant) à l'encadrement, puis log(2ⁿ) = n log 2.",
        solution: [
          "a) k − 1 ≤ log N < k, donc k − 1 est la partie entière de log N, et k = partie entière + 1.",
          "b) log(2⁶⁴) = 64 × 0,30103 ≈ 19,27 → 19 + 1 = 20 chiffres.",
          "c) log(2¹⁰⁰) = 100 × 0,30103 ≈ 30,10 → 31 chiffres.",
        ],
      },
      {
        id: "ld4",
        title: "Une échelle logarithmique : le pH",
        level: 2,
        statement: "Le pH d'une solution vaut pH = −log[H⁺], où [H⁺] est la concentration en ions H⁺.\na) Calculer le pH pour [H⁺] = 10⁻³.\nb) Quelle est la concentration pour un pH de 7 ?\nc) Si on divise [H⁺] par 10, que devient le pH ?",
        hint: "log(10ⁿ) = n ; log(a/10) = log(a) − 1.",
        solution: [
          "a) pH = −log(10⁻³) = −(−3) = 3.",
          "b) −log[H⁺] = 7 ⟺ log[H⁺] = −7 ⟺ [H⁺] = 10⁻⁷.",
          "c) −log([H⁺]/10) = −(log[H⁺] − 1) = pH + 1 : le pH augmente de 1.",
        ],
      },
    ],
  },
  {
    id: "proprietes",
    title: "Propriétés des logarithmes",
    source: "Cours sur les logarithmes : produit, quotient, inverse, puissance",
    lesson: "logprops",
    exercises: [
      {
        id: "pr1",
        title: "Regrouper en un seul log",
        level: 1,
        statement: "Écrire sous la forme d'un seul logarithme, puis calculer :\na) log 20 + log 5\nb) log 50 − log 5\nc) 3 log 2 + log 125\nd) log₂ 48 − log₂ 3\ne) log₂ 12 + log₂(2/3)\nf) 2 log 5 + log 4",
        hint: "Somme → produit ; différence → quotient ; n log a → log(aⁿ).",
        solution: [
          "a) log(20 × 5) = log 100 = 2.",
          "b) log(50/5) = log 10 = 1.",
          "c) log(8 × 125) = log 1 000 = 3.",
          "d) log₂(48/3) = log₂ 16 = 4.",
          "e) log₂(12 × 2/3) = log₂ 8 = 3.",
          "f) log(25 × 4) = log 100 = 2.",
        ],
      },
      {
        id: "pr2",
        title: "Développer avec les propriétés",
        level: 2,
        statement: "Pour x > 0, écrire en fonction de log x (ou log₂ x) :\na) log(100x³)\nb) log(x²/10)\nc) log(1/x⁴)\nd) log₂(8x)\ne) log(√x)\nf) log₂(x⁵/4)",
        hint: "Produit → somme, quotient → différence, puissance → produit.",
        solution: [
          "a) log 100 + log x³ = 2 + 3 log x.",
          "b) log x² − log 10 = 2 log x − 1.",
          "c) −log x⁴ = −4 log x.",
          "d) log₂ 8 + log₂ x = 3 + log₂ x.",
          "e) ½ log x.",
          "f) 5 log₂ x − log₂ 4 = 5 log₂ x − 2.",
        ],
      },
      {
        id: "pr3",
        title: "Vrai ou faux ?",
        level: 2,
        statement: "Pour a > 0 et b > 0, dire si c'est vrai ou faux (et corriger si faux) :\na) log(a + b) = log a + log b\nb) log(a × b) = log a + log b\nc) log(a / b) = log a / log b\nd) log(a²) = 2 log a\ne) (log a)² = 2 log a\nf) log(−5) existe\ng) log(1/a) = −log a",
        hint: "Tester avec des valeurs simples, par exemple a = b = 10.",
        solution: [
          "a) Faux : avec a = b = 10, log 20 ≈ 1,3 alors que log 10 + log 10 = 2.",
          "b) Vrai (produit → somme).",
          "c) Faux : log(a/b) = log a − log b.",
          "d) Vrai (puissance → produit).",
          "e) Faux : avec a = 1 000, (log a)² = 3² = 9 mais 2 log a = 6. La bonne règle est log(a²) = 2 log a.",
          "f) Faux : log n'est défini que pour des nombres strictement positifs.",
          "g) Vrai (inverse).",
        ],
      },
      {
        id: "pr4",
        title: "Changement de base",
        level: 2,
        statement: "On rappelle log₂(x) = log(x)/log(2), avec log 2 ≈ 0,301 et log 3 ≈ 0,477.\na) Calculer log₂(10) et log₂(1 000).\nb) Montrer que log₃(81) = 4 avec la formule log₃(x) = log(x)/log(3).\nc) Calculer log₂(6) à 0,01 près.",
        hint: "81 = 3⁴, donc log 81 = 4 log 3.",
        solution: [
          "a) log₂(10) = 1/0,301 ≈ 3,32 ; log₂(1 000) = 3/0,301 ≈ 9,97.",
          "b) log₃(81) = log(3⁴)/log 3 = 4 log 3 / log 3 = 4.",
          "c) log₂(6) = (log 2 + log 3)/log 2 ≈ 0,778/0,301 ≈ 2,58.",
        ],
      },
    ],
  },
  {
    id: "equations",
    title: "Équations avec logarithmes",
    source: "Cours sur les logarithmes : résoudre des équations et inéquations",
    lesson: "logeq",
    exercises: [
      {
        id: "eq1",
        title: "L'inconnue en exposant (base 2)",
        level: 1,
        statement: "Résoudre :\na) 2ˣ = 128\nb) 2ˣ⁺¹ = 32\nc) 2³ˣ = 1/8\nd) 2ˣ = 12 (valeur approchée au centième, log 2 ≈ 0,301 et log 3 ≈ 0,477)",
        hint: "Écrire le second membre comme une puissance de 2, puis comparer les exposants. Sinon : x = log(b)/log(2).",
        solution: [
          "a) 128 = 2⁷ → x = 7.",
          "b) 32 = 2⁵ → x + 1 = 5 → x = 4.",
          "c) 1/8 = 2⁻³ → 3x = −3 → x = −1.",
          "d) x = log₂(12) = log 12/log 2 = (2 log 2 + log 3)/log 2 ≈ 1,079/0,301 ≈ 3,58.",
        ],
      },
      {
        id: "eq2",
        title: "L'inconnue en exposant (base 10)",
        level: 1,
        statement: "Résoudre :\na) 10ˣ = 0,001\nb) 10ˣ = 50 (log 2 ≈ 0,301)\nc) 3 × 10ˣ = 600\nd) 10²ˣ⁻¹ = 1 000",
        hint: "10ˣ = b ⟺ x = log b.",
        solution: [
          "a) 0,001 = 10⁻³ → x = −3.",
          "b) x = log 50 = log(100/2) = 2 − log 2 ≈ 1,699.",
          "c) 10ˣ = 200 → x = log 200 = log 2 + 2 ≈ 2,301.",
          "d) 2x − 1 = 3 → x = 2.",
        ],
      },
      {
        id: "eq3",
        title: "Équations log(A) = k et log(A) = log(B)",
        level: 2,
        statement: "Résoudre (sans oublier les conditions d'existence) :\na) log(x) = 2\nb) log(x − 1) = 2\nc) log₂(x + 3) = 4\nd) log(2x + 5) = log(x + 8)\ne) log(x²) = 2",
        hint: "log(A) = k ⟺ A = 10ᵏ ; log₂(A) = k ⟺ A = 2ᵏ.",
        solution: [
          "a) x = 10² = 100.",
          "b) Condition x > 1. x − 1 = 100 → x = 101 ✓.",
          "c) Condition x > −3. x + 3 = 2⁴ = 16 → x = 13 ✓.",
          "d) Conditions : x > −5/2 et x > −8, donc x > −5/2. 2x + 5 = x + 8 → x = 3 ✓.",
          "e) Condition x ≠ 0. x² = 100 → x = 10 ou x = −10 (les deux conviennent, car x² > 0).",
        ],
      },
      {
        id: "eq4",
        title: "Somme de logarithmes",
        level: 3,
        statement: "Résoudre :\na) log(x) + log(x + 9) = 1\nb) log₂(x) + log₂(x − 2) = 3\nc) log(x + 1) − log(x − 1) = log 3",
        hint: "Conditions d'abord, puis log A + log B = log(AB) et log A − log B = log(A/B).",
        solution: [
          "a) Conditions : x > 0. log(x(x + 9)) = 1 ⟺ x² + 9x = 10 ⟺ x² + 9x − 10 = 0 ⟺ (x + 10)(x − 1) = 0.",
          "x = 1 ou x = −10 ; seul x = 1 convient. S = {1}.",
          "b) Conditions : x > 2. x(x − 2) = 2³ = 8 ⟺ x² − 2x − 8 = 0 ⟺ (x − 4)(x + 2) = 0. Seul x = 4 convient.",
          "c) Conditions : x > 1. log((x + 1)/(x − 1)) = log 3 ⟺ x + 1 = 3(x − 1) ⟺ x + 1 = 3x − 3 ⟺ x = 2 ✓.",
        ],
      },
      {
        id: "eq5",
        title: "Inéquations et puissances de 2",
        level: 2,
        statement: "a) Trouver le plus petit entier n tel que 2ⁿ ≥ 1 000.\nb) Résoudre log(x) < 2.\nc) Un algorithme fait 2ⁿ opérations et l'ordinateur en fait 10⁹ par seconde. Quelle est la plus grande taille n traitée en moins d'une seconde ? (log 2 ≈ 0,301)",
        hint: "log et log₂ sont croissants : on garde le sens de l'inégalité.",
        solution: [
          "a) n ≥ log₂(1 000) ≈ 9,97, donc n = 10 (2¹⁰ = 1 024).",
          "b) Condition x > 0 ; log x < 2 ⟺ x < 10² = 100. S = ]0 ; 100[.",
          "c) 2ⁿ ≤ 10⁹ ⟺ n log 2 ≤ 9 ⟺ n ≤ 9/0,301 ≈ 29,9. Donc n = 29 (2²⁹ ≈ 5,4 × 10⁸ ; 2³⁰ ≈ 1,07 × 10⁹ dépasse).",
        ],
      },
      {
        id: "eq6",
        title: "Problème : croissance d'une application",
        level: 3,
        statement: "Une application a 500 utilisateurs au lancement et ce nombre double chaque mois : U(n) = 500 × 2ⁿ après n mois.\na) Calculer U(3) et U(10).\nb) Au bout de combien de mois l'application dépasse-t-elle 1 000 000 d'utilisateurs ?\nc) Au bout de combien de mois atteint-elle 64 000 utilisateurs exactement ?",
        hint: "500 × 2ⁿ ≥ 1 000 000 ⟺ 2ⁿ ≥ 2 000.",
        solution: [
          "a) U(3) = 500 × 8 = 4 000 ; U(10) = 500 × 1 024 = 512 000.",
          "b) 2ⁿ ≥ 2 000 ⟺ n ≥ log₂(2 000) = log(2 000)/log 2 ≈ 3,301/0,301 ≈ 10,97. Donc n = 11 mois (U(11) = 1 024 000).",
          "c) 500 × 2ⁿ = 64 000 ⟺ 2ⁿ = 128 = 2⁷ ⟺ n = 7 mois.",
        ],
      },
    ],
  },
];

export const MATHS_DST: RevisionSet = {
  id: "maths-dst",
  title: "Entraînement au DST de mathématiques",
  subjectLabel: "Mathématiques pour Info",
  matches: isMathsSubject,
  examDate: "2026-12-17",
  lessons: Object.fromEntries(LESSONS.map((l) => [l.id, l])),
  chapters: CHAPTERS,
};

export const exerciseCount = (set: RevisionSet) => set.chapters.reduce((n, c) => n + c.exercises.length, 0);

/** Cours rapide d'un exercice : le sien, sinon celui de son chapitre. */
export const lessonFor = (set: RevisionSet, chapter: MathChapter, ex: MathExercise): MathLesson | undefined =>
  set.lessons[ex.lesson ?? chapter.lesson];
