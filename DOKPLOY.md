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

## Accès réservé aux modérateurs rooky-tv

Connexion Discord (même application que le bot), puis l'API de bot.rooky.fr
(`POST /api/v1/access`) décide : propriétaire, administrateurs et modérateurs
actifs ont accès.

```
DISCORD_CLIENT_ID=<identique au bot>
DISCORD_OAUTH_CLIENT_SECRET=<identique au bot>
DISCORD_OWNER_ID=<identique au bot>
ROOKY_API_KEY=<la clé « opencut » déclarée dans EXTERNAL_API_KEYS sur bot.rooky.fr>
```

Côté bot.rooky.fr : `EXTERNAL_API_KEYS=opencut:<même clé>`.
`DISCORD_TOKEN` et `GUILD_ID` peuvent être présents, ils ne sont pas utilisés.
Dans le portail développeur Discord (OAuth2 → Redirects), ajouter
`https://open.rooky.fr/access/callback`. La session dure 24 h.
Tant que ces variables sont vides, le site reste ouvert.
