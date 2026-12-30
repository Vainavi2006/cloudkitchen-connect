FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json tsconfig.json ./
COPY backend/prisma backend/prisma
RUN npm ci --no-fund --no-audit
COPY backend/src backend/src
COPY shared shared
COPY frontend frontend
RUN npm run db:generate && npm run build
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8080 PUBLIC_REVIEW=true
USER node
EXPOSE 8080
CMD ["sh","-c","npx prisma migrate deploy --schema backend/prisma/schema.prisma && npm run start"]
