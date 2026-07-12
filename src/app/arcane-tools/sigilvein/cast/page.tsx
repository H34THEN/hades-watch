import { redirect } from "next/navigation";

const PRESERVED_QUERY_KEYS = ["spread", "theme", "runeTheme", "size", "bg", "view", "step", "clean"] as const;

export default async function SigilveinCastAliasPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();

  const spread = typeof params.spread === "string" ? params.spread : null;
  query.set("spread", spread ?? "single-glyph");

  for (const key of PRESERVED_QUERY_KEYS) {
    if (key === "spread") continue;
    const value = params[key];
    if (typeof value === "string" && value.length > 0) {
      query.set(key, value);
    }
  }

  redirect(`/arcane-tools/sigilvein/read?${query.toString()}`);
}
