// Entraînement au DST de Mathématiques pour l'informatique (17 décembre 2026) : exercices rédigés
// à partir des cours, TP et séries de la matière (rappels de calcul, numération, calcul binaire,
// logique propositionnelle, algèbre de Boole, Karnaugh, fonctions, dérivées, limites), chacun avec
// un indice et une correction détaillée. Les exercices marqués « dst » reprennent la forme du DS.

export type MathExercise = {
  id: string;
  title: string;
  /** 1 : application directe ; 2 : plusieurs étapes ; 3 : approfondissement. */
  level: 1 | 2 | 3;
  /** Même forme qu'un exercice du sujet de DS. */
  dst?: boolean;
  statement: string;
  hint?: string;
  /** Correction, étape par étape. */
  solution: string[];
};

export type MathChapter = { id: string; title: string; source: string; exercises: MathExercise[] };

export type RevisionSet = {
  id: string;
  title: string;
  subjectLabel: string;
  matches: (s: { name: string; slug: string }) => boolean;
  /** Date du contrôle (AAAA-MM-JJ) : épinglé jusqu'à ce jour inclus. */
  examDate: string;
  chapters: MathChapter[];
};

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export const isMathsSubject = (s: { name: string; slug: string }) => fold(`${s.name} ${s.slug}`).includes("math");

