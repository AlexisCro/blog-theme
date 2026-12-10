# blog-theme

Squelette Hugo pour un site de photographe : prestations, blog, page d'accueil configurable.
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
2. Partir de `exampleSite/` : copier `hugo.yaml` (retirer `themesDir`), `.pages.yml`, `data/` et `content/` (et des images dans `assets/images/`).
3. Configurer le site dans `data/site.yaml` (titre, description, GoatCounter) et `data/theme.yaml` (couleurs, polices).

## Organisation

| Dossier | Contenu |
|---|---|
| `layouts/` | Gabarits Hugo (`baseof`, `home`, `page`, `section`, `404`) et partials (`_partials/`). |
| `assets/css/` | Feuille de style. Couleurs et polices en variables CSS. |
| `assets/js/` | JavaScript vanilla (carrousel), assemblé par Hugo. |
| `static/fonts/` | Polices hébergées (Inter, Montserrat, Lora, Merriweather, Playfair Display, Source Code Pro), licence OFL. |
| `i18n/` | Textes de l'interface. |
| `exampleSite/` | Site d'exemple qui démontre toutes les fonctionnalités, vérifié par la CI. |

## Configuration lue par le squelette

- `data/site.yaml` : `title`, `description`, `email` (bouton « Me contacter », vide = masqué), `goatcounter` (code de site, vide = désactivé ; chargé seulement en production).
- `data/theme.yaml` : `colors` (`background`, `text`, `primary`, `secondary`, `tertiary`, `success`, `alert`, `warning`, au format `#rrggbb`) et `fonts` (`body`, `headings`). Une valeur invalide retombe sur la valeur par défaut.
- `.pages.yml` : configuration de l'espace administrateur (Pages CMS). Celle de `exampleSite/` sert de référence.

Côté `hugo.yaml` du site : `locale: fr-FR`, `enableRobotsTXT: true`.

## Modules

Un module est une section de premier niveau (`content/<module>/`). Son `_index.md` porte sa configuration :

```yaml
title: Prestations        # nom dans la navbar
weight: 2                 # position dans la navbar
font: ""                  # police du module, vide = police du site
background_color: ""      # #rrggbb, vide = fond du site
text_color: ""            # #rrggbb, vide = texte du site
cascade:
  build:
    render: always        # never = module inactif : aucune page générée
```

Un module apparaît dans la navbar s'il est actif et contient au moins une page publiée (`draft: false`).

### Prestations (`content/prestations/`)

```yaml
title: Portraits
description: Résumé (SEO, partage)
draft: false
photos:                   # 10 maximum, la première sert de couverture
  - image: /images/portrait.jpg
    alt: Description de la photo
prices:
  - name: Séance courte
    kind: fixed           # fixed (« 120 € ») | from (« À partir de 120 € ») | quote (« Sur devis »)
    amount: 120           # en euros ; absent = « Sur devis »
    description: Ce que comprend le tarif
```

- `/prestations/` : cards par ordre alphabétique. Avec une seule prestation publiée, redirection vers elle.
- Page d'une prestation : carrousel, description, tarifs triés, bouton « Me contacter ».

## Images

- Les images vivent dans `assets/images/` du site et sont référencées en `/images/<fichier>` (c'est ce qu'écrit Pages CMS).
- Le squelette génère des variantes WebP (480 à 2400 px), corrige l'orientation EXIF et renseigne `width`/`height`. Les originaux ne sont pas publiés.
- Les images insérées dans un texte riche passent par le même traitement (render hook).
- Une image introuvable fait échouer le build avec un message qui donne le chemin attendu.
- Formats : jpg, png, webp, avif.

## Versions

Le squelette est versionné par tags (`v0.1.0`, `v0.2.0`…). Les sites le consomment à un tag précis et montent de version volontairement.

## Licence

MIT. Les polices sont sous SIL Open Font License 1.1 (`static/fonts/licenses/`).
