# ML Services — Site vitrine

Site vitrine 100% statique (HTML / CSS / JS vanilla, sans framework, sans base de données)
pour le traiteur ML Services, cuisine congolaise et africaine à Rennes.

## 1. Tester le site en local

Le site utilise `fetch()` pour charger `data/menu.json`, ce qui nécessite un petit serveur local
(ouvrir directement `index.html` avec un double-clic ne fonctionnera pas dans certains navigateurs
à cause des restrictions CORS sur les fichiers locaux).

Solutions simples, au choix :

- **VS Code** : installer l'extension "Live Server", clic droit sur `index.html` → "Open with Live Server".
- **Python** (déjà installé sur la plupart des machines) :
  ```bash
  cd ml-services
  python -m http.server 8080
  ```
  puis ouvrir `http://localhost:8080` dans le navigateur.
- **Node.js** :
  ```bash
  npx serve .
  ```

## 2. Modifier le menu (plats, prix, images)

Tout le contenu du menu est centralisé dans **`data/menu.json`**. Pas besoin de toucher au HTML.

```json
{
  "id": "identifiant-unique",
  "name": "Nom du plat",
  "category": "plats",
  "description": "Courte description.",
  "price": 12.50,
  "image": "assets/images/mon-plat.jpg"
}
```

- **Ajouter un plat** : copier un bloc existant dans la liste `dishes`, changer les valeurs.
- **Catégories disponibles** : `entrees`, `plats`, `accompagnements`, `desserts` (modifiables dans
  la liste `categories` en haut du fichier).
- **Prix inconnu** : laisser `"price": null` → le site affichera automatiquement "Prix sur demande".
- **Image** : déposer la photo dans `assets/images/` (formats recommandés : `.webp` ou `.jpg`) et
  indiquer le chemin dans le champ `image`.

Le site rafraîchit automatiquement les filtres et les cartes plats à partir de ce fichier — aucune
modification du code n'est nécessaire.

## 3. Remplacer les images placeholder

Toutes les photos (plats, "Notre histoire", buffet, galerie) sont actuellement des **photos
temporaires issues de banques d'images libres de droits (Pexels)**, choisies pour donner un aperçu
réaliste du rendu final. Elles ne représentent pas les vrais plats ni les vrais événements de
ML Services et doivent être remplacées dès que possible — chaque emplacement est signalé dans le
code par un commentaire `<!-- TODO CLIENT -->`. Aucune photo de visage identifiable n'a été utilisée
pour la section "Notre histoire" (volontairement remplacée par un plan de mains en cuisine), afin
de ne pas faire passer une personne extérieure pour la cheffe de l'entreprise.

Pour les remplacer :

1. Déposer les vraies photos dans `assets/images/`.
2. Mettre à jour les chemins dans `data/menu.json` (pour les plats) ou directement dans `index.html`
   pour les sections "À propos" et "Événements" (remplacer le `<div class="img-placeholder">` par
   une balise `<img>`).
3. Penser à renseigner un attribut `alt` descriptif sur chaque image (accessibilité + SEO).

## 4. Changer le numéro WhatsApp et les coordonnées

Le numéro WhatsApp est centralisé en haut du fichier **`assets/js/main.js`** :

```js
const WHATSAPP_NUMBER = "33000000000"; // à remplacer par le vrai numéro, format international sans le +
const WHATSAPP_MESSAGE = "Bonjour, je souhaite commander...";
```

Tous les boutons WhatsApp du site (header, hero, flottant, contact) utilisent automatiquement cette
valeur — aucune autre modification nécessaire.

L'adresse email (`mlservices340@gmail.com`) apparaît dans `index.html` (section contact, footer) et
dans `assets/js/main.js` (envoi du formulaire). Elle est aussi à jour dans les données structurées
Schema.org en haut du fichier `index.html`.

## 5. Configurer l'envoi du formulaire de contact

Le site étant 100% statique, le formulaire de contact ouvre actuellement un **email pré-rempli**
(`mailto:`) dans le client mail du visiteur. C'est fonctionnel sans aucune configuration, mais
dépend du client mail installé sur l'appareil du visiteur.

Pour recevoir les demandes directement par email sans dépendre du client mail du visiteur, il est
possible de brancher un service tiers gratuit :

- **[Formspree](https://formspree.io/)** : créer un compte, récupérer l'URL de formulaire fournie,
  puis dans `index.html` remplacer l'attribut `id="contact-form"` du formulaire par un `action="https://formspree.io/f/VOTRE_ID"` et `method="POST"`, et retirer/adapter le `e.preventDefault()` correspondant dans `assets/js/main.js` (fonction `initContactForm`).
- **[EmailJS](https://www.emailjs.com/)** : nécessite d'ajouter leur script et de remplacer la logique
  d'envoi dans `initContactForm()` par un appel à `emailjs.send(...)`.

## 6. Déployer le site

Le site n'a aucune dépendance ni étape de build : il suffit d'héberger le dossier tel quel.

- **Netlify / Vercel** : glisser-déposer le dossier du projet sur leur interface, ou connecter le
  dépôt Git — déploiement automatique, aucune configuration nécessaire.
- **GitHub Pages** : pousser le projet sur un dépôt GitHub, activer "Pages" dans les paramètres du
  dépôt en pointant sur la branche principale.
- **Hébergement statique classique (OVH, etc.)** : envoyer le contenu du dossier via FTP dans le
  répertoire racine du site.

## 7. Contenu encore à fournir par le client

Voir les commentaires `<!-- TODO CLIENT -->` répartis dans `index.html` :

- Vraies photos (plats, cheffe, buffet, galerie)
- Logo officiel (le logo actuel est un logo texte stylisé)
- Vrais témoignages clients (texte, nom, autorisation photo)
- Texte définitif de la section "Notre histoire"
- Liste complète des plats avec prix dans `data/menu.json`
- Numéro de téléphone WhatsApp exact
- Confirmation du second réseau social (TikTok ?) et lien exact

## 8. Structure du projet

```
ml-services/
├── index.html              page unique avec sections ancrées
├── README.md
├── /assets
│   ├── /css/style.css
│   ├── /js/main.js
│   ├── /images              photos du site (placeholders SVG pour l'instant)
│   └── /icons                favicon
└── /data
    └── menu.json             contenu du menu, centralisé
```
