FROM oven/bun:1.3.11 AS build

WORKDIR /app/apps/web

COPY bunfig.toml /app/bunfig.toml
COPY apps/web/package.json ./package.json
RUN bun install

COPY apps/web/ ./

ENV DEPLOY_TARGET=node
RUN bun run build

FROM node:22-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

COPY --from=build --chown=node:node /app/apps/web/.output/ ./

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"

CMD ["node", "server/index.mjs"]
