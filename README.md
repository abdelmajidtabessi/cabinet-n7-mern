<!-- Portfolio summary -->

# Cabinet N°7 — MERN E-commerce Application

> Full-stack e-commerce application with a product catalogue, shopping cart, order workflow, and administration interface.

**Focus:** MongoDB · Express · React · Node.js · Vite · Mongoose · JWT

This project demonstrates full-stack application architecture and API-driven development. The existing setup, API reference, and security notes are retained below.

---

# Cabinet N°7 — boutique en ligne (stack MERN)

Boutique généraliste haut de gamme : vitrine, panier, tunnel de paiement et
panneau d'administration pour gérer le stock, construite avec **MongoDB,
Express, React (Vite) et Node**.

## Structure du projet

```
cabinet-n7-mern/
  server/   API Express + MongoDB (Mongoose)
  client/   Application React (Vite)
```

## 1. Prérequis

- Node.js 18+
- Une base MongoDB accessible : instance locale (`mongod`) ou un cluster
  gratuit sur MongoDB Atlas (https://www.mongodb.com/atlas)

## 2. Backend (`server/`)

```bash
cd server
cp .env.example .env
# éditez .env : renseignez MONGODB_URI, ADMIN_USER, ADMIN_PASS et JWT_SECRET
npm install
npm run seed   # insère les 12 produits de démonstration si la base est vide
npm run dev    # démarre l'API sur http://localhost:5000
```

Variables d'environnement (`server/.env`) :

| Variable        | Rôle                                                        |
| --------------- | ------------------------------------------------------------ |
| `MONGODB_URI`   | Chaîne de connexion MongoDB                                   |
| `PORT`          | Port de l'API (5000 par défaut)                              |
| `CLIENT_ORIGIN` | Origine autorisée pour le CORS (URL du front, ex. Vite:5173) |
| `ADMIN_USER`    | Nom d'utilisateur administrateur (ex: `admin`) |
| `ADMIN_PASS`    | Mot de passe administrateur (changez cette valeur) |
| `JWT_SECRET`    | Secret utilisé pour signer les tokens JWT |

### Points d'API

| Méthode | Route                | Description                                   | Auth        |
| ------- | --------------------- | ---------------------------------------------- | ----------- |
| GET     | `/api/products`       | Liste des produits                             | —           |
| GET     | `/api/products/:id`   | Détail d'un produit                            | —           |
| POST    | `/api/products`       | Créer un produit                               | `Authorization: Bearer <token>` |
| PUT     | `/api/products/:id`   | Modifier un produit                            | `Authorization: Bearer <token>` |
| DELETE  | `/api/products/:id`   | Supprimer un produit                           | `Authorization: Bearer <token>` |
| POST    | `/api/orders`         | Créer une commande (décrémente le stock)       | —           |
| GET     | `/api/orders`         | Historique des commandes                       | `Authorization: Bearer <token>` |
| POST    | `/api/auth/login`     | Connexion client/admin                         | —           |
| POST    | `/api/auth/signup`    | Création de compte client                      | —           |
| GET     | `/api/auth/me`        | Récupère l'utilisateur connecté                | `Authorization: Bearer <token>` |

### Upload d'images

- POST `/api/uploads/image` — envoi `multipart/form-data` avec le champ `image`. Renvoie `{ "url": "/uploads/<filename>" }`. Les fichiers sont servis depuis `/uploads/`.

La création de commande recalcule toujours le prix et vérifie le stock
**côté serveur**, jamais à partir de ce qu'envoie le navigateur. Les
décréments de stock utilisent des mises à jour atomiques par produit
(`findOneAndUpdate` avec condition sur le stock), compatibles avec une
instance MongoDB autonome. En production avec un vrai volume de commandes
simultanées, utilisez un replica set MongoDB et une transaction multi-documents.

## 3. Frontend (`client/`)

```bash
cd client
cp .env.example .env
# éditez .env : VITE_API_URL doit pointer vers l'API.
npm install
npm run dev    # ouvre http://localhost:5173
```

Le bouton « Registre du conservateur » dans l'en-tête bascule vers le
panneau d'administration (catalogue + historique des commandes).

## 4. Paiement

Le tunnel d'achat propose 4 moyens de paiement (carte, PayPal, Apple Pay,
virement) mais **aucune transaction réelle n'est effectuée** : c'est une
simulation. Pour accepter de vrais paiements, intégrez un prestataire côté
serveur (par exemple Stripe : créer un `PaymentIntent` dans une route dédiée
d'`server/src/routes`, puis confirmer le paiement côté client avant d'appeler
`POST /api/orders`). Ne mettez jamais de clé secrète de paiement dans le
code du client React.

## 5. Aller plus loin

- Ajouter une authentification (JWT) pour remplacer la clé d'administration simple
- Ajouter des images produits (upload + stockage, ex. S3/Cloudinary)
- Ajouter une recherche et une pagination sur `/api/products`
- Ajouter des tests (Jest/Supertest côté serveur, Vitest côté client)
