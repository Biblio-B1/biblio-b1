// QCM de révision de la matière « Linux & environnement IA » (QCM du 18 décembre 2026), d'après les
// documents du cours : fiche récap des commandes Linux, fiche récap Git / GitHub / VS Code, TP 2
// (serveur Linux : nginx, IP, nom de domaine, journaux, script de déploiement) et TP 3 (Docker).
// Un QCM par document, et un grand QCM de révision qui reprend toutes les questions.
import type { Qcm, QcmQuestion, QcmSet } from "./types";

type Choices = QcmQuestion["choices"];
const q = (id: string, topic: string, text: string, choices: Choices, answers: number[], explanation: string): QcmQuestion => ({
  id,
  topic,
  q: text,
  choices,
  answers,
  explanation,
});

const CMD = "Fiche récap Linux";
const GIT = "Fiche récap Git, GitHub, VS Code";
const SRV = "TP 2 · Serveur Linux";
const DOCKER = "TP 3 · Docker";

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** La matière « Linux & environnement IA » (nom ou slug). */
export function isLinuxSubject(s: { name: string; slug: string }): boolean {
  return fold(`${s.name} ${s.slug}`).includes("linux");
}

const COMMANDES: QcmQuestion[] = [
  q("cmd-1", CMD, "Dans l'invite eleve@pc:~$, que signifie le ~ ?", ["La racine du système", "Le dossier personnel de l'utilisateur", "Le dossier précédent", "Un fichier caché"], [1], "Le ~ indique qu'on se trouve dans son dossier personnel (par exemple /home/eleve)."),
  q("cmd-2", CMD, "Dans la commande ls -la Documents, que sont « -la » et « Documents » ?", ["-la : des arguments ; Documents : une option", "-la : des options ; Documents : un argument", "Les deux sont des commandes", "-la : un dossier ; Documents : une option"], [1], "Une commande suit la structure commande -options arguments : les options commencent par - et modifient le comportement, l'argument indique sur quoi agir."),
  q("cmd-3", CMD, "Quelle commande affiche le dossier dans lequel on se trouve ?", ["ls", "cd", "pwd", "whereami"], [2], "pwd (print working directory) affiche le dossier courant, par exemple /home/eleve."),
  q("cmd-4", CMD, "Que fait ls -a ?", ["Affiche les détails (droits, taille, date)", "Affiche aussi les fichiers cachés", "Trie par ordre alphabétique inverse", "Affiche uniquement les dossiers"], [1], "ls -a affiche aussi les fichiers cachés (ceux qui commencent par un point, comme .bashrc). ls -l donne les détails ; ls -la combine les deux."),
  q("cmd-5", CMD, "Que donne ls -l ?", ["La liste avec les détails : droits, taille, date", "La liste des fichiers cachés seulement", "Le nombre de fichiers", "Le chemin absolu de chaque fichier"], [0], "L'option -l (long) affiche une ligne détaillée par fichier : droits, taille, date…"),
  q("cmd-6", CMD, "Quelle commande remonte d'un niveau dans l'arborescence ?", ["cd ~", "cd /", "cd ..", "cd -"], [2], ".. désigne le dossier parent : cd .. remonte d'un niveau."),
  q("cmd-7", CMD, "Quelles commandes ramènent dans le dossier personnel (plusieurs réponses) ?", ["cd ~", "cd", "cd /", "cd .."], [0, 1], "cd ~ et cd seul ramènent au dossier personnel. cd / va à la racine du système, cd .. remonte d'un niveau."),
  q("cmd-8", CMD, "Que fait cd - ?", ["Supprime le dossier courant", "Revient au dossier précédent", "Va à la racine", "Affiche l'aide de cd"], [1], "cd - ramène au dossier où l'on était juste avant."),
  q("cmd-9", CMD, "Lequel de ces chemins est un chemin absolu ?", ["Documents/cours", "../projet", "/home/eleve/Documents", "./notes.txt"], [2], "Un chemin absolu part de la racine / et marche depuis n'importe où. Un chemin relatif part du dossier courant."),
  q("cmd-10", CMD, "Que désigne le point « . » dans un chemin ?", ["Le dossier parent", "Le dossier courant (ici)", "Le dossier personnel", "La racine"], [1], ". = ici (dossier courant), .. = dossier parent, ~ = dossier personnel."),
  q("cmd-11", CMD, "Quelle commande crée d'un coup toute l'arborescence projet/src/utils ?", ["mkdir projet/src/utils", "mkdir -p projet/src/utils", "touch -p projet/src/utils", "mkdir -r projet/src/utils"], [1], "L'option -p de mkdir crée les dossiers parents manquants, donc toute l'arborescence en une commande."),
  q("cmd-12", CMD, "Que fait touch notes.txt si le fichier existe déjà ?", ["Il le vide", "Il le supprime", "Il met à jour sa date", "Il affiche une erreur"], [2], "touch crée un fichier vide s'il n'existe pas, et sinon met simplement à jour sa date."),
  q("cmd-13", CMD, "Quel nom de fichier suit les bonnes pratiques de la fiche ?", ["Mon Projet", "mon_projet", "mön-projet", "Projet final.txt"], [1], "Pas d'espaces ni d'accents dans les noms : on préfère mon_projet ou mon-projet."),
  q("cmd-14", CMD, "Quelle commande copie un dossier entier projet vers projet_copie ?", ["cp projet projet_copie", "cp -r projet projet_copie", "mv projet projet_copie", "copy projet projet_copie"], [1], "Pour copier un dossier, il faut l'option -r (récursif) : cp -r projet projet_copie."),
  q("cmd-15", CMD, "Dans cp source destination, que fait cp notes.txt Documents/ ?", ["Renomme notes.txt en Documents", "Copie notes.txt dans le dossier Documents", "Déplace Documents dans notes.txt", "Supprime notes.txt"], [1], "cp source destination : ici la destination est un dossier, le fichier y est copié avec le même nom."),
  q("cmd-16", CMD, "Où va un fichier supprimé avec rm ?", ["Dans la corbeille", "Dans /tmp", "Il est perdu définitivement", "Dans le dossier parent"], [2], "Dans le terminal il n'y a pas de corbeille : un fichier supprimé avec rm est perdu."),
  q("cmd-17", CMD, "Quelle option fait demander une confirmation à rm avant de supprimer ?", ["-r", "-f", "-i", "-a"], [2], "rm -i (interactive) demande confirmation. -r supprime un dossier et son contenu, -f force."),
  q("cmd-18", CMD, "Quelles commandes ne faut-il jamais lancer sans savoir exactement où l'on est (plusieurs réponses) ?", ["rm -rf /", "rm -rf *", "pwd", "ls -la"], [0, 1], "rm -rf / et rm -rf * effacent tout sans confirmation. Avant un rm -r, vérifier avec pwd et ls."),
  q("cmd-19", CMD, "Dans nano, comment enregistre-t-on le fichier ?", ["Ctrl + S", "Ctrl + O puis Entrée", "Ctrl + X", "Échap puis :w"], [1], "Dans nano, ^ signifie Ctrl : Ctrl + O puis Entrée enregistre, Ctrl + X quitte."),
  q("cmd-20", CMD, "Dans nano, que fait Ctrl + X ?", ["Coupe la ligne", "Quitte (en proposant d'enregistrer si besoin)", "Cherche un mot", "Colle"], [1], "Ctrl + X quitte nano ; Ctrl + K coupe la ligne, Ctrl + U colle, Ctrl + W cherche."),
  q("cmd-21", CMD, "Quelles astuces du terminal sont vraies (plusieurs réponses) ?", ["Tab complète les noms de fichiers", "La flèche Haut rappelle la commande précédente", "man ls affiche l'aide de ls (q pour quitter)", "Ctrl + Z annule la dernière commande"], [0, 1, 2], "Tab complète, flèche Haut rappelle la commande précédente, man affiche l'aide. Ctrl + Z n'annule pas une commande."),
  q("cmd-22", CMD, "Quelle commande sert à créer un dossier ?", ["touch", "mkdir", "cd", "nano"], [1], "mkdir (make directory) crée un dossier ; touch crée un fichier vide."),
];

