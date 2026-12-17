// QCM de révision du DS « Algorithmique et programmation C » : la moitié « comprendre un code ou un
// diagramme » du DS (l'autre moitié, écrire du code, est dans revision/algo-c-ds.ts). Programme :
// variables, if, for / while, tableaux 1D et 2D (boucles imbriquées), fonctions, pointeurs, rand().
// D'après le dépôt de la matière (S-L-A-K-E-R/C_courses : cours, mémento algorithme / organigramme,
// examens blancs B1 2026). Les sorties des questions « Qu'affiche… » sont vérifiées en compilant le code.
import type { Qcm, QcmQuestion, QcmSet } from "./types";

type Choices = QcmQuestion["choices"];

/** Code C écrit tel quel (les \n restent des \n), sans le saut de ligne de tête. */
const C = (s: TemplateStringsArray, ...v: unknown[]) => String.raw(s, ...v).replace(/^\n/, "").trimEnd();

const q = (id: string, topic: string, text: string, code: string | null, choices: Choices, answers: number[], explanation: string): QcmQuestion => ({
  id,
  topic,
  q: text,
  ...(code ? { code } : {}),
  choices,
  answers,
  explanation,
});

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Algorithmique et programmation C (nom ou slug de la matière). */
export function isAlgoC(s: { name: string; slug: string }): boolean {
  const n = fold(`${s.name} ${s.slug}`);
  return n.includes("algo") && /(^|[^a-z])c([^a-z+#]|$)/.test(n);
}

const VAR = "Variables, types, opérateurs";
const IF = "Conditions (if, switch)";
const LOOP = "Boucles for / while";
const T1 = "Tableaux 1D";
const T2 = "Tableaux 2D et boucles imbriquées";
const FN = "Fonctions";
const PTR = "Pointeurs";
const RND = "Aléatoire (rand)";
const ALG = "Organigrammes et pseudo-code";

const OUT = "Qu'affiche ce code ?";

const VARIABLES: QcmQuestion[] = [
  q("v-1", VAR, OUT, C`printf("%d", 14 / 4);`, ["3.5", "3", "4", "2"], [1], "Entre deux int, / est une division entière : la partie décimale est perdue."),
  q("v-2", VAR, OUT, C`printf("%d", 14 % 4);`, ["2", "3", "3.5", "0"], [0], "% donne le reste de la division entière : 14 = 3 × 4 + 2."),
  q("v-3", VAR, OUT, C`
int x = 5;
x = x - 2;
printf("%d", x * 3);`, ["15", "13", "9", "3"], [2], "x vaut 3 après x = x - 2, donc x * 3 = 9."),
  q("v-4", VAR, OUT, C`printf("%.2f", 7 / 2.0);`, ["3.00", "3.50", "3.5", "3"], [1], "2.0 est un réel : la division est réelle (3.5), et %.2f affiche deux chiffres après la virgule."),
  q("v-5", VAR, OUT, C`
float r = 7 / 2;
printf("%.1f", r);`, ["3.5", "3.0", "4.0", "Erreur de compilation"], [1], "Piège : 7 / 2 est calculé en entiers (3) avant d'être rangé dans le float. Pour 3.5, il faut 7 / 2.0 ou (float)7 / 2."),
  q("v-6", VAR, OUT, C`
int a = 8, b = 3;
printf("%d", a > b && b == 4);`, ["1", "0", "8", "Rien"], [1], "a > b vaut 1 (vrai), b == 4 vaut 0 (faux) ; 1 && 0 vaut 0."),
  q("v-7", VAR, OUT, C`
int i = 5;
i++;
i += 2;
printf("%d", i);`, ["7", "8", "5", "6"], [1], "i++ ajoute 1 (6), i += 2 ajoute 2 (8)."),
  q("v-8", VAR, "Quel format de printf affiche un float ?", null, ["%d", "%f", "%c", "%s"], [1], "%d : int ; %f : float / double ; %c : caractère ; %s : chaîne."),
  q("v-9", VAR, "Quels types peuvent stocker la valeur 3.14 (plusieurs réponses) ?", null, ["int", "float", "double", "char"], [1, 2], "float et double sont des réels. Un int ne garde que la partie entière."),
  q("v-10", VAR, "Pourquoi écrit-on scanf(\"%d\", &n) avec un & ?", null, ["Pour afficher n", "Parce que scanf a besoin de l'adresse de n pour y écrire la valeur lue", "C'est une faute, il faut scanf(\"%d\", n)", "Pour déclarer n"], [1], "&n est l'adresse de n : scanf écrit à cette adresse. Sans &, scanf écrirait n'importe où (plantage)."),
  q("v-11", VAR, OUT, C`
int n = 10;
n = n / 4 * 4;
printf("%d", n);`, ["10", "8", "2", "40"], [1], "10 / 4 vaut 2 (division entière), puis 2 * 4 = 8."),
  q("v-12", VAR, OUT, C`
char c = 'A';
printf("%d", c + 1);`, ["B", "66", "65", "A1"], [1], "Un char est un petit entier (code ASCII) : 'A' vaut 65, donc c + 1 = 66. Avec %c on aurait affiché B."),
  q("v-13", VAR, OUT, C`
int a = 3, b = 4;
int t = a;
a = b;
b = t;
printf("%d %d", a, b);`, ["3 4", "4 3", "4 4", "3 3"], [1], "C'est l'échange de deux variables avec une variable temporaire t."),
  q("v-14", VAR, "int x; printf(\"%d\", x); : qu'affiche ce code ?", null, ["0", "Une valeur imprévisible (x n'est pas initialisée)", "Une erreur de compilation", "x"], [1], "Une variable locale non initialisée contient n'importe quoi. Toujours initialiser (compteurs, sommes…)."),
  q("v-15", VAR, OUT, C`printf("%d", 2 + 3 * 4);`, ["20", "14", "24", "9"], [1], "La multiplication passe avant l'addition : 2 + 12 = 14."),
  q("v-16", VAR, OUT, C`
int x = -7;
printf("%d", x % 3);`, ["2", "-1", "1", "-2"], [1], "En C, le reste a le signe du dividende : -7 = -2 × 3 + (-1)."),
];

const CONDITIONS: QcmQuestion[] = [
  q("i-1", IF, OUT, C`
int x = 0;
if (x = 5) printf("A");
else printf("B");`, ["A", "B", "AB", "Rien"], [0], "Piège : x = 5 est une affectation, pas une comparaison. Elle vaut 5, donc vrai. Pour comparer, il faut ==."),
  q("i-2", IF, OUT, C`
int n = 15;
if (n % 3 == 0 && n % 5 == 0) printf("FizzBuzz");
else if (n % 3 == 0) printf("Fizz");
else printf("%d", n);`, ["Fizz", "FizzBuzz", "15", "FizzBuzzFizz"], [1], "15 est divisible par 3 et par 5 : la première condition est vraie, les else ne sont pas testés."),
  q("i-3", IF, OUT, C`
int note = 12;
if (note >= 16) printf("TB");
else if (note >= 14) printf("B");
else if (note >= 12) printf("AB");
else if (note >= 10) printf("P");
else printf("Insuffisant");`, ["P", "AB", "B", "ABP"], [1], "Les conditions sont testées dans l'ordre ; la première vraie est note >= 12."),
  q("i-4", IF, "Comment tester en C que x est compris entre 1 et 10 inclus ?", null, ["1 <= x <= 10", "x >= 1 || x <= 10", "x >= 1 && x <= 10", "x > 1 && x < 10"], [2], "Il faut deux comparaisons reliées par && (ET). Avec || c'est toujours vrai ; > et < excluent 1 et 10."),
  q("i-5", IF, OUT, C`
int x = 20;
if (1 <= x <= 10) printf("oui");
else printf("non");`, ["non", "oui", "Erreur de compilation", "Rien"], [1], "Piège : 1 <= x vaut 1 (vrai), puis 1 <= 10 vaut 1. La condition est toujours vraie : il faut x >= 1 && x <= 10."),
  q("i-6", IF, "Quelle est la négation de (a > 0 && b > 0) ?", null, ["(a < 0 && b < 0)", "(a <= 0 || b <= 0)", "(a <= 0 && b <= 0)", "(a < 0 || b < 0)"], [1], "Non (A et B) = (non A) ou (non B), et non (a > 0) s'écrit a <= 0."),
  q("i-7", IF, OUT, C`
int j = 2;
switch (j) {
    case 1: printf("un ");
    case 2: printf("deux ");
    case 3: printf("trois "); break;
    default: printf("autre");
}`, ["deux", "deux trois", "deux trois autre", "un deux trois"], [1], "Sans break, l'exécution continue dans les case suivants jusqu'au premier break."),
  q("i-8", IF, OUT, C`
int a = 5;
if (a > 3)
    if (a > 10) printf("X");
else printf("Y");`, ["X", "Y", "Rien", "XY"], [1], "Le else se rattache au if le plus proche (a > 10), malgré l'indentation. a > 3 est vrai, a > 10 est faux : Y."),
  q("i-9", IF, "Quelle condition est vraie quand n est pair ?", null, ["n / 2 == 0", "n % 2 == 0", "n % 2 == 1", "n == 2"], [1], "Un nombre pair a un reste nul dans la division par 2."),
  q("i-10", IF, OUT, C`
int a = 0, b = 5;
if (a != 0 && b / a > 1) printf("ok");
else printf("stop");`, ["ok", "stop", "Plantage (division par zéro)", "Rien"], [1], "Avec &&, si la première partie est fausse, la seconde n'est pas évaluée : pas de division par zéro."),
  q("i-11", IF, "En C, quelles affirmations sont vraies (plusieurs réponses) ?", null, ["0 est considéré comme faux", "Toute valeur non nulle est considérée comme vraie", "Seul 1 est vrai, 2 est faux", "== compare, = affecte"], [0, 1, 3], "Une condition est vraie dès qu'elle vaut autre chose que 0."),
];

const BOUCLES: QcmQuestion[] = [
  q("l-1", LOOP, OUT, C`
for (int i = 0; i < 5; i++)
    printf("%d ", i);`, ["1 2 3 4 5", "0 1 2 3 4", "0 1 2 3 4 5", "1 2 3 4"], [1], "i part de 0 et la boucle s'arrête quand i vaut 5 (5 < 5 est faux)."),
  q("l-2", LOOP, OUT, C`
int i;
for (i = 1; i <= 10; i += 3)
    printf("%d ", i);`, ["1 4 7", "1 4 7 10", "1 4 7 10 13", "3 6 9"], [1], "i prend 1, 4, 7, 10 ; ensuite 13 > 10 et la boucle s'arrête."),
  q("l-3", LOOP, "Combien de fois s'exécute le corps de for (i = 0; i <= 10; i++) ?", null, ["10", "11", "9", "Une infinité"], [1], "De 0 à 10 inclus : 11 valeurs."),
  q("l-4", LOOP, OUT, C`
int total = 0;
for (int i = 1; i <= 4; i++)
    total = total + i * 2;
printf("%d", total);`, ["10", "20", "8", "16"], [1], "On ajoute 2, 4, 6, 8 : total = 20. Tableau de trace : i=1 → 2, i=2 → 6, i=3 → 12, i=4 → 20."),
  q("l-5", LOOP, OUT, C`
int n = 1;
while (n < 100)
    n = n * 3;
printf("%d", n);`, ["81", "243", "99", "100"], [1], "n prend 1, 3, 9, 27, 81, 243. La boucle s'arrête à la première valeur >= 100."),
  q("l-6", LOOP, OUT, C`
int k = 10;
do {
    printf("%d ", k);
    k++;
} while (k < 5);`, ["Rien", "10", "10 11 12 13 14", "5 6 7 8 9"], [1], "Un do … while s'exécute au moins une fois : la condition est testée après le corps."),
  q("l-7", LOOP, "Que fait ce code ?", C`
int i = 0;
while (i < 5) {
    printf("%d", i);
}`, ["Affiche 01234", "Affiche 0 sans fin (boucle infinie)", "N'affiche rien", "Affiche 5"], [1], "i n'est jamais modifié dans la boucle : la condition reste vraie. Il manque i++."),
  q("l-8", LOOP, OUT, C`
int i;
for (i = 10; i > 0; i -= 2)
    printf("%d ", i);`, ["10 8 6 4 2", "10 8 6 4 2 0", "8 6 4 2", "2 4 6 8 10"], [0], "i descend de 2 en 2 ; à 0, la condition i > 0 est fausse."),
  q("l-9", LOOP, OUT, C`
for (int i = 1; i <= 10; i++) {
    if (i == 4) break;
    printf("%d ", i);
}`, ["1 2 3", "1 2 3 4", "4", "1 2 3 5 6 7 8 9 10"], [0], "break sort immédiatement de la boucle quand i vaut 4, avant le printf."),
  q("l-10", LOOP, OUT, C`
for (int i = 1; i <= 6; i++) {
    if (i % 2 == 0) continue;
    printf("%d ", i);
}`, ["2 4 6", "1 3 5", "1 2 3 4 5 6", "1"], [1], "continue passe directement au tour suivant : les nombres pairs ne sont pas affichés."),
  q("l-11", LOOP, OUT, C`
int n = 482, s = 0;
while (n > 0) {
    s += n % 10;
    n /= 10;
}
printf("%d", s);`, ["482", "14", "48", "2"], [1], "n % 10 donne le dernier chiffre, n /= 10 le retire : 2 + 8 + 4 = 14 (somme des chiffres)."),
  q("l-12", LOOP, "Pour redemander une saisie tant qu'elle est invalide, quelle boucle est la plus naturelle ?", null, ["for", "do … while", "switch", "if"], [1], "On saisit au moins une fois, puis on recommence tant que la valeur est invalide : do { scanf(…); } while (invalide);"),
  q("l-13", LOOP, OUT, C`
int i;
for (i = 0; i < 3; i++);
printf("%d", i);`, ["012", "3", "0", "2"], [1], "Le ; après le for fait une boucle vide. Le printf est exécuté une fois, après la boucle, quand i vaut 3."),
  q("l-14", LOOP, OUT, C`
int c = 0;
for (int i = 1; i <= 20; i++)
    if (i % 3 == 0) c++;
printf("%d", c);`, ["7", "6", "20", "3"], [1], "Multiples de 3 entre 1 et 20 : 3, 6, 9, 12, 15, 18."),
  q("l-15", LOOP, OUT, C`
int total = 0;
for (int i = 1; i <= 5; i++) {
    if (i % 2 == 1) total += i;
    else total -= 1;
    printf("%d ", total);
}`, ["1 0 3 2 7", "1 3 5 7 9", "1 2 5 6 11", "1 0 3 2 5"], [0], "Trace : i=1 → 1 ; i=2 → 0 ; i=3 → 3 ; i=4 → 2 ; i=5 → 7."),
];

const TABLEAUX_1D: QcmQuestion[] = [
  q("t-1", T1, OUT, C`
int t[5] = {4, 11, 3, 8, 6};
printf("%d", t[2]);`, ["11", "3", "8", "4"], [1], "Les indices commencent à 0 : t[0] = 4, t[1] = 11, t[2] = 3."),
  q("t-2", T1, "Pour int t[5], quels sont les indices valides ?", null, ["1 à 5", "0 à 4", "0 à 5", "1 à 4"], [1], "Un tableau de N cases va de l'indice 0 à N - 1. t[5] est en dehors du tableau."),
  q("t-3", T1, OUT, C`
int t[5] = {4, 11, 3, 8, 6};
for (int i = 4; i >= 0; i--)
    printf("%d ", t[i]);`, ["4 11 3 8 6", "6 8 3 11 4", "6 8 3 11", "11 3 8 6"], [1], "La boucle parcourt les indices de 4 à 0 : le tableau est affiché à l'envers."),
  q("t-4", T1, OUT, C`
int t[5] = {4, 11, 3, 8, 6};
int m = t[0];
for (int i = 1; i < 5; i++)
    if (t[i] > m) m = t[i];
printf("%d", m);`, ["6", "11", "4", "3"], [1], "C'est la recherche du maximum : m garde la plus grande valeur rencontrée."),
  q("t-5", T1, "Pour chercher le maximum, pourquoi initialiser m = t[0] plutôt que m = 0 ?", null, ["C'est plus rapide", "Si toutes les valeurs sont négatives, m = 0 donnerait un faux maximum", "t[0] est toujours le plus grand", "m = 0 provoque une erreur de compilation"], [1], "Avec {-5, -2, -9}, m = 0 resterait 0 alors que le maximum est -2."),
  q("t-6", T1, OUT, C`
int t[4] = {1, 2};
printf("%d %d", t[1], t[3]);`, ["2 0", "2 2", "1 2", "Valeur imprévisible"], [0], "Si on initialise une partie du tableau, les cases restantes valent 0."),
  q("t-7", T1, OUT, C`
int t[4] = {5, 2, 7, 1}, s = 0;
for (int i = 0; i < 4; i++)
    s += t[i];
printf("%d", s / 4);`, ["3.75", "3", "4", "15"], [1], "s = 15 ; 15 / 4 vaut 3 en division entière. Pour 3.75 : (float)s / 4."),
  q("t-8", T1, "Quel est le problème de ce code ?", C`
int t[5];
for (int i = 0; i <= 5; i++)
    t[i] = 0;`, ["Aucun", "i <= 5 écrit dans t[5], qui est hors du tableau", "Il faut commencer à i = 1", "On ne peut pas mettre 0 dans un tableau"], [1], "Les indices valides vont de 0 à 4 : la condition doit être i < 5. Écrire hors du tableau corrompt la mémoire."),
  q("t-9", T1, "Comment copier le tableau a dans le tableau b (même taille N) ?", null, ["b = a;", "for (i = 0; i < N; i++) b[i] = a[i];", "b[N] = a[N];", "copy(b, a);"], [1], "On ne peut pas affecter un tableau entier avec = : il faut copier case par case."),
  q("t-10", T1, OUT, C`
int t[5] = {1, 2, 3, 4, 5};
for (int i = 0; i < 4; i++)
    t[i] = t[i + 1];
for (int i = 0; i < 5; i++)
    printf("%d ", t[i]);`, ["2 3 4 5 5", "2 3 4 5 1", "1 1 2 3 4", "2 3 4 5"], [0], "Chaque case prend la valeur de la suivante (décalage à gauche) ; la dernière case n'est pas modifiée."),
  q("t-11", T1, OUT, C`
int t[4] = {1, 2, 3, 4};
for (int i = 0; i < 2; i++) {
    int tmp = t[i];
    t[i] = t[3 - i];
    t[3 - i] = tmp;
}
for (int i = 0; i < 4; i++)
    printf("%d ", t[i]);`, ["1 2 3 4", "4 3 2 1", "4 2 3 1", "4 3 3 4"], [1], "On échange t[0] avec t[3], puis t[1] avec t[2] : le tableau est inversé. On s'arrête à la moitié, sinon on ré-inverserait."),
  q("t-12", T1, OUT, C`
int t[5] = {7, 2, 9, 2, 5};
int pos = -1;
for (int i = 0; i < 5; i++)
    if (t[i] == 2) pos = i;
printf("%d", pos);`, ["1", "3", "-1", "2"], [1], "pos est remplacé à chaque 2 trouvé : il garde la position de la dernière occurrence. Pour la première, il faudrait un break."),
];

const TABLEAUX_2D: QcmQuestion[] = [
  q("d-1", T2, OUT, C`
int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
printf("%d", m[1][2]);`, ["2", "6", "5", "3"], [1], "m[ligne][colonne] : ligne 1 = {4, 5, 6}, colonne 2 = 6."),
  q("d-2", T2, "Combien de cases contient int m[3][4] ?", null, ["7", "12", "3", "4"], [1], "3 lignes × 4 colonnes = 12 cases."),
  q("d-3", T2, "Combien d'étoiles affiche ce code ?", C`
for (int i = 0; i < 3; i++)
    for (int j = 0; j < 4; j++)
        printf("*");`, ["7", "12", "4", "3"], [1], "La boucle intérieure (4 tours) est exécutée entièrement à chaque tour de la boucle extérieure (3 tours) : 3 × 4."),
  q("d-4", T2, OUT, C`
int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
for (int i = 0; i < 2; i++) {
    for (int j = 0; j < 3; j++)
        printf("%d ", m[i][j]);
    printf("\n");
}`, ["1 2 3\n4 5 6", "1 4\n2 5\n3 6", "1 2 3 4 5 6", "1 2\n3 4\n5 6"], [0], "i parcourt les lignes, j les colonnes ; le \\n est fait après chaque ligne."),
  q("d-5", T2, OUT, C`
int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
for (int j = 0; j < 3; j++)
    for (int i = 0; i < 2; i++)
        printf("%d ", m[i][j]);`, ["1 2 3 4 5 6", "1 4 2 5 3 6", "6 5 4 3 2 1", "1 3 5 2 4 6"], [1], "La boucle extérieure est sur les colonnes : on lit le tableau colonne par colonne."),
  q("d-6", T2, OUT, C`
int m[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
int s = 0;
for (int i = 0; i < 3; i++)
    s += m[i][i];
printf("%d", s);`, ["15", "45", "6", "12"], [0], "m[i][i] est la diagonale : 1 + 5 + 9 = 15."),
  q("d-7", T2, OUT, C`
int m[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
int s = 0;
for (int i = 0; i < 3; i++)
    s += m[i][0];
printf("%d", s);`, ["6", "12", "15", "1"], [1], "On garde la colonne 0 et on parcourt les lignes : 1 + 4 + 7 = 12."),
  q("d-8", T2, OUT, C`
for (int i = 1; i <= 4; i++) {
    for (int j = 1; j <= i; j++)
        printf("*");
    printf("\n");
}`, ["*\n**\n***\n****", "****\n****\n****\n****", "****\n***\n**\n*", "**********"], [0], "La boucle intérieure va jusqu'à i : la ligne i contient i étoiles (triangle)."),
  q("d-9", T2, "Que construit ce code ?", C`
int m[3][3];
for (int i = 0; i < 3; i++)
    for (int j = 0; j < 3; j++)
        if (i == j) m[i][j] = 1;
        else m[i][j] = 0;`, ["Une matrice remplie de 1", "Une matrice avec des 1 sur la diagonale et des 0 ailleurs", "Une matrice avec des 1 sur la première ligne", "Une erreur : il manque des accolades"], [1], "i == j seulement sur la diagonale : c'est la matrice identité. Un if / else compte comme une seule instruction."),
  q("d-10", T2, "Quelle déclaration crée une grille de 5 lignes et 8 colonnes d'entiers ?", null, ["int g[8][5];", "int g[5][8];", "int g[5, 8];", "int g[40][2];"], [1], "Le premier indice est la ligne, le second la colonne : int g[LIGNES][COLONNES]."),
  q("d-11", T2, OUT, C`
int c = 0;
for (int i = 0; i < 4; i++)
    for (int j = 0; j < i; j++)
        c++;
printf("%d", c);`, ["16", "6", "10", "4"], [1], "La boucle intérieure fait i tours : 0 + 1 + 2 + 3 = 6."),
  q("d-12", T2, "Pour afficher un tableau 2D ligne par ligne, où placer le printf(\"\\n\") ?", null, ["Dans la boucle intérieure", "Dans la boucle extérieure, après la boucle intérieure", "Avant les deux boucles", "Après les deux boucles"], [1], "On passe à la ligne une fois que toutes les colonnes de la ligne ont été affichées."),
];

const FONCTIONS: QcmQuestion[] = [
  q("f-1", FN, OUT, C`
int carre(int x) {
    return x * x;
}
int main(void) {
    printf("%d", carre(3) + carre(2));
    return 0;
}`, ["25", "13", "10", "9"], [1], "carre(3) = 9 et carre(2) = 4 : 9 + 4 = 13."),
  q("f-2", FN, OUT, C`
void ajoute10(int a) {
    a = a + 10;
}
int main(void) {
    int n = 5;
    ajoute10(n);
    printf("%d", n);
    return 0;
}`, ["15", "5", "10", "0"], [1], "Passage par valeur : la fonction travaille sur une copie de n. Pour modifier n, il faut passer son adresse (pointeur)."),
  q("f-3", FN, "À quoi sert la ligne int max(int a, int b); placée avant le main ?", null, ["À appeler max", "C'est le prototype : il annonce la fonction pour pouvoir l'appeler avant sa définition", "À déclarer deux variables globales", "À rien, c'est une erreur"], [1], "Le prototype donne le type de retour, le nom et les paramètres. La définition (avec le corps) peut venir après le main."),
  q("f-4", FN, "Que renvoie une fonction de type void ?", null, ["0", "Rien", "Un pointeur", "Un entier quelconque"], [1], "void = aucune valeur de retour. On peut sortir avec return; sans valeur."),
  q("f-5", FN, OUT, C`
int suivant(int n) {
    if (n % 2 == 0) return n / 2;
    return 3 * n + 1;
}
int main(void) {
    printf("%d %d", suivant(6), suivant(7));
    return 0;
}`, ["3 22", "3 21", "19 22", "3 3"], [0], "6 est pair → 3 ; 7 est impair → 3 × 7 + 1 = 22. Le premier return quitte la fonction."),
  q("f-6", FN, "Pourquoi passe-t-on la taille n à int somme(int t[], int n) ?", null, ["Ce n'est pas utile", "La fonction ne peut pas connaître seule la taille du tableau reçu", "Pour modifier la taille du tableau", "Parce que t[] est un pointeur NULL"], [1], "Un tableau passé à une fonction est transmis par son adresse : la taille est perdue, on la passe en paramètre."),
  q("f-7", FN, OUT, C`
void raz(int t[], int n) {
    for (int i = 0; i < n; i++)
        t[i] = 0;
}
int main(void) {
    int t[3] = {4, 5, 6};
    raz(t, 3);
    printf("%d", t[0]);
    return 0;
}`, ["4", "0", "Valeur imprévisible", "6"], [1], "Un tableau est passé par adresse : la fonction modifie bien le tableau du main (contrairement à un int)."),
  q("f-8", FN, OUT, C`
int compteur(void) {
    int c = 0;
    c++;
    return c;
}
int main(void) {
    compteur();
    compteur();
    printf("%d", compteur());
    return 0;
}`, ["3", "1", "0", "2"], [1], "c est une variable locale : elle est recréée à 0 à chaque appel."),
  q("f-9", FN, "Avec double moyenne(int a, int b);, quel appel est correct ?", null, ["moyenne(int 4, int 5);", "double m = moyenne(4, 5);", "m = double moyenne(4, 5);", "moyenne = (4, 5);"], [1], "On n'écrit pas les types à l'appel ; on récupère la valeur renvoyée dans une variable du bon type."),
  q("f-10", FN, OUT, C`
int estPremier(int n) {
    for (int i = 2; i < n; i++)
        if (n % i == 0) return 0;
    return 1;
}
int main(void) {
    printf("%d %d", estPremier(7), estPremier(9));
    return 0;
}`, ["1 1", "1 0", "0 1", "0 0"], [1], "9 % 3 == 0 : return 0 sort tout de suite. 7 n'a aucun diviseur entre 2 et 6 : return 1."),
];

const POINTEURS: QcmQuestion[] = [
  q("p-1", PTR, OUT, C`
int a = 11;
int *p = &a;
*p = 20;
printf("%d", a);`, ["11", "20", "L'adresse de a", "31"], [1], "p pointe sur a : *p désigne a. Écrire *p = 20 modifie a."),
  q("p-2", PTR, "Que donne &a ?", null, ["La valeur de a", "L'adresse de a en mémoire", "Le double de a", "Un pointeur NULL"], [1], "& donne l'adresse ; * donne ce qui est à une adresse (déréférencement)."),
  q("p-3", PTR, "Que contient la variable p déclarée par int *p = &n; ?", null, ["La valeur de n", "L'adresse de n", "Une copie de n", "Le type de n"], [1], "p est un pointeur sur int : sa valeur est une adresse. On dit que p pointe sur n."),
  q("p-4", PTR, OUT, C`
void echange(int *x, int *y) {
    int t = *x;
    *x = *y;
    *y = t;
}
int main(void) {
    int a = 1, b = 2;
    echange(&a, &b);
    printf("%d %d", a, b);
    return 0;
}`, ["1 2", "2 1", "2 2", "1 1"], [1], "On passe les adresses : la fonction modifie les variables du main (passage par adresse)."),
  q("p-5", PTR, OUT, C`
void echange(int x, int y) {
    int t = x;
    x = y;
    y = t;
}
int main(void) {
    int a = 1, b = 2;
    echange(a, b);
    printf("%d %d", a, b);
    return 0;
}`, ["1 2", "2 1", "2 2", "1 1"], [0], "Passage par valeur : la fonction échange des copies, a et b ne changent pas."),
  q("p-6", PTR, OUT, C`
int a = 5, b = 8;
int *p = &a;
p = &b;
*p = *p + 1;
printf("%d %d", a, b);`, ["6 8", "5 9", "6 9", "5 8"], [1], "p = &b fait pointer p sur b : *p + 1 modifie b."),
  q("p-7", PTR, OUT, C`
int t[3] = {10, 20, 30};
int *p = t;
printf("%d", *(p + 1));`, ["11", "20", "10", "30"], [1], "Le nom du tableau est l'adresse de sa première case ; p + 1 pointe sur la case suivante : *(p + 1) vaut t[1]."),
  q("p-8", PTR, "Que se passe-t-il si on fait *p = 5; avec int *p = NULL; ?", null, ["p vaut 5", "Le programme plante : NULL ne pointe sur aucune variable", "Rien", "5 est rangé dans p"], [1], "NULL signifie « ne pointe sur rien » ; on ne peut pas écrire à cette adresse."),
  q("p-9", PTR, "Avec void doubler(int *n) { *n = *n * 2; } et int x = 4;, quel appel double x ?", null, ["doubler(x);", "doubler(&x);", "doubler(*x);", "x = doubler(x);"], [1], "Le paramètre attend une adresse : on passe &x, comme pour scanf."),
  q("p-10", PTR, OUT, C`
int a = 4;
int *p = &a;
printf("%d", *p * 2 + a);`, ["12", "8", "16", "L'adresse de a"], [0], "*p vaut 4 : 4 × 2 + 4 = 12."),
  q("p-11", PTR, "Une fonction doit renvoyer le minimum et le maximum d'un tableau. Pourquoi utiliser des pointeurs ?", null, ["return ne renvoie qu'une seule valeur ; les pointeurs permettent de remplir deux variables du main", "Les pointeurs sont plus rapides", "On ne peut pas faire de return dans une fonction", "Pour trier le tableau"], [0], "Prototype type : void minMax(int t[], int n, int *pMin, int *pMax); appelé avec minMax(t, n, &mini, &maxi);"),
  q("p-12", PTR, OUT, C`
int a = 3;
int *p = &a;
int *q = p;
*q = 7;
printf("%d %d", a, *p);`, ["3 7", "7 7", "3 3", "7 3"], [1], "p et q contiennent la même adresse : ils pointent tous les deux sur a."),
];

const ALEATOIRE: QcmQuestion[] = [
  q("r-1", RND, "Quelles bibliothèques faut-il inclure pour rand() et srand(time(NULL)) (plusieurs réponses) ?", null, ["#include <stdlib.h>", "#include <time.h>", "#include <math.h>", "#include <random.h>"], [0, 1], "rand et srand sont dans stdlib.h ; time est dans time.h."),
  q("r-2", RND, "Quelles valeurs peut donner rand() % 6 ?", null, ["De 1 à 6", "De 0 à 5", "De 0 à 6", "De 1 à 5"], [1], "Le reste d'une division par 6 va de 0 à 5."),
  q("r-3", RND, "Comment simuler un dé à 6 faces (1 à 6) ?", null, ["rand() % 6", "rand() % 6 + 1", "rand() % 7", "rand(1, 6)"], [1], "rand() % 6 donne 0 à 5 ; + 1 décale vers 1 à 6."),
  q("r-4", RND, "Comment tirer un entier entre 10 et 20 inclus ?", null, ["rand() % 20 + 10", "rand() % 11 + 10", "rand() % 10 + 10", "rand() % 21"], [1], "Formule : rand() % (max - min + 1) + min, soit rand() % 11 + 10."),
  q("r-5", RND, "À quoi sert srand(time(NULL)) ?", null, ["À tirer un nombre", "À initialiser le générateur avec l'heure, pour avoir une suite différente à chaque exécution", "À afficher l'heure", "À arrêter rand"], [1], "rand est déterministe : sans graine différente, il donne toujours la même suite."),
  q("r-6", RND, "Où placer srand(time(NULL)) ?", null, ["Avant chaque rand()", "Une seule fois, au début du main, avant le premier rand()", "Dans chaque fonction", "Après le dernier rand()"], [1], "Une seule initialisation suffit pour tout le programme."),
  q("r-7", RND, "Un programme utilise rand() sans jamais appeler srand. Que se passe-t-il ?", null, ["Il ne compile pas", "Il donne la même suite de nombres à chaque exécution", "rand() renvoie toujours 0", "Les nombres sont plus aléatoires"], [1], "Sans graine, le générateur part toujours du même état."),
  q("r-8", RND, "Que risque ce code ?", C`
for (int i = 0; i < 5; i++) {
    srand(time(NULL));
    printf("%d ", rand() % 100);
}`, ["Rien, c'est correct", "Afficher 5 fois le même nombre", "Ne pas compiler", "Afficher des nombres de 0 à 5"], [1], "time(NULL) change une fois par seconde : la graine est la même à chaque tour, donc le même nombre sort."),
  q("r-9", RND, "Après t[i] = rand() % 100; pour chaque case, quelles valeurs contient le tableau ?", null, ["Entre 1 et 100", "Entre 0 et 99", "Entre 0 et 100", "Uniquement 100"], [1], "% 100 donne un reste entre 0 et 99."),
  q("r-10", RND, "Quelle est la plus grande valeur que peut renvoyer rand() ?", null, ["100", "RAND_MAX", "1", "INT_MIN"], [1], "rand() renvoie un entier entre 0 et RAND_MAX (constante de stdlib.h)."),
];

const ORG_SOMME = C`
      ( Début )
          |
   [ i ← 1 ; s ← 0 ]
          |
   < i ≤ 4 ? > --Non--> [ ÉCRIRE s ] --> ( Fin )
          | Oui
     [ s ← s + i ]
     [ i ← i + 1 ]
          |
   (retour au test i ≤ 4)`;

const ORG_PAIRS = C`
      ( Début )
          |
   [ c ← 0 ; i ← 1 ]
          |
   < i ≤ 10 ? > --Non--> [ ÉCRIRE c ] --> ( Fin )
          | Oui
   < i mod 2 = 0 ? > --Oui--> [ c ← c + 1 ]
          | Non                     |
     [ i ← i + 1 ] <----------------+
          |
   (retour au test i ≤ 10)`;

const ORG_SAISIE = C`
      ( Début )
          |
     [ LIRE n ]  <-----------+
          |                  |
     < n < 0 ? > ---Oui------+
          | Non
     [ ÉCRIRE n ]
          |
       ( Fin )`;

const ALGOS: QcmQuestion[] = [
  q("a-1", ALG, "Dans un organigramme, quel symbole représente un test (condition) ?", null, ["Un rectangle", "Un losange", "Un ovale", "Une flèche"], [1], "Losange = test avec deux sorties Oui / Non ; rectangle = instructions ; ovale = Début / Fin."),
  q("a-2", ALG, "Quels symboles sont corrects (plusieurs réponses) ?", null, ["Ovale : Début ou Fin", "Rectangle : instruction ou affectation", "Losange : condition", "Cercle : boucle POUR obligatoire"], [0, 1, 2], "Une boucle se dessine avec un losange et une flèche qui remonte avant le test."),
  q("a-3", ALG, "Qu'affiche cet organigramme ?", ORG_SOMME, ["4", "10", "6", "15"], [1], "s prend 1, 3, 6, 10 ; quand i vaut 5 le test est faux et on écrit 10."),
  q("a-4", ALG, "Quelle boucle C correspond à cet organigramme ?", ORG_SOMME, ["while (i <= 4) { s = s + i; i = i + 1; }", "if (i <= 4) { s = s + i; }", "do { s = s + i; } while (i <= 4);", "for (i = 1; i < 4; i++) s = s + i;"], [0], "Le test est fait avant le bloc, et la flèche remonte au test : c'est une boucle while (ou un for de 1 à 4 inclus)."),
  q("a-5", ALG, "Qu'affiche cet organigramme ?", ORG_PAIRS, ["10", "5", "4", "6"], [1], "c compte les i pairs entre 1 et 10 : 2, 4, 6, 8, 10."),
  q("a-6", ALG, "Que fait cet organigramme, et quelle boucle C lui correspond ?", ORG_SAISIE, ["Il lit n une fois : if (n < 0)", "Il redemande n tant qu'il est négatif : do { scanf(\"%d\", &n); } while (n < 0);", "Il affiche tous les nombres négatifs : for", "Il ne s'arrête jamais"], [1], "On lit d'abord, puis on revient à la lecture tant que n < 0 : c'est une saisie contrôlée (do … while)."),
  q("a-7", ALG, "Quelle traduction C de « POUR i de 1 à 10 FAIRE » est correcte ?", null, ["for (i = 1; i < 10; i++)", "for (i = 1; i <= 10; i++)", "for (i = 0; i <= 10; i++)", "while (i = 10)"], [1], "« de 1 à 10 » inclut 10 : i <= 10."),
  q("a-8", ALG, "« TANTQUE (n ≠ 0) FAIRE » se traduit par…", null, ["while (n = 0)", "while (n != 0)", "if (n != 0)", "for (n != 0)"], [1], "≠ s'écrit != en C ; = est une affectation."),
  q("a-9", ALG, "Qu'affiche ce pseudo-code ?", C`
a ← 2
b ← 5
TANTQUE (a < b) FAIRE
    a ← a + 2
    b ← b - 1
FINTANTQUE
ÉCRIRE a, b`, ["4 4", "6 3", "4 5", "2 5"], [0], "Trace : (2, 5) → (4, 4). 4 < 4 est faux : on écrit 4 4."),
  q("a-10", ALG, "Selon le mémento du cours, quelles règles de pseudo-code sont vraies (plusieurs réponses) ?", null, ["Un test commence toujours par SI, jamais par SINON", "FINSI, FINPOUR et FINTANTQUE sont obligatoires", "L'indentation compte dans la notation", "On peut écrire du C à la place du pseudo-code"], [0, 1, 2], "Le mémento enlève des points si ces règles ne sont pas respectées. Quand le sujet demande un pseudo-code, on n'écrit pas de C."),
  q("a-11", ALG, "Ce programme doit afficher 1 + 2 + … + n. Quelles sont les erreurs (plusieurs réponses) ?", C`
int n, i, s;
scanf("%d", &n);
for (i = 1; i < n; i++)
    s = s + i;
printf("Somme = %d", s);`, ["s n'est pas initialisée à 0", "La condition doit être i <= n", "Il faut scanf(\"%d\", n)", "Le printf doit utiliser %f"], [0, 1], "Sans s = 0, la somme part d'une valeur imprévisible ; avec i < n, on oublie le dernier terme n."),
  q("a-12", ALG, "Dans un pseudo-code, que signifie a ← a + 1 ?", null, ["On compare a et a + 1", "On ajoute 1 à a (affectation)", "On affiche a + 1", "C'est une erreur"], [1], "La flèche ← est l'affectation ; en C on écrit a = a + 1 ou a++."),
];

const intro = (n: number, what: string) => `${n} questions sur ${what}`;

const part = (id: string, module: number, title: string, what: string, questions: QcmQuestion[]): Qcm => ({
  id,
  module,
  title,
  short: `C · ${title.toLowerCase()}`,
  description: intro(questions.length, what),
  questions,
});

export const C_VAR = part("c-variables", 1, VAR, "/ et %, types, printf / scanf, priorités", VARIABLES);
export const C_IF = part("c-conditions", 2, IF, "if / else if, && et ||, = ou ==, switch", CONDITIONS);
export const C_LOOP = part("c-boucles", 3, LOOP, "for, while, do … while, break, continue, traces", BOUCLES);
export const C_T1 = part("c-tableaux-1d", 4, T1, "indices, parcours, maximum, inversion, débordement", TABLEAUX_1D);
export const C_T2 = part("c-tableaux-2d", 5, T2, "m[ligne][colonne], for dans un for, diagonale, triangles", TABLEAUX_2D);
export const C_FN = part("c-fonctions", 6, FN, "return, void, prototype, passage par valeur, tableaux en paramètre", FONCTIONS);
export const C_PTR = part("c-pointeurs", 7, PTR, "&, *, passage par adresse, échange, NULL", POINTEURS);
export const C_RND = part("c-aleatoire", 8, RND, "rand, srand(time(NULL)), intervalles", ALEATOIRE);
export const C_ALG = part("c-organigrammes", 9, ALG, "lire un organigramme ou un pseudo-code, le traduire en C", ALGOS);

const ALL = [...VARIABLES, ...CONDITIONS, ...BOUCLES, ...TABLEAUX_1D, ...TABLEAUX_2D, ...FONCTIONS, ...POINTEURS, ...ALEATOIRE, ...ALGOS];

/** Le grand QCM : toutes les questions. */
export const C_COMPLET: Qcm = {
  id: "c-revision",
  module: null,
  title: "Révision DS · comprendre un code C",
  short: "C · révision complète",
  description: `Les ${ALL.length} questions : lire un code C ou un organigramme et prévoir ce qu'il fait.`,
  questions: ALL,
};

export const ALGO_C_QCM: QcmSet = {
  id: "algo-c",
  subjectLabel: "Algorithmique et programmation C",
  matches: isAlgoC,
  pinned: false,
  partLabel: "Partie",
  completeAction: "Réviser tout",
  quizzes: [C_COMPLET, C_VAR, C_IF, C_LOOP, C_T1, C_T2, C_FN, C_PTR, C_RND, C_ALG],
};
