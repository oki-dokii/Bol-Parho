# For hosts that build from a container (Fly.io, Railway, Cloud Run). Render uses render.yaml instead.
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
ENV NODE_ENV=production PORT=3000
EXPOSE 3000
# Node 22 has a built-in fetch, used by the optional /api/stt proxy.
CMD ["node", "server/server.js"]
