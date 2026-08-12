# Media Downloader

Aplicação web fullstack para download de vídeos do **YouTube**, **Facebook**, **Instagram** e **TikTok** em MP3 (áudio) e MP4 (vídeo).

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

## Plataformas Suportadas

| Plataforma | Formatos de URL aceitos |
|------------|------------------------|
| YouTube    | `youtube.com/watch?v=`, `youtu.be/`, `youtube.com/shorts/` |
| Facebook   | `facebook.com/watch`, `fb.watch/`, `facebook.com/reel/`, `facebook.com/*/videos/*` |
| Instagram  | `instagram.com/p/`, `instagram.com/reel/`, `instagram.com/tv/` |
| TikTok     | `tiktok.com/@*/video/*`, `vm.tiktok.com/*` |

## Funcionalidades

- **Seleção de plataforma**: escolha entre YouTube, Facebook, Instagram ou TikTok antes de colar o link
- **Busca de vídeo**: preview com título, thumbnail, duração, canal e views (quando disponíveis)
- **Download MP3**: extraia o áudio com qualidade selecionável (128, 192 ou 320 kbps)
- **Download MP4**: baixe o vídeo com áudio em resolução selecionável (360p a 4K)
- **Validação de URL**: valida o formato do link conforme a plataforma selecionada
- **Feedback visual**: loading com nome da plataforma, mensagens de erro específicas por plataforma
- **Download via stream**: arquivos processados via arquivo temporário e stream para não sobrecarregar a memória
- **Arquitetura extensível**: adicionar nova plataforma requer apenas um novo padrão de URL e configuração

## Tecnologias

### Frontend
- React 18 + TypeScript
- Tailwind CSS
- Axios
- Vite

### Backend
- Node.js + Express + TypeScript
- yt-dlp (via child_process)
- FFmpeg (para merge de vídeo+áudio e conversão)

## Pré-requisitos

### 1. Node.js (v18+)
Baixe em [nodejs.org](https://nodejs.org)

### 2. yt-dlp
```bash
# Windows (via pip)
pip install yt-dlp

# macOS (via Homebrew)
brew install yt-dlp

# Linux
sudo curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp
sudo chmod a+rx /usr/local/bin/yt-dlp
```

### 3. FFmpeg
```bash
# Windows (via winget)
winget install FFmpeg

# macOS (via Homebrew)
brew install ffmpeg

# Linux (Ubuntu/Debian)
sudo apt install ffmpeg
```

Verifique a instalação:
```bash
yt-dlp --version
ffmpeg -version
```

## Setup

### 1. Clone o repositório
```bash
git clone https://github.com/seu-usuario/youtube-downloader.git
cd youtube-downloader
```

### 2. Instale as dependências
```bash
cd server && npm install
cd ../client && npm install
```

### 3. Rode o projeto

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
youtube-downloader/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── PlatformSelector.tsx   # Seleção de plataforma
│   │   │   ├── UrlInput.tsx           # Input com validação por plataforma
│   │   │   ├── VideoPreview.tsx       # Preview flexível (campos opcionais)
│   │   │   └── DownloadButtons.tsx    # Download com qualidade selecionável
│   │   ├── types/
│   │   │   └── platform.ts           # Tipos e constantes de plataformas
│   │   ├── utils/
│   │   │   └── validatePlatformUrl.ts # Validação de URL por plataforma
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── ...
├── server/
│   ├── src/
│   │   ├── routes/
│   │   │   └── download.ts           # Rotas da API (multi-plataforma)
│   │   ├── services/
│   │   │   ├── downloader.ts         # Serviço unificado de download
│   │   │   └── platformConfig.ts     # Configurações por plataforma
│   │   ├── utils/
│   │   │   └── validation.ts         # Validação multi-plataforma
│   │   └── index.ts
│   └── ...
└── README.md
```

## API

### `GET /api/platforms`
Retorna a lista de plataformas suportadas.

### `POST /api/info`
Retorna informações do vídeo.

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

## Limitações

- **Instagram**: vídeos de contas privadas não podem ser baixados sem autenticação
- **Facebook**: alguns vídeos podem requerer login
- **TikTok**: vídeos privados ou removidos não estão acessíveis
- **Qualidade**: as resoluções disponíveis dependem do que a plataforma oferece para cada vídeo

## Adicionando uma nova plataforma

1. Adicione os padrões de URL em `server/src/utils/validation.ts` e `client/src/utils/validatePlatformUrl.ts`
2. Adicione a configuração em `server/src/services/platformConfig.ts`
3. Adicione a plataforma em `client/src/types/platform.ts` (com ícone SVG em `PlatformSelector.tsx`)

## Licença

MIT
