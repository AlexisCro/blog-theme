---
name: brique
description: Construit une brique de la feuille de route du cahier des charges (CDC.md) du projet. À utiliser quand l'utilisateur demande de construire, implémenter ou lancer une brique du CDC (ex. « /brique 2 », « construis la seconde brique », « brique blog »).
argument-hint: "<numéro ou nom de la brique, ex. 1, seconde, blog>"
---

# Construire une brique du CDC

Brique demandée : **$ARGUMENTS**

Le fichier `CDC.md` à la racine du dépôt `blog-theme` est la **source de vérité**. Il décrit le produit, l'architecture, la stack, le vocabulaire produit et, dans la section « Feuille de route », les briques à construire une par une. Le CDC évolue entre chaque brique : relis-le toujours en entier au début, ne te fie jamais à une version lue précédemment.

## 0. Les deux dépôts

Le projet est réparti sur deux dépôts publics, clonés côte à côte :

| Dépôt | Chemin local | Rôle |
|---|---|---|
| `blog-theme` | `~/code/blog-theme` | Le **squelette** : gabarits Hugo, CSS, JS, polices, `exampleSite/`, CDC et ce skill. |
| `site` | `~/code/site` | Le **site** : contenu, données, images, `.pages.yml`, déploiement GitHub Pages. Intègre le squelette en sous-module dans `themes/blog-theme`. |

Pour chaque fichier que tu crées, demande-toi dans quel dépôt il va :

- **Squelette** : tout ce qui est du code ou du rendu (`layouts/`, `assets/css/`, `assets/js/`, `static/fonts/`, `i18n/`), réutilisable par n'importe qui.
- **Site** : tout ce qui est propre à une personne (`content/`, `data/`, `assets/images/`, `hugo.yaml`, `.pages.yml`, workflow de déploiement).
- **`exampleSite/`** du squelette : un site d'exemple complet qui démontre **toutes** les fonctionnalités du squelette, avec du contenu factice et un `.pages.yml` de référence. Toute fonctionnalité ajoutée au squelette doit y être illustrée, pour que la CI du squelette la vérifie.

## 1. Lire le CDC et identifier la brique

1. Lis `~/code/blog-theme/CDC.md` en entier.
2. Retrouve la brique demandée dans la section « Feuille de route ». L'argument peut être un numéro (`1`, `2`…), un ordinal (`première`, `seconde`…) ou un mot-clé (`blog`, `contact`…).
3. Si aucun argument n'est fourni, ou s'il ne correspond à aucune brique (ou à plusieurs), liste les briques et demande laquelle construire avec `AskUserQuestion`.

## 2. Rassembler le contexte

1. Extrais le **Résultat attendu** de la brique : c'est la liste des critères d'acceptation.
2. Rassemble toutes les sections du CDC auxquelles la brique se rattache, même implicitement : « Principes directeurs », « Technologies utilisées », « Architecture », « Dénomination produit », « Espace administrateur », la description du module concerné, « Configuration UI/UX », « Points ouverts ».
3. Respecte le vocabulaire de la section « Dénomination produit » (squelette, site, espace vitrine, espace administrateur, administrateur, clients, module) dans le code, les noms de fichiers et tes échanges.
4. Inspecte l'état des **deux** dépôts (`git status`, branche courante, arborescence, `hugo.yaml`, `.pages.yml`, workflows, tag du sous-module) pour savoir ce qui existe déjà.
5. Vérifie que les briques précédentes sont en place. Si un prérequis manque, signale-le et demande s'il faut le construire d'abord ou continuer quand même.
6. Vérifie la version de Hugo installée (`hugo version`) : elle doit être l'édition *extended* et correspondre à celle figée dans les workflows. Sinon, signale l'écart avant de coder.

## 3. Lever les ambiguïtés AVANT de coder

C'est l'étape la plus importante. **Si quelque chose est ambigu, ne devine pas : pose la question à l'utilisateur.**

Relève :

- **Les sections vides ou incomplètes** dont la brique dépend (ex. couleurs non renseignées, module « À définir »).
- **Les contradictions** entre deux parties du CDC, ou entre le CDC et le code existant.
- **Les choix fonctionnels non spécifiés** : comportement attendu, textes affichés, cas limites, comportement en cas d'erreur.
- **Les choix techniques structurants non tranchés** : service externe à choisir, structure des données, champs du CMS, mécanisme Hugo à retenir.
- **Les formulations vagues** (« pressenti », « à préciser », « piste », « ou ») qui touchent la brique.
- **Les actions qui demandent des droits ou des comptes que tu n'as pas** : réglages GitHub Pages, DNS, création de compte sur un service externe, droits admin sur un dépôt. Prépare tout ce qui peut l'être et donne à l'utilisateur des étapes précises pour le reste.

Puis :

