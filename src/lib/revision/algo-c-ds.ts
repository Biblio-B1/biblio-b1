// Entraînement au DS d'Algorithmique et programmation C : la moitié « écrire du code » du DS (la moitié
// « comprendre un code ou un diagramme » est en QCM, dans qcm/algo-c.ts). Un DS blanc au format des
// examens B1 de la matière (tracer un programme, corriger les erreurs, écrire un algorithme en
// pseudo-code, écrire un programme C complet, tableau 1D), puis des exercices par thème : variables
// et conditions, boucles, tableaux 1D, tableaux 2D, fonctions, pointeurs, aléatoire, organigrammes.
// Sources : dépôt S-L-A-K-E-R/C_courses (cours, mémento algorithme / organigramme, examens 2025-2026,
// fiches de soutien). Les programmes des corrections sont compilés et testés.
import { isAlgoC } from "@/lib/qcm/algo-c";
import type { MathChapter, MathLesson, RevisionSet } from "./maths-dst";

/** Code C ou pseudo-code écrit tel quel (les \n restent des \n), sans le saut de ligne de tête. */
const C = (s: TemplateStringsArray, ...v: unknown[]) => String.raw(s, ...v).replace(/^\n/, "").trimEnd();

const LESSONS: MathLesson[] = [
  {
    id: "bases",
    title: "Variables, entrées / sorties, conditions",
    points: [
      "Squelette : #include <stdio.h> puis int main(void) { … return 0; }. Toute variable est déclarée avec son type avant d'être utilisée : int (entier), float / double (réel), char (caractère).",
      "Toujours initialiser les compteurs et les sommes (int somme = 0;). Une variable non initialisée contient n'importe quoi.",
      "printf(\"%d\", n) affiche un int, %f un float, %.2f avec 2 décimales, %c un char. scanf(\"%d\", &n) lit un int : ne pas oublier le & (adresse de n).",
      "/ entre deux int est une division entière (7 / 2 = 3) ; % donne le reste (7 % 2 = 1). Pour un résultat réel : 7 / 2.0 ou (float)a / b.",
      "Comparer : == (égal), != (différent), <, <=, >, >=. Combiner : && (ET), || (OU), ! (NON). « entre 1 et 10 » s'écrit x >= 1 && x <= 10.",
      "if (…) { … } else if (…) { … } else { … } : les conditions sont testées dans l'ordre, seule la première vraie s'exécute. Attention à = (affectation) au lieu de ==.",
    ],
  },
  {
    id: "boucles",
    title: "Boucles for, while, do … while",
    points: [
      "for (i = début; condition; pas) quand on connaît le nombre de tours : for (i = 1; i <= n; i++) fait n tours.",
      "while (condition) { … } quand on ne sait pas combien de tours : la condition est testée avant chaque tour (0 tour possible). Le corps doit faire évoluer la condition, sinon boucle infinie.",
      "do { … } while (condition); s'exécute au moins une fois : idéal pour redemander une saisie tant qu'elle est invalide.",
      "Accumulateur : somme = 0 avant la boucle, somme += valeur dedans. Compteur : c = 0 avant, c++ quand la condition est remplie.",
      "Tracer une boucle : faire un tableau avec une colonne par variable et une ligne par tour ; écrire les valeurs après chaque tour.",
      "break sort de la boucle ; continue passe au tour suivant. Pas de ; juste après for (…) ou while (…).",
    ],
  },
  {
    id: "tableaux",
    title: "Tableaux 1D",
    points: [
      "int t[7]; déclare 7 cases, d'indices 0 à 6. #define N 7 puis int t[N]; évite de répéter la taille.",
      "Parcours : for (i = 0; i < N; i++) … t[i] … — jamais i <= N (t[N] est hors du tableau).",
      "Remplir : for (i = 0; i < N; i++) scanf(\"%d\", &t[i]);",
      "Maximum : max = t[0], puis pour i de 1 à N-1, si t[i] > max alors max = t[i] (garder aussi l'indice si on demande le jour, la position…).",
      "Somme / moyenne : somme dans un int, moyenne = (float)somme / N.",
      "Afficher à l'envers : for (i = N - 1; i >= 0; i--). Inverser en place : échanger t[i] et t[N-1-i] pour i < N / 2.",
    ],
  },
  {
    id: "tableaux2d",
    title: "Tableaux 2D et boucles imbriquées",
    points: [
      "int m[L][C]; : L lignes, C colonnes. m[i][j] = case de la ligne i, colonne j.",
      "Parcours complet : for (i = 0; i < L; i++) { for (j = 0; j < C; j++) { … m[i][j] … } }. La boucle intérieure fait tous ses tours à chaque tour de la boucle extérieure (L × C passages).",
      "Afficher en grille : printf(\"%4d\", m[i][j]) dans la boucle j, puis printf(\"\\n\") après la boucle j (dans la boucle i).",
      "Somme d'une ligne i : boucle sur j seulement ; somme d'une colonne j : boucle sur i seulement ; diagonale : m[i][i].",
      "Motifs (triangles, damiers) : la ligne i contient i étoiles → for (j = 1; j <= i; j++) ; damier → (i + j) % 2.",
    ],
  },
  {
    id: "fonctions",
    title: "Fonctions",
    points: [
      "Définition : typeRetour nom(type param1, type param2) { … return valeur; }. void si elle ne renvoie rien.",
      "Prototype avant le main (int max(int a, int b);) si la fonction est définie après.",
      "Appel : int m = max(3, 8); — on n'écrit pas les types à l'appel. return quitte la fonction immédiatement.",
      "Les paramètres sont des copies (passage par valeur) : modifier a dans la fonction ne change pas la variable du main.",
      "Un tableau passé en paramètre (int t[], int n) est passé par adresse : la fonction peut le modifier. Toujours passer la taille.",
    ],
  },
  {
    id: "pointeurs",
    title: "Pointeurs et passage par adresse",
    points: [
      "&x = adresse de x. int *p = &x; : p est un pointeur sur int, il contient l'adresse de x (p « pointe sur » x).",
      "*p = la variable pointée : *p = 5; modifie x. Un pointeur qui ne pointe sur rien vaut NULL (on ne fait jamais *p dessus).",
      "Pour qu'une fonction modifie une variable du main : paramètre int *p, appel f(&x), et dans la fonction *p = …",
      "Échange : void echange(int *a, int *b) { int t = *a; *a = *b; *b = t; } appelé avec echange(&x, &y);",
      "Renvoyer plusieurs résultats : void minMax(int t[], int n, int *pMin, int *pMax) — la fonction remplit *pMin et *pMax.",
      "Tableau et pointeur : t est l'adresse de t[0] ; *(t + i) est t[i].",
    ],
  },
  {
    id: "alea",
    title: "Nombres aléatoires",
    points: [
      "#include <stdlib.h> (rand, srand) et #include <time.h> (time).",
      "srand(time(NULL)); une seule fois, au début du main : sinon le programme donne toujours la même suite.",
      "rand() renvoie un entier entre 0 et RAND_MAX. rand() % n donne un entier entre 0 et n - 1.",
      "Entier entre min et max inclus : rand() % (max - min + 1) + min. Dé : rand() % 6 + 1.",
      "Pile ou face : rand() % 2 (0 ou 1). Remplir un tableau : for (i = 0; i < N; i++) t[i] = rand() % 100;",
    ],
  },
  {
    id: "algo",
    title: "Pseudo-code et organigrammes",
    points: [
      "Pseudo-code (mémento du cours) : DEBUT / FIN, VARIABLES, LIRE / ECRIRE, x ← valeur pour l'affectation.",
      "SI (condition) ALORS … SINON … FINSI ; POUR i de 1 à n FAIRE … FINPOUR ; TANTQUE (condition) FAIRE … FINTANTQUE.",
      "Notation : indentation, un test commence toujours par SI, et FINSI / FINPOUR / FINTANTQUE sont obligatoires (points retirés sinon). Pas de C quand on demande un algorithme.",
      "Organigramme : ovale = Début / Fin, rectangle = instructions et affectations, losange = test avec deux sorties Oui / Non, parallélogramme = lecture / écriture.",
      "Une boucle dans un organigramme : un losange, et une flèche qui remonte juste avant ce losange après le bloc d'instructions.",
      "Méthode : 1) lister les variables et les initialiser ; 2) lire les entrées ; 3) écrire la boucle et sa condition d'arrêt ; 4) les tests à l'intérieur ; 5) afficher les résultats après la boucle.",
    ],
  },
];

