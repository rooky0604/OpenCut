# Déploiement sur Dokploy (OpenCut classic)

1. Service Docker Compose, branche `classic`, fichier `docker-compose.yml`.
2. Onglet **Domains** : service `opencut`, port `3000`, path `/`, HTTPS activé.
3. Onglet **Environment** (recommandé) :

```
SITE_URL=https://open.rooky.fr
BETTER_AUTH_SECRET=<longue chaîne aléatoire>
POSTGRES_PASSWORD=<mot de passe>
REDIS_TOKEN=<jeton aléatoire>
```

Optionnel : `FREESOUND_CLIENT_ID` / `FREESOUND_API_KEY` (bibliothèque de sons).

Le schéma de base de données est créé automatiquement au premier démarrage
(volume Postgres vide). Si `POSTGRES_PASSWORD` change après le premier
déploiement, il faut supprimer le volume `postgres_data`.
