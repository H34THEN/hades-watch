import type { GlitchLexiconTerm, GlitchLexiconChange } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { parseJsonArray } from "@/lib/arcane-tools/gl1tch-lexicon-types";

export type LexiconListQuery = {
  search?: string;
  category?: string;
  risk?: string;
  tag?: string;
  sourceContext?: string;
};

export async function listGlitchLexiconTerms(query: LexiconListQuery = {}, limit = 200) {
  const where: Record<string, unknown> = { status: "active" };

  if (query.category && query.category !== "all") {
    where.category = query.category;
  }
  if (query.risk && query.risk !== "all") {
    where.riskLevel = query.risk;
  }
  if (query.search?.trim()) {
    const q = query.search.trim();
    where.OR = [
      { term: { contains: q, mode: "insensitive" } },
      { normalizedTerm: { contains: q.toLowerCase() } },
      { shortDefinition: { contains: q, mode: "insensitive" } },
    ];
  }

  const terms = await prisma.glitchLexiconTerm.findMany({
    where,
    orderBy: [{ category: "asc" }, { term: "asc" }],
    take: limit,
  });

  if (query.tag?.trim()) {
    const tag = query.tag.trim().toLowerCase();
    return terms.filter((t) => parseJsonArray(t.tags).some((x) => x.toLowerCase() === tag));
  }

  if (query.sourceContext?.trim()) {
    const ctx = query.sourceContext.trim().toLowerCase();
    return terms.filter((t) => {
      const tags = parseJsonArray(t.tags).map((x) => x.toLowerCase());
      const platforms = parseJsonArray(t.platformContext).map((x) => x.toLowerCase());
      return tags.includes(ctx) || platforms.includes(ctx);
    });
  }

  return terms;
}

export async function getGlitchLexiconTermBySlug(slug: string) {
  return prisma.glitchLexiconTerm.findFirst({
    where: { slug, status: "active" },
    include: {
      changes: { orderBy: { observedAt: "desc" }, take: 20 },
    },
  });
}

export async function getGlitchLexiconStats() {
  const [total, categories, recent, pending] = await Promise.all([
    prisma.glitchLexiconTerm.count({ where: { status: "active" } }),
    prisma.glitchLexiconTerm.groupBy({
      by: ["category"],
      where: { status: "active" },
      _count: true,
    }),
    prisma.glitchLexiconTerm.count({
      where: {
        status: "active",
        updatedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
    }),
    prisma.glitchLexiconSubmission.count({ where: { status: "pending" } }),
  ]);

  return { total, categoryCount: categories.length, recentlyUpdated: recent, pendingSubmissions: pending };
}

export async function listGlitchLexiconChanges(limit = 100) {
  return prisma.glitchLexiconChange.findMany({
    orderBy: { observedAt: "desc" },
    take: limit,
    include: { term: { select: { slug: true, term: true, category: true, riskLevel: true } } },
  });
}

export async function getRelatedGlitchTerms(term: GlitchLexiconTerm, limit = 6) {
  return prisma.glitchLexiconTerm.findMany({
    where: {
      status: "active",
      category: term.category,
      id: { not: term.id },
    },
    take: limit,
    orderBy: { term: "asc" },
  });
}

export async function listUserGlitchSubmissions(userId: string) {
  return prisma.glitchLexiconSubmission.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function listPendingGlitchSubmissions(limit = 50) {
  return prisma.glitchLexiconSubmission.findMany({
    where: { status: "pending" },
    orderBy: { createdAt: "asc" },
    take: limit,
    include: { user: { select: { name: true, email: true } } },
  });
}

export function parseJsonStringArray(raw: unknown): string[] {
  return parseJsonArray(raw);
}

export type LexiconChangeWithTerm = GlitchLexiconChange & {
  term: { slug: string; term: string; category: string; riskLevel: string };
};
