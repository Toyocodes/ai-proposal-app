import type { ButtonHTMLAttributes } from "react";
import { Icon, type IconName } from "./Icon";

const variants = {
  primary: "bg-primary text-on-primary",
  lime: "bg-lime text-lime-ink",
  /** For the lime action panels and the client header. */
  bright: "bg-bright-action text-on-bright-action",
  brightOutline: "border border-bright-ink text-bright-ink",
  outline: "border border-control-line text-ink",
  subtle: "bg-subtle text-ink",
  danger: "bg-bad-solid text-on-bad-solid",
  dangerOutline: "border border-bad text-bad",
};

const sizes = {
  small: "min-h-11 rounded-[10px] px-3 text-sm",
  medium: "min-h-[46px] rounded-xl px-5 text-[15px]",
  large: "min-h-[50px] rounded-xl px-5 text-[15px]",
};

type StyleOptions = { variant?: keyof typeof variants; size?: keyof typeof sizes };

/** Shared with links that should look like buttons. */
export function buttonStyles({ variant = "primary", size = "medium" }: StyleOptions = {}) {
  return [
    "inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap no-underline",
    "transition-[filter] duration-150 enabled:hover:brightness-110 motion-reduce:transition-none",
    "disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant],
    sizes[size],
  ].join(" ");
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  StyleOptions & {
    icon?: IconName;
    trailingIcon?: IconName;
    /** Locks the button while a request is running. */
    busy?: boolean;
    busyLabel?: string;
  };

export function Button({
  variant,
  size,
  icon,
  trailingIcon,
  busy = false,
  busyLabel = "Working…",
  disabled,
  type = "button",
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || busy}
      aria-busy={busy}
      className={`${buttonStyles({ variant, size })} ${className}`}
      {...rest}
    >
      {icon && !busy && <Icon name={icon} />}
      <span>{busy ? busyLabel : children}</span>
      {trailingIcon && !busy && <Icon name={trailingIcon} />}
    </button>
  );
}
