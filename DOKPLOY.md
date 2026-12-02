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

La connexion passe par bot.rooky.fr, comme « Accès modo » des sites
redirection : la page de connexion d'OpenCut envoie sur `bot.rooky.fr/sso`, qui
connecte la personne avec Discord, vérifie son rôle (modérateur ou plus) et la
renvoie avec un jeton signé. Sans connexion, rien n'est accessible.

Une seule clé, la même des deux côtés :

- bot.rooky.fr : `EXTERNAL_APPS=opencut|https://open.rooky.fr|<clé>|moderator`
- OpenCut (Dokploy) : `ROOKY_API_KEY=<clé>`

Aucune variable Discord n'est nécessaire côté OpenCut. La session dure 24 h.
Tant que `ROOKY_API_KEY` est vide, la page affiche « Connexion indisponible ».

Logo de la page de connexion : `ACCESS_LOGO_URL=<adresse https de l'image>`
(par exemple le logo du site de redirection). Vide = logo OpenCut.
