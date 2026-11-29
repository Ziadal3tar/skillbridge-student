FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit
COPY . .
ARG API_BASE_URL
RUN test -n "$API_BASE_URL" && npm run build -- --configuration production

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
COPY --from=build /app/dist/edu-fe ./dist/edu-fe
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4000
USER node
EXPOSE 4000
CMD ["node", "dist/edu-fe/server/server.mjs"]
