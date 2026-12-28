# Builds and runs the API. Used for deploys, not for local development.

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
# only the packages needed to run, not the ones for building and testing
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/prisma7.config.ts ./
USER node
EXPOSE 4100
# bring the database up to date, then start the server
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]