1. Pose les questions avec `AskUserQuestion`, regroupées (jusqu'à 4 par appel). Pour chaque question, propose 2 à 4 options concrètes, mets ton option recommandée en premier avec « (Recommandé) » et explique brièvement les conséquences.
2. Ne pose pas de question pour ce qui a une réponse conventionnelle évidente (convention Hugo, version stable actuelle d'une action GitHub…) : applique la convention et mentionne-la dans le récapitulatif.
3. Si une nouvelle ambiguïté apparaît **pendant** l'implémentation, arrête-toi et pose la question.

## 4. Présenter le plan

Avant d'écrire du code, présente en quelques lignes :

- les critères d'acceptation retenus (Résultat attendu + réponses de l'utilisateur) ;
- les fichiers prévus, **dépôt par dépôt** ;
- les décisions prises suite aux questions.

Puis passe à l'implémentation.

## 5. Implémenter

### Stack
- **Hugo extended** uniquement comme outil de build. Gabarits en Go template, contenu en Markdown, données en YAML.
- **HTML, CSS et JavaScript natifs**. CSS avec variables issues de `data/theme.yaml`. JavaScript vanilla en modules ES, assemblé par `js.Build` de Hugo. Pas de framework CSS ni JS.
- **Aucune dépendance de paquets** : pas de `package.json`, `node_modules`, `Gemfile`, `go.mod`. Pas de CDN externe. Polices hébergées dans le squelette.
- N'ajoute aucune techno ni service hors CDC sans le demander.

### Règles produit
- **Modules** : chaque module reste indépendant. L'activer ou le désactiver n'a aucun effet de bord sur un autre module. Un module désactivé ne génère aucune page.
- **Configurable depuis le CMS** : tout réglage visible par les clients (textes, couleurs, polices, activation) doit être éditable dans Pages CMS, donc décrit dans `.pages.yml`. Pas de valeur en dur dans les gabarits quand elle relève du contenu.
- **Textes de l'interface** dans `i18n/fr.yaml` du squelette, pas en dur dans les gabarits.
- **Accessibilité** : `alt` sur toutes les images, navigation au clavier pour tout composant interactif, contrastes suffisants.
- **Images** : passer par le traitement d'images Hugo (`srcset` WebP), jamais d'image source servie telle quelle.
- Limite-toi au périmètre de la brique. Si quelque chose d'une brique future semble utile, propose-le au lieu de l'implémenter.

### Secrets
- Le projet n'a **aucun secret** : seules des clés publiques par conception (Web3Forms, GoatCounter) vont dans `data/site.yaml`.
- Si un service exige une clé privée, elle va dans les secrets GitHub Actions. Jamais de `.env`, de token ni de clé privée commité.

### Commiter étape par étape
- Une branche par brique **dans chaque dépôt touché** (ex. `feature/brique-3-blog`). Si un dépôt est vide, le premier commit d'initialisation va sur `main`, puis crée la branche.
- Un commit = une étape cohérente et relisible seule (structure, layout, CSS, données d'exemple, workflow…). Chaque commit laisse le dépôt dans un état qui construit.
- Messages de commit en français : une première ligne courte, puis si besoin un corps qui explique pourquoi.
- Avant chaque commit : `git status`, `git diff --cached`. Ni secret, ni `public/`, ni `resources/_gen/`, ni `.hugo_build.lock`, ni original photo lourd.
- **Ordre entre dépôts** : le site consomme le squelette via un tag. Quand une brique modifie les deux, le squelette est terminé et taggé d'abord, puis le sous-module du site est déplacé sur ce tag. Ne crée et ne pousse un tag qu'avec l'accord de l'utilisateur.
- Ne pousse pas et n'ouvre pas de pull request sans que l'utilisateur le demande.

## 6. Vérifier

1. **Squelette** : depuis `exampleSite/`, `hugo --gc --minify --panicOnWarning --themesDir ../.. --theme blog-theme` (ou la commande exacte du workflow). Zéro avertissement.
2. **Site** : depuis `~/code/site`, `hugo --gc --minify --panicOnWarning`. Zéro avertissement.
3. **htmltest** sur chaque `public/` généré. Corrige ce qui remonte.
4. Vérifie chaque critère du « Résultat attendu » concrètement :
   - lance `hugo server` et interroge les pages concernées (`curl -s`), ou inspecte les fichiers de `public/` ;
   - pour un module : vérifie qu'il génère bien ses pages quand il est actif, **et qu'il n'en génère aucune** quand il est désactivé, sans effet sur les autres modules ;
   - pour un réglage du CMS : modifie la valeur dans `data/` ou dans l'en-tête du contenu, reconstruis et vérifie le rendu ;
   - pour du JavaScript : vérifie le comportement dans le navigateur si les outils le permettent, sinon dis-le.
5. **Reproduis la CI en local**, comme un runner neuf :
   - lis les workflows `.github/workflows/*.yml` des dépôts touchés et exécute chaque étape avec les mêmes commandes, options et variables d'environnement ;
   - pars d'un état propre : supprime `public/` et `resources/_gen/` avant le build ;
   - vérifie que tous les fichiers nécessaires sont commités (`git status` propre une fois la brique terminée) et que le sous-module pointe sur le bon commit.
6. Si un critère ou une étape de CI n'est pas atteint ou n'a pas pu être vérifié (ex. déploiement Pages, DNS), dis-le clairement, avec la sortie de la commande.

## 7. Récapituler

Termine par :

- la liste des critères du « Résultat attendu » avec leur statut (atteint / non atteint / non vérifié) ;
- le résultat de la CI reproduite en local, dépôt par dépôt ;
- la liste des commits créés dans chaque dépôt (`git log --oneline main..HEAD`) ;
- les décisions prises (réponses de l'utilisateur et conventions appliquées) ;
- les **actions à faire par l'utilisateur** (réglages GitHub, DNS, comptes de services), étape par étape ;
- les commandes utiles pour tester (`hugo server`…) ;
- les points restés ouverts pour les briques suivantes.

Propose ensuite de reporter les décisions dans une sous-section « **Décisions prises** (brique réalisée) » de la brique dans `CDC.md`, pour que le CDC reste à jour. Ne modifie pas `CDC.md` sans son accord ; si l'utilisateur accepte, fais-le dans un commit séparé. Propose enfin de pousser les branches, d'ouvrir les pull requests et, si besoin, de créer le tag du squelette.
