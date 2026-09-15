# ==============================================
# SIMAS Frontend Dockerfile
# Production-ready multi-stage build
# ==============================================

# ==============================================
# Stage 1: Dependencies
# ==============================================
FROM node:20-alpine AS deps

RUN apk add --no-cache libc6-compat

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --legacy-peer-deps

# ==============================================
# Stage 2: Builder
# ==============================================
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build the application
RUN npm run build

# ==============================================
# Stage 3: Production Runner
# ==============================================
FROM node:20-alpine AS runner

LABEL maintainer="SIMAS Team"
LABEL description="SIMAS Frontend Application"

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init curl

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nuxtjs

WORKDIR /app

# Set ownership
RUN mkdir -p .output && chown nuxtjs:nodejs .output

# Copy built application
COPY --from=builder --chown=nuxtjs:nodejs /app/.output ./.output
COPY --from=builder --chown=nuxtjs:nodejs /app/package.json ./

# Set environment variables
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1

# Start the application
USER nuxtjs
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", ".output/server/index.mjs"]
