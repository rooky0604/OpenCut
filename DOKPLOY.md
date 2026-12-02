# Déploiement sur Dokploy

Cette configuration déploie l'application web OpenCut avec TanStack Start/Nitro
sur le port interne `3000`. L'API Cloudflare et l'application desktop ne sont pas
requises par l'interface web actuelle.

## Configuration Dokploy

1. Pousser ce dépôt sur GitHub, GitLab, Bitbucket ou Gitea.
2. Dans Dokploy, créer un projet puis un service **Docker Compose** (pas Stack).
3. Sélectionner le dépôt et la branche à déployer.
4. Conserver `docker-compose.yml` comme chemin du fichier Compose, puis lancer
   **Deploy**.
5. Dans l'onglet **Domains**, ajouter le domaine avec :
   - Service : `opencut`
   - Container port : `3000`
   - Path : `/`
   - HTTPS : activé
6. Faire pointer au préalable l'enregistrement DNS `A` du domaine vers l'adresse
   IPv4 du serveur Dokploy (et `AAAA` seulement si IPv6 fonctionne sur le serveur).

Le Compose utilise `expose` plutôt que `ports` : Traefik joint directement le
conteneur sans publier le port 3000 sur Internet.

## Vérification

Après le déploiement, les logs doivent contenir le démarrage du serveur Nitro.
Le conteneur doit passer à l'état `healthy` et la page `/` doit répondre en HTTP
200. En cas de `Bad Gateway`, vérifier que le domaine Dokploy cible bien le
service `opencut` et le port `3000`.

## Variables d'environnement

Aucune variable n'est nécessaire pour l'application web actuelle. La variable
`R2_BUCKET` du fichier `.env.example` sert uniquement à une tâche manuelle
d'envoi des logos vers Cloudflare R2 ; elle n'est pas requise dans Dokploy.
