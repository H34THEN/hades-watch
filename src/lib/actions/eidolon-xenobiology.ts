"use server";

import { saveGeneratedFieldRecordAction } from "@/lib/actions/xenobiology-generation";

export async function saveEidolonSpecimenAction(input: {
  resultJson: string;
  title?: string;
  modelId?: string;
}) {
  return saveGeneratedFieldRecordAction({
    resultJson: input.resultJson,
    title: input.title,
    assistance: {
      agentId: "underwatch.xenobiologist.v2",
      agentVersion: "2",
      modelId: input.modelId,
      templateId: "xenobiology.synthesis-from-concept.v1",
      assistanceType: "constraint_translation",
    },
  });
}
