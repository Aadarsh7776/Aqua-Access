# --- Build Stage ---
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies first for caching layers
COPY package*.json ./
RUN npm ci

# Copy rest of the code
COPY . .

# Build the Next.js app 
RUN npm run build

# --- Production Stage ---
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV production

# Copy necessary files from the builder
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
# (If you add a public folder later for static assets, uncomment the line below)
# COPY --from=builder /app/public ./public

EXPOSE 3000

# Start Next.js in production mode
CMD ["npm", "start"]
