import type { RoleName } from "@/generated/prisma/client";
import { AIRequestError } from "@/lib/ai/errors";
import type { AIModelDescriptor } from "@/lib/ai/types";
import { MODEL_CATALOG } from "@/lib/ai/models/catalog";

export function canUserAccessModel(userRoles: RoleName[], model: AIModelDescriptor): boolean {
  if (!model.access.approvedUser) return false;
  if (!model.access.roles?.length) return true;
  return model.access.roles.some((role) => userRoles.includes(role as RoleName));
}

export function listAccessibleModels(userRoles: RoleName[]): AIModelDescriptor[] {
  return MODEL_CATALOG.filter((model) => canUserAccessModel(userRoles, model));
}

export function assertModelAccess(userRoles: RoleName[], model: AIModelDescriptor): void {
  if (!canUserAccessModel(userRoles, model)) {
    throw new AIRequestError("AI_MODEL_NOT_ALLOWED", "You do not have access to the selected model.", 403);
  }
}