const DS_BLANC: MathChapter = {
  id: "ds-blanc",
  title: "DS blanc (1 h 30, sans machine)",
  source: "format des examens B1 2025-2026 de la matière (Read & Trace, Find the Mistakes, algorithme, programme complet, tableau 1D)",
  lesson: "boucles",
  exercises: [
    {
      id: "trace",
      title: "Exercice 1 · Lire et tracer un programme (3 pts)",
      level: 2,
      dst: true,
      statement:
        "1) Complétez un tableau avec la valeur de total après chaque tour (i = 1 à 5).\n2) Quelle est la suite exacte de nombres affichée ?\n3) On remplace i++ par i += 2, sans rien changer d'autre. Quelle est la valeur finale de total ? Expliquez.",
      code: C`
#include <stdio.h>

int main(void) {
    int total = 0;
    for (int i = 1; i <= 5; i++) {
        if (i % 2 == 0)
            total = total + i * 2;
        else
            total = total + 1;
        printf("%d ", total);
    }
    return 0;
}`,
      hint: "Pour chaque i, regardez d'abord s'il est pair (i % 2 == 0), puis calculez le nouveau total à partir de l'ancien.",
      solution: [
        "Trace : i = 1 (impair) → total = 0 + 1 = 1 ; i = 2 (pair) → 1 + 4 = 5 ; i = 3 → 6 ; i = 4 → 6 + 8 = 14 ; i = 5 → 15.",
        "Affichage : 1 5 6 14 15 (un printf par tour, après la mise à jour).",
        "Avec i += 2, i prend seulement 1, 3, 5 : trois nombres impairs, donc on ajoute 1 trois fois. total final = 3 (affichage 1 2 3).",
      ],
    },
    {
      id: "erreurs",
      title: "Exercice 2 · Trouver les erreurs (3 pts)",
      level: 2,
      dst: true,
      statement:
        "Ce programme doit lire un entier n ≥ 0 et afficher S = 1 + 2 + … + n (pour n = 4 : « Somme = 10 »). Il contient cinq erreurs. Pour chacune : la ligne fautive, la correction, et ce qui n'allait pas.",
      code: C`
#include <stdio.h>

int main(void) {
    int n, i, somme;
    printf("Entrez n : ");
    scanf("%d", n);
    for (i = 1; i < n; i++);
        somme = somme + i;
    printf("Somme = %f\n", somme);
    return 0;
}`,
      hint: "Regardez : l'initialisation, le scanf, la condition du for, ce qui suit la parenthèse du for, le format du printf.",
      solution: [
        "int somme; → int somme = 0; : la somme partait d'une valeur imprévisible.",
        "scanf(\"%d\", n); → scanf(\"%d\", &n); : scanf a besoin de l'adresse de n.",
        "i < n → i <= n : le dernier terme n était oublié (pour n = 4 on aurait 6).",
        "for (…); → for (…) sans point-virgule : le ; faisait une boucle vide, l'addition n'était faite qu'une fois après la boucle.",
        "%f → %d : somme est un int.",
        "Programme corrigé :",
        C`
#include <stdio.h>

int main(void) {
    int n, i, somme = 0;
    printf("Entrez n : ");
    scanf("%d", &n);
    for (i = 1; i <= n; i++)
        somme = somme + i;
    printf("Somme = %d\n", somme);
    return 0;
}`,
      ],
    },
    {
      id: "tirelire",
      title: "Exercice 3 · Algorithme : la tirelire (4 pts)",
      level: 3,
      dst: true,
      statement:
        "Une tirelire accepte au plus 100 €. Elle est vide au départ. On demande plusieurs fois à l'utilisateur combien d'euros il veut ajouter (un entier).\n• 0 signifie : arrêter.\n• Un dépôt accepté est compris entre 1 et 20 € inclus ; sinon il est refusé (sauf 0 qui arrête).\n• Un dépôt est aussi refusé s'il ferait dépasser 100 € (on n'en ajoute pas une partie).\n• On s'arrête quand l'utilisateur tape 0 ou quand la tirelire contient exactement 100 €.\nÀ la fin, afficher le montant de la tirelire et le nombre de dépôts acceptés.\nÉcrivez l'algorithme en pseudo-code (pas en C).",
      hint: "Variables : total, nbDepots, depot. Une boucle TANTQUE dont la condition combine « depot ≠ 0 » et « total < 100 ». Pensez à initialiser depot pour entrer dans la boucle.",
      lesson: "algo",
      solution: [
        "Variables : total ← 0, nbDepots ← 0, depot ← -1 (valeur différente de 0 pour entrer dans la boucle).",
        "Dans la boucle : lire le dépôt, puis trois cas : 0 (rien à faire, la boucle s'arrête), hors de 1..20 (refus), dépassement de 100 (refus), sinon on ajoute et on compte.",
        C`
DEBUT
    VARIABLES total, nbDepots, depot : entiers
    total ← 0
    nbDepots ← 0
    depot ← -1
    TANTQUE (depot ≠ 0 ET total < 100) FAIRE
        ECRIRE « Montant à ajouter (0 pour arrêter) : »
        LIRE depot
        SI (depot ≠ 0) ALORS
            SI (depot < 1 OU depot > 20) ALORS
                ECRIRE « Refusé : entre 1 et 20 € »
            SINON
                SI (total + depot > 100) ALORS
                    ECRIRE « Refusé : la tirelire déborderait »
                SINON
                    total ← total + depot
                    nbDepots ← nbDepots + 1
                FINSI
            FINSI
        FINSI
    FINTANTQUE
    ECRIRE « Montant : », total, « € »
    ECRIRE « Dépôts acceptés : », nbDepots
FIN`,
        "Barème habituel : initialisations, lecture dans la boucle, condition d'arrêt correcte (0 OU 100 atteint), les deux refus, mise à jour du total et du compteur, affichage final, syntaxe (FINSI / FINTANTQUE, indentation).",
      ],
    },
    {
      id: "parking",
      title: "Exercice 4 · Programme complet : le parking (6 pts)",
      level: 3,
      dst: true,
      statement:
        "Un parking calcule le prix d'un groupe de voitures. L'utilisateur saisit d'abord le nombre de voitures n (entre 1 et 10), puis, pour chaque voiture, la durée de stationnement en heures (entier entre 0 et 24).\nTarifs : moins de 1 h (0 h) → gratuit ; 1 à 3 h → 2 € par heure ; 4 à 8 h → 10 € ; plus de 8 h → 15 €.\nLe programme affiche le prix de chaque voiture, puis le total et le nombre de voitures payantes.\nÉcrivez le programme C complet (include, main, variables, saisies, conditions, boucle). Pas besoin de tableau ni de fonction, ni de vérifier les saisies.",
      hint: "Une boucle for de 1 à n ; dans la boucle, un if / else if / else pour calculer prix ; puis total += prix et un compteur si prix > 0.",
      lesson: "bases",
      solution: [
        "Déclarer n, i, duree, prix, total = 0, payantes = 0 ; lire n ; boucle de 1 à n.",
        "Dans la boucle : lire la durée, choisir le tarif avec des else if dans l'ordre, afficher, cumuler.",
        C`
#include <stdio.h>

int main(void) {
    int n, i, duree, prix;
    int total = 0, payantes = 0;

    printf("Nombre de voitures (1 a 10) : ");
    scanf("%d", &n);

    for (i = 1; i <= n; i++) {
        printf("Duree de la voiture %d (heures) : ", i);
        scanf("%d", &duree);

        if (duree == 0)
            prix = 0;
        else if (duree <= 3)
            prix = 2 * duree;
        else if (duree <= 8)
            prix = 10;
        else
            prix = 15;

        printf("Voiture %d : %d euros\n", i, prix);
        total = total + prix;
        if (prix > 0)
            payantes++;
    }

    printf("Total : %d euros\n", total);
    printf("Voitures payantes : %d sur %d\n", payantes, n);
    return 0;
}`,
        "Exemple : durées 0, 2, 5, 12 → 0, 4, 10, 15 € ; total 29 € ; 3 voitures payantes.",
      ],
    },
    {
      id: "temperatures",
      title: "Exercice 5 · Tableau 1D : les températures (4 pts)",
      level: 2,
      dst: true,
      statement:
        "On relève la température (entier) de chaque jour d'une semaine.\n1) Déclarez un tableau pour 7 jours.\n2) Lisez les 7 valeurs avec une boucle.\n3) Affichez la moyenne de la semaine (avec 2 décimales).\n4) Affichez la température la plus haute et le numéro du jour (1 à 7).\n5) Comptez les jours de gel (température < 0).\nÉcrivez le programme C complet.",
      hint: "#define N 7 ; une boucle de saisie, puis une boucle de calcul (somme, max + indice, compteur). Moyenne : (float)somme / N.",
      lesson: "tableaux",
      solution: [
        "Le maximum part de temp[0] (pas de 0 : il peut faire -5 toute la semaine) ; on garde aussi son indice.",
        C`
#include <stdio.h>
#define N 7

int main(void) {
    int temp[N];
    int i, somme = 0, max, jourMax = 0, gel = 0;

    for (i = 0; i < N; i++) {
        printf("Temperature du jour %d : ", i + 1);
        scanf("%d", &temp[i]);
    }

    max = temp[0];
    for (i = 0; i < N; i++) {
        somme = somme + temp[i];
        if (temp[i] > max) {
            max = temp[i];
            jourMax = i;
        }
        if (temp[i] < 0)
            gel++;
    }

    printf("Moyenne : %.2f\n", (float)somme / N);
    printf("Maximum : %d (jour %d)\n", max, jourMax + 1);
    printf("Jours de gel : %d\n", gel);
    return 0;
}`,
        "Exemple : 3 -2 5 8 -1 0 4 → moyenne 2.43, maximum 8 (jour 4), 2 jours de gel.",
      ],
    },
  ],
};

