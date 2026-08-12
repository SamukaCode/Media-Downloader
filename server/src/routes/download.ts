import { Router, Request, Response } from "express";
import fs from "fs";
import { isValidPlatform, isValidUrlForPlatform, VALID_PLATFORMS } from "../utils/validation";
import { getVideoInfo, downloadToFile } from "../services/downloader";
import { getPlatformConfig } from "../services/platformConfig";

const router = Router();

router.get("/platforms", (_req: Request, res: Response) => {
  const platforms = VALID_PLATFORMS.map((id) => {
    const config = getPlatformConfig(id);
    return {
      id,
      name: config.name,
      supportsAudio: config.supportsAudio,
      supportsVideo: config.supportsVideo,
    };
  });
  res.json(platforms);
});

router.post("/info", async (req: Request, res: Response) => {
  try {
    const { url, platform } = req.body;

    if (!url || typeof url !== "string") {
      res.status(400).json({ error: "URL é obrigatória." });
      return;
    }

    if (!platform || !isValidPlatform(platform)) {
      res.status(400).json({ error: "Selecione uma plataforma válida." });
      return;
    }

    if (!isValidUrlForPlatform(url, platform)) {
      const config = getPlatformConfig(platform);
      res.status(400).json({
        error: `O link informado não é um link válido do ${config.name}. Verifique o link ou selecione a plataforma correta.`,
      });
      return;
    }

    const info = await getVideoInfo(url, platform);
    res.json(info);
  } catch (err: any) {
    console.error("Error fetching video info:", err.message);
    res.status(500).json({ error: err.message });
  }
});

router.get("/download", async (req: Request, res: Response) => {
  let tempPath: string | null = null;

  try {
    const url = req.query.url as string;
    const platform = req.query.platform as string;
    const format = req.query.format as string;
    const quality = req.query.quality as string | undefined;

    if (!url || !platform || !isValidPlatform(platform)) {
      res.status(400).json({ error: "URL e plataforma são obrigatórios." });
      return;
    }

    if (!isValidUrlForPlatform(url, platform)) {
      res.status(400).json({ error: "URL inválida para a plataforma selecionada." });
      return;
    }

    if (format !== "mp3" && format !== "mp4") {
      res.status(400).json({ error: "Formato deve ser mp3 ou mp4." });
      return;
    }

    const info = await getVideoInfo(url, platform);
    const safeTitle = info.title.replace(/[^a-zA-Z0-9\s\-_]/g, "").trim() || "download";
    const qualityLabel = quality ? `_${quality}` : "";

    tempPath = await downloadToFile(url, platform, format, quality);

    const stat = fs.statSync(tempPath);
    const contentType = format === "mp3" ? "audio/mpeg" : "video/mp4";

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Length", stat.size);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${safeTitle}${qualityLabel}.${format}"`
    );

    const stream = fs.createReadStream(tempPath);
    stream.pipe(res);

    stream.on("end", () => {
      if (tempPath) fs.unlink(tempPath, () => {});
    });
    stream.on("error", () => {
      if (tempPath) fs.unlink(tempPath, () => {});
      if (!res.headersSent) {
        res.status(500).json({ error: "Falha no download." });
      }
    });
    req.on("close", () => {
      stream.destroy();
      if (tempPath) fs.unlink(tempPath, () => {});
    });
  } catch (err: any) {
    if (tempPath) fs.unlink(tempPath, () => {});
    console.error("Error during download:", err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    }
  }
});

export default router;
