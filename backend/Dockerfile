FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN apk add --no-cache openssl
RUN npm install
COPY . .
RUN npx prisma generate
EXPOSE 4000
ENV NODE_ENV=development
CMD ["npx", "ts-node-dev", "--respawn", "--transpile-only", "src/index.ts"]
