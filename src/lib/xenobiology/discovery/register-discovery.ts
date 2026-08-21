import { Prisma } from "@/generated/prisma/client";
import { writeAuditLog } from "@/lib/audit";
import { rateLimitOrThrow, RateLimitError } from "@/lib/rate-limit";
import { entityTypeFromPrisma } from "@/lib/xenobiology/enums";
import { XenobiologyServiceError } from "@/lib/xenobiology/errors";
import {
  DISCOVERY_REGISTER_OPERATION,
  requireIdempotencyKey,
  resolveIdempotency,
  storeIdempotencyResult,
} from "@/lib/xenobiology/idempotency";
import { hashIdempotencyRequest } from "@/lib/xenobiology/idempotency-hash";
import { getDiscovererPublicDisplay } from "@/lib/xenobiology/discoverer-display";
import { assertRecordFingerprintMatchesSealed } from "@/lib/xenobiology/seal-identity";
import { getMyXenobiologyRecord } from "@/lib/xenobiology/queries";
import { sanitizeRecordTitle } from "@/lib/xenobiology/schema";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export type DiscoveryRegistrationStatus =
  | "REGISTERED_BY_CALLER"
  | "ALREADY_REGISTERED_BY_CALLER"
  | "ALREADY_REGISTERED_BY_OTHER"
  | "REJECTED_PAYLOAD"
  | "UNSUPPORTED_IDENTITY_SCHEMA";

export type DiscoveryRegistrationResult = {
  status: DiscoveryRegistrationStatus;
  registryEntry: {
    id: string;
    fingerprint: string;
    displayCode: string;
    entityType: string;
  };
  claim: {
    isFirstDiscovery: boolean;
    discoverer?: Awaited<ReturnType<typeof getDiscovererPublicDisplay>>;
  };
  publication: {
    id: string;
    state: "published";
  };
};

const publicationInputSchema = z.object({
  publicTitle: z.string().trim().min(1).max(160),
  publicSummary: z.string().trim().max(2000).optional(),
  publicFieldNote: z.string().trim().max(5000).optional(),
  publicationConsent: z.literal(true),
  attributionConsent: z.literal(true),
});

export type RegisterDiscoveryInput = {
  userId: string;
  recordId: string;
  idempotencyKey: string;
  fullFingerprint: string;
  publication: z.infer<typeof publicationInputSchema>;
};

async function enforceRegistrationRateLimit(userId: string): Promise<void> {
  try {
    await rateLimitOrThrow(
      { key: `xeno:register:day:${userId}`, limit: 20, windowSec: 86400 },
      "Temporary daily Xenobiology registration limit reached.",
    );
    await rateLimitOrThrow(
      { key: `xeno:register:burst:${userId}`, limit: 5, windowSec: 300 },
      "Too many registration attempts. Please wait before trying again.",
    );
  } catch (error) {
    if (error instanceof RateLimitError) {
      throw new XenobiologyServiceError("RATE_LIMITED", error.message, 429);
    }
    throw error;
  }
}

