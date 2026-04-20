import { Link } from "@tanstack/react-router"

import { useTheme } from "@/components/theme-provider"
import { cn } from "@/lib/utils"
import icon from "/assets/images/real-state-icon.svg"
import iconLight from "/assets/images/real-state-icon-light.svg"

interface LogoProps {
  variant?: "full" | "icon" | "responsive"
  className?: string
  asLink?: boolean
}

export function Logo({
  variant = "full",
  className,
  asLink = true,
}: LogoProps) {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === "dark"
  const iconSrc = isDark ? iconLight : icon
  const isLarge = className?.includes("h-16") ?? false

  const content =
    variant === "icon" ? (
      <img
        src={iconSrc}
        alt="Real State"
        className={cn("size-5", className)}
      />
    ) : variant === "responsive" ? (
      <div className={cn("flex items-center gap-2", className)}>
        <img
          src={iconSrc}
          alt=""
          aria-hidden
          className="h-6 w-auto shrink-0 object-contain group-data-[collapsible=icon]:size-5"
        />
        <span className="text-foreground truncate font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
          Real State
        </span>
      </div>
    ) : (
      <div className={cn("flex items-center gap-2", className)}>
        <img
          src={iconSrc}
          alt=""
          aria-hidden
          className={cn(
            "w-auto shrink-0 object-contain",
            isLarge ? "h-12" : "h-6",
          )}
        />
        <span
          className={cn(
            "text-foreground font-semibold tracking-tight",
            isLarge ? "text-3xl" : "text-lg",
          )}
        >
          Real State
        </span>
      </div>
    )

  if (!asLink) {
    return content
  }

  return <Link to="/">{content}</Link>
}