const BASES: MathChapter = {
  id: "bases",
  title: "Variables et conditions",
  source: "Fiche de soutien 1 et lab 01 « Variables, Si, Boucles »",
  lesson: "bases",
  exercises: [
    {
      id: "duree",
      title: "Convertir une durée",
      level: 1,
      statement: "Lire une durée en secondes et l'afficher en heures, minutes et secondes. Exemple : 3672 → 1 h 1 min 12 s.",
      hint: "1 h = 3600 s. Utilisez / pour le quotient et % pour le reste.",
      solution: [
        "heures = total / 3600 ; le reste total % 3600 contient les minutes et secondes : minutes = reste / 60, secondes = reste % 60.",
        C`
#include <stdio.h>

int main(void) {
    int total, h, m, s;
    printf("Duree en secondes : ");
    scanf("%d", &total);
    h = total / 3600;
    m = (total % 3600) / 60;
    s = total % 60;
    printf("%d h %d min %d s\n", h, m, s);
    return 0;
}`,
      ],
    },
    {
      id: "mention",
      title: "Note et mention",
      level: 1,
      statement:
        "Lire une note sur 20 (réel). Si elle n'est pas entre 0 et 20, afficher « Note invalide ». Sinon afficher « Ajourné » (< 10), « Passable » (< 12), « Assez bien » (< 14), « Bien » (< 16) ou « Très bien ».",
      hint: "Vérifiez d'abord la validité, puis une chaîne de else if du plus petit au plus grand seuil.",
      solution: [
        "Tester l'invalidité avec || : note < 0 || note > 20.",
        C`
#include <stdio.h>

int main(void) {
    float note;
    printf("Note : ");
    scanf("%f", &note);
    if (note < 0 || note > 20)
        printf("Note invalide\n");
    else if (note < 10)
        printf("Ajourne\n");
    else if (note < 12)
        printf("Passable\n");
    else if (note < 14)
        printf("Assez bien\n");
    else if (note < 16)
        printf("Bien\n");
    else
        printf("Tres bien\n");
    return 0;
}`,
      ],
    },
    {
      id: "trois",
      title: "Trois nombres égaux ?",
      level: 2,
      statement: "Lire trois entiers et afficher si les trois sont égaux, si exactement deux sont égaux, ou si tous sont différents.",
      hint: "Testez d'abord « les trois égaux », puis « au moins une paire égale » avec ||.",
      solution: [
        "Si a == b && b == c : les trois. Sinon, si a == b || b == c || a == c : exactement deux. Sinon : tous différents.",
        C`
#include <stdio.h>

int main(void) {
    int a, b, c;
    printf("Trois entiers : ");
    scanf("%d %d %d", &a, &b, &c);
    if (a == b && b == c)
        printf("Les trois sont egaux\n");
    else if (a == b || b == c || a == c)
        printf("Exactement deux sont egaux\n");
    else
        printf("Tous differents\n");
    return 0;
}`,
      ],
    },
  ],
};

