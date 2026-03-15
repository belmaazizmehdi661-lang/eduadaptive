# 🎓 EduAdaptive — Application Éducative Intelligente et Adaptative

Une application éducative complète pour les enfants de la **maternelle à la terminale**, propulsée par une IA adaptative qui personnalise chaque session d'apprentissage.

---

## 🏗️ Architecture du projet

```
eduadaptive/
├── frontend/                    # Next.js 14 — Interface React
│   └── src/
│       ├── app/
│       │   ├── page.tsx         # Landing page
│       │   ├── auth/            # Connexion & inscription
│       │   ├── child/           # Interface enfant
│       │   │   ├── dashboard/   # Tableau de bord enfant
│       │   │   ├── lesson/[id]/ # Lecteur de leçon + quiz adaptatif
│       │   │   └── profile/     # Profil & compétences enfant
│       │   └── parent/
│       │       └── dashboard/   # Dashboard parent (stats, IA, compétences)
│       ├── components/
│       │   └── shared/
│       │       ├── SkillTree.tsx    # Arbre de compétences interactif
│       │       ├── XpBar.tsx        # Barre d'expérience animée
│       │       ├── RewardModal.tsx  # Modale de récompense
│       │       ├── SubjectBadge.tsx # Badge de matière coloré
│       │       └── AvatarPicker.tsx # Sélecteur d'avatar
│       ├── store/               # Zustand state management
│       ├── lib/api.ts           # Client API Axios
│       └── types/index.ts       # Types TypeScript complets
│
└── backend/                     # Node.js / Express API
    └── src/
        ├── server.js            # Point d'entrée Express
        ├── routes/
        │   ├── auth.js          # Authentification JWT
        │   ├── children.js      # Gestion des profils enfants
        │   ├── lessons.js       # Contenu éducatif
        │   ├── sessions.js      # Suivi des sessions
        │   ├── progress.js      # Statistiques & compétences
        │   └── adaptive.js      # API d'adaptation IA
        ├── ai/
        │   └── adaptiveEngine.js  # 🧠 Moteur IA adaptatif
        ├── middleware/
        │   └── auth.js          # Middleware JWT
        └── database/
            ├── db.js            # SQLite connexion
            ├── schema.js        # Schéma SQL
            └── seed.js          # Données de démonstration
```

---

## 🚀 Démarrage rapide

### Prérequis
- Node.js 18+
- npm ou yarn

### 1. Installer et démarrer le backend

```bash
cd backend
cp .env.example .env
npm install
node src/database/seed.js   # Injecter les données de démo
npm run dev                  # Démarrage sur http://localhost:5000
```

### 2. Installer et démarrer le frontend

```bash
cd frontend
npm install
npm run dev                  # Démarrage sur http://localhost:3000
```

### 3. Comptes de démonstration

| Rôle   | Email              | Mot de passe |
|--------|--------------------|-------------|
| Parent | parent@demo.com    | demo1234    |
| Enfant | child@demo.com     | demo1234    |

---

## 🌟 Fonctionnalités implémentées

### Interface Enfant 🧒
- ✅ **Tableau de bord** coloré et engageant
- ✅ **Lecteur de leçon** avec vidéo YouTube intégrée
- ✅ **Quiz interactif** avec 5 questions adaptatives
- ✅ **Indices automatiques** si l'enfant est en difficulté
- ✅ **Chronomètre** par question (30s)
- ✅ **Feedback immédiat** avec explication après chaque réponse
- ✅ **Résultats et conseils IA** en fin de leçon
- ✅ **Système XP** avec niveaux (200 XP / niveau)
- ✅ **Streaks** de jours consécutifs
- ✅ **Badges** visuels (7 types)
- ✅ **Profil enfant** avec arbre de compétences

### Interface Parent 👨‍👩‍👧
- ✅ **Sidebar multi-enfants** avec navigation rapide
- ✅ **Statistiques détaillées** (sessions, temps, scores)
- ✅ **Graphiques** (BarChart sessions, LineChart scores, RadarChart compétences)
- ✅ **Arbre de compétences** filtrable par matière
- ✅ **Historique des sessions** avec détail par matière
- ✅ **Recommandations IA personnalisées** pour les parents
- ✅ **Ajout de profils enfants** (modal)
- ✅ **Onglets** : Vue d'ensemble / Compétences / Historique / Conseils IA

### Moteur IA Adaptatif 🤖
- ✅ **Ajustement automatique de la difficulté** (5 niveaux)
  - Basé sur les 10 dernières réponses (fenêtre glissante)
  - Montée si score ≥ 80%, descente si score < 50%
  - Prise en compte du temps de réponse
- ✅ **Maîtrise des compétences** : moyenne mobile exponentielle (0.7 × ancien + 0.3 × nouveau score)
- ✅ **Déblocage automatique** des compétences suivantes
- ✅ **Recommandation de la prochaine leçon** (content-based filtering)
- ✅ **Génération d'insights parents** contextuels
- ✅ **Attribution automatique de badges**

