# CITERNEX — Logiciel Intelligent de Gestion de Citerne de Carburant

## 1. Objectif du projet

CITERNEX est un prototype d’application web statique destiné à centraliser la gestion d’une activité de citerne de carburant : stocks, trésorerie, banque, fournisseurs, clients, achats, ventes, véhicules, rapports et journaux d’activité.

Le projet respecte la charte graphique demandée : orange `#F57C00`, blanc `#FFFFFF`, noir `#1E1E1E`, avec une interface moderne, responsive et orientée tableau de bord.

## 2. Fonctionnalités actuellement réalisées

- Écran de connexion avec comptes de démonstration.
- Gestion simulée des rôles : Administrateur, Gestionnaire, Comptable, Opérateur.
- Tableau de bord avec indicateurs clés : stock total, solde caisse, solde banque, alertes.
- Graphiques Chart.js : achats / ventes / trésorerie, répartition des stocks, statistiques financières.
- Module trésorerie : entrées, sorties, journal et solde caisse.
- Module banque : comptes, opérations, dépôts, retraits, virements et rapprochement.
- Module stocks : création de citernes, capacité, volume courant, seuils d’alerte.
- Module fournisseurs : fiche fournisseur, contacts, conditions, carburant fourni et solde.
- Module clients : fiche client, contacts et solde.
- Module achats : commandes, réception, quantité, prix, facture et montant payé.
- Module ventes : ventes, livraisons, quantité, prix et encaissement.
- Module véhicules : immatriculation, chauffeur, assurance, visite technique, statut.
- Module rapports : synthèse de trésorerie, situation commerciale, dettes et créances.
- Module utilisateurs : création, rôle, activation / désactivation.
- Journaux : historique des actions et connexions.
- Recherche globale dans les tableaux affichés.
- Alertes automatiques pour stocks bas et documents véhicules proches d’expiration.
- Responsive ordinateur, tablette et mobile.
- Persistance via API de tables lorsque disponible, avec fallback `localStorage` côté navigateur.

## 3. Comptes de démonstration

| Rôle | Identifiant | Mot de passe |
|---|---|---|
| Administrateur | `admin` | `admin123` |
| Gestionnaire | `gestion` | `gestion123` |
| Comptable | `compta` | `compta123` |
| Opérateur | `operateur` | `op123` |

> Important : les mots de passe sont stockés en clair uniquement pour ce prototype statique. Une version production doit utiliser un backend sécurisé, hachage de mots de passe, sessions et contrôle d’accès serveur.

## 4. URI fonctionnelles

Application monopage :

- `/index.html` : point d’entrée principal.

Vues internes pilotées par JavaScript :

- `dashboard` : tableau de bord.
- `treasury` : caisse.
- `bank` : banque et rapprochement.
- `stocks` : citernes et stocks.
- `suppliers` : fournisseurs.
- `customers` : clients.
- `purchases` : achats.
- `sales` : ventes.
- `vehicles` : véhicules.
- `reports` : rapports.
- `users` : utilisateurs.
- `audit` : journaux.

API RESTful Table utilisée côté navigateur avec chemins relatifs :

- `GET tables/{table}?page=1&limit=500`
- `POST tables/{table}`
- `PATCH tables/{table}/{record_id}`
- `DELETE tables/{table}/{record_id}`

## 5. Modèles de données et stockage

Tables définies :

- `users` : utilisateurs, identifiants, rôles, statut, dernière connexion.
- `suppliers` : fournisseurs, contacts, conditions, carburant fourni, solde.
- `customers` : clients, contacts, adresse, solde.
- `cash_operations` : opérations de caisse.
- `bank_accounts` : comptes bancaires.
- `bank_operations` : opérations bancaires et état de rapprochement.
- `fuel_tanks` : citernes, carburant, capacité, volume courant, seuil d’alerte.
- `purchases` : achats, fournisseur, quantité, prix, statut, facture, paiement.
- `sales` : ventes, client, quantité, prix, livraison, encaissement.
- `vehicles` : véhicules, documents, chauffeur, statut.
- `audit_logs` : historique des actions.
- `login_logs` : journal des connexions.

Services de stockage :

1. API RESTful Table si disponible dans l’environnement.
2. `localStorage` en fallback pour conserver les données localement dans le navigateur.

## 6. Fonctionnalités non encore implémentées

Certaines exigences du cahier des charges nécessitent une vraie couche serveur et ne peuvent pas être sécurisées dans un site purement statique :

- Authentification réellement sécurisée avec sessions serveur.
- Réinitialisation de mot de passe par email/SMS.
- Chiffrement et hachage serveur des mots de passe.
- Permissions inviolables côté serveur.
- Import automatique de relevés bancaires.
- Génération de documents comptables officiels signés ou archivés serveur.
- Notifications push/email/SMS.
- Sauvegardes automatisées serveur.

## 7. Prochaines étapes recommandées

- Mettre en place un backend sécurisé pour l’authentification, les rôles et les sessions.
- Ajouter des formulaires d’édition complète des enregistrements existants.
- Ajouter des filtres avancés par date, carburant, client, fournisseur et statut.
- Ajouter la gestion détaillée des factures fournisseurs et clients.
- Ajouter des exports PDF/Excel via une solution compatible avec l’architecture cible.
- Connecter la solution à une base de données professionnelle.
- Ajouter une gestion multi-sites / multi-citernes avancée.
- Prévoir des tests utilisateurs et des contrôles de cohérence comptable.

## 8. URLs publiques

- Production : non publiée dans cet environnement.
- API : chemins relatifs `tables/...` fournis par l’environnement de projet.

Pour publier le site, utiliser l’onglet **Publish** de la plateforme.
