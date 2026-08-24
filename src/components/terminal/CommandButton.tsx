"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { VariantProps } from "class-variance-authority";

type ButtonProps = ComponentProps<typeof Button> & VariantProps<typeof buttonVariants>;

export type CommandButtonProps = Omit<ButtonProps, "render"> & {
  /** Decorative terminal prompt character. Hidden from the accessibility tree. */
  prefix?: string;
  /**
   * When set, renders a single Next.js `<Link>` with CommandButton styling
   * (no nested `<a><button>`, no forced `role="button"`). Ignored when `disabled`.
   */
  href?: string;
};

/**
 * Terminal-styled action control.
 * Visual `>` (or custom prefix) is presentational only — accessible name is the children text.
 */
export function CommandButton({
  prefix = ">",
  className,
  children,
  href,
  disabled,
  variant = "outline",
  size = "default",
  nativeButton,
  ...props
}: CommandButtonProps) {
  const commandClassName = cn(
    buttonVariants({ variant, size }),
    "font-mono tracking-wider uppercase",
    "border-primary/40 hover:border-primary hover:shadow-[0_0_12px_var(--hw-glow)]",
    className,
  );

  const content = (
    <>
      {prefix ? (
        <span className="mr-2 text-primary" aria-hidden="true">
          {prefix}
        </span>
      ) : null}
      {children}
    </>
  );

  if (href && !disabled) {
    return (
      <Link href={href} className={commandClassName}>
        {content}
      </Link>
    );
  }

  return (
    <Button
      variant={variant}
      size={size}
      className={cn(
        "font-mono tracking-wider uppercase",
        "border-primary/40 hover:border-primary hover:shadow-[0_0_12px_var(--hw-glow)]",
        className,
      )}
      disabled={disabled}
      nativeButton={nativeButton}
      {...props}
    >
      {content}
    </Button>
  );
}