const GIT_VSCODE: QcmQuestion[] = [
  q("git-1", GIT, "Selon la « règle d'or » de la fiche, quand faut-il lancer VS Code pour la première fois ?", ["Avant d'installer Git", "Après avoir installé Git et VS Code et créé le compte et le repo GitHub", "Pendant l'installation de Git", "Peu importe"], [1], "Si VS Code est ouvert avant la fin de l'installation de Git, la commande git n'est pas reconnue dans son terminal."),
  q("git-2", GIT, "Le terminal de VS Code répond que git n'est pas reconnu. Que faire ?", ["Réinstaller Windows", "Fermer complètement VS Code et le relancer", "Créer un nouveau repo", "Taper git init"], [1], "VS Code a été ouvert avant la fin de l'installation de Git : il faut le fermer complètement et le relancer."),
  q("git-3", GIT, "Sur Mac, quelle commande vérifie si Git est installé (et propose de l'installer sinon) ?", ["git install", "git --version", "brew git", "git check"], [1], "git --version affiche la version ; si Git manque, une fenêtre propose d'installer les outils de développement."),
  q("git-4", GIT, "Pendant l'installation de VS Code sous Windows, quelle case faut-il cocher ?", ["Exécuter Visual Studio Code", "Ajouter à PATH", "Installer Python", "Désactiver Git"], [1], "On coche « Ajouter à PATH » et on décoche « Exécuter Visual Studio Code » à la fin."),
  q("git-5", GIT, "Lors de la création du repo sur GitHub, que faut-il cocher ?", ["Add a README", "Add .gitignore", "Rien du tout", "Private"], [2], "On laisse Public et on ne coche rien (pas de README ni de .gitignore), car le README est créé ensuite en ligne de commande."),
  q("git-6", GIT, "À quoi servent git config --global user.name et user.email ?", ["À se connecter à GitHub", "À se présenter à Git (une fois par ordinateur)", "À créer un repo", "À changer de branche"], [1], "On se présente à Git une seule fois par ordinateur, avec le même e-mail que le compte GitHub."),
  q("git-7", GIT, "Quel raccourci ouvre le terminal dans VS Code sous Windows ?", ["Ctrl + ù", "Ctrl + T", "Alt + F4", "Ctrl + Shift + N"], [0], "Windows : Ctrl + ù ; Mac : Ctrl + `. On peut aussi passer par le menu Terminal > Nouveau terminal."),
  q("git-8", GIT, "Que fait git init ?", ["Envoie le code sur GitHub", "Crée un dépôt Git dans le dossier courant", "Télécharge un repo", "Crée une branche main"], [1], "git init transforme le dossier courant en dépôt Git (il crée le dossier caché .git)."),
  q("git-9", GIT, "Dans quel ordre se suivent ces commandes ?", ["git commit, git add, git push", "git add, git commit, git push", "git push, git add, git commit", "git add, git push, git commit"], [1], "On ajoute les fichiers (add), on enregistre une version (commit), puis on envoie sur GitHub (push)."),
  q("git-10", GIT, "Que fait git commit -m \"first commit\" ?", ["Envoie les fichiers sur GitHub", "Enregistre une version des fichiers ajoutés, avec un message", "Crée une branche first commit", "Supprime l'historique"], [1], "Un commit enregistre une version des fichiers ajoutés avec git add, décrite par le message -m."),
  q("git-11", GIT, "Que fait git branch -M main ?", ["Supprime la branche main", "Renomme la branche courante en main", "Fusionne main", "Crée un repo main"], [1], "git branch -M main renomme la branche courante en main."),
  q("git-12", GIT, "Que fait git remote add origin https://github.com/<pseudo>/mon-premier-repo.git ?", ["Clone le repo", "Relie le dépôt local au repo GitHub, sous le nom origin", "Crée le repo sur GitHub", "Envoie le code"], [1], "git remote add origin … enregistre l'adresse du repo GitHub sous le nom origin."),
  q("git-13", GIT, "Que fait git push -u origin main ?", ["Télécharge les modifications de GitHub", "Envoie la branche main vers origin (GitHub) et retient ce lien", "Crée un commit", "Supprime la branche distante"], [1], "push envoie les commits vers GitHub ; -u retient origin/main pour les prochains git push."),
  q("git-14", GIT, "Au premier git push, une fenêtre demande de se connecter. Que fait-on ?", ["On tape son mot de passe dans le terminal", "On clique sur Sign in with your browser (ou Autoriser) et on valide dans le navigateur", "On annule", "On crée un nouveau compte"], [1], "On se connecte à GitHub via le navigateur ; ensuite le README.md apparaît sur la page du repo."),
  q("git-15", GIT, "Que fait echo \"# mon-premier-repo\" >> README.md ?", ["Affiche le contenu de README.md", "Ajoute la ligne « # mon-premier-repo » à la fin de README.md (en le créant si besoin)", "Supprime README.md", "Renomme le repo"], [1], ">> ajoute le texte à la fin du fichier, et le crée s'il n'existe pas."),
];