const BOUCLES: MathChapter = {
  id: "boucles",
  title: "Boucles for / while",
  source: "Fiches de soutien 1 et 2 (IF-FOR-WHILE), mock exam B1 2026",
  lesson: "boucles",
  exercises: [
    {
      id: "deux-boucles",
      title: "La même suite, deux boucles",
      level: 1,
      statement: "Afficher 10 8 6 4 2, une fois avec une boucle for, une fois avec une boucle while.",
      solution: [
        "On part de 10 et on enlève 2 tant que le nombre est > 0.",
        C`
#include <stdio.h>

int main(void) {
    int i;
    for (i = 10; i > 0; i -= 2)
        printf("%d ", i);
    printf("\n");

    i = 10;
    while (i > 0) {
        printf("%d ", i);
        i -= 2;
    }
    printf("\n");
    return 0;
}`,
        "Erreur fréquente : oublier i -= 2 dans le while (boucle infinie).",
      ],
    },
    {
      id: "saisie",
      title: "Saisie contrôlée",
      level: 1,
      statement: "Demander un entier entre 1 et 100. Tant que la valeur est incorrecte, afficher « Erreur » et redemander. Puis afficher la valeur acceptée.",
      hint: "do { lire } while (valeur hors de l'intervalle);",
      solution: [
        "On lit au moins une fois : do … while. La condition de répétition est la négation de « correct ».",
        C`
#include <stdio.h>

int main(void) {
    int n;
    do {
        printf("Entier entre 1 et 100 : ");
        scanf("%d", &n);
        if (n < 1 || n > 100)
            printf("Erreur\n");
    } while (n < 1 || n > 100);
    printf("Valeur acceptee : %d\n", n);
    return 0;
}`,
      ],
    },
    {
      id: "multiplication",
      title: "Entraîneur de multiplications",
      level: 2,
      statement:
        "Lire un entier n. Pour i de 1 à 10, poser la question « n x i = ? », lire la réponse, afficher « Juste » ou « Faux, c'était … ». À la fin, afficher le score sur 10.",
      hint: "Une boucle for, un scanf dans la boucle, un compteur de bonnes réponses.",
      solution: [
        C`
#include <stdio.h>

int main(void) {
    int n, i, rep, score = 0;
    printf("Table de : ");
    scanf("%d", &n);
    for (i = 1; i <= 10; i++) {
        printf("%d x %d = ? ", n, i);
        scanf("%d", &rep);
        if (rep == n * i) {
            printf("Juste\n");
            score++;
        } else {
            printf("Faux, c'etait %d\n", n * i);
        }
    }
    printf("Score : %d/10\n", score);
    return 0;
}`,
      ],
    },
    {
      id: "chiffres",
      title: "Somme et nombre de chiffres",
      level: 2,
      statement: "Lire un entier positif et afficher son nombre de chiffres et la somme de ses chiffres (482 → 3 chiffres, somme 14).",
      hint: "n % 10 donne le dernier chiffre ; n / 10 le supprime. Répéter tant que n > 0.",
      solution: [
        "Cas particulier : 0 a un chiffre ; avec un do … while, il est compté.",
        C`
#include <stdio.h>

int main(void) {
    int n, nb = 0, somme = 0;
    printf("Entier positif : ");
    scanf("%d", &n);
    do {
        somme += n % 10;
        nb++;
        n = n / 10;
    } while (n > 0);
    printf("%d chiffres, somme %d\n", nb, somme);
    return 0;
}`,
      ],
    },
  ],
};

