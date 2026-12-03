"use client";

import React from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonVariant = "solid" | "outline" | "light" | "ghost";
type ButtonSize = "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  solid:
    "bg-ink text-white hover:bg-fjord focus-visible:outline-fjord disabled:bg-ink/40",
  outline:
    "border border-line bg-paper text-ink hover:border-ink hover:bg-mist focus-visible:outline-fjord disabled:opacity-50",
  light:
    "bg-white text-ink hover:bg-mist focus-visible:outline-white disabled:bg-white/60",
  ghost:
    "bg-transparent text-ink hover:bg-mist focus-visible:outline-fjord disabled:opacity-50",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "min-h-[44px] px-5 py-2.5 text-sm font-semibold",
  lg: "min-h-[48px] px-7 py-3.5 text-base font-semibold",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  href?: string;
  external?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "solid",
      size = "md",
      loading = false,
      disabled,
      href,
      external,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const classes = cn(
      "inline-flex items-center justify-center gap-2 rounded-full transition-colors duration-200 cursor-pointer select-none disabled:cursor-not-allowed",
      variantClasses[variant],
      sizeClasses[size],
      className
    );

    if (href) {
      if (external) {
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={classes}
          >
            {children}
          </a>
        );
      }
      return (
        <Link href={href} className={classes}>
          {children}
        </Link>
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={classes}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
