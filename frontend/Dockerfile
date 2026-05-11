# syntax=docker/dockerfile:1.7
FROM node:22-alpine

# Allow swapping npm registry at build time. Defaults to Iranian RunFlare mirror.
# Override for non-Iran users:
#   docker compose build frontend --build-arg NPM_REGISTRY=https://registry.npmjs.org/
ARG NPM_REGISTRY=https://registry.npmmirror.com/

WORKDIR /app

# Configure npm: registry + retries + longer timeouts
RUN npm config set registry "${NPM_REGISTRY}" \
 && npm config set fetch-retries 5 \
 && npm config set fetch-retry-mintimeout 60000 \
 && npm config set fetch-retry-maxtimeout 600000 \
 && npm config set fetch-timeout 600000

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