const TAB1D: MathChapter = {
  id: "tableaux",
  title: "Tableaux 1D",
  source: "Cours 5 (tableaux), lab 06 « Tri, recherche, listes », examen B1 2026 (exercice 5)",
  lesson: "tableaux",
  exercises: [
    {
      id: "envers",
      title: "À l'envers et maximum",
      level: 1,
      statement: "Lire 5 entiers dans un tableau, les afficher dans l'ordre inverse, puis afficher le plus grand.",
      solution: [
        C`
#include <stdio.h>
#define N 5

int main(void) {
    int t[N], i, max;
    for (i = 0; i < N; i++)
        scanf("%d", &t[i]);

    for (i = N - 1; i >= 0; i--)
        printf("%d ", t[i]);
    printf("\n");

    max = t[0];
    for (i = 1; i < N; i++)
        if (t[i] > max)
            max = t[i];
    printf("Max : %d\n", max);
    return 0;
}`,
      ],
    },
    {
      id: "recherche",
      title: "Rechercher une valeur",
      level: 2,
      statement:
        "Un tableau contient {12, 7, 3, 7, 25, 9}. Lire une valeur x et afficher la position (indice) de sa première apparition, ou « absent ». Afficher aussi combien de fois x apparaît.",
      hint: "pos = -1 au départ ; on ne la remplace que si elle vaut encore -1.",
      solution: [
        C`
#include <stdio.h>
#define N 6

int main(void) {
    int t[N] = {12, 7, 3, 7, 25, 9};
    int i, x, pos = -1, nb = 0;
    printf("Valeur : ");
    scanf("%d", &x);
    for (i = 0; i < N; i++) {
        if (t[i] == x) {
            nb++;
            if (pos == -1)
                pos = i;
        }
    }
    if (pos == -1)
        printf("absent\n");
    else
        printf("premiere position : %d, %d fois\n", pos, nb);
    return 0;
}`,
        "Pour x = 7 : première position 1, 2 fois.",
      ],
    },
    {
      id: "inverser",
      title: "Inverser un tableau en place",
      level: 2,
      statement: "Inverser le tableau {1, 2, 3, 4, 5, 6} sans utiliser de second tableau, puis l'afficher (6 5 4 3 2 1).",
      hint: "Échangez t[i] et t[N - 1 - i] pour i allant seulement jusqu'à la moitié.",
      solution: [
        "Si on allait jusqu'au bout, chaque paire serait échangée deux fois et on retrouverait le tableau de départ.",
        C`
#include <stdio.h>
#define N 6

int main(void) {
    int t[N] = {1, 2, 3, 4, 5, 6};
    int i, tmp;
    for (i = 0; i < N / 2; i++) {
        tmp = t[i];
        t[i] = t[N - 1 - i];
        t[N - 1 - i] = tmp;
    }
    for (i = 0; i < N; i++)
        printf("%d ", t[i]);
    printf("\n");
    return 0;
}`,
      ],
    },
    {
      id: "tri",
      title: "Trier (tri à bulles)",
      level: 3,
      statement: "Trier le tableau {5, 2, 9, 1, 7} dans l'ordre croissant avec deux boucles for imbriquées, puis l'afficher.",
      hint: "À chaque passage, on compare les voisins t[j] et t[j + 1] et on les échange s'ils sont mal rangés.",
      solution: [
        "Après le passage i, les i + 1 plus grandes valeurs sont à leur place à la fin : la boucle j peut s'arrêter à N - 1 - i.",
        C`
#include <stdio.h>
#define N 5

int main(void) {
    int t[N] = {5, 2, 9, 1, 7};
    int i, j, tmp;
    for (i = 0; i < N - 1; i++) {
        for (j = 0; j < N - 1 - i; j++) {
            if (t[j] > t[j + 1]) {
                tmp = t[j];
                t[j] = t[j + 1];
                t[j + 1] = tmp;
            }
        }
    }
    for (i = 0; i < N; i++)
        printf("%d ", t[i]);
    printf("\n");
    return 0;
}`,
      ],
    },
  ],
};