const SERVEUR: QcmQuestion[] = [
  q("srv-1", SRV, "Qu'est-ce qu'un serveur, selon le TP 2 ?", ["Un logiciel de traitement de texte", "Un ordinateur qui reste allumé et qui répond à des demandes", "Un câble réseau", "Un navigateur web"], [1], "Un serveur est un ordinateur qui reste allumé et répond à des demandes ; pour répondre aux navigateurs on installe un logiciel serveur web."),
  q("srv-2", SRV, "Sous Windows, quelle commande installe Ubuntu dans WSL ?", ["wsl --install", "apt install ubuntu", "multipass launch", "sudo install wsl"], [0], "Dans un terminal administrateur : wsl --install, puis on redémarre le PC."),
  q("srv-3", SRV, "Sur Mac, comment est obtenu le serveur Linux du TP ?", ["Avec WSL", "Avec une machine virtuelle Multipass (multipass launch --name serveur)", "Directement dans macOS", "Avec Docker Desktop"], [1], "Sur Mac, le serveur est une machine virtuelle Ubuntu créée avec Multipass ; on y entre avec multipass shell serveur."),
  q("srv-4", SRV, "Quand on tape le mot de passe sudo, rien ne s'affiche. Pourquoi ?", ["Le clavier est bloqué", "C'est normal : on tape le mot de passe puis Entrée", "Il faut redémarrer", "Le mot de passe est faux"], [1], "Par sécurité, le terminal n'affiche rien pendant la saisie du mot de passe."),
  q("srv-5", SRV, "Que fait sudo devant une commande ?", ["La lance en administrateur", "La lance en arrière-plan", "L'annule", "L'affiche sans l'exécuter"], [0], "sudo exécute la commande en administrateur : installer un logiciel ou écrire dans un dossier système modifie le système."),
  q("srv-6", SRV, "Pourquoi lancer sudo apt update avant sudo apt install -y nginx ?", ["Pour mettre à jour la liste des logiciels disponibles", "Pour redémarrer le serveur", "Pour supprimer les anciens logiciels", "Ce n'est pas utile"], [0], "apt update met à jour la liste des paquets ; sans elle on obtient « Unable to locate package nginx »."),
  q("srv-7", SRV, "Qu'est-ce que nginx ?", ["Un éditeur de texte", "Un logiciel serveur web", "Un gestionnaire de versions", "Un système d'exploitation"], [1], "nginx est le logiciel serveur web installé dans le TP : il répond aux navigateurs."),
  q("srv-8", SRV, "Que fait curl http://localhost ?", ["Ouvre le navigateur", "Demande la page au serveur depuis le terminal, comme un navigateur", "Installe curl", "Affiche l'adresse IP"], [1], "curl demande une page web et affiche le HTML reçu ; on doit voir « Welcome to nginx! »."),
  q("srv-9", SRV, "curl affiche « Failed to connect ». Quelle est la cause la plus probable ?", ["nginx n'est pas démarré", "Le site n'a pas de CSS", "Le fichier hosts est faux", "Git n'est pas installé"], [0], "Il faut relancer sudo service nginx start."),
  q("srv-10", SRV, "Quel dossier nginx affiche-t-il ?", ["/home/eleve", "/var/www/html", "/etc/nginx", "/var/log/nginx"], [1], "nginx publie le contenu de /var/www/html : pour publier le site, on y copie index.html et style.css."),
  q("srv-11", SRV, "La copie vers /var/www/html répond « Permission denied ». Que manque-t-il ?", ["sudo devant cp", "L'option -r", "Un git pull", "Le nom de domaine"], [0], "/var/www/html est un dossier système : il faut sudo cp …"),
  q("srv-12", SRV, "Le site s'affiche sans couleurs. Pourquoi ?", ["nginx est arrêté", "style.css n'a pas été copié", "L'IP est fausse", "Le port est fermé"], [1], "Sans style.css dans /var/www/html, la page s'affiche sans mise en forme."),
  q("srv-13", SRV, "Quelle commande affiche l'adresse IP du serveur ?", ["ip --show", "hostname -I", "curl ip", "ls /ip"], [1], "hostname -I affiche les adresses IP de la machine ; on prend la première."),
  q("srv-14", SRV, "À quoi sert une adresse IP ?", ["À chiffrer les données", "À identifier une machine sur un réseau, comme une adresse postale", "À nommer un fichier", "À accélérer le site"], [1], "Chaque machine a une adresse IP ; les navigateurs contactent les serveurs grâce à elle."),
  q("srv-15", SRV, "Qu'est-ce qu'un nom de domaine (comme google.com) ?", ["Un nom facile à retenir rattaché à une adresse IP", "Une adresse IP chiffrée", "Le nom d'un fichier HTML", "Un mot de passe"], [0], "Un nom de domaine remplace une adresse IP difficile à retenir. Sur Internet, c'est le DNS qui fait le lien."),
  q("srv-16", SRV, "Quel fichier permet, sur une machine, de rattacher un nom à une adresse IP à la main ?", ["/var/www/html/index.html", "/etc/hosts", "/var/log/nginx/access.log", "~/.bashrc"], [1], "On ajoute une ligne « IP nom » dans /etc/hosts, par exemple 127.0.0.1 mon-equipe.test."),
  q("srv-17", SRV, "Que signifie l'adresse 127.0.0.1 ?", ["Le serveur de Google", "Cette machine (la machine elle-même)", "Le routeur de l'école", "Une adresse invalide"], [1], "127.0.0.1 veut dire « cette machine » : mon-equipe.test pointe donc vers le serveur local."),
  q("srv-18", SRV, "Pourquoi utiliser l'extension .test pour le nom de domaine ?", ["Elle est plus rapide", "Elle est réservée aux essais et n'existe pas sur Internet", "Elle est obligatoire pour nginx", "Elle est gratuite sur Internet"], [1], ".test est réservée aux essais : aucun vrai site ne l'utilise."),
  q("srv-19", SRV, "Que fait sudo tail -f /var/log/nginx/access.log ?", ["Supprime le journal", "Suit le journal en direct (Ctrl + C pour arrêter)", "Affiche la première ligne", "Redémarre nginx"], [1], "tail -f affiche les nouvelles lignes au fur et à mesure : une ligne apparaît à chaque visite."),
  q("srv-20", SRV, "Dans access.log, que signifie le code 404 ?", ["Page envoyée avec succès", "Page introuvable", "Page en cache", "Serveur arrêté"], [1], "200 = OK, 404 = page introuvable, 304 = le navigateur avait déjà la page en cache."),
  q("srv-21", SRV, "Quelle commande affiche seulement les lignes du journal qui contiennent « 404 » ?", ["tail \" 404 \" access.log", "grep \" 404 \" access.log", "find 404", "cat -404 access.log"], [1], "grep affiche les lignes qui contiennent un texte : sudo grep \" 404 \" /var/log/nginx/access.log."),
  q("srv-22", SRV, "Que contient une ligne de access.log (plusieurs réponses) ?", ["L'IP du visiteur", "La date et la page demandée (ex. GET /)", "Le code de réponse (200, 404…)", "Le mot de passe du visiteur"], [0, 1, 2], "Chaque ligne donne l'IP du visiteur, la date, la page demandée, le code de réponse et le navigateur utilisé."),
  q("srv-23", SRV, "Que doit faire le script de déploiement deploy.sh du TP ?", ["Aller dans ~/serveur/site-equipe, faire git pull, copier index.html et style.css dans /var/www/html, afficher un message", "Réinstaller nginx à chaque fois", "Supprimer /var/www/html", "Créer un nouveau repo GitHub"], [0], "Un déploiement automatise la mise à jour : récupérer la dernière version (git pull) et la recopier dans le dossier publié."),
  q("srv-24", SRV, "Lancer ./scripts/deploy.sh répond « Permission denied ». Que faire ?", ["sudo rm deploy.sh", "chmod +x scripts/deploy.sh", "git push", "nano deploy.sh"], [1], "chmod +x rend le script exécutable ; ensuite ./scripts/deploy.sh le lance."),
  q("srv-25", SRV, "À quoi sert la première ligne #!/bin/bash d'un script ?", ["C'est un commentaire sans effet", "Elle indique quel programme doit exécuter le script", "Elle rend le script exécutable", "Elle supprime les fins de ligne Windows"], [1], "Le « shebang » #!/bin/bash indique que le script doit être exécuté par bash."),
  q("srv-26", SRV, "Erreur « /bin/bash^M: bad interpreter ». Quelle est la cause ?", ["Le script a des fins de ligne Windows (CRLF)", "bash n'est pas installé", "Il manque sudo", "Le fichier est vide"], [0], "Il faut passer le fichier en LF dans VS Code, ou lancer sed -i 's/\\r$//' scripts/deploy.sh."),
];

