# À notre table

[Ouvrir le carnet partagé](https://a-notre-table-carnet-famille.rickilolo.chatgpt.site/) · [Raccourci GitHub Pages](https://rickilolo.github.io/a-notre-table/)

Sur iPhone, ouvrir le carnet dans Safari puis choisir Partager → Sur l’écran d’accueil → Ajouter.

Toute personne disposant du lien peut consulter le portrait et les scans, ajouter des recettes ou modifier les fiches. Pour revenir à une version précédente, ouvrir Modifier et choisir la version à reprendre avant d’enregistrer. Les courses et les favoris restent sur chaque appareil.

## Organisation

- GitHub Pages publie le raccourci index.html vers le site actif.
- public/carnet.html contient le catalogue de départ, les styles et les interactions. Les illustrations et les pages scannées sont dans public.
- app/api/recettes/route.ts gère les ajouts, les révisions et leur historique dans la base D1 du site actif. Le dépôt ne contient pas les ajouts faits en ligne. Utiliser l’export du carnet pour récupérer les fiches actualisées.
- Un changement dans ce dépôt ne redéploie pas automatiquement le site actif.

## Lancer une copie indépendante

Avec Node.js 22 ou plus récent, exécuter `npx wrangler@4 d1 migrations apply DB --local` puis `npx wrangler@4 dev`. La base locale est indépendante. Pour héberger cette copie ailleurs, associer sa propre base D1 et appliquer la migration avant de publier.