const TAB2D: MathChapter = {
  id: "tableaux2d",
  title: "Tableaux 2D (for dans un for)",
  source: "Cours 5 (tableaux à deux dimensions)",
  lesson: "tableaux2d",
  exercises: [
    {
      id: "notes",
      title: "Notes de 3 élèves dans 4 matières",
      level: 2,
      statement:
        "int notes[3][4] = {{12, 15, 9, 14}, {8, 11, 13, 10}, {17, 16, 18, 15}};\n1) Afficher le tableau en grille (une ligne par élève).\n2) Afficher la moyenne de chaque élève (somme de sa ligne / 4).\n3) Afficher la moyenne de la classe dans chaque matière (somme de chaque colonne / 3).",
      hint: "Moyenne d'un élève : i fixé, boucle sur j. Moyenne d'une matière : j fixé (boucle extérieure), boucle sur i.",
      solution: [
        C`
#include <stdio.h>
#define L 3
#define C 4

int main(void) {
    int notes[L][C] = {{12, 15, 9, 14}, {8, 11, 13, 10}, {17, 16, 18, 15}};
    int i, j, somme;

    for (i = 0; i < L; i++) {
        for (j = 0; j < C; j++)
            printf("%4d", notes[i][j]);
        printf("\n");
    }

    for (i = 0; i < L; i++) {
        somme = 0;
        for (j = 0; j < C; j++)
            somme += notes[i][j];
        printf("Eleve %d : %.2f\n", i + 1, (float)somme / C);
    }

    for (j = 0; j < C; j++) {
        somme = 0;
        for (i = 0; i < L; i++)
            somme += notes[i][j];
        printf("Matiere %d : %.2f\n", j + 1, (float)somme / L);
    }
    return 0;
}`,
        "Piège : remettre somme = 0 au début de chaque ligne (ou colonne), pas une seule fois avant les boucles.",
        "Résultats : élèves 12.50, 10.50, 16.50 ; matières 12.33, 14.00, 13.33, 13.00.",
      ],
    },
    {
      id: "table",
      title: "Table de multiplication 10 × 10",
      level: 1,
      statement: "Remplir un tableau int t[10][10] avec t[i][j] = (i + 1) × (j + 1), puis l'afficher en grille alignée.",
      solution: [
        C`
#include <stdio.h>

int main(void) {
    int t[10][10], i, j;
    for (i = 0; i < 10; i++)
        for (j = 0; j < 10; j++)
            t[i][j] = (i + 1) * (j + 1);

    for (i = 0; i < 10; i++) {
        for (j = 0; j < 10; j++)
            printf("%4d", t[i][j]);
        printf("\n");
    }
    return 0;
}`,
        "%4d réserve 4 caractères par nombre : les colonnes restent alignées.",
      ],
    },
    {
      id: "motifs",
      title: "Triangle et damier",
      level: 2,
      statement: "Lire n. Afficher un triangle de n lignes (la ligne i contient i étoiles), puis un damier n × n de # et de . qui alternent.",
      hint: "Damier : la case (i, j) est # si (i + j) est pair.",
      solution: [
        C`
#include <stdio.h>

int main(void) {
    int n, i, j;
    scanf("%d", &n);

    for (i = 1; i <= n; i++) {
        for (j = 1; j <= i; j++)
            printf("*");
        printf("\n");
    }

    for (i = 0; i < n; i++) {
        for (j = 0; j < n; j++) {
            if ((i + j) % 2 == 0)
                printf("#");
            else
                printf(".");
        }
        printf("\n");
    }
    return 0;
}`,
      ],
    },
    {
      id: "diagonale",
      title: "Matrice : diagonale et maximum",
      level: 2,
      statement: "Lire une matrice 3 × 3 d'entiers. Afficher la somme de sa diagonale (m[0][0] + m[1][1] + m[2][2]) et la position (ligne, colonne) de sa plus grande valeur.",
      solution: [
        C`
#include <stdio.h>
#define N 3

int main(void) {
    int m[N][N], i, j, diag = 0, lMax = 0, cMax = 0;
    for (i = 0; i < N; i++)
        for (j = 0; j < N; j++)
            scanf("%d", &m[i][j]);

    for (i = 0; i < N; i++)
        diag += m[i][i];

    for (i = 0; i < N; i++)
        for (j = 0; j < N; j++)
            if (m[i][j] > m[lMax][cMax]) {
                lMax = i;
                cMax = j;
            }

    printf("Diagonale : %d\n", diag);
    printf("Max : %d en ligne %d, colonne %d\n", m[lMax][cMax], lMax, cMax);
    return 0;
}`,
        "La diagonale n'a besoin que d'une boucle : la ligne et la colonne ont le même indice.",
      ],
    },
  ],
};

const FONCTIONS: MathChapter = {
  id: "fonctions",
  title: "Fonctions",
  source: "Cours 4 (sous-programmes), lab 02 « Fonctions »",
  lesson: "fonctions",
  exercises: [
    {
      id: "max",
      title: "max, estPair, puissance",
      level: 1,
      statement:
        "Écrire et tester dans le main :\n• int max(int a, int b) qui renvoie le plus grand ;\n• int estPair(int n) qui renvoie 1 si n est pair, 0 sinon ;\n• int puissance(int x, int n) qui renvoie xⁿ avec une boucle (n ≥ 0).",
      solution: [
        C`
#include <stdio.h>

int max(int a, int b);
int estPair(int n);
int puissance(int x, int n);

int main(void) {
    printf("%d\n", max(4, 9));
    printf("%d %d\n", estPair(6), estPair(7));
    printf("%d\n", puissance(2, 10));
    return 0;
}

int max(int a, int b) {
    if (a > b)
        return a;
    return b;
}

int estPair(int n) {
    return n % 2 == 0;
}

int puissance(int x, int n) {
    int r = 1, i;
    for (i = 0; i < n; i++)
        r = r * x;
    return r;
}`,
        "Affiche 9, puis 1 0, puis 1024. Les prototypes en haut permettent de définir les fonctions après le main.",
      ],
    },
    {
      id: "tableau-fn",
      title: "Fonctions sur un tableau",
      level: 2,
      statement:
        "Écrire void afficher(int t[], int n), int somme(int t[], int n) et int compterSup(int t[], int n, int seuil) (nombre de cases > seuil). Les tester avec {4, 18, 7, 25, 12}.",
      hint: "La taille n est toujours passée en paramètre avec le tableau.",
      solution: [
        C`
#include <stdio.h>

void afficher(int t[], int n) {
    for (int i = 0; i < n; i++)
        printf("%d ", t[i]);
    printf("\n");
}

int somme(int t[], int n) {
    int s = 0;
    for (int i = 0; i < n; i++)
        s += t[i];
    return s;
}

int compterSup(int t[], int n, int seuil) {
    int c = 0;
    for (int i = 0; i < n; i++)
        if (t[i] > seuil)
            c++;
    return c;
}

int main(void) {
    int t[5] = {4, 18, 7, 25, 12};
    afficher(t, 5);
    printf("Somme : %d\n", somme(t, 5));
    printf("Plus de 10 : %d\n", compterSup(t, 5, 10));
    return 0;
}`,
        "Somme : 66 ; plus de 10 : 3.",
      ],
    },
    {
      id: "premier",
      title: "Nombres premiers",
      level: 2,
      statement: "Écrire int estPremier(int n) (1 si n est premier, 0 sinon ; 0 et 1 ne sont pas premiers), puis afficher les nombres premiers de 1 à 50 depuis le main.",
      solution: [
        "On cherche un diviseur entre 2 et n - 1 ; dès qu'on en trouve un, return 0.",
        C`
#include <stdio.h>

int estPremier(int n) {
    if (n < 2)
        return 0;
    for (int d = 2; d * d <= n; d++)
        if (n % d == 0)
            return 0;
    return 1;
}

int main(void) {
    for (int i = 1; i <= 50; i++)
        if (estPremier(i))
            printf("%d ", i);
    printf("\n");
    return 0;
}`,
        "d * d <= n suffit (un diviseur plus grand que √n en a un plus petit associé) ; d < n est aussi accepté.",
      ],
    },
  ],
};

