# Media Downloader

Aplicacao web fullstack para download de videos do **YouTube**, **Facebook**, **Instagram** e **TikTok** em MP3 (audio) e MP4 (video).

[![Deploy](https://img.shields.io/badge/Deploy-Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://media-downloader-ut3m.onrender.com)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

## Demo

**Acesse agora:** [https://media-downloader-ut3m.onrender.com](https://media-downloader-ut3m.onrender.com)

> O servidor pode levar alguns segundos para iniciar caso esteja inativo (free tier do Render).

![Media Downloader - Tela inicial](docs/screenshot-home.png)

## Plataformas Suportadas

| Plataforma | Formatos de URL aceitos |
|------------|------------------------|
| YouTube    | `youtube.com/watch?v=`, `youtu.be/`, `youtube.com/shorts/` |
| Facebook   | `facebook.com/watch`, `fb.watch/`, `facebook.com/reel/`, `facebook.com/*/videos/*` |
| Instagram  | `instagram.com/p/`, `instagram.com/reel/`, `instagram.com/tv/` |
| TikTok     | `tiktok.com/@*/video/*`, `vm.tiktok.com/*` |

## Funcionalidades

- **Selecao de plataforma**: escolha entre YouTube, Facebook, Instagram ou TikTok antes de colar o link
- **Busca de video**: preview com titulo, thumbnail, duracao, canal e views (quando disponiveis)
- **Download MP3**: extraia o audio com qualidade selecionavel (128, 192 ou 320 kbps)
- **Download MP4**: baixe o video com audio em resolucao selecionavel (360p a 4K)
- **Validacao de URL**: valida o formato do link conforme a plataforma selecionada
- **Feedback visual**: loading com nome da plataforma, mensagens de erro especificas por plataforma
- **Download via stream**: arquivos processados via arquivo temporario e stream para nao sobrecarregar a memoria
- **Arquitetura extensivel**: adicionar nova plataforma requer apenas um novo padrao de URL e configuracao

## Tecnologias

### Frontend
- React 18 + TypeScript
- Tailwind CSS
- Axios
- Vite

### Backend
- Node.js + Express + TypeScript
- yt-dlp (via child_process)
- FFmpeg (para merge de video+audio e conversao)

### Deploy
- Docker (multi-stage build)
- Render (Web Service)

## Rodando localmente

### Pre-requisitos

- **Node.js** v18+ ([nodejs.org](https://nodejs.org))
- **yt-dlp** (`pip install yt-dlp`)
- **FFmpeg** (`winget install FFmpeg` / `brew install ffmpeg` / `apt install ffmpeg`)

Verifique a instalacao:
```bash
yt-dlp --version
ffmpeg -version
```

### Setup

```bash
# Clone o repositorio
git clone https://github.com/SamukaCode/Media-Downloader.git
cd Media-Downloader

# Instale as dependencias
cd server && npm install
cd ../client && npm install
```

### Executando

Em dois terminais:

**Backend (porta 3001):**
```bash
cd server
npm run dev
```

**Frontend (porta 5173):**
```bash
cd client
npm run dev
```

Acesse: [http://localhost:5173](http://localhost:5173)

## Estrutura do Projeto

```
Media-Downloader/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── PlatformSelector.tsx   # Selecao de plataforma
│   │   │   ├── UrlInput.tsx           # Input com validacao por plataforma
│   │   │   ├── VideoPreview.tsx       # Preview flexivel (campos opcionais)
│   │   │   └── DownloadButtons.tsx    # Download com qualidade selecionavel
│   │   ├── types/
│   │   │   └── platform.ts           # Tipos e constantes de plataformas
│   │   ├── utils/
│   │   │   └── validatePlatformUrl.ts # Validacao de URL por plataforma
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── ...
├── server/
│   ├── src/
│   │   ├── routes/
│   │   │   └── download.ts           # Rotas da API (multi-plataforma)
│   │   ├── services/
│   │   │   ├── downloader.ts         # Servico unificado de download
│   │   │   └── platformConfig.ts     # Configuracoes por plataforma
│   │   ├── utils/
│   │   │   └── validation.ts         # Validacao multi-plataforma
│   │   └── index.ts
│   └── ...
├── Dockerfile
├── render.yaml
└── README.md
```

## API

### `GET /api/platforms`
Retorna a lista de plataformas suportadas.

### `POST /api/info`
Retorna informacoes do video.

**Request:**
```json
{ "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ", "platform": "youtube" }
```

**Response:**
```json
{
  "platform": "YouTube",
  "title": "Rick Astley - Never Gonna Give You Up",
  "thumbnail": "https://...",
  "duration": 212,
  "durationFormatted": "3:32",
  "channel": "Rick Astley",
  "viewCount": 1500000000,
  "videoFormats": [
    { "quality": "360p", "height": 360, "filesize": 35000000, "filesizeFormatted": "33.4 MB" }
  ],
  "audioFormats": [
    { "quality": "128 kbps", "bitrate": 128, "filesize": 3392000, "filesizeFormatted": "3.2 MB" }
  ]
}
```

### `GET /api/download?url={url}&platform={platform}&format={mp3|mp4}&quality={quality}`
Retorna o arquivo para download.

## Limitacoes

- **Instagram**: videos de contas privadas nao podem ser baixados sem autenticacao
- **Facebook**: alguns videos podem requerer login
- **TikTok**: videos privados ou removidos nao estao acessiveis
- **Qualidade**: as resolucoes disponiveis dependem do que a plataforma oferece para cada video

## Adicionando uma nova plataforma

1. Adicione os padroes de URL em `server/src/utils/validation.ts` e `client/src/utils/validatePlatformUrl.ts`
2. Adicione a configuracao em `server/src/services/platformConfig.ts`
3. Adicione a plataforma em `client/src/types/platform.ts` (com icone SVG em `PlatformSelector.tsx`)

## Licenca

MIT
