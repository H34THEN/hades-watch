import { CIRCE_EXPORT_SCHEMA, CIRCE_EXPORT_VERSION } from "@/lib/circe/export";

export const CIRCE_DEVICE_SOURCES = ["WEB", "DEVICE", "ANDROID"] as const;

export const CIRCE_IMPORT_SCHEMA_NOTE = {
  schema: CIRCE_EXPORT_SCHEMA,
  version: CIRCE_EXPORT_VERSION,
  requiredFields: ["id", "createdAt", "entryMode", "source"],
  optionalFields: [
    "sourceEntryId",
    "helpfulnessRating",
    "helpfulnessNote",
    "regulationType",
    "regulationDurationSec",
    "sourceDeviceId",
    "externalEntryId",
  ],
};

export const DEVICE_SYNC_COPY = {
  standalone: "The web tool works standalone. Device sync will connect here later.",
  optIn: "Import will be opt-in. CIRCE will not sync private entries without your action.",
  jsnPlaceholder:
    "Future `.JSN` device import will accept exports matching schema hades-watch-circe-export v2.",
  androidPlaceholder: "Android sync placeholder — no automatic upload.",
} as const;
