"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import styles from "@/components/arcane-tools/oracle.module.css";
import sigilStyles from "@/components/arcane-tools/sigilvein/sigilvein.module.css";
import { SIGILVEIN_BUILTIN_BACKGROUNDS } from "@/lib/arcane-tools/sigilvein/backgrounds";
import { getSigilveinBackgroundAssets } from "@/lib/arcane-tools/sigilvein/background-assets";
import type { SigilveinUserSettings } from "@/lib/arcane-tools/sigilvein/types";
import { cn } from "@/lib/utils";

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp"];

export function SigilveinBackgroundPicker({
  settings,
  onChange,
}: {
  settings: Pick<
    SigilveinUserSettings,
    | "castingBackgroundSlug"
    | "customBackgroundUrl"
    | "customBackgroundDataUrl"
    | "dimBackground"
  >;
  onChange: (patch: Partial<SigilveinUserSettings>) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const assetBackgrounds = getSigilveinBackgroundAssets();

  function handleFile(file: File | null) {
    if (!file) return;
    setUploadError(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError("Use PNG, JPEG, or WebP only.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError("Image must be under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      onChange({
        castingBackgroundSlug: "custom-upload",
        customBackgroundDataUrl: dataUrl,
      });
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Backgrounds are stored locally in this browser. Do not use sensitive images in shared URLs.
      </p>

      <div>
        <p className={styles.sectionLabel}>Built-in</p>
        <div className={sigilStyles.backgroundPickerGrid}>
          {SIGILVEIN_BUILTIN_BACKGROUNDS.map((bg) => (
            <button
              key={bg.slug}
              type="button"
              className={cn(
                sigilStyles.backgroundSwatch,
                settings.castingBackgroundSlug === bg.slug && sigilStyles.backgroundSwatchSelected,
              )}
              onClick={() =>
                onChange({
                  castingBackgroundSlug: bg.slug,
                  customBackgroundDataUrl: "",
                })
              }
            >
              <div className={cn(sigilStyles.backgroundSwatchPreview, bg.overlayClass)} />
              <span className="text-xs">{bg.name}</span>
              <span className="text-[10px] text-muted-foreground">Built-in</span>
            </button>
          ))}
        </div>
      </div>

      {assetBackgrounds.length ? (
        <div>
          <p className={styles.sectionLabel}>Image assets</p>
          <div className={sigilStyles.backgroundPickerGrid}>
            {assetBackgrounds.map((bg) => (
              <button
                key={bg.slug}
                type="button"
                className={cn(
                  sigilStyles.backgroundSwatch,
                  settings.castingBackgroundSlug === bg.slug && sigilStyles.backgroundSwatchSelected,
                )}
                onClick={() =>
                  onChange({
                    castingBackgroundSlug: bg.slug,
                    customBackgroundDataUrl: "",
                  })
                }
              >
                <div className={sigilStyles.backgroundSwatchPreview}>
                  <Image
                    src={bg.publicPath}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="80px"
                    unoptimized
                  />
                </div>
                <span className="text-xs">{bg.displayName}</span>
                <span className="text-[10px] text-muted-foreground">Asset</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <label className="block text-sm">
        Custom background URL (optional)
        <input
          type="url"
          value={settings.customBackgroundUrl ?? ""}
          onChange={(e) =>
            onChange({
              customBackgroundUrl: e.target.value,
              castingBackgroundSlug: e.target.value.trim() ? "custom-url" : settings.castingBackgroundSlug,
            })
          }
          placeholder="https://…"
          className={cn(styles.input, "mt-1 w-full")}
        />
      </label>

      <div>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
        />
        <button type="button" className={styles.chip} onClick={() => fileRef.current?.click()}>
          Upload background (local)
        </button>
        {settings.customBackgroundDataUrl ? (
          <button
            type="button"
            className={cn(styles.chip, "ml-2")}
            onClick={() =>
              onChange({ customBackgroundDataUrl: "", castingBackgroundSlug: "black-glass-terminal" })
            }
          >
            Clear upload
          </button>
        ) : null}
        {uploadError ? <p className="mt-2 text-xs text-destructive">{uploadError}</p> : null}
      </div>

      <FieldToggle
        label="Dim background for text contrast"
        value={settings.dimBackground}
        onChange={(v) => onChange({ dimBackground: v })}
      />
    </div>
  );
}

function FieldToggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div>
      <p className={styles.sectionLabel}>{label}</p>
      <div className={styles.chipGrid}>
        <button
          type="button"
          className={cn(styles.chip, value && styles.chipSelected)}
          onClick={() => onChange(true)}
        >
          On
        </button>
        <button
          type="button"
          className={cn(styles.chip, !value && styles.chipSelected)}
          onClick={() => onChange(false)}
        >
          Off
        </button>
      </div>
    </div>
  );
}
