FROM node:20-slim

RUN apt-get update && apt-get install -y \
    python3 python3-pip python3-venv ffmpeg curl \
    && python3 -m pip install --break-system-packages yt-dlp curl_cffi \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY client/package*.json client/
RUN cd client && npm ci

COPY server/package*.json server/
RUN cd server && npm ci --include=dev

COPY client/ client/
COPY server/ server/

RUN cd client && npm run build
RUN cd server && npm run build

ENV NODE_ENV=production
ENV PORT=3001
EXPOSE 3001

CMD ["node", "server/dist/index.js"]
