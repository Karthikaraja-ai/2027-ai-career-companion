"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

export type WashiColor = "pink" | "yellow" | "mint" | "sky" | "coral";

interface WashiTapeProps {
  color?: WashiColor;
  className?: string;
}

export function WashiTape({ color = "pink", className }: WashiTapeProps) {
  const styles: Record<WashiColor, string> = {
    pink: "bg-[repeating-linear-gradient(-45deg,#f1c4d8,#f1c4d8_6px,#f9e4ee_6px,#f9e4ee_12px)]",
    yellow: "bg-[repeating-linear-gradient(90deg,#ffe58c,#ffe58c_6px,#fff3c7_6px,#fff3c7_12px)]",
    mint: "bg-[#c8e5d1] bg-[radial-gradient(#ffffff_1.3px,transparent_1.3px)] [background-size:7px_7px]",
    sky: "bg-[repeating-linear-gradient(45deg,#a9d6e5,#a9d6e5_6px,#d9eef5_6px,#d9eef5_12px)]",
    coral: "bg-[repeating-linear-gradient(-45deg,#e99577,#e99577_6px,#f7d5c8_6px,#f7d5c8_12px)]",
  };

  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none block h-5 w-24 opacity-90 shadow-sm",
        styles[color],
        className
      )}
    />
  );
}

interface ClapperBadgeProps {
  scene: string;
  take?: string;
  className?: string;
}

export function ClapperBadge({ scene, take = "2027", className }: ClapperBadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex flex-col overflow-hidden rounded-lg border-2 border-charcoal bg-charcoal text-cream shadow-[2px_3px_0_0_rgba(36,32,39,0.28)]",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="h-3 w-full border-b border-cream/30 bg-[repeating-linear-gradient(-55deg,#faf6e9,#faf6e9_7px,#242027_7px,#242027_14px)]"
      />
      <div className="flex items-center gap-3 px-3 py-1.5 text-xs">
        <span className="font-hand tracking-wide text-yellow">{scene}</span>
        <span className="h-3 w-px bg-cream/30" />
        <span className="font-mono-code text-[11px] text-cream/90 tabular-nums">{take}</span>
      </div>
    </div>
  );
}

interface WavyDividerProps {
  className?: string;
}

export function WavyDivider({ className }: WavyDividerProps) {
  return (
    <div aria-hidden="true" className={cn("w-full overflow-hidden py-1", className)}>
      <svg
        viewBox="0 0 600 12"
        preserveAspectRatio="none"
        className="h-3 w-full text-charcoal/55"
        fill="none"
      >
        <path
          d="M0 6 Q 15 1, 30 6 T 60 6 T 90 6 T 120 6 T 150 6 T 180 6 T 210 6 T 240 6 T 270 6 T 300 6 T 330 6 T 360 6 T 390 6 T 420 6 T 450 6 T 480 6 T 510 6 T 540 6 T 570 6 T 600 6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  handLabel?: string;
  shadow?: "pink" | "yellow" | "mint";
  right?: React.ReactNode;
}

export function SectionHeading({
  title,
  subtitle,
  handLabel,
  shadow = "pink",
  right,
}: SectionHeadingProps) {
  const shadowClass =
    shadow === "yellow"
      ? "title-shadow-yellow"
      : shadow === "mint"
        ? "title-shadow-mint"
        : "title-shadow-pink";

  return (
    <header className="mb-6 space-y-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {handLabel && (
            <p className="font-hand text-base text-deep-green">{handLabel}</p>
          )}
          <h1
            className={cn(
              "font-display text-3xl font-bold italic tracking-tight text-charcoal sm:text-4xl",
              shadowClass
            )}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary sm:text-base">
              {subtitle}
            </p>
          )}
        </div>
        {right && <div className="shrink-0">{right}</div>}
      </div>
      <WavyDivider />
    </header>
  );
}

interface PlannerCardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: "paper" | "sky" | "mint" | "yellow" | "pink" | "coral";
  tape?: WashiColor;
  tapePosition?: "left" | "center" | "right";
  soft?: boolean;
}

export function PlannerCard({
  tone = "paper",
  tape,
  tapePosition = "center",
  soft = false,
  className,
  children,
  ...props
}: PlannerCardProps) {
  const toneClass: Record<NonNullable<PlannerCardProps["tone"]>, string> = {
    paper: "bg-paper",
    sky: "bg-sky-soft",
    mint: "bg-mint-soft",
    yellow: "bg-yellow-soft",
    pink: "bg-pink-soft",
    coral: "bg-coral-soft",
  };

  const tapePos =
    tapePosition === "left"
      ? "left-5 -rotate-2"
      : tapePosition === "right"
        ? "right-5 rotate-2"
        : "left-1/2 -translate-x-1/2 -rotate-1";

  return (
    <div
      className={cn(
        soft ? "planner-card-soft" : "planner-card",
        "relative p-4 sm:p-5",
        toneClass[tone],
        className
      )}
      {...props}
    >
      {tape && (
        <WashiTape
          color={tape}
          className={cn("absolute -top-2.5 z-10", tapePos)}
        />
      )}
      {children}
    </div>
  );
}

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: WashiColor | "green";
  label?: string;
  showValue?: boolean;
}

export function ProgressBar({
  value,
  max = 100,
  color = "green",
  label,
  showValue = true,
}: ProgressBarProps) {
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;
  const fillClass: Record<string, string> = {
    green: "bg-deep-green",
    sky: "bg-sky",
    mint: "bg-mint",
    yellow: "bg-yellow",
    pink: "bg-pink",
    coral: "bg-coral",
  };

  return (
    <div className="space-y-1.5">
      {(label || showValue) && (
        <div className="flex items-center justify-between text-xs font-medium text-ink-secondary">
          <span>{label}</span>
          {showValue && <span className="tabular-nums text-charcoal">{pct}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || "Progress"}
        className="h-3 w-full overflow-hidden rounded-full border-2 border-charcoal bg-cream"
      >
        <div
          className={cn("h-full transition-[width] duration-300 ease-out", fillClass[color])}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

interface ToastProps {
  message: string;
  type: "success" | "error" | "info";
  onClose: () => void;
}

export function ToastBanner({ message, type, onClose }: ToastProps) {
  const Icon = type === "success" ? CheckCircle2 : type === "error" ? AlertTriangle : Info;
  const bg =
    type === "success" ? "bg-mint-soft" : type === "error" ? "bg-coral-soft" : "bg-sky-soft";

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed bottom-4 right-4 z-50 flex max-w-sm items-start gap-2.5 rounded-xl border-2 border-charcoal px-4 py-3 text-sm text-charcoal shadow-[3px_3px_0_0_#242027]",
        bg
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="flex-1 leading-snug">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="rounded p-0.5 hover:bg-charcoal/10"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 p-4 backdrop-blur-[2px]"
    >
      <div className="planner-card w-full max-w-md bg-paper p-5">
        <h2 id="confirm-dialog-title" className="font-display text-xl font-bold italic text-charcoal">
          {title}
        </h2>
        <p className="mt-2 text-sm text-ink-secondary">{description}</p>
        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="planner-btn bg-cream px-4 py-2 text-sm text-charcoal"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="planner-btn bg-coral px-4 py-2 text-sm text-charcoal"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="planner-card-dashed flex flex-col items-center justify-center px-6 py-10 text-center">
      <p className="font-hand text-xl text-charcoal">{title}</p>
      <p className="mt-1.5 max-w-md text-sm text-ink-muted">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
