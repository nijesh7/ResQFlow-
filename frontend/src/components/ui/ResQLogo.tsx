"use client";

import React from "react";

export type LogoVariant = "full" | "horizontal" | "stacked" | "icon" | "badge";
export type LogoSize = "xs" | "sm" | "md" | "lg" | "xl";

interface ResQLogoProps {
  variant?: LogoVariant;
  size?: LogoSize;
  className?: string;
  animated?: boolean;
  showTagline?: boolean;
  theme?: "light" | "dark" | "auto";
  badgeText?: string;
}

export const ResQLogo: React.FC<ResQLogoProps> = ({
  variant = "full",
  size = "md",
  className = "",
  animated = false,
  showTagline = false,
  theme = "auto",
  badgeText,
}) => {
  // Sizing matrix
  const sizeMap: Record<
    LogoSize,
    {
      iconSize: number;
      textSize: string;
      taglineSize: string;
      badgeSize: string;
      gap: string;
    }
  > = {
    xs: {
      iconSize: 22,
      textSize: "text-sm",
      taglineSize: "text-[9px]",
      badgeSize: "text-[9px] px-1 py-0.2",
      gap: "gap-1.5",
    },
    sm: {
      iconSize: 30,
      textSize: "text-base",
      taglineSize: "text-[10px]",
      badgeSize: "text-[9px] px-1.5 py-0.5",
      gap: "gap-2",
    },
    md: {
      iconSize: 38,
      textSize: "text-lg",
      taglineSize: "text-[11px]",
      badgeSize: "text-[10px] px-2 py-0.5",
      gap: "gap-2.5",
    },
    lg: {
      iconSize: 48,
      textSize: "text-2xl",
      taglineSize: "text-xs",
      badgeSize: "text-xs px-2.5 py-0.5",
      gap: "gap-3",
    },
    xl: {
      iconSize: 64,
      textSize: "text-3xl sm:text-4xl",
      taglineSize: "text-sm",
      badgeSize: "text-xs px-3 py-1",
      gap: "gap-4",
    },
  };

  const config = sizeMap[size];

  // SVG Emblem - Grounded Emergency Cross
  const renderEmblem = () => (
    <div
      className={`relative flex items-center justify-center shrink-0 rounded-xl ${
        animated ? "transition-transform hover:scale-105" : ""
      }`}
      style={{
        width: config.iconSize,
        height: config.iconSize,
      }}
    >
      <svg
        width={config.iconSize}
        height={config.iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="select-none"
      >
        <rect x="3" y="3" width="42" height="42" rx="11" fill="#D9383A" />
        <path
          d="M21 12.5C21 11.67 21.67 11 22.5 11H25.5C26.33 11 27 11.67 27 12.5V21H35.5C36.33 21 37 21.67 37 22.5V25.5C37 26.33 36.33 27 35.5 27H27V35.5C27 36.33 26.33 37 25.5 37H22.5C21.67 37 21 36.33 21 35.5V27H12.5C11.67 27 11 26.33 11 25.5V22.5C11 21.67 11.67 21 12.5 21H21V12.5Z"
          fill="#FFFFFF"
        />
      </svg>
    </div>
  );

  // Variant: Icon Only
  if (variant === "icon") {
    return <div className={`inline-flex items-center ${className}`}>{renderEmblem()}</div>;
  }

  const isDark = theme === "dark";

  // Variant: Stacked (Emblem on top, typography below)
  if (variant === "stacked") {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        {renderEmblem()}
        <div className="mt-2.5">
          <div className={`font-bold ${config.textSize} tracking-tight leading-none ${isDark ? "text-white" : "text-[#151922]"}`}>
            ResQ<span className="text-[#D9383A]">Flow</span>
          </div>
          {showTagline && (
            <p className={`${config.taglineSize} font-medium ${isDark ? "text-[#9CA3AF]" : "text-[#687386]"} tracking-wide uppercase mt-1`}>
              Emergency Supply Coordination
            </p>
          )}
        </div>
      </div>
    );
  }

  // Variant: Badge (compact pill with icon and label)
  if (variant === "badge") {
    return (
      <div
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#E5E5E0] ${className}`}
      >
        {renderEmblem()}
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-xs tracking-tight text-[#151922]">
            ResQ<span className="text-[#D9383A]">Flow</span>
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#157A5C]" />
          <span className="text-[10px] font-semibold text-[#687386]">
            {badgeText || "Live Relief"}
          </span>
        </div>
      </div>
    );
  }

  // Variant: Full / Horizontal (Default)
  return (
    <div className={`inline-flex items-center ${config.gap} ${className}`}>
      {renderEmblem()}
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5 leading-none">
          <span className={`font-bold ${config.textSize} tracking-tight ${isDark ? "text-[#F5F5F4]" : "text-[#151922]"}`}>
            ResQ<span className="text-[#D9383A]">Flow</span>
          </span>
          {badgeText && (
            <span
              className={`${config.badgeSize} font-semibold rounded bg-[#D9383A]/10 text-[#D9383A] tracking-wide uppercase`}
            >
              {badgeText}
            </span>
          )}
        </div>
        {showTagline && (
          <p className={`${config.taglineSize} font-medium ${isDark ? "text-[#9CA3AF]" : "text-[#687386]"} mt-0.5 leading-tight`}>
            Relief Logistics
          </p>
        )}
      </div>
    </div>
  );
};