const CHAPTERS: MathChapter[] = [
  {
    id: "rappels",
    title: "Rappels de calcul",
    source: "Rappels indispensables (cours + exercices, sem. 48)",
    exercises: [
      {
        id: "r1",
        title: "Fractions et priorités",
        level: 1,
        statement: "Calculer et donner le résultat sous forme de fraction simplifiée :\nA = (2/3 − 1/4) ÷ 5/6",
        hint: "Parenthèses d'abord (même dénominateur), puis diviser = multiplier par l'inverse.",
        solution: ["2/3 − 1/4 = 8/12 − 3/12 = 5/12.", "A = 5/12 ÷ 5/6 = 5/12 × 6/5 = 30/60.", "A = 1/2."],
      },
      {
        id: "r2",
        title: "Puissances de 2",
        level: 1,
        statement: "Écrire sous la forme d'une seule puissance de 2, puis calculer :\nB = (2⁷ × 4³) / 8²",
        hint: "Écrire 4 et 8 comme puissances de 2, puis additionner et soustraire les exposants.",
        solution: ["4³ = (2²)³ = 2⁶ et 8² = (2³)² = 2⁶.", "B = 2⁷ × 2⁶ / 2⁶ = 2⁷⁺⁶⁻⁶ = 2⁷.", "B = 128."],
      },
      {
        id: "r3",
        title: "Factoriser",
        level: 1,
        statement: "Factoriser :\na) x² − 10x + 25\nb) 4x² − 9\nc) 3x² − 12x",
        hint: "Chercher une identité remarquable lue de droite à gauche, ou un facteur commun.",
        solution: [
          "a) x² − 2 × 5 × x + 5² = (x − 5)² (identité 2).",
          "b) (2x)² − 3² = (2x − 3)(2x + 3) (identité 3).",
          "c) Facteur commun 3x : 3x(x − 4).",
          "Vérifier en redéveloppant chaque résultat.",
        ],
      },
      {
        id: "r4",
        title: "Équations",
        level: 2,
        statement: "Résoudre et vérifier :\na) 3(x − 2) − 5 = x + 1\nb) x² = 5x",
        hint: "b) Ne jamais diviser par x : factoriser puis utiliser le produit nul.",
        solution: [
          "a) 3x − 6 − 5 = x + 1 → 3x − x = 1 + 11 → 2x = 12 → x = 6. Vérif. : 3 × 4 − 5 = 7 et 6 + 1 = 7 ✓",
          "b) x² − 5x = 0 → x(x − 5) = 0 → x = 0 ou x = 5.",
          "Diviser par x aurait fait perdre la solution x = 0.",
        ],
      },
      {
        id: "r5",
        title: "Inéquation et intervalle",
        level: 2,
        statement: "Résoudre −4x + 2 ≥ 10 et donner l'ensemble des solutions sous forme d'intervalle.",
        hint: "Quand on divise par un nombre négatif, on change le sens de l'inégalité.",
        solution: ["−4x ≥ 10 − 2 → −4x ≥ 8.", "On divise par −4 (négatif) : x ≤ −2.", "S = ]−∞ ; −2]."],
      },
      {
        id: "r6",
        title: "Capacité d'un disque",
        level: 3,
        statement: "Un SSD fait 256 Gio (1 Gio = 2³⁰ octets).\na) Exprimer sa capacité en octets sous la forme 2ⁿ.\nb) Combien de fichiers de 2 Mio (1 Mio = 2²⁰ octets) peut-il contenir au maximum ?",
        hint: "256 = 2⁸ et 2 Mio = 2¹ × 2²⁰.",
        solution: ["a) 256 Gio = 2⁸ × 2³⁰ = 2³⁸ octets.", "b) 2 Mio = 2²¹ octets ; 2³⁸ / 2²¹ = 2¹⁷.", "2¹⁷ = 131 072 fichiers."],
      },
    ],
  },
  {
    id: "numeration",
    title: "Systèmes de numération",
    source: "Cours Systèmes de numération + exercices, série de soutien (partie C), DS",
    exercises: [
      {
        id: "n1",
        title: "Vers la base 10",
        level: 1,
        dst: true,
        statement: "Convertir en base 10 :\na) 1101101₂\nb) 627₈\nc) 2AF₁₆",
        hint: "Chaque chiffre est multiplié par la base élevée à sa position (en partant de 0 à droite).",
        solution: [
          "a) 1×2⁶ + 1×2⁵ + 0×2⁴ + 1×2³ + 1×2² + 0×2¹ + 1×2⁰ = 64 + 32 + 8 + 4 + 1 = 109.",
          "b) 6×8² + 2×8 + 7 = 384 + 16 + 7 = 407.",
          "c) 2×16² + A(10)×16 + F(15) = 512 + 160 + 15 = 687.",
        ],
      },
      {
        id: "n2",
        title: "Divisions successives",
        level: 1,
        dst: true,
        statement: "Convertir 185 en binaire par divisions successives, puis en octal et en hexadécimal.",
        hint: "On lit les restes de bas en haut. Ensuite, groupes de 3 bits (octal) et de 4 bits (hexa) en partant de la droite.",
        solution: [
          "185 = 2×92 + 1 ; 92 = 2×46 + 0 ; 46 = 2×23 + 0 ; 23 = 2×11 + 1 ; 11 = 2×5 + 1 ; 5 = 2×2 + 1 ; 2 = 2×1 + 0 ; 1 = 2×0 + 1.",
          "Restes lus de bas en haut : 185 = 10111001₂ (vérif. : 128 + 32 + 16 + 8 + 1 = 185).",
          "Octal : 10 111 001 → 2 7 1 → 271₈.",
          "Hexadécimal : 1011 1001 → B 9 → B9₁₆.",
        ],
      },
      {
        id: "n3",
        title: "Conversions directes",
        level: 2,
        dst: true,
        statement: "Sans passer par la base 10 :\na) convertir 5D3₁₆ en binaire puis en octal ;\nb) convertir 754₈ en hexadécimal.",
        hint: "1 chiffre hexa = 4 bits, 1 chiffre octal = 3 bits.",
        solution: [
          "a) 5 = 0101, D = 1101, 3 = 0011 → 5D3₁₆ = 101 1101 0011₂.",
          "Regroupement par 3 depuis la droite : 10 111 010 011 → 2 7 2 3 → 2723₈.",
          "b) 7 = 111, 5 = 101, 4 = 100 → 111 101 100₂ ; par 4 depuis la droite : 1 1110 1100 → 1EC₁₆.",
          "Vérification en base 10 : 5D3₁₆ = 1 491 = 2723₈ ; 754₈ = 492 = 1EC₁₆.",
        ],
      },
      {
        id: "n4",
        title: "Bits nécessaires",
        level: 2,
        statement: "a) Combien de bits faut-il au minimum pour coder 300 valeurs différentes ?\nb) Combien de valeurs différentes peut-on coder avec 12 bits ?",
        hint: "Avec n bits, on code 2ⁿ valeurs (de 0 à 2ⁿ − 1).",
        solution: ["a) 2⁸ = 256 < 300 ≤ 2⁹ = 512 : il faut 9 bits.", "b) 2¹² = 4 096 valeurs (de 0 à 4 095)."],
      },
      {
        id: "n5",
        title: "Compter en hexadécimal",
        level: 1,
        dst: true,
        statement: "Écrire en hexadécimal les trois nombres qui suivent 9FE₁₆.",
        hint: "Après F, on revient à 0 avec une retenue.",
        solution: ["9FE + 1 = 9FF.", "9FF + 1 = A00 (F + 1 donne 0 avec retenue, deux fois).", "A00 + 1 = A01."],
      },
    ],
  },
  {
    id: "binaire",
    title: "Calcul binaire",
    source: "Cours Systèmes de numération, série de soutien (C6, C9), DS",
    exercises: [
      {
        id: "b1",
        title: "Addition",
        level: 1,
        dst: true,
        statement: "Effectuer en binaire puis vérifier en base 10 : 101101₂ + 11011₂",
        hint: "1 + 1 = 10 (on pose 0, on retient 1) ; 1 + 1 + 1 = 11.",
        solution: ["  101101\n+  11011\n= 1001000", "Vérification : 45 + 27 = 72 = 1001000₂ (64 + 8)."],
      },
      {
        id: "b2",
        title: "Soustraction",
        level: 2,
        statement: "Effectuer en binaire puis vérifier en base 10 : 110010₂ − 10111₂",
        hint: "0 − 1 : on emprunte 1 au rang suivant (10 − 1 = 1).",
        solution: ["  110010\n−  10111\n=  11011", "Vérification : 50 − 23 = 27 = 11011₂ (16 + 8 + 2 + 1)."],
      },
      {
        id: "b3",
        title: "Multiplication",
        level: 1,
        dst: true,
        statement: "Effectuer en binaire : 1011₂ × 101₂",
        hint: "Multiplier par 101, c'est ajouter 1011 et 1011 décalé de deux rangs.",
        solution: ["1011 × 1 = 1011 ; 1011 × 0 = 0 (décalé d'un rang) ; 1011 × 1 = 101100 (décalé de deux rangs).", "1011 + 101100 = 110111₂.", "Vérification : 11 × 5 = 55 = 110111₂ (32 + 16 + 4 + 2 + 1)."],
      },
      {
        id: "b4",
        title: "Complément à 2",
        level: 3,
        statement: "Calculer 58 − 23 sur 8 bits en complément à 2 (a − b = a + (−b)), puis vérifier.",
        hint: "−b sur 8 bits : on inverse tous les bits de b, puis on ajoute 1.",
        solution: [
          "58 = 00111010 ; 23 = 00010111.",
          "Inverser 23 : 11101000 ; +1 → −23 = 11101001.",
          "00111010 + 11101001 = 1 00100011 : on ignore la retenue qui dépasse les 8 bits.",
          "Résultat : 00100011₂ = 32 + 2 + 1 = 35 = 58 − 23 ✓",
        ],
      },
    ],
  },
  {
    id: "logique",
    title: "Logique propositionnelle",
    source: "Cours logique propositionnelle (10.2026), séries du 04/11 et de soutien (partie A), DS",
    exercises: [
      {
        id: "l1",
        title: "Proposition, prédicat ou ni l'un ni l'autre",
        level: 1,
        statement: "Pour chaque énoncé, dire s'il s'agit d'une proposition (donner sa valeur de vérité), d'un prédicat, ou ni l'un ni l'autre :\na) « 17 est un nombre premier »\nb) « x + 2 = 5 » (x ∈ ℝ)\nc) « Ouvre la fenêtre ! »\nd) « 2⁵ = 25 »",
        hint: "Une proposition est vraie ou fausse ; un prédicat dépend d'une variable ; un ordre ou une question n'est ni l'un ni l'autre.",
        solution: ["a) Proposition vraie.", "b) Prédicat : sa valeur dépend de x (vrai seulement pour x = 3).", "c) Ni l'un ni l'autre : c'est un ordre.", "d) Proposition fausse (2⁵ = 32)."],
      },
      {
        id: "l2",
        title: "Valeurs de vérité",
        level: 1,
        statement: "P : « 4 est impair » et Q : « 7 > 3 ».\nDonner la valeur de vérité de : P ∧ Q, P ∨ Q, P ⇒ Q, Q ⇒ P, P ⊕ Q, P ⇔ Q.",
        hint: "Une implication n'est fausse que si « vrai ⇒ faux ».",
        solution: ["P est faux, Q est vrai.", "P ∧ Q = F ; P ∨ Q = V ; P ⊕ Q = V (un et un seul vrai) ; P ⇔ Q = F.", "P ⇒ Q = V (le faux implique n'importe quoi) ; Q ⇒ P = F (vrai ⇒ faux)."],
      },
      {
        id: "l3",
        title: "Tautologie par table de vérité",
        level: 2,
        dst: true,
        statement: "À l'aide d'une table de vérité, montrer que [(P ⇒ Q) ∧ P] ⇒ Q est une tautologie.",
        hint: "4 lignes (P, Q) ; colonnes P ⇒ Q, puis (P ⇒ Q) ∧ P, puis la proposition entière.",
        solution: [
          "P Q | P⇒Q | (P⇒Q)∧P | [(P⇒Q)∧P]⇒Q\n0 0 |  1  |    0     |      1\n0 1 |  1  |    0     |      1\n1 0 |  0  |    0     |      1\n1 1 |  1  |    1     |      1",
          "La dernière colonne ne contient que des 1 : c'est une tautologie (le « modus ponens »).",
        ],
      },
      {
        id: "l4",
        title: "Tautologie ou pas ?",
        level: 2,
        statement: "(P ⇒ Q) ⇒ (Q ⇒ P) est-elle une tautologie ? Justifier.",
        hint: "Un seul contre-exemple suffit à montrer que ce n'est pas une tautologie.",
        solution: ["Prenons P = 0 et Q = 1 : P ⇒ Q = 1 et Q ⇒ P = 0.", "On obtient 1 ⇒ 0 = 0 : la proposition est fausse pour cette ligne.", "Ce n'est donc pas une tautologie (une implication n'est pas équivalente à sa réciproque)."],
      },
      {
        id: "l5",
        title: "Contraposée",
        level: 2,
        statement: "Montrer par une table de vérité que P ⇒ Q et ¬Q ⇒ ¬P sont équivalentes.",
        hint: "Calculer les deux colonnes et les comparer ligne à ligne.",
        solution: ["P Q | P⇒Q | ¬Q ¬P | ¬Q⇒¬P\n0 0 |  1  |  1  1 |   1\n0 1 |  1  |  0  1 |   1\n1 0 |  0  |  1  0 |   0\n1 1 |  1  |  0  0 |   1", "Les colonnes P ⇒ Q et ¬Q ⇒ ¬P sont identiques : les propositions sont équivalentes (contraposée)."],
      },
      {
        id: "l6",
        title: "Négations",
        level: 1,
        statement: "Écrire la négation de :\na) « Il pleut et il fait froid. »\nb) « x ≤ 3 »\nc) « Tous les fichiers sont sauvegardés. »",
        hint: "De Morgan : la négation d'un « et » est un « ou ». La négation de « tous » est « il existe ».",
        solution: ["a) « Il ne pleut pas ou il ne fait pas froid. »", "b) « x > 3 »", "c) « Il existe au moins un fichier qui n'est pas sauvegardé. »"],
      },
      {
        id: "l7",
        title: "Quantificateurs",
        level: 3,
        dst: true,
        statement: "Donner la valeur de vérité puis écrire la négation :\na) ∀ x ∈ ℝ, x² + 1 > 0\nb) ∃ n ∈ ℕ, n² = 5\nc) ∀ x ∈ ℝ, ∃ y ∈ ℝ, x + y = 0\nd) ∃ y ∈ ℝ, ∀ x ∈ ℝ, y > x",
        hint: "Pour nier : ∀ devient ∃, ∃ devient ∀, et on nie la propriété finale.",
        solution: [
          "a) Vrai (x² ≥ 0 donc x² + 1 ≥ 1). Négation : ∃ x ∈ ℝ, x² + 1 ≤ 0.",
          "b) Faux (2² = 4 et 3² = 9). Négation : ∀ n ∈ ℕ, n² ≠ 5.",
          "c) Vrai (il suffit de prendre y = −x). Négation : ∃ x ∈ ℝ, ∀ y ∈ ℝ, x + y ≠ 0.",
          "d) Faux (aucun réel n'est plus grand que tous les autres : x = y suffit). Négation : ∀ y ∈ ℝ, ∃ x ∈ ℝ, y ≤ x.",
          "L'ordre des quantificateurs compte : dans c), y dépend de x ; dans d), un même y devrait marcher pour tous les x.",
        ],
      },
    ],
  },
  {
    id: "boole",
    title: "Algèbre de Boole",
    source: "Cours Algèbre de Boole, séries du 04/11 et de soutien (partie B), DS",
    exercises: [
      {
        id: "a1",
        title: "Évaluer une expression",
        level: 1,
        statement: "Avec A = 1, B = 0, C = 1, calculer :\na) A·B̄ + B·C\nb) Ā + B·C\nc) (A + B)·C̄",
        hint: "Le ET (·) est prioritaire sur le OU (+). La barre inverse la valeur.",
        solution: ["a) 1·1 + 0·1 = 1 + 0 = 1.", "b) 0 + 0·1 = 0.", "c) (1 + 0)·0 = 1·0 = 0."],
      },
      {
        id: "a2",
        title: "Table de vérité",
        level: 1,
        dst: true,
        statement: "Dresser la table de vérité de F = A·B̄ + B·C.",
        hint: "3 variables : 8 lignes dans l'ordre binaire 000 à 111.",
        solution: [
          "A B C | A·B̄ | B·C | F\n0 0 0 |  0  |  0  | 0\n0 0 1 |  0  |  0  | 0\n0 1 0 |  0  |  0  | 0\n0 1 1 |  0  |  1  | 1\n1 0 0 |  1  |  0  | 1\n1 0 1 |  1  |  0  | 1\n1 1 0 |  0  |  0  | 0\n1 1 1 |  0  |  1  | 1",
          "F vaut 1 pour 011, 100, 101 et 111.",
        ],
      },
      {
        id: "a3",
        title: "Simplifications (1)",
        level: 2,
        dst: true,
        statement: "Simplifier en citant les propriétés utilisées :\na) X = A·B + A·B̄\nb) Y = A·(Ā + B)\nc) Z = A + A·B",
        hint: "Factoriser, puis utiliser B + B̄ = 1, A·Ā = 0 et 1 + B = 1.",
        solution: [
          "a) X = A·(B + B̄) (distributivité) = A·1 (complément) = A (élément neutre).",
          "b) Y = A·Ā + A·B (distributivité) = 0 + A·B (complément) = A·B.",
          "c) Z = A·1 + A·B = A·(1 + B) (distributivité) = A·1 (absorbant) = A (absorption).",
        ],
      },
      {
        id: "a4",
        title: "Simplifications (2)",
        level: 2,
        statement: "Simplifier :\na) (A + B)·(A + B̄)\nb) ¬(A·B̄) + B",
        hint: "a) Distributivité du + sur le · ; b) loi de De Morgan.",
        solution: ["a) (A + B)·(A + B̄) = A + B·B̄ (distributivité) = A + 0 = A.", "b) ¬(A·B̄) = Ā + B (De Morgan), donc Ā + B + B = Ā + B (idempotence)."],
      },
      {
        id: "a5",
        title: "OU exclusif",
        level: 2,
        statement: "Montrer par une table de vérité que A ⊕ B = A·B̄ + Ā·B.",
        hint: "A ⊕ B vaut 1 si un et un seul des deux vaut 1.",
        solution: ["A B | A·B̄ | Ā·B | somme | A⊕B\n0 0 |  0  |  0  |   0   |  0\n0 1 |  0  |  1  |   1   |  1\n1 0 |  1  |  0  |   1   |  1\n1 1 |  0  |  0  |   0   |  0", "Les deux dernières colonnes sont identiques : l'égalité est démontrée."],
      },
    ],
  },
  {
    id: "karnaugh",
    title: "Tableaux de Karnaugh",
    source: "Cours Algèbre booléenne (30.10), séries du 04/11 et de soutien, DS",
    exercises: [
      {
        id: "k1",
        title: "Vote à la majorité (3 juges)",
        level: 2,
        statement: "Trois juges A, B, C votent (1 = oui). Le candidat est admis (M = 1) si au moins deux juges votent oui.\na) Table de vérité de M.\nb) Somme de produits.\nc) Équation simplifiée par Karnaugh.",
        hint: "M = 1 pour 011, 101, 110, 111. Chaque 1 peut servir dans plusieurs regroupements.",
        solution: [
          "a) M = 1 pour ABC = 011, 101, 110 et 111 ; 0 sinon.",
          "b) M = Ā·B·C + A·B̄·C + A·B·C̄ + A·B·C.",
          "c) Karnaugh (lignes A, colonnes BC = 00 01 11 10) : A=0 → 0 0 1 0 ; A=1 → 0 1 1 1.",
          "Trois regroupements de 2 autour de 111 : B·C, A·C et A·B.",
          "M = A·B + A·C + B·C.",
        ],
      },
      {
        id: "k2",
        title: "Karnaugh à 3 variables",
        level: 2,
        statement: "S(A, B, C) vaut 1 pour les lignes 0, 2, 4, 5 et 6 de sa table de vérité (ABC = numéro écrit en binaire).\nConstruire la table de Karnaugh (lignes A, colonnes BC) et donner l'équation simplifiée.",
        hint: "Les colonnes 00 et 10 sont voisines (le tableau « se replie » sur les bords).",
        solution: [
          "Lignes à 1 : 000, 010, 100, 101, 110.",
          "Karnaugh (BC = 00 01 11 10) : A=0 → 1 0 0 1 ; A=1 → 1 1 0 1.",
          "Groupe de 4 : colonnes 00 et 10 sur les deux lignes → C̄.",
          "Groupe de 2 restant : 100 et 101 → A·B̄.",
          "S = C̄ + A·B̄.",
        ],
      },
      {
        id: "k3",
        title: "Le comité de quatre membres (sujet de DS)",
        level: 3,
        dst: true,
        statement: "Un comité A (président), B, C, D vote (1 = pour). La décision est adoptée (S = 1) si au moins trois membres votent pour, ou si exactement deux votent pour dont le président A.\na) Variables d'entrée, de sortie, nombre de lignes.\nb) Lignes où S = 1.\nc) Équation simplifiée par Karnaugh.",
        hint: "Quand A vote pour, il suffit qu'un seul autre membre vote pour.",
        solution: [
          "a) Entrées A, B, C, D ; sortie S ; 2⁴ = 16 lignes.",
          "b) Au moins trois « pour » : 0111, 1011, 1101, 1110, 1111. Exactement deux dont A : 1100, 1010, 1001.",
          "Donc S = 1 pour toutes les lignes où A = 1 sauf 1000, et pour 0111.",
          "c) Karnaugh (lignes AB, colonnes CD) : la ligne AB = 11 est pleine → A·B ; dans les lignes A = 1, les colonnes C = 1 → A·C ; les colonnes D = 1 → A·D ; 0111 se groupe avec 1111 → B·C·D.",
          "S = A·B + A·C + A·D + B·C·D.",
        ],
      },
      {
        id: "k4",
        title: "Karnaugh à 4 variables",
        level: 3,
        statement: "Simplifier G (lignes AB, colonnes CD = 00 01 11 10) :\nAB=00 : 1 0 0 1\nAB=01 : 0 1 1 0\nAB=11 : 0 1 1 0\nAB=10 : 1 0 0 1",
        hint: "Les quatre coins du tableau sont voisins.",
        solution: ["Les quatre coins (B = 0 et D = 0) forment un groupe : B̄·D̄.", "Le carré central (B = 1 et D = 1) forme un groupe : B·D.", "G = B̄·D̄ + B·D (c'est le contraire de B ⊕ D)."],
      },
    ],
  },
  {
    id: "fonctions",
    title: "Fonctions",
    source: "Cours du 2 décembre (photos du tableau)",
    exercises: [
      {
        id: "f1",
        title: "Tableau de valeurs et lecture graphique",
        level: 1,
        statement: "f(x) = x² − 2x − 3.\na) Compléter le tableau de valeurs pour x = −2, −1, 0, 1, 2, 3, 4.\nb) Quels sont les antécédents de 0 ?\nc) Quel est le minimum de f ?",
        hint: "Remplacer x par chaque valeur ; un antécédent de 0 est un x tel que f(x) = 0.",
        solution: [
          "a) f(−2) = 5, f(−1) = 0, f(0) = −3, f(1) = −4, f(2) = −3, f(3) = 0, f(4) = 5.",
          "b) f(x) = 0 pour x = −1 et x = 3 (on vérifie : x² − 2x − 3 = (x + 1)(x − 3)).",
          "c) Le minimum vaut −4, atteint en x = 1 (la courbe est une parabole symétrique autour de x = 1).",
        ],
      },
      {
        id: "f2",
        title: "Fonctions paires et impaires",
        level: 2,
        statement: "Étudier la parité de :\na) f(x) = x⁴ + x² − 2\nb) g(x) = x³ − x\nc) h(x) = x² + x",
        hint: "Calculer f(−x) : si f(−x) = f(x), f est paire ; si f(−x) = −f(x), f est impaire.",
        solution: [
          "a) f(−x) = (−x)⁴ + (−x)² − 2 = x⁴ + x² − 2 = f(x) : f est paire.",
          "b) g(−x) = −x³ + x = −(x³ − x) = −g(x) : g est impaire.",
          "c) h(−1) = 0 et h(1) = 2 : h(−1) ≠ h(1) et h(−1) ≠ −h(1), h n'est ni paire ni impaire.",
        ],
      },
      {
        id: "f3",
        title: "Parité et opérations",
        level: 2,
        statement: "Compléter : la somme de deux fonctions paires est … ; la somme de deux fonctions impaires est … ; le produit de deux fonctions impaires est … ; le produit d'une fonction paire et d'une impaire est …",
        hint: "Tester avec x² (paire) et x³ (impaire) : x³ × x³ = x⁶.",
        solution: ["paire + paire = paire ; impaire + impaire = impaire.", "impaire × impaire = paire (ex. x³ × x³ = x⁶).", "paire × impaire = impaire (ex. x² × x³ = x⁵).", "Attention : paire + impaire n'a en général pas de parité (ex. x² + x)."],
      },
      {
        id: "f4",
        title: "Division euclidienne de polynômes",
        level: 3,
        statement: "Effectuer la division de x⁶ + 2x² par x⁴ + x² − 2 (quotient Q et reste R), puis vérifier.",
        hint: "On divise le terme de plus haut degré : x⁶ ÷ x⁴ = x², puis on recommence avec ce qui reste.",
        solution: [
          "x⁶ ÷ x⁴ = x² ; x²(x⁴ + x² − 2) = x⁶ + x⁴ − 2x² ; reste partiel : −x⁴ + 4x².",
          "−x⁴ ÷ x⁴ = −1 ; −1 × (x⁴ + x² − 2) = −x⁴ − x² + 2 ; reste : 5x² − 2.",
          "Q = x² − 1 et R = 5x² − 2.",
          "Vérification : (x⁴ + x² − 2)(x² − 1) + 5x² − 2 = x⁶ − 3x² + 2 + 5x² − 2 = x⁶ + 2x² ✓",
        ],
      },
    ],
  },
  {
    id: "derivees",
    title: "Dérivées",
    source: "Tableau des dérivées usuelles",
    exercises: [
      {
        id: "d1",
        title: "Polynôme",
        level: 1,
        statement: "Dériver f(x) = 3x⁴ − 5x² + 2x − 7.",
        hint: "(xⁿ)' = n·xⁿ⁻¹ et la dérivée d'une constante est 0.",
        solution: ["(3x⁴)' = 12x³ ; (−5x²)' = −10x ; (2x)' = 2 ; (−7)' = 0.", "f'(x) = 12x³ − 10x + 2."],
      },
      {
        id: "d2",
        title: "Fonctions usuelles",
        level: 1,
        statement: "Dériver :\na) g(x) = 1/x + √x (sur ]0 ; +∞[)\nb) k(x) = eˣ + ln(x) + sin(x)",
        hint: "(1/x)' = −1/x², (√x)' = 1/(2√x), (eˣ)' = eˣ, (ln x)' = 1/x, (sin x)' = cos x.",
        solution: ["a) g'(x) = −1/x² + 1/(2√x).", "b) k'(x) = eˣ + 1/x + cos(x)."],
      },
      {
        id: "d3",
        title: "Variations",
        level: 2,
        statement: "h(x) = x² − 2x − 3. Calculer h'(x), étudier son signe et en déduire les variations de h.",
        hint: "h est décroissante là où h' < 0 et croissante là où h' > 0.",
        solution: ["h'(x) = 2x − 2, qui s'annule en x = 1.", "h'(x) < 0 pour x < 1 et h'(x) > 0 pour x > 1.", "h est décroissante sur ]−∞ ; 1], croissante sur [1 ; +∞[, avec un minimum h(1) = −4 (comme lu sur le graphique)."],
      },
    ],
  },
  {
    id: "limites",
    title: "Limites",
    source: "Tableau des opérations sur les limites",
    exercises: [
      {
        id: "li1",
        title: "Formes indéterminées",
        level: 1,
        statement: "Parmi ces formes, lesquelles sont indéterminées ?\n+∞ + (+∞) ; +∞ + (−∞) ; 0 × (+∞) ; ℓ / ±∞ ; 0 / 0 ; ±∞ / ±∞",
        hint: "Ce sont les cases marquées « ? » dans le tableau des opérations.",
        solution: ["Indéterminées : +∞ + (−∞) (« ∞ − ∞ »), 0 × ∞, 0/0 et ∞/∞.", "Déterminées : +∞ + (+∞) = +∞ ; ℓ / ±∞ = 0."],
      },
      {
        id: "li2",
        title: "Calculer des limites",
        level: 2,
        statement: "Calculer :\na) lim (x² + 3x) quand x → +∞\nb) lim (x² − x) quand x → +∞\nc) lim (3x² + x) / (x² + 1) quand x → +∞\nd) lim 1/x quand x → 0⁺",
        hint: "Pour lever une indétermination, factoriser par le terme de plus haut degré.",
        solution: [
          "a) +∞ + (+∞) = +∞.",
          "b) Forme ∞ − ∞ : x² − x = x²(1 − 1/x) ; x² → +∞ et 1 − 1/x → 1, donc la limite est +∞.",
          "c) Forme ∞/∞ : (3x² + x)/(x² + 1) = (3 + 1/x)/(1 + 1/x²) → 3/1 = 3.",
          "d) 1/x → +∞ quand x → 0 par valeurs positives.",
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
  chapters: CHAPTERS,
};

export const exerciseCount = (set: RevisionSet) => set.chapters.reduce((n, c) => n + c.exercises.length, 0);
