import { prisma } from "@/lib/prisma";
import { processSourceRewards } from "@/lib/rewards/reward-pipeline";

const QUOTE_QUEST_SLUG = "forum-quest-quote-signal";
const RECEIVE_ECHO_SLUG = "forum-quest-receive-echo";

function startOfWeek(): Date {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function getPlayerLabel(userId: string): Promise<string> {
  const character = await prisma.character.findUnique({
    where: { userId },
    select: { callsign: true },
  });
  if (character?.callsign) return character.callsign;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });
  return user?.name ?? "An operative";
}

async function hasRecentEchoSubmission(userId: string, promptId: string): Promise<boolean> {
  const since = startOfWeek();
  const existing = await prisma.mmoPlayableSubmission.findFirst({
    where: {
      userId,
      promptId,
      createdAt: { gte: since },
      status: { in: ["APPROVED", "AUTO_COMPLETED", "PENDING"] },
    },
  });
  return !!existing;
}

async function createEchoQuestSubmission(input: {
  userId: string;
  promptSlug: string;
  threadUrl: string;
  commentId: string;
  proofPrefix: "echo-quote" | "echo-received";
}): Promise<void> {
  const prompt = await prisma.mmoPlayablePrompt.findUnique({ where: { slug: input.promptSlug } });
  if (!prompt) return;

  if (await hasRecentEchoSubmission(input.userId, prompt.id)) return;

  const proofText = `${input.proofPrefix}:${input.commentId}`;
  const duplicate = await prisma.mmoPlayableSubmission.findFirst({
    where: { userId: input.userId, promptId: prompt.id, proofText },
  });
  if (duplicate) return;

  const character = await prisma.character.findUnique({
    where: { userId: input.userId },
    select: { id: true },
  });

  const submission = await prisma.mmoPlayableSubmission.create({
    data: {
      promptId: prompt.id,
      userId: input.userId,
      characterId: character?.id ?? null,
      url: input.threadUrl.slice(0, 500),
      proofText,
      status: "PENDING",
      visibility: "private",
    },
  });

  const player = await getPlayerLabel(input.userId);
  const pendingMessage =
    input.promptSlug === QUOTE_QUEST_SLUG
      ? `${player} echoed a signal through the forum relay (review pending).`
      : `${player} received an echo in the forum relay (review pending).`;

  await prisma.mmoFieldLog.create({
    data: {
      userId: input.userId,
      characterId: character?.id ?? null,
      message: pendingMessage,
      visibility: "private",
      status: "ACTIVE",
    },
  });

  await processSourceRewards({
    userId: input.userId,
    characterId: character?.id ?? null,
    sourceType: "play_prompt",
    sourceSlug: prompt.slug,
    sourceId: submission.id,
    reviewApproved: false,
  });
}

/**
 * Records quote-reply echo quest submissions for quoter and quoted author.
 * Does not copy quote body into public Field Logs. One eligible grant per weekly window.
 */
export async function tryRecordQuoteEchoQuests(input: {
  quoterUserId: string;
  quotedAuthorId: string | null;
  threadUrl: string;
  commentId: string;
}): Promise<void> {
  if (!input.quotedAuthorId || input.quotedAuthorId === input.quoterUserId) return;

  await createEchoQuestSubmission({
    userId: input.quoterUserId,
    promptSlug: QUOTE_QUEST_SLUG,
    threadUrl: input.threadUrl,
    commentId: input.commentId,
    proofPrefix: "echo-quote",
  });

  await createEchoQuestSubmission({
    userId: input.quotedAuthorId,
    promptSlug: RECEIVE_ECHO_SLUG,
    threadUrl: input.threadUrl,
    commentId: input.commentId,
    proofPrefix: "echo-received",
  });
}