---

## 📊 Modèle de données

### Tables SQLite
| Table | Description |
|-------|-------------|
| `users` | Comptes parents et enfants |
| `children` | Profils enfants avec métadonnées d'apprentissage |
| `lessons` | Bibliothèque de leçons |
| `activities` | Activités (quiz, exercices, jeux) |
| `sessions` | Historique des sessions |
| `skills` | Arbre de compétences global |
| `child_skills` | Maîtrise par compétence par enfant |
| `badges` | Catalogue de badges |
| `child_badges` | Badges obtenus |
| `adaptive_events` | Log des interactions (données IA) |

---

## 🛣️ API Routes

```
POST   /api/auth/register          Inscription
POST   /api/auth/login             Connexion (retourne JWT)
GET    /api/auth/me                Profil utilisateur

GET    /api/children               Liste des enfants du parent
POST   /api/children               Créer un profil enfant
PATCH  /api/children/:id           Modifier un profil
DELETE /api/children/:id           Supprimer un profil

GET    /api/lessons                Lister les leçons (filtres: gradeLevel, subject)
GET    /api/lessons/daily/:childId Leçon recommandée du jour
GET    /api/lessons/:id            Détail d'une leçon

POST   /api/sessions               Démarrer une session
PATCH  /api/sessions/:id/complete  Terminer une session (met à jour XP, streaks, badges)
GET    /api/sessions?childId=      Historique des sessions

GET    /api/progress/skills/:childId   Arbre de compétences avec maîtrise
GET    /api/progress/insights/:childId Insights IA pour les parents
GET    /api/progress/stats/:childId    Statistiques complètes

GET    /api/adaptive/recommend/:childId  Recommandation de prochaine leçon
POST   /api/adaptive/adjust              Enregistrer un résultat et ajuster la difficulté
```

---

## 🔮 Prochaines étapes — Extension de l'IA Éducative

### Niveau 1 — Amélioration immédiate
- [ ] **Mode hors-ligne** (Service Worker + IndexedDB pour leçons téléchargées)
- [ ] **Assistant vocal** (Web Speech API) pour les plus jeunes
- [ ] **Plus de types d'activités** : memory, puzzle, dessin, dictée
- [ ] **Notifications push** pour rappeler la session quotidienne

### Niveau 2 — IA avancée
- [ ] **Modèle de prédiction** : prédire la probabilité de réussite avant chaque activité
- [ ] **Détection d'émotions** via webcam (modèle TensorFlow.js face-api)
- [ ] **NLP pour les exercices ouverts** (réponses textuelles avec évaluation sémantique)
- [ ] **Graphe de connaissances** complet reliant toutes les compétences entre elles

### Niveau 3 — Intégration LLM (Claude API)
```typescript
// Exemple d'intégration avec l'API Claude pour les explications personnalisées
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

async function generatePersonalizedExplanation(
  childAge: number,
  concept: string,
  wrongAnswer: string
) {
  const response = await client.messages.create({
    model: "claude-opus-4-6",
    max_tokens: 300,
    messages: [{
      role: "user",
      content: `Tu es un professeur bienveillant pour un enfant de ${childAge} ans.
        L'enfant a mal répondu sur le concept "${concept}".
        Sa réponse était : "${wrongAnswer}".
        Explique-lui l'erreur de façon simple, encourageante et avec un exemple concret.
        Maximum 3 phrases, ton enjoué.`
    }]
  });
  return response.content[0].text;
}
```

- [ ] **Tuteur conversationnel** : l'enfant peut poser des questions en langage naturel
- [ ] **Génération automatique de questions** adaptées au niveau
- [ ] **Rapports parents** générés par LLM avec analyses détaillées
- [ ] **Adaptation culturelle** : contenu adapté à la région/culture de l'enfant

### Niveau 4 — Fonctionnalités sociales
- [ ] **Challenges entre amis** (mode multijoueur coopératif)
- [ ] **Classements par classe** pour la motivation collective
- [ ] **Partage de badges** sur un tableau de famille
- [ ] **Système de tutorat** : les enfants avancés aident les autres

---

## 🎨 Design System

| Couleur | Usage |
|---------|-------|
| Indigo/Purple | Primaire, navigation, actions |
| Pink/Rose | Secondaire, français, engagement |
| Emerald/Green | Succès, sciences, niveaux élevés |
| Yellow/Amber | XP, récompenses, alertes positives |
| Orange/Red | Streaks, urgence, difficultés |
| Cyan/Blue | Sciences, données, graphiques |

Typographie : **Nunito** (ludique, lisible pour enfants) + **Inter** (UI système)

---

## 📝 License

MIT — Libre d'utilisation pour projets éducatifs
