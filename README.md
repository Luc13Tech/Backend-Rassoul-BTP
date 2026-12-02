# Backend RASSOUL BTP Services

API REST de la plateforme **rassoul-btp-services.com** : contenu bilingue (FR/EN) entièrement éditable depuis l'administration, factures numérotées, formulaires (contact, devis, inscriptions aux formations) et médiathèque Cloudinary.

- **Stack** : Node.js ≥ 20 · Express 4 · MongoDB (Mongoose 8) · Cloudinary · Zod
- **Hébergement** : Render — `https://backend-rassoul-btp.onrender.com`, relayée par Vercel sous `https://rassoul-btp-services.com/api` (même domaine que le site : cookies de session compatibles avec tous les navigateurs)

## Démarrage local

```bash
npm install
cp .env.example .env   # puis compléter les valeurs
npm run dev
```

Scripts utiles :

| Commande | Rôle |
|---|---|
| `npm start` | Démarre l'API |
| `npm run seed` | Importe le contenu initial **dans les collections vides uniquement** |
| `npm run reset-superadmin` | Secours : réinitialise le super-administrateur (`SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD`) |
| `npm run check` | Vérifie la syntaxe de tous les fichiers |
| `npm test` | Tests unitaires (montants en lettres, sécurité) |

## Déploiement sur Render

1. **New → Web Service** → dépôt `Luc13Tech/Backend-Rassoul-BTP`, branche `main`.
2. Runtime **Node** · Build : `npm install` · Start : `npm start` · Health check : `/api/health`.
3. Renseigner les **variables d'environnement** :

| Variable | Valeur |
|---|---|
| `NODE_ENV` | `production` |
| `MONGODB_URI` | chaîne de connexion MongoDB Atlas |
| `MONGODB_DB` | `rassoul-btp` (nom de la base ; facultatif) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | clés Cloudinary |
| `CLOUDINARY_FOLDER` | `rassoul-btp` |
| `JWT_SECRET` | chaîne aléatoire de 48 caractères ou plus |
| `CLIENT_URL` | `https://rassoul-btp-services.com` |
| `CORS_ORIGINS` | `https://rassoul-btp-services.com,https://www.rassoul-btp-services.com` |
| `COOKIE_SAMESITE` | `lax` |
| `SUPERADMIN_EMAIL` | `rassoulbtpservice@gmail.com` |
| `SUPERADMIN_PASSWORD` | mot de passe provisoire (12 caractères min., majuscule, minuscule, chiffre) |
| `SEED_ON_START` | `true` |
| `TRUST_PROXY` | `2` (Vercel + Render) |

4. **Domaine** : aucun domaine personnalisé nécessaire sur Render — le frontend Vercel relaie `/api/*` vers ce service (`vercel.json`).
5. **MongoDB Atlas** → Network Access : autoriser `0.0.0.0/0` (Render n'a pas d'IP fixe sur l'offre gratuite).

Au **premier démarrage**, l'API crée le super-administrateur et importe tout le contenu du site actuel (services, formations, réalisations, partenaires, coordonnées) avec les traductions anglaises. Les démarrages suivants ne modifient jamais les données existantes.

> À la première connexion, l'administration impose le changement du mot de passe provisoire.

## Points d'accès

### Public — `/api/public`
| Méthode | Route | Rôle |
|---|---|---|
| GET | `/site` | Paramètres du site (identité, contacts, vidéo d'accueil, SEO…) |
| GET | `/home` | Données complètes de la page d'accueil en une requête |
| GET | `/services`, `/services/:slug` | Services |
| GET | `/formations`, `/formations/:slug` | Formations et Pack |
| GET | `/realisations?category=slug`, `/realisations/:slug`, `/categories` | Réalisations |
| GET | `/partners` | Partenaires |
| POST | `/messages` | Contact, devis ou inscription (enregistré dans l'admin) |
| POST | `/invoices` | Génère une facture numérotée (montants recalculés côté serveur) |
| GET | `/sitemap.xml` | Plan du site pour Google |

### Authentification — `/api/auth`
`POST /login` · `POST /logout` · `GET /me` · `POST /change-password` · `POST /logout-all`

### Administration — `/api/admin` (session obligatoire)
- `GET /dashboard`
- CRUD + `PATCH /reorder` : `/services`, `/formations`, `/categories`, `/realisations`, `/partners`
- `GET|PUT /settings` (mise à jour partielle)
- `/messages` (liste, détail, statut, notes, export CSV)
- `/invoices` (liste, détail, émission, annulation motivée — jamais de suppression)
- `/media` (signature d'envoi direct vers Cloudinary, médiathèque, suppression protégée si le média est utilisé)
- `/admins` et `/logs` (super-administrateur uniquement)

Toutes les requêtes d'écriture de l'administration envoient l'en-tête `X-Requested-With: XMLHttpRequest`. La session est portée par le cookie `rbtp_admin` (httpOnly) et, en secours, par le jeton renvoyé à la connexion (`Authorization: Bearer …`).

## Sécurité

- Session JWT dans un cookie `httpOnly` + `Secure`, révocable (changement de mot de passe, désactivation, « déconnecter partout »)
- Mots de passe bcrypt (coût 12), verrouillage 15 min après 5 échecs, temps de réponse constant
- Rôles **super-administrateur** / **éditeur** ; impossible de supprimer ou rétrograder le dernier super-administrateur
- Protection CSRF (en-tête obligatoire + cookie SameSite), CORS limité aux domaines du site
- Helmet, limitation de débit (global, connexion, formulaires, factures), champ piège anti-robots
- Validation stricte de toutes les entrées (Zod), suppression des opérateurs MongoDB injectés, URLs `javascript:` refusées
- Export CSV protégé contre l'injection de formules
- Journal d'activité conservé un an

## Structure

```
src/
  app.js · server.js · bootstrap.js
  config/      env, MongoDB, Cloudinary
  middleware/  auth, CSRF, validation, nettoyage, limites, erreurs
  models/      Admin, Settings, contenus (services, formations, catégories, réalisations, partenaires), enregistrements (messages, factures, médias, journal)
  routes/      public, auth, admin/*
  services/    factures (numérotation et calculs)
  utils/       montants en lettres, fusion, journal, HTTP
  validators/  schémas Zod
scripts/       seed, données initiales, réinitialisation, vérification
tests/
```
