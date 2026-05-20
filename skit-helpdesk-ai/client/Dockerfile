# Multi-stage build for React frontend
FROM node:20-alpine AS base

WORKDIR /app

# Dependencies stage
FROM base AS dependencies
COPY client/package*.json ./
RUN npm ci && npm cache clean --force

# Build stage
FROM base AS builder
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Production stage with Nginx
FROM nginx:alpine AS production

# Copy custom nginx config
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

# Copy built files
COPY --from=builder /app/dist /usr/share/nginx/html

# Add healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
