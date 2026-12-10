# My Blog

## Description rapide
Ce markdown cadre un projet entièrement vibe codé avec Claude.

Le but est de construire un **squelette entièrement configurable** de site type portfolio ou blog photographique, **sans serveur à maintenir** : un site statique hébergé sur GitHub Pages, administré par un CMS basé sur git.

Ce document décrit l'architecture, le vocabulaire produit, les modules et la feuille de route en briques.

> Une première version en Ruby on Rails a été abandonnée (code conservé dans le dépôt privé `my-blog`). Raison : trop de frameworks, de dépendances et d'infrastructure à maintenir pour un site vitrine.

## Contexte
Je suis développeur de base et également photographe et voyageur à mes heures perdues.
Je souhaite une plateforme qui me permette de partager mes passions mais aussi, à terme, de vendre certaines de mes œuvres photographiques.

Je ne veux plus dépendre de plateformes tierces qui multiplient mes outils : je veux mon propre site, que je peux mettre à jour **sans toucher au code**. Je ne serai peut-être pas le seul à le mettre à jour : ma compagne pourrait également.

Enfin, un squelette totalement configurable permettrait de fournir le même système à d'autres personnes intéressées.

## Principes directeurs
- **Pas de serveur à héberger** : tout ce qui est dynamique (formulaire de contact, paiement, mesure d'audience) passe par des services externes.
- **Le moins de dépendances possible** : pas de `node_modules`, pas de gem, pas de base de données. Un seul outil de build (Hugo) dont la version est figée.
- **Le contenu vit dans git** : chaque modification faite dans l'espace administrateur est un commit. L'historique sert de sauvegarde.
- **Tout est public** : le site publié et ses sources sont publics. Rien de confidentiel ne doit être commité (pas d'originaux, pas de secret).
- **Squelette réutilisable** : le code du site est séparé du contenu, pour que d'autres puissent réutiliser le squelette avec leur propre contenu.

## Technologies utilisées
### Stack
- **Hugo** (édition *extended*, version figée dans la CI) : générateur de site statique. Gabarits HTML en syntaxe Go template, contenu en Markdown, configuration et données en YAML/JSON. Traitement d'images intégré (redimensionnement, WebP).
- **HTML, CSS et JavaScript natifs** : CSS avec variables (custom properties), JavaScript vanilla en modules ES, assemblé et minifié par Hugo (`js.Build`, `resources.Minify`). Pas de framework CSS ni JS.
- **Polices** hébergées dans le squelette (fichiers `woff2`), sans appel à Google Fonts (RGPD).

### Hébergement et services
- **GitHub Pages** : hébergement du site, déployé par GitHub Actions.
- **Nom de domaine personnalisé** pointé vers GitHub Pages, HTTPS fourni par GitHub.
- **Pages CMS** (app.pagescms.org) : espace administrateur, branché sur le dépôt de contenu.
- **Web3Forms** (ou Formspree) : réception du formulaire de contact par email.
- **GoatCounter** : mesure d'audience sans cookie (pas de bandeau de consentement).
- **Stripe Payment Links** : vente de tirages (brique ultérieure).

### Qualité
- Build Hugo strict en CI (`--panicOnWarning`) : un avertissement fait échouer le build.
- **htmltest** sur le site généré : liens cassés, images manquantes, `alt` absents.
- Dependabot uniquement pour les GitHub Actions et le sous-module du squelette.

## Architecture
### Deux dépôts publics
| Dépôt | Rôle | Contenu |
|---|---|---|
| `blog-theme` | Le **squelette** | Gabarits Hugo (`layouts/`), CSS, JS, polices, gabarit de configuration Pages CMS, site d'exemple (`exampleSite/`), ce CDC et le skill `/brique` (`.claude/skills/`). Versionné par tags (`v1.0.0`, `v1.1.0`…). |
| `site` | Le **site** | Contenu (`content/`), données de configuration (`data/`), images (`assets/images/`), configuration Hugo (`hugo.yaml`), configuration Pages CMS (`.pages.yml`), workflow de déploiement. |

- Le site intègre le squelette comme **sous-module git** dans `themes/blog-theme`, figé sur un tag. Mettre à jour le squelette est un choix volontaire (PR Dependabot ou montée de version manuelle).
- Le site possède seul le déploiement : pas de token entre dépôts, pas de déclenchement croisé.
- Une autre personne qui veut le même site crée son propre dépôt de site à partir de `exampleSite/` et pointe le sous-module vers le squelette.

### Flux de publication
1. L'administrateur modifie le contenu dans Pages CMS.
2. Pages CMS crée un commit sur la branche `main` du dépôt `site`.
3. Le workflow GitHub Actions construit le site avec Hugo et le déploie sur GitHub Pages.
4. Le site est à jour en 1 à 2 minutes.

### Organisation du dépôt de site
```
site/
├── .github/workflows/deploy.yml   # build Hugo + htmltest + déploiement Pages
├── .pages.yml                     # configuration de l'espace administrateur
├── hugo.yaml                      # configuration Hugo (langue, URL, thème)
├── data/
│   ├── site.yaml                  # identité du site, réseaux, clés publiques des services
│   ├── theme.yaml                 # couleurs et polices du site
│   └── home.yaml                  # configuration de la page d'accueil
├── content/
│   ├── blog/_index.md             # configuration du module Blog
│   ├── blog/*.md                  # articles
│   ├── prestations/_index.md      # configuration du module Prestations
│   └── prestations/*.md           # prestations
├── assets/images/                 # toutes les images envoyées depuis le CMS
└── themes/blog-theme/             # sous-module : le squelette
```

### Images
- Toutes les images envoyées par le CMS vont dans `assets/images/`. Le contenu les référence en `/images/<fichier>`.
- Hugo génère pour chaque image plusieurs tailles en WebP (`srcset`) au build. Les images insérées dans le corps d'un article passent par un *render hook* d'image pour bénéficier du même traitement.
- **Règle d'usage** : on n'envoie que des exports web (environ 2500 px sur le grand côté, moins de 1 Mo). Jamais les originaux.
- Formats acceptés : png, jpeg, webp, avif.
- Limites GitHub : dépôt recommandé sous 1 Go, site publié limité à 1 Go. Au-delà, les images migreront vers un stockage objet (bucket Scaleway) sans changer le reste de l'architecture.

### Secrets
Il n'y a **aucun secret** dans ce projet :
- les clés de Web3Forms et GoatCounter sont publiques par conception (elles figurent dans le HTML) ;
- l'accès à l'espace administrateur passe par Pages CMS et GitHub ;
- le déploiement utilise le `GITHUB_TOKEN` fourni automatiquement par GitHub Actions.

Si un service futur exige une clé privée, elle va dans les *secrets* GitHub Actions, jamais dans un fichier commité.

## Dénomination produit
- **squelette** : le dépôt `blog-theme`, réutilisable par d'autres.
- **site** : le dépôt `site`, qui contient le contenu d'une personne et déploie son espace vitrine.
- **espace vitrine** : le site public, accessible sans authentification.
- **espace administrateur** : l'interface Pages CMS branchée sur le dépôt de site.
- **administrateur** : une personne ayant accès à l'espace administrateur (moi, ma compagne).
- **clients** : visiteurs de l'espace vitrine.
- **module** : une fonctionnalité qui ajoute un ensemble de pages à l'espace vitrine et qu'on peut activer ou désactiver. Chaque module est indépendant : l'activer ou le désactiver n'a aucun effet de bord sur un autre module.

## Espace administrateur
### Fonctionnement de Pages CMS
- Pages CMS est une application web (hébergée gratuitement sur app.pagescms.org, open source, auto-hébergeable) qui lit et écrit les fichiers d'un dépôt GitHub via l'API GitHub.
- Le fichier `.pages.yml` à la racine du dépôt de site décrit ce qui est éditable :
  - `media` : le dossier des images (`assets/images`) et le chemin écrit dans le contenu (`/images`) ;
  - `content` : des **collections** (un dossier de fichiers, ex. les articles) et des **fichiers** uniques (ex. `data/theme.yaml`), avec pour chacun la liste des champs et leur type (texte, texte riche, image, date, booléen, nombre, liste déroulante, liste d'objets…).
- Pages CMS génère les formulaires à partir de cette description. Chaque enregistrement est un commit.
- Le squelette fournit un `.pages.yml` de référence dans `exampleSite/`, aligné sur les champs attendus par ses gabarits.

### Accès
- Je me connecte avec mon compte GitHub.
- Ma compagne est invitée comme collaboratrice par email depuis Pages CMS (Collaborators). Elle se connecte avec cette adresse, sans compte GitHub.

### Ce qui remplace l'ancien dashboard
- La liste des modules et leur configuration : un groupe par module dans le CMS, avec une entrée « Réglages du module » (`_index.md`) et la collection de ses contenus.
- Le design : une entrée « Apparence » (`data/theme.yaml`).
- Le suivi des visites : le tableau de bord GoatCounter (lien depuis le README du site).

## Modules
### Configuration commune
Chaque module a un fichier `content/<module>/_index.md` dont l'en-tête porte sa configuration :
```yaml
title: Blog              # nom affiché dans la navbar
weight: 1                # ordre dans la navbar
font: lora               # optionnel, sinon police du site
background_color: "#ffffff"
text_color: "#333333"
cascade:
  build:
    render: always       # module actif ; « never » pour le désactiver
```
Le corps du fichier sert d'introduction à la page d'index du module.
- Couleurs au format `#rrggbb` (sélecteur de couleur du CMS).
- Polices disponibles (hébergées par le squelette) : Inter, Montserrat, Lora, Merriweather, Playfair Display, Source Code Pro.
- Police et couleurs du module sont validées comme celles du thème ; une valeur vide ou invalide retombe sur celle du site. Elles s'appliquent aux pages du module, pas à l'accueil ni à la 404.
- **Module désactivé** (`cascade.build.render: never`, champ « État du module » du CMS) : Hugo ne génère aucune page de la section ni de ses contenus (les URL répondent par la page 404 de GitHub Pages), et elles sont absentes du sitemap. Son contenu reste éditable dans le CMS pour préparer une ouverture.
- **Navbar** : un module y figure s'il est actif **et** qu'il a au moins un contenu publié, trié par `weight`. Le lien pointe vers l'index du module.

### Statut du contenu
- Chaque article ou prestation a un champ `draft` (« Brouillon ») : Hugo n'inclut pas les brouillons au build.
- Le slug vient du nom de fichier, fixé par le CMS à la création à partir du titre. Il ne change plus ensuite, pour ne pas casser les liens partagés.
- Le statut « archivé » de la version Rails est abandonné : on repasse un contenu en brouillon pour le retirer.

### Blog
Module de base, activé par défaut. Section Hugo `blog`.

#### Champs d'un article
```yaml
title: "Trois semaines en Islande"   # obligatoire
date: 2026-12-09                     # date de publication
draft: false
keywords: [islande, paysage]         # SEO + filtre
cover: /images/islande-01.jpg        # optionnel, sinon première image du contenu
# corps : texte riche, images uniquement (pas de PDF ni de document)
```

#### Espace vitrine
- **Index** (`/blog/`) : cards en colonnes, 9 articles par page (pagination Hugo). Chaque card a la photo de couverture en fond et le titre dans un bandeau en glassmorphism. Toute la card est un lien.
- **Filtre** : un champ filtre par titre et par mots-clés, insensible à la casse et aux accents. Il s'appuie sur un index JSON généré par Hugo (`/blog/index.json`) et remplace la grille par les résultats, en JavaScript.
- **Show** (`/blog/<slug>/`) : titre centré, texte justifié, images centrées.
- Balises SEO : `description`, `keywords`, Open Graph (image de couverture).

#### Espace administrateur
- Collection « Blog » : liste des articles (titre, date, brouillon), création, modification, suppression.
- Formulaire : titre, date, brouillon, mots-clés (liste), couverture, contenu en texte riche.

### Prestations
Présente les prestations photographiques, avec tarifs et photos d'exemple. Désactivé par défaut. Section Hugo `prestations`.

#### Champs d'une prestation
```yaml
title: "Portraits"
draft: false
description: "Séances en lumière naturelle"   # SEO, optionnel
photos:                  # 10 maximum, dans l'ordre de saisie
  - image: /images/portrait-01.jpg
    alt: "Portrait en lumière naturelle"
prices:                  # affichés du moins cher au plus cher, « sur devis » en dernier
  - name: "Séance courte"
    kind: fixed          # fixed (prix fixe) | from (« à partir de ») | quote (« sur devis »)
    amount: 120          # en euros, >= 0, décimales acceptées ; absent = sur devis
    description: "30 minutes, 10 photos retouchées"
# corps : description en texte riche
```

#### Espace vitrine
- **Navbar** : un lien simple « Prestations » vers l'index, selon la règle commune des modules.
- **Index** (`/prestations/`) : titre, introduction (corps du `_index.md`), puis une card par prestation, par ordre alphabétique : première photo recadrée en 4:5, titre et prix d'appel dans un bandeau en glassmorphism. Prix d'appel : le montant si un seul prix fixe, sinon « À partir de » le plus petit montant, sinon « Sur devis ». Avec **une seule** prestation publiée, l'index redirige vers elle (meta refresh, `noindex`, canonique vers la cible).
- **Show** (`/prestations/<slug>/`) : titre, carrousel des photos, description, tarifs, puis un bouton « Me contacter » (`mailto:` vers l'email de `data/site.yaml`, sujet prérempli avec le nom de la prestation ; masqué si l'email est vide).
- **Tarifs** : prix fixes et « à partir de » par montant croissant, puis « sur devis ». Format français (« 120 € », « 250,50 € », « 1 500 € »). Un montant absent ou négatif est traité comme « sur devis » plutôt que de faire échouer le build.
- **Carrousel** : chaque photo (paysage ou portrait) est centrée entière, sans recadrage, dans un cadre de hauteur commune à fond transparent ; les coins arrondis sont portés par la photo. Sur mobile, cadre carré. Boutons précédent/suivant, compteur, flèches du clavier, respect de `prefers-reduced-motion`. Pas de visionneuse plein écran.

#### Espace administrateur
- Groupe « Prestations » : « Réglages du module » (état, titre, ordre, police, couleurs, introduction) et « Liste des prestations ».
- Formulaire : titre, brouillon (coché par défaut à la création), description SEO, photos (image + texte alternatif), tarifs (nom, type, montant, description), description en texte riche.

### Galeries
À définir.

### Boutique (vente de tirages)
À définir. Piste : un lien de paiement Stripe par tirage, stocké avec la photo dans le CMS. Pas de panier ni de serveur.

## Configuration UI/UX
Le site est configurable presque entièrement depuis l'entrée « Apparence » du CMS (`data/theme.yaml`) :
- la police du site et celle des titres ;
- 6 couleurs : 3 couleurs de thème (primary, secondary, tertiary), 1 de succès, 1 d'alerte, 1 pour attirer l'attention (warning).

Le squelette injecte ces valeurs en variables CSS dans le `<head>` de chaque page. Les composants n'utilisent que ces variables.

### Les couleurs de base
Primary :

Secondary :

Tertiary :

Success :

Alert :

Warning :

## Feuille de route
### Première brique
Initialisation des deux dépôts et déploiement d'un premier espace vitrine.

**Résultat attendu** :
- Dépôt `blog-theme` : squelette Hugo avec un layout de base (`<head>`, navbar construite à partir des modules actifs, footer), les polices, les variables CSS issues de `data/theme.yaml`, une page 404, et un `exampleSite/` qui se construit.
- Dépôt `site` : site Hugo qui intègre le squelette en sous-module figé sur un tag, avec une page d'accueil provisoire.
- Workflow GitHub Actions du site : build Hugo strict, htmltest, déploiement sur GitHub Pages. La version de Hugo est figée dans le workflow.
- Workflow GitHub Actions du squelette : build strict de `exampleSite/` sur chaque PR.
- Dependabot configuré (GitHub Actions, sous-module).
- Site servi sur `https://alexiscro.github.io/site/` : toutes les URL passent par `relURL`/`absURL` pour fonctionner sous ce sous-chemin comme sur un futur domaine.
- Le nom de domaine est branché plus tard (pas encore acheté) : procédure documentée dans le README du site.
- `sitemap.xml` et `robots.txt` générés.
- GoatCounter intégré, code de site lu depuis `data/site.yaml`.
- README de chaque dépôt : lancer en local (`brew install hugo`, `hugo server`), publier, mettre à jour le squelette.

**Décisions prises** (brique réalisée, squelette `v0.1.0`) :
- Dépôt du site : nouveau dépôt public `AlexisCro/site`. Le dépôt `my-blog` reste privé comme archive de la version Rails.
- Hugo figé en **0.170.1** (édition extended en CI). Depuis Hugo 0.156 et 0.158 : `locale` remplace `languageCode`, `hugo.Data` remplace `site.Data`. Gabarits dans la nouvelle arborescence (`layouts/_partials/`…), Hugo 0.146 minimum.
- Couleurs : 8 variables au lieu de 6, avec `background` (fond du site) et `text` (texte courant) en plus. Valeurs provisoires neutres : fond `#faf8f5`, texte `#2b2b2b`, primary `#1f3a4d`, secondary `#8c6e54`, tertiary `#d9cfc1`, success `#2e7d4f`, alert `#b3261e`, warning `#9a6416`. Polices par défaut : Inter (texte) et Playfair Display (titres).
- Chaque valeur de `data/theme.yaml` est validée (`#rrggbb`, police connue) ; une valeur invalide retombe sur la valeur par défaut. Les valeurs par défaut vivent dans le partial `head/theme-vars.html`.
- Polices : variables, sous-ensemble latin, normal et italique, issues de Fontsource, licences OFL dans `static/fonts/licenses/`.
- Titre et description du site lus depuis `data/site.yaml`, avec repli sur `title` de `hugo.yaml`.
- Navbar : une section est un module affiché si son `_index.md` porte `active: true`, triée par `weight`. Le lien du module courant porte `aria-current` (`page` sur la section, `true` sur ses pages). Un module inactif génère encore ses pages : la non-génération est l'objet de la brique 3.
- Page 404 : titre traduit, `noindex`, pas d'URL canonique.
- GoatCounter : script officiel (`gc.zgo.at`), chargé seulement en production et si le code respecte `^[a-z0-9-]+$`.
- htmltest : le site publié vivant sous `/site/`, la CI construit une seconde fois avec `--baseURL /` dans `public-check/` pour la vérification. Liens externes non vérifiés.
- Déploiement : build et htmltest sur chaque push et PR, déploiement seulement depuis `main` (`actions/upload-pages-artifact` + `actions/deploy-pages`).
- Dependabot du site : suit la branche `main` du squelette, pas ses tags. Pour monter à un tag précis, procédure manuelle dans le README du site.
- Fusion des PR du squelette en merge commit (pas de squash), pour que le commit pointé par le sous-module reste dans `main`.
- Licence MIT pour le squelette.
- Titre provisoire du site : « Mon site photo ».


### Seconde brique
Espace administrateur avec Pages CMS.

**Résultat attendu** :
- `.pages.yml` dans le site : médias (`assets/images`, formats png/jpeg/webp/avif), entrées « Réglages du site » (`data/site.yaml`) et « Apparence » (`data/theme.yaml`).
- Une modification dans le CMS déclenche le déploiement, visible sur le site en moins de 2 minutes.
- Accès de ma compagne mis en place et testé.
- `.pages.yml` de référence copié dans `exampleSite/` du squelette.
- Vérifier le format produit par le champ texte riche (Markdown ou HTML) et configurer Hugo en conséquence.

**Avancement** : l'essentiel est fait avec la brique 4 (médias, réglages du site, apparence, `.pages.yml` de référence, texte riche en Markdown, déploiement à l'enregistrement vérifié). Reste à tester l'accès de ma compagne.

### Troisième brique
Module Blog, selon la description de la section Modules.

**Résultat attendu** :
- Configuration du Blog dans le CMS, sur le modèle du groupe « Prestations » (le mécanisme commun des modules est fait à la brique 4).
- Collection « Blog » dans le CMS.
- Index paginé, filtre JavaScript, show, render hook d'images, balises SEO.

### Quatrième brique
Module Prestations, selon la description de la section Modules.

**Résultat attendu** :
- Collection « Prestations » dans le CMS (photos et tarifs en listes d'objets).
- Navbar (lien simple ou menu déroulant), redirection de `/prestations/`, show avec carrousel et tarifs.
- Carrousel et menu déroulant en JavaScript vanilla, accessibles au clavier (flèches, Échap).

**Décisions prises** (brique réalisée avant les briques 2 et 3, squelette `v0.2.0`, ajustement `v0.2.1`) :
- Périmètre élargi : mécanisme commun des modules, chaîne de traitement des images et configuration Pages CMS, réutilisés par les modules suivants.
- Activation par `cascade.build.render` dans `_index.md`, vérifiée : module inactif = aucune page, aucune entrée de sitemap, absent de la navbar. Remplace le champ `active` de la brique 1.
- Navbar : lien simple vers l'index plutôt qu'un menu déroulant ; index de cards plutôt qu'une redirection systématique (redirection seulement avec une prestation unique).
- Tarifs de trois types (fixe, « à partir de », « sur devis ») ; les montants décimaux saisis dans Pages CMS sont acceptés et bien affichés (testé).
- Contact par bouton `mailto:` en attendant le formulaire de la brique 6 ; `email` ajouté à `data/site.yaml`.
- Images : partial `image.html` (orientation EXIF corrigée, variantes WebP 480 à 2400 px plafonnées à la taille d'origine, `width`/`height`, recadrage optionnel), render hook pour les images du contenu, image Open Graph en JPEG 1200 px. Une image référencée mais absente fait échouer le build avec un message explicite.
- Pages CMS : un groupe par module ; à l'enregistrement le CMS n'écrit que les clés déclarées dans `.pages.yml`, donc toute nouvelle clé de front matter doit y être déclarée ; les nouvelles prestations sont en brouillon par défaut ; limite de 3 Mo par fichier envoyé.
- Accessibilité : la photo des cards a un `alt` vide (le titre de la card suffit), d'où `IgnoreAltEmpty` dans htmltest.
- Site réel : le module est livré inactif et vide, à remplir depuis le CMS. Ses photos vont dans `site/assets/images/` ; seules les photos de démonstration de l'`exampleSite` vivent dans le squelette.
- Carrousel (`v0.2.1`) : fond du cadre transparent pour se fondre dans le fond de page.

### Cinquième brique
Page d'accueil de l'espace vitrine, configurable depuis le CMS (`data/home.yaml`).

**Résultat attendu** (à préciser au lancement de la brique) :
- En-tête avec une photo plein écran, un titre et un sous-titre, qui se fond progressivement dans la couleur de fond configurée.
- Sections mettant en avant les modules actifs (derniers articles, prestations).

### Sixième brique
Formulaire de contact.

**Résultat attendu** :
- Page ou section contact avec formulaire (nom, email, message) envoyé à Web3Forms. Clé d'accès lue depuis `data/site.yaml`.
- Anti-spam : champ piège (honeypot) et captcha proposé par le service.
- Messages de succès et d'erreur aux couleurs du thème, sans recharger la page.

### Septième brique
Module Galeries. À définir.

### Huitième brique
Vente de tirages. À définir.

## Points ouverts
- Nom de domaine.
- Volume de photos attendu à terme (seuil de migration vers un stockage objet).
- Les couleurs de base définitives (valeurs provisoires en place).
