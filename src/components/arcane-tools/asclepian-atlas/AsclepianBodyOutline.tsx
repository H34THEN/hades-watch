import type { AsclepianBodyOrientation } from "@/lib/arcane-tools/asclepian-atlas/types";
import styles from "@/components/arcane-tools/asclepian-atlas/asclepian-atlas.module.css";

/** Simple line-art body silhouettes — placeholder SVG, replace with assets later. */
export function AsclepianBodyOutline({
  orientation,
  highContrast = false,
}: {
  orientation: AsclepianBodyOrientation;
  highContrast?: boolean;
}) {
  const stroke = highContrast ? "currentColor" : "hsl(45 20% 78%)";
  const fill = highContrast ? "transparent" : "hsl(145 15% 12%)";

  if (orientation === "left" || orientation === "right") {
    return (
      <svg viewBox="0 0 100 200" className={styles.bodyMapSvg} aria-hidden>
        <ellipse cx="50" cy="22" rx="14" ry="16" fill={fill} stroke={stroke} strokeWidth="1.2" />
        <path d="M50 38 L50 95" stroke={stroke} strokeWidth="2" fill="none" />
        <path d="M50 50 L28 85" stroke={stroke} strokeWidth="1.8" fill="none" />
        <path d="M50 50 L72 82" stroke={stroke} strokeWidth="1.8" fill="none" />
        <path d="M50 95 L38 145" stroke={stroke} strokeWidth="1.8" fill="none" />
        <path d="M50 95 L58 145" stroke={stroke} strokeWidth="1.8" fill="none" />
        <path d="M38 145 L35 185" stroke={stroke} strokeWidth="1.6" fill="none" />
        <path d="M58 145 L60 185" stroke={stroke} strokeWidth="1.6" fill="none" />
      </svg>
    );
  }

  if (orientation === "back") {
    return (
      <svg viewBox="0 0 100 200" className={styles.bodyMapSvg} aria-hidden>
        <ellipse cx="50" cy="22" rx="14" ry="16" fill={fill} stroke={stroke} strokeWidth="1.2" />
        <rect x="42" y="38" width="16" height="58" rx="4" fill={fill} stroke={stroke} strokeWidth="1.2" />
        <path d="M42 45 L22 90 L28 92 L44 52" fill={fill} stroke={stroke} strokeWidth="1" />
        <path d="M58 45 L78 90 L72 92 L56 52" fill={fill} stroke={stroke} strokeWidth="1" />
        <path d="M44 96 L38 150 L46 150 L50 100 Z" fill={fill} stroke={stroke} strokeWidth="1" />
        <path d="M56 96 L62 150 L54 150 L50 100 Z" fill={fill} stroke={stroke} strokeWidth="1" />
        <line x1="50" y1="42" x2="50" y2="92" stroke={stroke} strokeWidth="0.8" strokeDasharray="2 2" />
      </svg>
    );
  }

  // front (default) and zoom fallback
  return (
    <svg viewBox="0 0 100 200" className={styles.bodyMapSvg} aria-hidden>
      <ellipse cx="50" cy="22" rx="14" ry="16" fill={fill} stroke={stroke} strokeWidth="1.2" />
      <rect x="38" y="38" width="24" height="55" rx="5" fill={fill} stroke={stroke} strokeWidth="1.2" />
      <path d="M38 48 L18 95 L26 97 L40 55" fill={fill} stroke={stroke} strokeWidth="1" />
      <path d="M62 48 L82 95 L74 97 L60 55" fill={fill} stroke={stroke} strokeWidth="1" />
      <path d="M42 93 L36 148 L48 148 L50 98 Z" fill={fill} stroke={stroke} strokeWidth="1" />
      <path d="M58 93 L64 148 L52 148 L50 98 Z" fill={fill} stroke={stroke} strokeWidth="1" />
      <ellipse cx="50" cy="68" rx="6" ry="8" fill="none" stroke={stroke} strokeWidth="0.6" opacity="0.5" />
    </svg>
  );
}
