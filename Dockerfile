# ==============================================
# SIMAS Frontend Dockerfile
# Bun for dependencies, Node 22 for build + runtime
# (Nuxt 4 requires Node ^22.19 || ^24.11)
# ==============================================

# ==============================================
# Stage 1: Base (Node 22 + Bun)
# ==============================================
FROM node:22-alpine AS base

RUN apk add --no-cache libc6-compat
COPY --from=oven/bun:1.4.0-alpine /usr/local/bin/bun /usr/local/bin/bun

WORKDIR /app

# ==============================================
# Stage 2: Dependencies
# ==============================================
FROM base AS deps

COPY package.json bun.lock ./

# --ignore-scripts: postinstall (nuxt prepare) needs the sources; the build stage runs it
RUN bun install --frozen-lockfile --ignore-scripts

# ==============================================
# Stage 3: Builder
# ==============================================
FROM base AS builder

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN bun run build

# ==============================================
# Stage 4: Production Runner
# ==============================================
FROM node:22-alpine AS runner

LABEL maintainer="SIMAS Team"
LABEL description="SIMAS Frontend Application"

# apk upgrade: patched OS packages. dumb-init: signal handling. curl: healthcheck.
# npm and yarn are removed: the server only runs `node`, and scanners flag their bundled packages.
RUN apk upgrade --no-cache && \
    apk add --no-cache dumb-init curl && \
    rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx \
           /opt/yarn-* /usr/local/bin/yarn /usr/local/bin/yarnpkg

# Non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nuxtjs

WORKDIR /app

RUN mkdir -p .output && chown nuxtjs:nodejs .output

COPY --from=builder --chown=nuxtjs:nodejs /app/.output ./.output

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

EXPOSE 3000

# GET /health is served by server/routes/health.get.ts
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1

USER nuxtjs
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", ".output/server/index.mjs"]