const POINTEURS: MathChapter = {
  id: "pointeurs",
  title: "Pointeurs",
  source: "Cours 6 (pointeurs, passage par adresse), lab 03 « Pointeurs »",
  lesson: "pointeurs",
  exercises: [
    {
      id: "echange",
      title: "Échanger deux variables",
      level: 1,
      statement: "Écrire void echange(int *a, int *b) qui échange les valeurs de deux variables du main. Tester avec x = 3, y = 8.",
      solution: [
        C`
#include <stdio.h>

void echange(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

int main(void) {
    int x = 3, y = 8;
    echange(&x, &y);
    printf("x = %d, y = %d\n", x, y);
    return 0;
}`,
        "On passe &x et &y : la fonction travaille sur les vraies variables. Avec void echange(int a, int b), rien ne changerait dans le main.",
      ],
    },
    {
      id: "minmax",
      title: "Minimum et maximum en une fonction",
      level: 2,
      statement: "Écrire void minMax(int t[], int n, int *pMin, int *pMax) qui calcule le minimum et le maximum d'un tableau. Tester avec {7, -3, 12, 0, 5}.",
      hint: "Initialiser *pMin et *pMax avec t[0], puis parcourir le tableau.",
      solution: [
        C`
#include <stdio.h>

void minMax(int t[], int n, int *pMin, int *pMax) {
    *pMin = t[0];
    *pMax = t[0];
    for (int i = 1; i < n; i++) {
        if (t[i] < *pMin)
            *pMin = t[i];
        if (t[i] > *pMax)
            *pMax = t[i];
    }
}

int main(void) {
    int t[5] = {7, -3, 12, 0, 5};
    int mini, maxi;
    minMax(t, 5, &mini, &maxi);
    printf("min = %d, max = %d\n", mini, maxi);
    return 0;
}`,
        "Affiche min = -3, max = 12. Une fonction ne peut renvoyer qu'une valeur avec return : les pointeurs permettent d'en remplir deux.",
      ],
    },
    {
      id: "division",
      title: "Division euclidienne",
      level: 2,
      statement: "Écrire void diviser(int a, int b, int *q, int *r) qui range le quotient et le reste de a / b dans les variables du main. Afficher « 17 = 5 x 3 + 2 » pour a = 17, b = 5.",
      solution: [
        C`
#include <stdio.h>

void diviser(int a, int b, int *q, int *r) {
    *q = a / b;
    *r = a % b;
}

int main(void) {
    int a = 17, b = 5, q, r;
    diviser(a, b, &q, &r);
    printf("%d = %d x %d + %d\n", a, b, q, r);
    return 0;
}`,
      ],
    },
  ],
};

const ALEA: MathChapter = {
  id: "alea",
  title: "Aléatoire (rand)",
  source: "Cours 7 (chaînes de caractères et aléatoire)",
  lesson: "alea",
  exercises: [
    {
      id: "devine",
      title: "Deviner un nombre",
      level: 2,
      statement: "L'ordinateur tire un nombre secret entre 1 et 100. L'utilisateur propose des nombres ; le programme répond « Trop grand » ou « Trop petit » jusqu'à ce qu'il trouve, puis affiche le nombre d'essais.",
      hint: "srand(time(NULL)) une fois ; secret = rand() % 100 + 1 ; une boucle do … while (essai != secret).",
      solution: [
        C`
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int main(void) {
    int secret, essai, nb = 0;
    srand(time(NULL));
    secret = rand() % 100 + 1;
    do {
        printf("Votre nombre : ");
        scanf("%d", &essai);
        nb++;
        if (essai > secret)
            printf("Trop grand\n");
        else if (essai < secret)
            printf("Trop petit\n");
    } while (essai != secret);
    printf("Bravo, trouve en %d essais\n", nb);
    return 0;
}`,
      ],
    },
    {
      id: "de",
      title: "Lancer un dé 600 fois",
      level: 2,
      statement: "Simuler 600 lancers d'un dé à 6 faces et afficher combien de fois chaque face est sortie (avec un tableau de 6 compteurs).",
      hint: "face = rand() % 6 + 1 ; compteur[face - 1]++.",
      solution: [
        C`
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int main(void) {
    int compteur[6] = {0};
    int i, face;
    srand(time(NULL));
    for (i = 0; i < 600; i++) {
        face = rand() % 6 + 1;
        compteur[face - 1]++;
    }
    for (i = 0; i < 6; i++)
        printf("Face %d : %d fois\n", i + 1, compteur[i]);
    return 0;
}`,
        "Chaque face sort environ 100 fois. {0} met tous les compteurs à 0.",
      ],
    },
    {
      id: "grille",
      title: "Remplir une grille au hasard",
      level: 3,
      statement: "Remplir un tableau int g[4][5] avec des entiers aléatoires entre 10 et 50 inclus, l'afficher en grille, puis afficher la plus grande valeur.",
      hint: "rand() % (50 - 10 + 1) + 10, soit rand() % 41 + 10.",
      solution: [
        C`
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int main(void) {
    int g[4][5], i, j, max;
    srand(time(NULL));
    for (i = 0; i < 4; i++)
        for (j = 0; j < 5; j++)
            g[i][j] = rand() % 41 + 10;

    max = g[0][0];
    for (i = 0; i < 4; i++) {
        for (j = 0; j < 5; j++) {
            printf("%4d", g[i][j]);
            if (g[i][j] > max)
                max = g[i][j];
        }
        printf("\n");
    }
    printf("Max : %d\n", max);
    return 0;
}`,
      ],
    },
  ],
};

