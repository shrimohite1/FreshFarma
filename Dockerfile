# =======================================================
# FreshFarma Production Multi-Stage Dockerfile
# Robust, secure, and deployable to any cloud platform:
# Google Cloud Run, AWS ECS / App Runner, Render, Railway,
# DigitalOcean App Platform, Fly.io, Heroku, or standard VPS
# =======================================================

# Stage 1: Build Frontend Assets and Backend Bundle
FROM node:20-alpine AS builder

WORKDIR /app

# Install build dependencies
COPY package*.json ./
RUN npm ci --prefer-offline || npm install

# Copy source code
COPY . .

# Build Vite frontend & server bundle
RUN npm run build

# Stage 2: Production Minimal Runner
FROM node:20-alpine AS runner

WORKDIR /app

# Set production environment variables
ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

# Install production-only dependencies
COPY package*.json ./
RUN npm ci --omit=dev --prefer-offline || npm install --omit=dev

# Copy compiled artifacts from builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/public ./public
COPY --from=builder /app/index.html ./index.html

# Create persistent data volume directory
RUN mkdir -p /app/data && chown -R node:node /app

# Switch to non-root user for enterprise container security
USER node

# Expose standard port 3000 (can be overridden by $PORT)
EXPOSE 3000

# Health check probe
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/api/health || exit 1

# Start the optimized Node production server
CMD ["node", "dist/server.cjs"]
