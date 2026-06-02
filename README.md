# WolizBot CRM - Gestion des Prospects

Application web professionnelle de gestion des prospects (CRM) avec dashboard analytique, tableau avancé, Kanban drag & drop, et gestion des utilisateurs.

## 🚀 Démarrage rapide

### Prérequis
- Node.js 18+
- npm ou yarn

### Installation

```bash
# Cloner le dépôt
git clone https://github.com/dmtsolution/crm-prospects-dashboard.git
cd crm-prospects-dashboard

# Installer les dépendances backend
cd back
npm install
npm run seed    # Remplit la base de données avec des données de démo
npm start       # Lance l'API sur http://localhost:3001

# Dans un autre terminal - Installer le frontend
cd ../front
npm install
npm run dev     # Lance le frontend sur http://localhost:5173
```

### Compte de démonstration
- **Email :** admin@demo.com
- **Mot de passe :** admin

## 📊 Fonctionnalités

- **Dashboard** : KPIs, graphiques d'évolution, répartition par statut
- **Gestion des Prospects** : Tableau avec recherche, filtres, tri, pagination, actions groupées
- **Kanban** : Drag & drop entre colonnes (Boîte de réception → Suivi → Qualifié → Converti)
- **Fiche Prospect** : Détails + historique des interactions
- **Gestion des Utilisateurs** : Rôles Admin/Manager/Agent avec hiérarchie
- **Authentification** : JWT avec routes protégées
- **Notifications** : Toasts de succès/erreur
- **Responsive** : Mobile, tablette, desktop

## 🛠️ Stack technique

| Couche | Technologies |
|--------|-------------|
| Frontend | React 18, Vite 4, Tailwind CSS 3, React Router 6 |
| Backend | Express 4, better-sqlite3, JWT, bcryptjs |
| État | React Query, React Context |
| UI | Lucide Icons, Recharts, @dnd-kit |

## 📁 Structure

```
crm-prospects-dashboard/
├── front/          # Application React
│   └── src/
│       ├── components/  # Composants réutilisables
│       ├── pages/       # Pages de l'application
│       ├── context/     # Auth & Toast contexts
│       ├── services/    # API client
│       ├── hooks/       # Custom hooks
│       ├── types/       # Types TypeScript
│       └── utils/       # Utilitaires
├── back/           # API Express + SQLite
│   ├── server.js   # Serveur principal
│   ├── database.js # Configuration SQLite
│   └── seed.js     # Données de démo
└── README.md
```

## 📝 Licence

MIT