const DOCKER_Q: QcmQuestion[] = [
  q("dk-1", DOCKER, "Qu'est-ce qu'un conteneur ?", ["Un ordinateur complet simulé avec son propre noyau", "Une boîte isolée qui contient une application et tout ce dont elle a besoin", "Un fichier texte de configuration", "Un disque dur virtuel"], [1], "Un conteneur contient une application, ses fichiers, ses bibliothèques et sa configuration ; il se comporte pareil sur toutes les machines."),
  q("dk-2", DOCKER, "Quelle est la grande différence entre un conteneur et une machine virtuelle ?", ["Le conteneur a son propre noyau", "Le conteneur utilise le noyau du serveur, la machine virtuelle a le sien", "La machine virtuelle démarre en une seconde", "Il n'y a aucune différence"], [1], "Le conteneur partage le noyau du serveur : c'est pour ça qu'il est léger (quelques dizaines de Mo) et démarre en une seconde environ."),
  q("dk-3", DOCKER, "Lesquels sont des exemples de machines virtuelles cités dans le TP (plusieurs réponses) ?", ["Multipass", "VirtualBox", "Docker", "nginx"], [0, 1], "Multipass et VirtualBox sont des machines virtuelles ; Docker fait des conteneurs, nginx est un serveur web."),
  q("dk-4", DOCKER, "Quelle est la différence entre une image et un conteneur ?", ["L'image est le modèle (en lecture seule), le conteneur est une image en train de tourner", "Le conteneur est le modèle, l'image tourne", "Ce sont deux mots pour la même chose", "L'image est un fichier HTML"], [0], "Image = la recette ; conteneur = le plat cuisiné avec la recette. Une même image peut donner plusieurs conteneurs."),
  q("dk-5", DOCKER, "Qu'est-ce que Docker Hub ?", ["Le moteur Docker", "Le catalogue en ligne des images, comme GitHub pour le code", "Un Dockerfile", "Un conteneur spécial"], [1], "Docker y télécharge les images qu'il n'a pas encore sur la machine."),
  q("dk-6", DOCKER, "Qu'est-ce qu'un Dockerfile ?", ["Le journal d'un conteneur", "Un fichier texte qui décrit comment fabriquer une image", "Une image prête à l'emploi", "Le dossier publié par nginx"], [1], "Le Dockerfile, nommé exactement Dockerfile (sans extension), donne la recette de l'image, une instruction par ligne."),
  q("dk-7", DOCKER, "Pourquoi lancer sudo usermod -aG docker $USER ?", ["Pour installer Docker", "Pour s'ajouter au groupe docker et ne plus avoir besoin de sudo", "Pour démarrer le moteur", "Pour créer un compte Docker Hub"], [1], "Seuls les membres du groupe docker peuvent parler au moteur ; $USER contient votre nom d'utilisateur. newgrp docker applique le groupe tout de suite."),
  q("dk-8", DOCKER, "Qu'est-ce que le moteur Docker (démon) ?", ["Un service qui tourne en fond, télécharge les images et fait tourner les conteneurs", "La commande docker elle-même", "Un site web", "Un conteneur nginx"], [0], "La commande docker ne fait qu'envoyer des ordres au moteur Docker, un service qui tourne en fond comme nginx."),
  q("dk-9", DOCKER, "Lors du premier docker run hello-world, que se passe-t-il (plusieurs réponses) ?", ["Le moteur télécharge l'image depuis Docker Hub", "Il crée un conteneur à partir de l'image et le lance", "Le conteneur affiche son message puis s'arrête", "Le conteneur tourne indéfiniment"], [0, 1, 2], "Le conteneur s'arrête car il n'a plus rien à faire. Au deuxième lancement, l'image est déjà là : pas de téléchargement."),
  q("dk-10", DOCKER, "Quelle commande liste TOUS les conteneurs, même arrêtés ?", ["docker ps", "docker ps -a", "docker images", "docker logs"], [1], "docker ps montre les conteneurs en cours ; docker ps -a montre aussi ceux qui sont arrêtés (« Exited »)."),
  q("dk-11", DOCKER, "Que liste docker images ?", ["Les conteneurs en cours", "Les images téléchargées ou construites sur la machine", "Les fichiers du site", "Les ports ouverts"], [1], "docker images liste les images présentes sur le serveur (hello-world, nginx:alpine, site-equipe…)."),
  q("dk-12", DOCKER, "Dans docker run -d --name web -p 8080:80 nginx:alpine, que signifie -d ?", ["Debug", "En arrière-plan (detached) : le terminal reste libre", "Supprimer à la fin", "Télécharger seulement"], [1], "-d lance le conteneur en arrière-plan ; --name web lui donne un nom."),
  q("dk-13", DOCKER, "Que signifie -p 8080:80 ?", ["Le conteneur utilise 8080 Mo de mémoire", "Le port 8080 du serveur est relié au port 80 du conteneur", "Le port 80 du serveur est relié au port 8080 du conteneur", "8080 processus maximum"], [1], "Tout ce qui arrive sur le port 8080 du serveur est envoyé au port 80 du conteneur, qui sinon n'est pas visible de l'extérieur."),
  q("dk-14", DOCKER, "Pourquoi le TP n'utilise-t-il pas le port 80 du serveur pour le conteneur ?", ["Le port 80 est interdit par Docker", "Il est déjà pris par le nginx du TP 2", "Le port 80 est réservé à SSH", "Le navigateur ne connaît pas le port 80"], [1], "Le nginx du TP 2 écoute déjà sur le port 80 ; le conteneur utilise 8080, l'image du site 8081."),
  q("dk-15", DOCKER, "Que signifie « alpine » dans nginx:alpine ?", ["Une version très légère de l'image", "Une version payante", "Un nom d'utilisateur", "Le port utilisé"], [0], "alpine désigne une version très légère, basée sur Alpine Linux."),
  q("dk-16", DOCKER, "Que fait docker exec -it web sh ?", ["Supprime le conteneur web", "Ouvre un terminal à l'intérieur du conteneur web qui tourne", "Construit une image web", "Affiche les logs de web"], [1], "docker exec lance une commande dans un conteneur qui tourne ; avec -it et sh, on obtient un terminal à l'intérieur (invite / #)."),
  q("dk-17", DOCKER, "Pourquoi uname -r donne-t-il le même résultat dans le conteneur et sur le serveur ?", ["Parce que le conteneur utilise le noyau du serveur", "Parce que le conteneur est une machine virtuelle", "Parce qu'Alpine et Ubuntu sont identiques", "Par hasard"], [0], "Le conteneur a ses propres fichiers (Alpine Linux) mais pas de noyau à lui : il partage celui du serveur."),
  q("dk-18", DOCKER, "Quel dossier publie le nginx du conteneur nginx:alpine ?", ["/var/www/html", "/usr/share/nginx/html", "/etc/nginx/html", "/home/nginx"], [1], "Dans l'image nginx, le dossier publié est /usr/share/nginx/html (l'équivalent de /var/www/html)."),
  q("dk-19", DOCKER, "Que fait docker logs web ?", ["Affiche les visites du conteneur web, comme access.log", "Supprime les logs", "Redémarre web", "Liste les images"], [0], "docker logs affiche le journal du conteneur, au même format que access.log au TP 2."),
  q("dk-20", DOCKER, "Dans le Dockerfile du TP, quel est le rôle de FROM nginx:alpine ?", ["Copier le site", "Donner l'image de départ (nginx est déjà installé)", "Ouvrir le port 80", "Lancer le conteneur"], [1], "FROM donne l'image de départ : on ne part jamais de rien."),
  q("dk-21", DOCKER, "Quel est le rôle de COPY index.html style.css /usr/share/nginx/html/ ?", ["Copier des fichiers du repo dans l'image", "Copier des fichiers de l'image vers le repo", "Télécharger une image", "Publier sur GitHub"], [0], "COPY met les fichiers du site dans le dossier publié par nginx, à l'intérieur de l'image."),
  q("dk-22", DOCKER, "Que fait réellement EXPOSE 80 dans un Dockerfile ?", ["Il ouvre le port 80 du serveur", "Il documente le port utilisé ; c'est -p qui ouvre vraiment le passage", "Il ferme le port 80", "Il lance nginx"], [1], "EXPOSE est une documentation ; c'est l'option -p de docker run qui relie un port du serveur au conteneur."),
  q("dk-23", DOCKER, "Pourquoi ne faut-il pas écrire COPY . … pour copier tout le repo ?", ["Ce serait trop lent", "Le dossier .git se retrouverait publié sur le site", "Docker l'interdit", "Le Dockerfile serait supprimé"], [1], "Copier tout le repo publierait aussi le dossier caché .git, avec tout l'historique."),
  q("dk-24", DOCKER, "Dans docker build -t site-equipe ., à quoi sert le point final ?", ["À rien, il est facultatif", "Il indique le dossier où Docker trouve le Dockerfile et les fichiers à copier", "Il termine la commande", "Il lance le conteneur"], [1], "Le point désigne le dossier courant ; -t donne un nom (tag) à l'image. Sans le point, docker build demande un argument."),
  q("dk-25", DOCKER, "Le site a changé. Comment mettre à jour le conteneur ?", ["Modifier les fichiers à l'intérieur du conteneur qui tourne", "git pull, reconstruire l'image (docker build), arrêter et supprimer l'ancien conteneur, en relancer un", "Redémarrer le PC", "docker logs site"], [1], "On ne modifie jamais un conteneur qui tourne : on reconstruit l'image et on remplace le conteneur."),
  q("dk-26", DOCKER, "Quelle commande supprime une image ?", ["docker rm", "docker rmi", "docker stop", "docker prune"], [1], "docker rm supprime un conteneur arrêté, docker rmi supprime une image (refusé tant qu'un conteneur l'utilise)."),
  q("dk-27", DOCKER, "Erreur « port is already allocated ». Que faire ?", ["Prendre un autre port (ex. -p 8082:80) ou arrêter l'autre conteneur", "Réinstaller Docker", "Supprimer l'image", "Faire docker login"], [0], "Le port du serveur est déjà pris par un autre conteneur ou logiciel."),
  q("dk-28", DOCKER, "Erreur « Cannot connect to the Docker daemon… Is the docker daemon running? ». Que faire ?", ["sudo service docker start", "docker rm -f web", "chmod +x Dockerfile", "git pull"], [0], "Le moteur Docker est arrêté : on le démarre avec sudo service docker start."),
  q("dk-29", DOCKER, "Erreur « The container name \"/web\" is already in use ». Pourquoi ?", ["Un conteneur porte déjà ce nom, même arrêté", "L'image web n'existe pas", "Le port 80 est pris", "Docker Hub est en panne"], [0], "Il faut supprimer l'ancien conteneur (docker rm -f web) puis relancer."),
];

