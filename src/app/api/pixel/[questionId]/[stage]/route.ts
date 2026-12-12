import type { NextRequest } from "next/server";
import { getSessionSecret } from "@/lib/game/config";
import { readGameState } from "@/lib/game/cookie";
import { isStage } from "@/lib/game/pixel";
import { decideStageAccess } from "@/lib/game/pixel-access";
import { isValidStageSignature } from "@/lib/game/pixel-url";
import { questionRepository } from "@/lib/game/repository";
import { getStageImage } from "@/lib/media/stage-cache";

const NO_STORE = { "Cache-Control": "private, no-store" };

/**
 * Liefert eine Pixel-Stufe aus. Prüft Spielstand, Signatur und serverseitige Zeit:
 * Spätere Stufen und das scharfe Bild gibt es erst, wenn ihre Zeit erreicht bzw. die Frage beantwortet ist.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/pixel/[questionId]/[stage]">) {
  const { questionId, stage: stageParam } = await ctx.params;
  const stage = Number(stageParam);
  const state = await readGameState();
  if (!state || !isStage(stage)) return new Response(null, { status: 404, headers: NO_STORE });

  const signature = request.nextUrl.searchParams.get("s");
  if (!isValidStageSignature(getSessionSecret(), state.id, questionId, stage, signature)) {
    return new Response(null, { status: 404, headers: NO_STORE });
  }

  const access = decideStageAccess(state, questionId, stage, Date.now());
  if (access === "too-early") return new Response(null, { status: 425, headers: NO_STORE });
  if (access === "forbidden") return new Response(null, { status: 403, headers: NO_STORE });

  const question = await questionRepository.byId(questionId);
  if (!question?.mediaAssetId) return new Response(null, { status: 404, headers: NO_STORE });

  const image = await getStageImage(question.mediaAssetId, stage);
  if (!image) return new Response(null, { status: 404, headers: NO_STORE });

  return new Response(new Uint8Array(image), {
    headers: { ...NO_STORE, "Content-Type": "image/webp", "Content-Length": String(image.length) },
  });
}
