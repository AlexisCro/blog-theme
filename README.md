# blog-theme

Squelette Hugo pour un site de photographe : blog, prestations, page d'accueil configurable.
Sans serveur : hébergé sur GitHub Pages, administré avec [Pages CMS](https://pagescms.org).

Le cahier des charges complet est dans [`CDC.md`](CDC.md).

## Prérequis

- [Hugo](https://gohugo.io) **0.170.1** ou plus récent (`brew install hugo`).
- [htmltest](https://github.com/wjdp/htmltest) pour vérifier le HTML (`brew install htmltest`).

Aucune autre dépendance : ni Node, ni Ruby, ni Go.

## Lancer le site d'exemple

Le dépôt doit être cloné dans un dossier nommé `blog-theme` (le site d'exemple le trouve via `themesDir: ../..`).

```sh
git clone git@github.com:AlexisCro/blog-theme.git
cd blog-theme/exampleSite
hugo server
```

Le site est servi sur http://localhost:1313.

Vérification complète, comme la CI :

```sh
hugo --source exampleSite --gc --minify --panicOnWarning
htmltest -c .htmltest.yml
```

## Utiliser le squelette pour son propre site

1. Créer un dépôt de site et y ajouter le squelette en sous-module, figé sur un tag :
   ```sh
   git submodule add https://github.com/AlexisCro/blog-theme.git themes/blog-theme
   git -C themes/blog-theme checkout v0.1.0
   ```
2. Partir de `exampleSite/` : copier `hugo.yaml` (retirer `themesDir`), `data/` et `content/`.
3. Configurer le site dans `data/site.yaml` (titre, description, GoatCounter) et `data/theme.yaml` (couleurs, polices).

## Organisation

| Dossier | Contenu |
|---|---|
| `layouts/` | Gabarits Hugo (`baseof`, `home`, `page`, `section`, `404`) et partials (`_partials/`). |
| `assets/css/` | Feuille de style. Couleurs et polices en variables CSS. |
| `static/fonts/` | Polices hébergées (Inter, Montserrat, Lora, Merriweather, Playfair Display, Source Code Pro), licence OFL. |
| `i18n/` | Textes de l'interface. |
| `exampleSite/` | Site d'exemple qui démontre toutes les fonctionnalités, vérifié par la CI. |

## Configuration lue par le squelette

- `data/site.yaml` : `title`, `description`, `goatcounter` (code de site, vide = désactivé ; chargé seulement en production).
- `data/theme.yaml` : `colors` (`background`, `text`, `primary`, `secondary`, `tertiary`, `success`, `alert`, `warning`, au format `#rrggbb`) et `fonts` (`body`, `headings`). Une valeur invalide retombe sur la valeur par défaut.
- Modules : toute section dont le `_index.md` porte `active: true` apparaît dans la navbar, triée par `weight`.

Côté `hugo.yaml` du site : `locale: fr-FR`, `enableRobotsTXT: true`.

## Versions

Le squelette est versionné par tags (`v0.1.0`, `v0.2.0`…). Les sites le consomment à un tag précis et montent de version volontairement.

## Licence

MIT. Les polices sont sous SIL Open Font License 1.1 (`static/fonts/licenses/`).
