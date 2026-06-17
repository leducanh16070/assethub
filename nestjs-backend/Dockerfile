# ====================================================================
# Multi-Stage Production Dockerfile for Asset Hub NestJS Backend
# ====================================================================

# --- Stage 1: Build & Compile TypeScript Code ---
FROM node:20-alpine AS builder
WORKDIR /app

# Install apk build tools for native npm module compilations (e.g., bcrypt)
RUN apk add --no-cache python3 make g++

# Copy package descriptors
COPY package*.json ./

# Install development dependencies to execute typescript compiling
RUN npm ci

# Copy full application codebases
COPY . .

# Build NestJS production asset files inside ./dist
RUN npm run build

# --- Stage 2: Install Production Dependencies Only ---
FROM node:20-alpine AS dependencies-install
WORKDIR /app
COPY package*.json ./
RUN apk add --no-cache python3 make g++ && \
    npm ci --only=production

# --- Stage 3: Lightweight Production Container ---
FROM node:20-alpine AS runner
WORKDIR /app

# Ensure we use production environment setting
ENV NODE_ENV=production

# Copy built bundles and production node dependencies
COPY --from=builder /app/dist ./dist
COPY --from=dependencies-install /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

# Copy environment template for diagnostic assistance
COPY --from=builder /app/.env.example ./.env

# Use a non-privileged system user for process containment
USER node

# Expose server ingress port
EXPOSE 3001

# Define startup command
CMD ["node", "dist/src/main"]
