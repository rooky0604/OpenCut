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

## Accès réservé via Discord

Le site entier est protégé par une connexion Discord dès que les variables
`DISCORD_*` sont renseignées. Seuls les membres du serveur ayant un des rôles
listés (ou le propriétaire / un administrateur du serveur) peuvent entrer.

1. https://discord.com/developers/applications → ton application (celle du bot)
   → **OAuth2** :
   - copier **Client ID** et **Client Secret** (Reset Secret si besoin) ;
   - **Redirects** → ajouter `https://open.rooky.fr/access/callback`.
2. Dans Discord : Paramètres → Avancés → **Mode développeur**, puis clic droit
   sur le serveur → *Copier l'identifiant du serveur*, et clic droit sur chaque
   rôle (Paramètres du serveur → Rôles) → *Copier l'identifiant du rôle*.
3. Variables Dokploy :

```
DISCORD_CLIENT_ID=<client id>
DISCORD_CLIENT_SECRET=<client secret>
DISCORD_GUILD_ID=<id du serveur>
DISCORD_ROLE_IDS=<id rôle modérateur>,<id rôle admin>,...
```

Si `DISCORD_ROLE_IDS` est vide, tout membre du serveur a accès. La session dure
7 jours. Le bot n'a pas besoin d'être en ligne : seule l'application OAuth2 est
utilisée.