const ALGOS: MathChapter = {
  id: "algo",
  title: "Pseudo-code et organigrammes",
  source: "Cours 1 (algorithmes et logigrammes) et mémento algorithme / organigramme",
  lesson: "algo",
  exercises: [
    {
      id: "vers-c",
      title: "Traduire un pseudo-code en C",
      level: 1,
      statement: "Traduire cet algorithme en programme C complet, puis dire ce qu'il affiche pour n = 5.",
      code: C`
DEBUT
    VARIABLES n, i, f : entiers
    LIRE n
    f ← 1
    POUR i de 1 à n FAIRE
        f ← f * i
    FINPOUR
    ECRIRE f
FIN`,
      solution: [
        "POUR i de 1 à n → for (i = 1; i <= n; i++) ; ← devient =.",
        C`
#include <stdio.h>

int main(void) {
    int n, i, f;
    scanf("%d", &n);
    f = 1;
    for (i = 1; i <= n; i++)
        f = f * i;
    printf("%d\n", f);
    return 0;
}`,
        "Il calcule la factorielle : pour n = 5, 1 × 2 × 3 × 4 × 5 = 120.",
      ],
    },
    {
      id: "vers-algo",
      title: "Écrire l'algorithme d'un programme",
      level: 2,
      statement: "Écrire en pseudo-code (selon le mémento) l'algorithme de ce programme, puis décrire son organigramme.",
      code: C`
int n, c = 0;
scanf("%d", &n);
while (n != 1) {
    if (n % 2 == 0)
        n = n / 2;
    else
        n = 3 * n + 1;
    c++;
}
printf("%d", c);`,
      solution: [
        C`
DEBUT
    VARIABLES n, c : entiers
    c ← 0
    LIRE n
    TANTQUE (n ≠ 1) FAIRE
        SI (n mod 2 = 0) ALORS
            n ← n / 2
        SINON
            n ← 3 * n + 1
        FINSI
        c ← c + 1
    FINTANTQUE
    ECRIRE c
FIN`,
        "Organigramme : (Début) → [c ← 0] → /LIRE n/ → <n ≠ 1 ?> ; Non → /ECRIRE c/ → (Fin) ; Oui → <n mod 2 = 0 ?> qui mène à [n ← n / 2] (Oui) ou [n ← 3n + 1] (Non) ; les deux branches se rejoignent sur [c ← c + 1], puis une flèche remonte au losange n ≠ 1 ?.",
        "Pour n = 6 : 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1, donc c = 8.",
      ],
    },
    {
      id: "bus",
      title: "Algorithme : le bus",
      level: 3,
      statement:
        "Un bus a 40 places. À chaque arrêt, on lit le nombre de personnes qui descendent puis le nombre qui veulent monter. On ne fait monter que dans la limite des places libres (les autres restent sur le quai). On arrête quand on lit -1 pour les descentes. À la fin, afficher le nombre de passagers dans le bus et le total de personnes restées sur le quai.\nÉcrire l'algorithme en pseudo-code.",
      hint: "places libres = 40 - passagers. Si montent > places libres : on ajoute seulement les places libres au bus, et le reste au compteur « quai ».",
      solution: [
        C`
DEBUT
    VARIABLES passagers, quai, descend, monte, libres : entiers
    passagers ← 0
    quai ← 0
    ECRIRE « Descentes (-1 pour finir) : »
    LIRE descend
    TANTQUE (descend ≠ -1) FAIRE
        passagers ← passagers - descend
        ECRIRE « Montées : »
        LIRE monte
        libres ← 40 - passagers
        SI (monte > libres) ALORS
            quai ← quai + (monte - libres)
            passagers ← 40
        SINON
            passagers ← passagers + monte
        FINSI
        ECRIRE « Descentes (-1 pour finir) : »
        LIRE descend
    FINTANTQUE
    ECRIRE « Passagers : », passagers
    ECRIRE « Restés sur le quai : », quai
FIN`,
        "Schéma classique « lecture avant la boucle + relecture en fin de boucle » : la valeur d'arrêt -1 n'est jamais traitée comme une vraie donnée.",
      ],
    },
  ],
};

export const ALGO_C_DS: RevisionSet = {
  id: "algo-c-ds",
  title: "Entraînement au DS de C : écrire du code",
  subjectLabel: "Algorithmique et programmation C",
  matches: isAlgoC,
  lessons: Object.fromEntries(LESSONS.map((l) => [l.id, l])),
  chapters: [DS_BLANC, BASES, BOUCLES, TAB1D, TAB2D, FONCTIONS, POINTEURS, ALEA, ALGOS],
};
