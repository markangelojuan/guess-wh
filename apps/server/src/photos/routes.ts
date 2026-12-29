import multipart from "@fastify/multipart";
import type { FastifyInstance } from "fastify";
import sharp from "sharp";
import { LIMITS, UPLOAD_PATH, cardFormSchema } from "@guess-wh/shared";
import type { Room } from "../rooms/types";
import { getPhoto, saveCard } from "./store";

const BLUR_SIGMAS = [28, 14, 6]; // stages 0..2, stage 3 is the sharp image
const ALLOWED = ["jpeg", "png", "webp"];
const SERVER_MAX_BYTES = 8 * 1024 * 1024;

async function processPhoto(input: Buffer): Promise<Buffer[]> {
  const img = sharp(input, { limitInputPixels: 60_000_000 });
  const { format } = await img.metadata();
  if (!format || !ALLOWED.includes(format))
    throw new Error("unsupported format");

  // .rotate() first applies the EXIF orientation; re-encoding drops all metadata
  const full = await img
    .rotate()
    .resize(LIMITS.PHOTO_MAX_SIDE_PX, LIMITS.PHOTO_MAX_SIDE_PX, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .jpeg({ quality: 85 })
    .toBuffer();

  const blurred = await Promise.all(
    BLUR_SIGMAS.map((s) =>
      sharp(full).blur(s).jpeg({ quality: 70 }).toBuffer(),
    ),
  );
  return [...blurred, full];
}

interface Deps {
  getRoom: (code: string) => Room | undefined;
  onCardChange: (room: Room) => void;
}

export async function registerPhotoRoutes(app: FastifyInstance, deps: Deps) {
  await app.register(multipart, {
    limits: { fileSize: SERVER_MAX_BYTES, files: 1, fields: 8 },
  });

  app.post(UPLOAD_PATH, async (req, reply) => {
    const fields: Record<string, string> = {};
    let file: Buffer | null = null;
    try {
      for await (const part of req.parts()) {
        if (part.type === "file") file = await part.toBuffer();
        else if (typeof part.value === "string")
          fields[part.fieldname] = part.value;
      }
    } catch {
      return reply.code(413).send({
        ok: false,
        error: `Upload failed or photo too large (max ${SERVER_MAX_BYTES / 1024 / 1024} MB)`,
      });
    }

    const form = cardFormSchema.safeParse(fields);
    if (!form.success || !file)
      return reply.code(400).send({ ok: false, error: "Invalid input" });

    const { code, playerId, token, answer } = form.data;
    const room = deps.getRoom(code.toUpperCase());
    const player = room?.players.get(playerId);
    if (!room || !player || player.token !== token) {
      return reply.code(403).send({ ok: false, error: "Not allowed" });
    }
    if (room.phase !== "CARD_PREP") {
      return reply.code(409).send({
        ok: false,
        error: "Cards can only be prepared before the game",
      });
    }

    let stages: Buffer[];
    try {
      stages = await processPhoto(file);
    } catch {
      return reply
        .code(400)
        .send({ ok: false, error: "Use a JPG, PNG or WebP photo" });
    }

    if (
      deps.getRoom(room.code) !== room ||
      room.players.get(playerId) !== player ||
      room.phase !== "CARD_PREP"
    ) {
      return reply
        .code(409)
        .send({ ok: false, error: "Card preparation has ended" });
    }

    saveCard(room.code, player.id, answer, stages);
    player.hasCard = true;
    deps.onCardChange(room);
    return { ok: true };
  });

  // Ids are random and only ever sent to clients once the stage is unlocked
  app.get<{ Params: { id: string } }>("/photo/:id", async (req, reply) => {
    const buf = getPhoto(req.params.id);
    if (!buf) return reply.code(404).send();
    return reply
      .header("Content-Type", "image/jpeg")
      .header("Cache-Control", "private, max-age=600")
      .send(buf);
  });
}
