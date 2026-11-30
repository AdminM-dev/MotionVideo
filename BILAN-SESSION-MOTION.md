# Plan M — Motion : bilan de la session

Rendu vidéo et motion design uniquement. Format de travail : **9:16** (le 16:9 se dérivera ensuite). Rien n'est définitif.

## Décidé

### Le personnage
- **Le point = le point final du logo « Plan M. »**, brun #3B1F1A, **60 px**.
- **Forme : goutte « Traîne »** (traîne pointue en mouvement, base légèrement aplatie, frémissement liquide), en permanence, sauf **dans le logo** : rond parfait et immobile à sa place.
- **Déformation légère** (« mélange ») : écrasement et étirement pour le poids, **signes au stylo bleu pour l'émotion**.
- Émotions : **ondes discrètes** (fines, courtes) ; **« ? » en Gochi Hand** au-dessus pour hésiter.
- Sortie et retour du logo : **plongée douce** (×1,4). Rare dans les vidéos, peut-être en fin.

### Le mouvement (d'après Chris Moran)
- **Courbes : départ immédiat, arrivée longue** (1,2 à 2 s), jamais symétriques.
- **12 images/s** + **effet pellicule** (micro-instabilité et léger scintillement de toute l'image). Pas de saccade forte sur les objets.
- **Assemblage en stop-motion** : un papier apparaît d'un coup, puis se pose par poses tenues ~0,15 s, légèrement tourné.
- **Coupes au pic de vitesse**, aucun fondu enchaîné.
- Rejeté : le plan continu qui défile (planche « parcours »).

### Annotations (approuvées)
- **Stylo bleu #22398C**, une annotation à la fois.
- **Ellipse « à la Moran »** : ~1,2 tour, ne se referme pas, deux passages qui se croisent, bord crayeux qui bouge, bout effilé.
- **Mots manuscrits** en Gochi Hand, écrits lettre par lettre, avec **petite flèche courbe** (pointe tracée en dernier).
- Soulignement, gribouillis pour barrer, cercle sur un jour du calendrier.

### Typographie (approuvée : rythme et fidélité)
- **Deux voix** : petite ligne DM Sans gras, puis grand mot DM Serif Display droite.
- **Carton brun plein écran** + mot **« tampon »** (une image trop grande, écrasement, tremblement).
- **Pavés charbon** qui tombent, mot clé en DM Serif avec **surligneur vert** derrière.
- **Mise en évidence par contraste** (le texte s'éteint sauf les mots clés) + soulignement.
- **Sous-titres nus**, une ligne, mots allumés au rythme de la voix.

### Transitions (toutes gardées)
Coupe au pic (zoom) · coupe dans la même direction · page qui tourne (pli depuis le coin) · feuille quadrillée en diagonale · zoom dans le point (le brun devient le carton) · surligneur qui devient volet · la goutte traverse le cadre.

### Les mondes
- **Carte** : projection conique, **mer en lignes d'eau** (grandes côtes seulement), terre papier, contours charbon. Logique : **le trait bleu part seul** ; la goutte reste immobile tant que la destination n'est pas validée ; **Roumanie en brun pâle** + grand « ? » ; **Italie validée** en vert de bloc pendant que le reste s'efface ; la goutte suit le trait, **le trait s'efface à l'arrivée**.
- **Quadrillage** : parcours en aplats avec un mot (Bac S, Parcoursup, 1re année), chemin à angle droit, **mur charbon** ; recul : **le quadrillage était la France** (raccord exact avec le début de la carte).
- **Carnet / volumes** (feel préféré à la bibliothèque 3D) : la carte était une page de carnet ; page qui tourne ; les **4 volumes du site** (sans numéros ni monospace) en couvertures à plat ; stylo ; couverture qui s'ouvre sur « Un nouveau chapitre. ». La logique (volumes dans un carnet) reste à revoir si ce plan est gardé.
- **Collage tout dessiné** : papiers **déchirés** (fibre blanche visible) ou **coupés**, une texture par papier (grain, trame de points, fibres, lignes), **sur fond charbon** (pas de quadrillage sur quadrillage).

### Son
- **Pas de musique.** Bruitages **rares et bas**, seulement quand ils servent : page, papier posé, stylo, surligneur, tampon, goutte.
- Les sons actuels sont **synthétisés et provisoires** (`sons/*.py`) : à remplacer par de vrais enregistrements.

## Rejeté ou en attente
- **Bibliothèque en étagère 3D** : trop raide, trop « ordinateur ».
- **Pages trop rigides et rectangulaires** (aspect artefact) : à assouplir.
- **Plan continu qui défile** entre les plans.
- **Bic sur objets**, **ombrages en hachures** (pas naturels).
- **Style des objets : pas tranché.** Pas de doodle pour l'instant ; la **première planche doodle du navigateur** est gardée comme référence. Le test « animé années 90 » ne convainc pas encore. Référence aimée : *Détective Conan à l'ancienne* (technique seulement, aucun personnage).
- Autocollants des accessoires : contours trop marqués.
- Les images (photos) amélioreraient le rendu selon toi : la règle « rien d'externe » tient pour l'instant ; collage photo possible plus tard.

## Rappels de la charte
Papier #FDFCFB, charbon #2A2A27, brun #3B1F1A (le difficile), bleu stylo #22398C (la main de Plan M), vert de bloc #BFE0D6 (le possible). DM Serif Display **droite, jamais d'italique**, DM Sans, Gochi Hand (annotations). Pas d'avion, pas de ruban adhésif, pas de numéros « 01 », pas de monospace en vidéo, pas d'images externes. Pas de ville précise sur la carte.

## Reste à faire
1. Trancher le **style des objets** (référence doodle navigateur v1, piste animé à revoir).
2. **La profondeur** (couches, parallaxe, mises au point).
3. **La palette par monde.**
4. **Le son réel** (vrais enregistrements).
5. Assouplir les **papiers et pages**.
6. Dériver le **16:9**.

## Fichiers
- Planches : `src/planches/*.tsx` (une composition par planche dans `src/Root.tsx`).
- Personnage : `src/drop.ts` (goutte), `src/planches/Point.tsx`, `Goutte.tsx`, `Gouttes.tsx`, `Logo.tsx`.
- Cartes : `src/europe2.json` (généré par `europe2.mjs`).
- Sons provisoires : `sons/synth_*.py`.
- Analyse Chris Moran : 92 vidéos TikTok transcrites, 66 regardées image par image (synthèse dans la conversation).

## Notes techniques
- Remotion 4.0.300, rendu avec `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=4 --muted`, puis voix ou son ajoutés avec ffmpeg.
- Polices locales via `src/fonts.ts` (l'italique a été retiré).
- YouTube bloque les téléchargements depuis l'environnement cloud ; **TikTok fonctionne** (yt-dlp).
- Éviter `vector-effect="non-scaling-stroke"` avec `pathLength` : le tracé ne se termine pas.
