# syntax=docker/dockerfile:1

##################
# Stage 1: Base image with system dependencies
##################
FROM node:22-slim AS base

# Set working directory
WORKDIR /app

# # Install build dependencies for native modules if needed
# RUN apt-get update && apt-get install -y \
#     python3 \
#     make \
#     g++ \
#     && rm -rf /var/lib/apt/lists/*

##################
# Stage 2: Dependencies installation
##################
FROM base AS build

# Copy package files for dependency installation
COPY package.json package-lock.json ./

# Install all dependencies
RUN --mount=type=cache,target=/root/.npm \
    npm ci --ignore-scripts

# Copy source code
COPY . .

# Build the application
RUN npm run build

##################
# Stage 3: Production stage with distroless
##################
FROM gcr.io/distroless/nodejs22-debian12:nonroot AS production

# Set working directory
WORKDIR /app

# Copy only the production dependencies
COPY --from=build /app/dist /app/dist
COPY --from=build /app/node_modules /app/node_modules

# Set environment variables
ENV NODE_ENV=production

# Set port
ARG PORT=4242
ENV PORT=${PORT}

# Default command for production
CMD ["dist/app.js"]
