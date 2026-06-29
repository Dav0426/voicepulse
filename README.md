# VoicePulse — Customer Voice Intelligence Studio

**La plateforme de « voix du client ».**

VoicePulse aide une entreprise à analyser les retours clients, identifier les irritants les plus
fréquents, comprendre l'évolution de la satisfaction et prioriser des actions d'amélioration.

> 🧪 **Prototype indépendant**, présenté comme une démonstration. Les retours et analyses sont
> **générés localement** à partir de données simulées — aucune API payante, aucune clé, aucun
> serveur externe, aucun compte réel.
>
> ⚠️ Les retours analysés **ne sont pas de vrais avis clients** : ce sont des données simulées.
> L'analyse de sentiment automatique est indicative et doit être validée par les équipes.

---

## ✨ Fonctionnalités

- **Vue d'ensemble** : KPIs, signal prioritaire, évolution du sentiment, thèmes les plus cités, actions recommandées.
- **Nouvelle analyse** : parcours guidé en 4 étapes (source → périmètre → catégories & émotions → paramètres) + animation de génération.
- **Jeu de données simulé** : ~150 retours clients générés (date, canal, service, texte, thème, sentiment, score, priorité…), répartition réaliste ~45 % positifs / 30 % neutres / 25 % négatifs.
- **Moteur d'analyse local** : classification des retours par mots-clés (thème + sentiment + score + priorité), calcul du sentiment global, des tendances, des thèmes, des irritants et des alertes.
- **Résultat** en 6 onglets :
  - **Synthèse** (6 indicateurs, recommandation, jauge, radar, apprécié / dégradé) ;
  - **Sentiment et tendances** (courbe sur N mois, anneau, émotion dominante, alertes, **filtre de période qui modifie les graphiques**) ;
  - **Thèmes et irritants** (classement, matrice fréquence × impact, nuage de thèmes, détail par thème) ;
  - **Retours clients** (table filtrable + panneau détaillé : mots-clés, statut « à traiter » / « résolu », ajout au plan) ;
  - **Plan d'action** (quick wins / structurants / à surveiller + matrice impact / effort + plan persistant + feuille de route 30/60/90) ;
  - **Rapport** de direction imprimable / exportable en PDF.
- **Retours clients** (page de gestion : ajout d'un retour **classé automatiquement**, statut, suppression), **Thèmes et irritants** (vue globale), **Démonstrations** (5), **Insights**, **IA responsable**, **Paramètres**.

## 🛠️ Technologies

React · TypeScript · Vite · Tailwind CSS · lucide-react · Recharts · Framer Motion · LocalStorage.
Composants d'interface maison dans le style shadcn/ui.

## 🚀 Lancer le projet

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run preview
```

## ⚠️ Limites du prototype

- Les retours sont **entièrement simulés** et ne représentent pas de vrais clients.
- La classification par mots-clés est volontairement simple et transparente, mais imparfaite.
- L'analyse de sentiment est indicative et ne remplace pas une enquête client réelle.

## 🔭 Pistes d'évolution

- Remplacer le moteur local par une **vraie API d'analyse de texte / IA** (NLP, classification de
  sentiment) derrière une fonction serveur sécurisée.
- Brancher de vraies sources (avis, e-mails, enquêtes) via des connecteurs en lecture.
- Suivi temps réel, détection d'anomalies et boucle « action → impact mesuré ».

---

### Phrase pour CV

« Conception d'un prototype d'analyse de la voix du client permettant de classer des retours
simulés, détecter les irritants prioritaires, visualiser l'évolution de la satisfaction et générer
un plan d'action. »

_Prototype réalisé dans un cadre pédagogique (recherche d'alternance en transformation digitale)._
