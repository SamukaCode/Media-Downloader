FROM node:20-slim

RUN apt-get update && apt-get install -y \
    python3 python3-pip python3-venv ffmpeg curl \
    && python3 -m pip install --break-system-packages "yt-dlp[default]" curl_cffi \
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

# Atualiza o yt-dlp em segundo plano a cada inicialização (as plataformas mudam com frequência)
CMD ["sh", "-c", "(python3 -m pip install -U -q --break-system-packages 'yt-dlp[default]' curl_cffi >/dev/null 2>&1 &) ; exec node server/dist/index.js"]