export async function registerDiscovery(
  input: RegisterDiscoveryInput,
): Promise<DiscoveryRegistrationResult> {
  await enforceRegistrationRateLimit(input.userId);

  const idempotencyKey = requireIdempotencyKey(input.idempotencyKey);
  const publicationParsed = publicationInputSchema.safeParse(input.publication);
  if (!publicationParsed.success) {
    throw new XenobiologyServiceError(
      "PUBLICATION_CONSENT_REQUIRED",
      publicationParsed.error.issues[0]?.message ?? "Publication consent is required.",
    );
  }

  const requestHash = hashIdempotencyRequest({
    recordId: input.recordId,
    fullFingerprint: input.fullFingerprint,
    publication: publicationParsed.data,
  });

  const idempotency = await resolveIdempotency<DiscoveryRegistrationResult>({
    userId: input.userId,
    operation: DISCOVERY_REGISTER_OPERATION,
    key: idempotencyKey,
    requestHash,
  });
  if (idempotency.kind === "replay") return idempotency.result;
  if (idempotency.kind === "conflict") {
    throw new XenobiologyServiceError(
      "IDEMPOTENCY_KEY_REUSED",
      "This idempotency key was already used with a different registration request.",
    );
  }

  const record = await getMyXenobiologyRecord(input.userId, input.recordId);
  if (!record) {
    throw new XenobiologyServiceError("RECORD_NOT_OWNED", "Record not found.");
  }
  if (record.recordState === "ARCHIVED" || record.deletedAt) {
    throw new XenobiologyServiceError("RECORD_ARCHIVED", "Archived records cannot be registered.");
  }
  if (record.discoverySource === "FIELD_ENCOUNTER") {
    throw new XenobiologyServiceError(
      "FIELD_ENCOUNTER_NOT_VERIFIED",
      "Field Encounter registration requires server verification.",
    );
  }
  if (record.identitySchemaVersion !== "xenobiology.identity.v1") {
    throw new XenobiologyServiceError(
      "UNSUPPORTED_IDENTITY_SCHEMA",
      "Unsupported identity schema version.",
    );
  }

  const sealed = await assertRecordFingerprintMatchesSealed(record);
  if (sealed.fullFingerprint !== input.fullFingerprint.toLowerCase()) {
    throw new XenobiologyServiceError(
      "FINGERPRINT_MISMATCH",
      "Submitted fingerprint does not match the sealed identity.",
    );
  }

  const entityType = entityTypeFromPrisma(record.entityType);

  const result = await prisma.$transaction(async (tx) => {
    let registryEntry = await tx.xenobiologyRegistryEntry.findUnique({
      where: {
        identitySchemaVersion_fullFingerprint: {
          identitySchemaVersion: sealed.identitySchemaVersion,
          fullFingerprint: sealed.fullFingerprint,
        },
      },
      include: { discoveryClaim: true },
    });

    let status: DiscoveryRegistrationStatus | undefined;

    if (!registryEntry) {
      try {
        const created = await tx.xenobiologyRegistryEntry.create({
          data: {
            identitySchemaVersion: sealed.identitySchemaVersion,
            entityType: record.entityType,
            fullFingerprint: sealed.fullFingerprint,
            displayFingerprint: sealed.displayFingerprint,
            canonicalIdentity: sealed.canonicalIdentity,
            identityPayload: record.identityPayload as Prisma.InputJsonValue,
            discoverySource: record.discoverySource,
          },
        });
        await tx.xenobiologyDiscoveryClaim.create({
          data: {
            registryEntryId: created.id,
            discovererId: input.userId,
            discoverySource: record.discoverySource,
          },
        });
        registryEntry = await tx.xenobiologyRegistryEntry.findUniqueOrThrow({
          where: { id: created.id },
          include: { discoveryClaim: true },
        });
        status = "REGISTERED_BY_CALLER";
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2002"
        ) {
          registryEntry = await tx.xenobiologyRegistryEntry.findUniqueOrThrow({
            where: {
              identitySchemaVersion_fullFingerprint: {
                identitySchemaVersion: sealed.identitySchemaVersion,
                fullFingerprint: sealed.fullFingerprint,
              },
            },
            include: { discoveryClaim: true },
          });
        } else {
          throw error;
        }
      }
    }

    if (status === undefined) {
      const claim = registryEntry!.discoveryClaim;
      if (!claim) {
        throw new XenobiologyServiceError("REJECTED_PAYLOAD", "Registry entry missing discovery claim.");
      }
      status =
        claim.discovererId === input.userId
          ? "ALREADY_REGISTERED_BY_CALLER"
          : "ALREADY_REGISTERED_BY_OTHER";
    }

    const existingPublication = await tx.xenobiologyPublication.findFirst({
      where: {
        recordId: record.id,
        state: "PUBLISHED",
      },
    });

    let publication;
    if (existingPublication) {
      publication = await tx.xenobiologyPublication.update({
        where: { id: existingPublication.id },
        data: {
          publicTitle: sanitizeRecordTitle(publicationParsed.data.publicTitle),
          publicSummary: publicationParsed.data.publicSummary ?? null,
          publicFieldNote: publicationParsed.data.publicFieldNote ?? null,
          registryEntryId: registryEntry!.id,
        },
      });
    } else {
      publication = await tx.xenobiologyPublication.create({
        data: {
          recordId: record.id,
          registryEntryId: registryEntry!.id,
          publisherId: input.userId,
          entityType: record.entityType,
          publicTitle: sanitizeRecordTitle(publicationParsed.data.publicTitle),
          publicSummary: publicationParsed.data.publicSummary ?? null,
          publicFieldNote: publicationParsed.data.publicFieldNote ?? null,
          state: "PUBLISHED",
          publishedAt: new Date(),
        },
      });
    }

    await tx.xenobiologyRecord.update({
      where: { id: record.id },
      data: {
        registryEntryId: registryEntry!.id,
        identityLocked: true,
      },
    });

    const claim = registryEntry!.discoveryClaim!;
    const discoverer =
      status === "ALREADY_REGISTERED_BY_OTHER"
        ? await getDiscovererPublicDisplay(claim.discovererId)
        : undefined;

    return {
      status: status,
      registryEntry: {
        id: registryEntry!.id,
        fingerprint: registryEntry!.fullFingerprint,
        displayCode: registryEntry!.displayFingerprint,
        entityType,
      },
      claim: {
        isFirstDiscovery: claim.discovererId === input.userId,
        discoverer,
      },
      publication: {
        id: publication.id,
        state: "published" as const,
      },
    };
  });

  await writeAuditLog({
    action:
      result.status === "REGISTERED_BY_CALLER"
        ? "xenobiology.discovery.registered"
        : result.status === "ALREADY_REGISTERED_BY_CALLER"
          ? "xenobiology.discovery.duplicate_self"
          : "xenobiology.discovery.duplicate_other",
    actorId: input.userId,
    metadata: {
      recordId: input.recordId,
      registryEntryId: result.registryEntry.id,
      entityType: result.registryEntry.entityType,
      displayFingerprint: result.registryEntry.displayCode,
      result: result.status,
    },
  });

  await writeAuditLog({
    action: "xenobiology.publication.created",
    actorId: input.userId,
    metadata: {
      recordId: input.recordId,
      registryEntryId: result.registryEntry.id,
      publicationId: result.publication.id,
      result: "published",
    },
  });

  await storeIdempotencyResult({
    userId: input.userId,
    operation: DISCOVERY_REGISTER_OPERATION,
    key: idempotencyKey,
    requestHash,
    result,
  });

  return result;
}

export async function withdrawXenobiologyPublication(input: {
  userId: string;
  recordId: string;
}): Promise<void> {
  const publication = await prisma.xenobiologyPublication.findFirst({
    where: {
      recordId: input.recordId,
      publisherId: input.userId,
      state: "PUBLISHED",
    },
  });

  if (!publication) {
    throw new XenobiologyServiceError("PUBLICATION_NOT_OWNED", "No active publication found.");
  }

  await prisma.xenobiologyPublication.update({
    where: { id: publication.id },
    data: {
      state: "WITHDRAWN",
      withdrawnAt: new Date(),
    },
  });

  await writeAuditLog({
    action: "xenobiology.publication.withdrawn",
    actorId: input.userId,
    metadata: {
      recordId: input.recordId,
      publicationId: publication.id,
      registryEntryId: publication.registryEntryId,
      result: "withdrawn",
    },
  });
}
