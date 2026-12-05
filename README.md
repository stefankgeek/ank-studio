# ANK Studio — Studio Agnes Intégral

Un studio de création vidéo par intelligence artificielle **dans une seule page web** : journaux télévisés, films et séries, photos transformées dans des centaines de styles, photos animées en vidéo, mangas et BD, avec un catalogue de **1300 idées prêtes à lancer**.

Tout fonctionne avec l'API gratuite **[Agnes AI](https://platform.agnes-ai.com)** (texte, image, vidéo). Aucune installation : on ouvre `index.html` dans Chrome, on colle ses clés API, et c'est parti.

> **Version** 1.0 — décembre 2026 · Basé sur les codes de **Laurent vo anh** (voir [Crédits](#crédits)).

---

## Sommaire

1. [Démarrage en 2 minutes](#démarrage-en-2-minutes)
2. [Les 8 onglets du studio](#les-8-onglets-du-studio)
3. [Le catalogue des 1300 idées](#le-catalogue-des-1300-idées)
4. [Comment se déroule une production](#comment-se-déroule-une-production)
5. [Clés API, limites et temps d'attente](#clés-api-limites-et-temps-dattente)
6. [Ce que le studio ne fait pas](#ce-que-le-studio-ne-fait-pas)
7. [Règles de contenu](#règles-de-contenu)
8. [Organisation des fichiers](#organisation-des-fichiers)
9. [Détails techniques](#détails-techniques)
10. [Questions fréquentes](#questions-fréquentes)
11. [Crédits](#crédits)

---

## Démarrage en 2 minutes

1. **Récupérez une ou plusieurs clés API gratuites** sur [platform.agnes-ai.com](https://platform.agnes-ai.com) → *Settings* → *API Keys*. Elles commencent par `sk-`.
2. **Ouvrez le studio** :
   - en ligne, si GitHub Pages est activé sur ce dépôt (adresse affichée dans *Settings → Pages*) ;
   - ou en local : téléchargez `index.html` et ouvrez-le dans **Google Chrome**.
3. **Collez vos clés** (une par ligne) dans le cadre du haut, puis « Enregistrer les clés ».
4. **Choisissez une idée** dans l'onglet **📚 Catalogue 1300** et cliquez « Ouvrir », ou allez directement dans un mode.
5. Cliquez le gros bouton **▶** du mode, suivez les étapes, puis **▶ Diffuser** pour voir le résultat en plein écran.

> Les clés restent **dans votre navigateur** (stockage local). Elles ne sont jamais envoyées ailleurs qu'à Agnes, ni écrites dans les exports.

---

## Les 8 onglets du studio

### 📚 Catalogue 1300
Les 1300 idées numérotées, avec recherche (numéro ou mot-clé) et filtres par mode et par plage. « Ouvrir » bascule dans le bon mode et pré-remplit les réglages : style reconnu (Ghibli, Kubrick, Moebius…), personnages chatons, Chœur, format vertical, etc. La liste complète est aussi dans [`CATALOGUE.md`](CATALOGUE.md).

### 📺 JT & magazines
Un journal télévisé complet, présenté par des personnages (par défaut des **chatons kung-fu casqués rétro**, style Wes Anderson).

- **Sources des sujets** : recherche Google News libre, rubrique (Monde, France, Économie, Tech, Culture, Sport, Science, Santé), **multi-partis** (un sujet par parti, traitement neutre), ou **thème libre écrit par l'IA** (idéal pour les cours, TikTok, magazines).
- **Choix des sujets au clic**, puis réécriture en phrases courtes prononçables.
- **Le Chœur** (facultatif) : après chaque sujet, un commentaire écrit *dans l'esprit* d'un auteur (Céline, Rimbaud, Nietzsche, Freud, Dostoïevski, Goethe, Shakespeare). Ce ne sont jamais de vraies citations.
- Présentateur **identique** à l'ouverture et à la clôture, un reporter **différent** par sujet.
- Réglages : nombre de sujets, espèce (chatons, chiots, capybaras, dragons…), style réalisateur, palette, durée, format 9:16 ou 16:9, ton.

### 🎬 Films & séries
De l'idée au film : scénario (genre, ton, structure : 3 actes, 5 actes, chronologie inversée, boucle temporelle…), **fiches personnages** générées d'abord pour garder les mêmes visages partout, images clés de chaque scène, puis vidéos **enchaînées** (la dernière image d'une scène est la première de la suivante).

- **Fusion de deux styles** (« combinaisons folles » : Wes Anderson × Enki Bilal, Kubrick × Ghibli…).
- Photo de référence facultative pour le personnage principal et le décor.

### 🖼️ Photo → Styles
Vos photos (1 à 4) transformées dans les styles choisis parmi **377** : réalisateurs, peintres, mangas, BD, photographes, Moebius, Egon Schiele, affiches, pub et luxe…

- **Style d'une image de référence** : l'image est analysée par l'IA, puis **seule sa description** sert à la transformation (« anti-fuite de style » : la référence n'est jamais envoyée au modèle qui transforme).
- Variantes, fidélité au sujet, pose / lieu / tenue / chapeau / harmonie au hasard.
- Les images gardées s'envoient en un clic vers **Photo → Vidéo**.

### 🎞️ Photo → Vidéo
Anime 1 à 12 photos : **les 300 effets** du catalogue (kung-fu, danse, mouvements de caméra, cuts, superpouvoirs, météo, sport, véhicules, émotions…), ambiances, caméra, lumière, intensité.

- **Styliser avant d'animer** (n'importe quel style de la bibliothèque).
- **Narration** : une phrase par photo écrite par l'IA, ou commentée par le Chœur (anniversaires, visites, cours…).
- **Transitions morphing** : chaque vidéo se termine sur la photo suivante.

### 📖 Manga · BD · Storyboard
17 formats : manga shōnen / seinen / shōjo / josei / kodomo / isekai / mecha / wuxia / horreur, BD franco-belge (ligne claire), comics US, roman graphique, Métal Hurlant, webtoon vertical, manhwa, storyboard cinéma, roman-photo.

Planche avec **bulles en français** et onomatopées, **impression / PDF**, cases animées en vidéo, export des prompts.

### 🔧 Labo
Les outils techniques : test de chaque clé et des modèles disponibles, **parser JSON** (réparation des réponses d'IA cassées), bibliothèque des styles, palettes et combinaisons, derniers prompts envoyés, **journal des médias** (toutes les URLs, export), mesures des temps de génération, sauvegarde / ouverture de projet.

### 🗂️ Inventaire
L'inventaire des 32 dépôts d'origine : chaque outil, ses versions, ses modèles et l'endroit où il se retrouve dans le studio. Également dans [`INVENTAIRE.md`](INVENTAIRE.md).

### Partout
- **▶ Diffuser** : lecteur plein écran (Canvas) avec bandeau nom + texte, mention « Généré par IA », **une voix française différente par personnage** (voix du navigateur).
- **Exports** : sous-titres `.srt`, projet `.json` (scénario, prompts, URLs — jamais les clés), prompts `.txt` prêts à copier dans **Google Flow** ou un autre générateur.
- **🔄** sur une carte : régénérer une image ou relancer une vidéo en échec.
- **⏹ Arrêter** : stoppe proprement la production en cours.

---

## Le catalogue des 1300 idées

| Plage | Contenu | Mode principal |
|---|---|---|
| 1–40 | Styles de base (anime, cartoon, film noir, aquarelle…) | Photo → Vidéo |
| 41–300 | Mouvements et effets (combat, danse, caméra, cuts, effets spéciaux, catastrophes, sport, véhicules, émotions, gaming, clips, époques, arts…) | Photo → Vidéo |
| 301–360 | Idées validées par des tests d'utilisateurs | selon l'idée |
| 361–460 | Chœur, débats, films, dialogues, pipelines, analyse de style, outils | selon l'idée |
| 461–500 | JT spécialisés | JT |
| 501–560 | Films de fiction | Films |
| 561–620 | TikTok & monétisation | JT (thème IA) |
| 621–680 | Mangas & BD | Manga · BD |
| 681–740 | Cours & formations | JT (thème IA, ton pédagogique) |
| 741–800 | Fonctions avancées | Labo (souvent déjà intégrées) |
| 801–860 | Projets complets (diaporamas commentés…) | Photo → Vidéo / JT |
| 861–900 | JT multi-sujets (dont **861 JT Politique Multi-Partis**) | JT |
| 901–940 | Combinaisons folles de réalisateurs | Films |
| 941–990 | TikTok & monétisation avancée | JT / Labo |
| 991–1030 | Films & séries complets | Films |
| 1031–1080 | Mangas / BD / comics | Manga · BD |
| 1081–1130 | Éducation avec chatons | JT (thème IA) |
| 1131–1180 | Fonctions techniques dédiées | Labo |
| 1181–1230 | Projets complets monétisables, variantes animaux | JT |
| 1231–1280 | Pipelines avancés | Labo |
| 1281–1300 | Mesures & benchmarks | Labo |

Le mode est choisi automatiquement par mots-clés. Si une idée s'ouvre dans un mode qui ne vous convient pas, changez simplement d'onglet : les réglages restent modifiables.

---

## Comment se déroule une production

Exemple avec le JT :

1. **Sujets** récupérés (Google News via trois relais de secours : rss2json, allorigins, codetabs) ou écrits par l'IA.
2. **Pause de validation** : vous cochez les sujets à garder. *(Case « Mode automatique » pour tout enchaîner.)*
3. **Scénario** : réécriture par l'IA. Si l'IA échoue deux fois, un **scénario de secours** est construit automatiquement : la production ne s'arrête jamais pour ça.
4. **Images clés** (3 en parallèle) → **pause de validation** : décochez ou régénérez.
5. **Vidéos** : une file par clé API.
6. **Diffusion** et exports.

Les films, mangas et photos suivent la même logique.

---

## Clés API, limites et temps d'attente

- **Plusieurs clés = plus rapide** : chaque clé fait tourner sa propre file de vidéos. Avec 3 clés, 3 vidéos avancent en même temps.
- **Une création de vidéo par clé toutes les 75 s** (Agnes impose au moins 62 s). Une vidéo met ensuite en général 1 à 3 minutes à être prête.
- **Images** : 3 en parallèle, une nouvelle toutes les 3,4 s.
- Sur une **erreur 429** (limite atteinte), la clé se met en pause et une autre prend le relais. Une clé refusée 3 fois est désactivée.
- **File vidéo Agnes saturée** : le studio attend et réessaie tout seul.
- La **création d'une vidéo n'est jamais relancée automatiquement** après une coupure ou une erreur serveur, car la tâche a pu être créée (et décomptée) quand même. Un bouton 🔄 permet de la relancer à la main.
- **Écran allumé** : la case « Garder l'écran allumé » empêche la mise en veille pendant une production.
- **Modèles utilisés** : texte `agnes-2.5-flash` (secours `agnes-3.0-flash`), image `agnes-image-2.5-flash` (secours `agnes-image-2.1-flash`), vidéo `agnes-video-2.5-flash` en mode *keyframe*, 720P. L'ancien modèle `agnes-video-v2.0` n'existe plus depuis le 10 octobre 2026.

Les quotas gratuits d'Agnes peuvent changer : vérifiez-les sur votre compte.

---

## Ce que le studio ne fait pas

Une page web seule ne peut pas :

- **publier automatiquement** sur YouTube, TikTok, Instagram ou Facebook ;
- utiliser des voix **ElevenLabs** ou une transcription **Whisper** ;
- **monter un MP4 unique** avec FFmpeg, ajouter une musique, envoyer des e-mails ou des newsletters ;
- gérer plusieurs utilisateurs ou une signature numérique.

Ces idées (marquées ⚠️ dans le catalogue, 23 au total) restent ouvrables : le studio produit le contenu, et la publication ou le montage final se font à la main avec les fichiers téléchargés.

Les voix du lecteur sont celles du navigateur : elles sont lues pendant la diffusion, mais pas intégrées dans les fichiers vidéo.

---

## Règles de contenu

- **Neutralité politique** dans le mode multi-partis : même format et même durée pour chaque parti, reformulation sans jugement ni fait ajouté, aucun logo, aucun visage de responsable politique réel.
- **Aucune personne réelle** n'est représentée : personnages inventés ou animaux. Pour vos photos, utilisez des images dont vous avez les droits et, pour une personne, son accord.
- Pas de contenu sexuel : l'idée n°1060 et les styles « glamour » d'origine ont été retirés.
- Le Chœur écrit **dans l'esprit** des auteurs : ce ne sont jamais des citations réelles.
- Chaque diffusion affiche « **Généré par IA** ».

---

## Organisation des fichiers

```
index.html                  ← le studio complet (un seul fichier, c'est tout ce qu'il faut)
README.md                   ← ce guide
CATALOGUE.md                ← les 1300 idées avec leur mode
INVENTAIRE.md               ← inventaire des 32 dépôts d'origine
exemples/
  JT-861-Politique-Multi-Partis.html   ← l'outil n°861 seul (premier prototype)
src/                        ← sources découpées du studio
  00_base.css, 02_extra.css ← styles
  01_shell.html             ← structure des onglets
  10_config.js              ← configuration (API, modèles, délais)
  11_core_reused.js         ← socle repris des codes d'origine (clés, API, parser, RSS, vidéo)
  12_core_extra.js          ← vision, grilles, files d'attente, lecteur, exports
  30_common_modes.js        ← personnages et styles communs
  40_mode_jt.js … 43_mode_manga.js ← un fichier par mode
  44_labo_catalog.js        ← Labo, catalogue, inventaire
  90_init.js                ← démarrage
data/
  styles-et-reglages.json   ← 377 styles, 22 palettes, combinaisons, poses, lieux, tenues…
  catalogue-1300.json       ← [numéro, titre, description, catégorie, mode, drapeaux]
  inventaire.json           ← inventaire des outils
tools/
  assembler.py              ← reconstruit index.html à partir de src/ et data/
```

**Modifier le studio** : éditez les fichiers de `src/` ou `data/`, puis :

```bash
cd tools
python3 assembler.py
```

---

## Détails techniques

- **API Agnes** : `https://apihub.agnes-ai.com/v1` (`/chat/completions`, `/images/generations`, `/videos`) et suivi des vidéos sur `https://apihub.agnes-ai.com/agnesapi`.
- **Images de référence** dans `extra_body.image` (documentation Agnes). Format d'image « `1K` + `ratio` ».
- **Vidéo** : `mode: "keyframe"`, `first_frame` / `last_frame`, `seconds`, `size: "720P"`, `aspect_ratio`.
- **Suivi des vidéos** sur 4 routes en cascade, avec décodage de l'identifiant composite (LiteLLM) et suivi par la clé qui a créé la tâche. Un échec définitif arrête le suivi tout de suite (plus de suivi fantôme pendant 40 minutes).
- **Parser JSON** à plusieurs stratégies : texte autour, blocs ```` ``` ````, guillemets simples, clés sans guillemets, virgules manquantes ou en trop, accolades non fermées.
- **Vision** : analyse d'image via `image_url` dans `/chat/completions`.
- **Rendu incrémental** : les images et vidéos déjà affichées ne sont jamais recréées (pas de clignotement).
- **Stockage local** sous des noms propres au studio. Les clés déjà saisies dans les anciens outils (même navigateur) sont reprises automatiquement au premier lancement.
- Aucune dépendance externe, aucun serveur.

---

## Questions fréquentes

**Rien ne se passe quand je clique ▶.** Vérifiez qu'au moins une clé est enregistrée (point vert). Ouvrez la console en bas (onglet **Technique**) pour voir les réponses d'Agnes.

**« Aucune actualité trouvée ».** Les relais RSS gratuits sont parfois indisponibles. Réessayez, ou choisissez la source « Thème libre écrit par l'IA ».

**Une vidéo reste longtemps « En file ».** C'est normal : une seule création par clé toutes les 75 s. Ajoutez des clés pour aller plus vite.

**Les vidéos ont expiré.** Les URLs d'Agnes peuvent être temporaires : téléchargez vos vidéos (⬇) dès qu'elles sont prêtes.

**Puis-je l'utiliser sur téléphone ?** Oui dans Chrome, mais l'ordinateur est plus confortable pour les longues productions (gardez l'écran allumé).

---

## Crédits

- **Codes d'origine et concept** : **Laurent vo anh** — [github.com/laurentvoanhofficiel-jpg](https://github.com/laurentvoanhofficiel-jpg). Les outils Cinéma Studio, NewsReel Studio, VISUAL.JOURNAL, Kata Studio, CINÉ-GENESIS, Style Forge, Forge Engine, Visual.Studio Labs, Egon Schiele / Moebius Labs, MoneyPrinterTurbo · Agnes et les autres dépôts sont la base de ce studio. Republié avec son accord.
- **Corrections des codes** : dépôt « Correction de tous les codes de Laurent vo anh par l'intelligence artificielle Maia ».
- **Listes d'idées n°1 à 1300** : conversations de conception avec DeepSeek.
- **Assemblage du studio intégral** : Claude (Anthropic), décembre 2026.
- **API** : [Agnes AI](https://platform.agnes-ai.com).

Licence : à définir avec l'auteur des codes d'origine. En attendant, merci de citer les crédits ci-dessus en cas de réutilisation.
