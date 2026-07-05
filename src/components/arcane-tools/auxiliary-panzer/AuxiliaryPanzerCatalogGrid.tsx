import styles from "@/components/arcane-tools/oracle.module.css";

type CatalogItem = {
  id: string;
  name: string;
  summary: string;
  icon?: string;
  tags?: string[];
};

export function AuxiliaryPanzerCatalogGrid({
  items,
  emptyLabel = "No items available.",
}: {
  items: CatalogItem[];
  emptyLabel?: string;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyLabel}</p>;
  }

  return (
    <div className={`${styles.deckGrid} mt-4`}>
      {items.map((item) => (
        <article key={item.id} className={`${styles.cardFace} rounded-sm`}>
          <p className={styles.cardGlyph}>{item.icon?.replace("icon://ap/", "") ?? "catalog"}</p>
          <p className={styles.cardStandardName}>{item.name}</p>
          <p className="mt-2 text-xs text-muted-foreground line-clamp-4">{item.summary}</p>
          {item.tags?.length ? (
            <div className={`${styles.keywordRow} mt-3`}>
              {item.tags.slice(0, 4).map((tag) => (
                <span key={tag} className={styles.keyword}>
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
        </article>
      ))}
    </div>
  );
}