const intro = (n: number, what: string) => `${n} questions sur ${what}`;

export const LINUX_CMD: Qcm = {
  id: "linux-commandes",
  module: 1,
  title: "Commandes de base Linux",
  short: "Linux · commandes",
  description: intro(COMMANDES.length, "pwd, ls, cd, chemins, mkdir, touch, cp, rm, nano"),
  questions: COMMANDES,
};

export const LINUX_GIT: Qcm = {
  id: "linux-git",
  module: 2,
  title: "Git, GitHub et VS Code",
  short: "Linux · Git",
  description: intro(GIT_VSCODE.length, "l'installation, git config, init, add, commit, branch, remote, push"),
  questions: GIT_VSCODE,
};

export const LINUX_SERVEUR: Qcm = {
  id: "linux-serveur",
  module: 3,
  title: "TP 2 · Serveur Linux",
  short: "Linux · serveur",
  description: intro(SERVEUR.length, "WSL / Multipass, sudo, apt, nginx, IP, /etc/hosts, journaux, script de déploiement"),
  questions: SERVEUR,
};

export const LINUX_DOCKER: Qcm = {
  id: "linux-docker",
  module: 4,
  title: "TP 3 · Docker",
  short: "Linux · Docker",
  description: intro(DOCKER_Q.length, "conteneur, image, docker run / ps / exec / logs, ports, Dockerfile, build"),
  questions: DOCKER_Q,
};

/** Le grand QCM de révision : toutes les questions des 4 documents. */
export const LINUX_COMPLET: Qcm = {
  id: "linux-revision",
  module: null,
  title: "Révision complète Linux & environnement IA",
  short: "Linux · révision complète",
  description: "Toutes les questions des 4 documents du cours : commandes Linux, Git / GitHub / VS Code, serveur Linux (TP 2) et Docker (TP 3).",
  questions: [...COMMANDES, ...GIT_VSCODE, ...SERVEUR, ...DOCKER_Q],
};

export const LINUX_QCM: QcmSet = {
  id: "linux-ia",
  subjectLabel: "Linux & environnement IA",
  matches: isLinuxSubject,
  // QCM du 18 décembre 2026.
  until: "2026-12-18",
  partLabel: "Partie",
  completeAction: "Réviser tout",
  quizzes: [LINUX_COMPLET, LINUX_CMD, LINUX_GIT, LINUX_SERVEUR, LINUX_DOCKER],
};
