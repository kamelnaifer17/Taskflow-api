FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN apk add --no-cache bash git python3 make g++ \
    && npm ci

COPY . .

RUN npx prisma generate

RUN npm run build

FROM node:20-alpine
WORKDIR /app

RUN apk add --no-cache bash

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma


ENV NODE_ENV=production
CMD ["node", "dist/main.js"]
