FROM node:20-alpine

WORKDIR /app

# Install build deps for better-sqlite3
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm ci --only=production

COPY . .

# Create data directory
RUN mkdir -p data

# Seed DB on first run
RUN node src/database/seed.js || true

EXPOSE 5000
CMD ["node", "src/server.js"]
