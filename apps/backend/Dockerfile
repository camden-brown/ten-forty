FROM node:24-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the backend
RUN npx nx build backend

# Expose port
EXPOSE 3000

# Start the backend
CMD ["node", "dist/apps/backend/src/main.js"]
