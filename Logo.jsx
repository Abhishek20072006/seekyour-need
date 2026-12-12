
import React from "react";
import { Wrench } from "lucide-react";

const Logo = ({
  size = "md",
  showTagline = false,
  iconOnly = false,
  className = "",
  onClick,
}) => {
  const sizes = {
    sm: {
      icon: "h-9 w-9",
      symbol: "h-5 w-5",
      title: "text-lg",
      tagline: "text-xs",
    },
    md: {
      icon: "h-12 w-12",
      symbol: "h-6 w-6",
      title: "text-xl sm:text-2xl",
      tagline: "text-xs sm:text-sm",
    },
    lg: {
      icon: "h-14 w-14",
      symbol: "h-7 w-7",
      title: "text-2xl sm:text-3xl",
      tagline: "text-sm",
    },
  };

  const currentSize = sizes[size] || sizes.md;

  return (
    <div
      className={`inline-flex items-center gap-3 ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
      onClick={onClick}
    >
      <div
        className={`flex shrink-0 items-center justify-center rounded-xl
          bg-blue-600 text-white shadow-sm transition-transform
          duration-200 hover:scale-105 ${currentSize.icon}`}
      >
        <Wrench
          className={currentSize.symbol}
          strokeWidth={2.5}
          aria-hidden="true"
        />
      </div>

      {!iconOnly && (
        <div className="flex min-w-0 flex-col">
          <span
            className={`${currentSize.title} font-extrabold tracking-tight
              text-slate-900`}
          >
            Seekyourneed
          </span>

          {showTagline && (
            <span
              className={`${currentSize.tagline} mt-0.5 leading-relaxed
                text-slate-500`}
            >
              A Reliable Platform to Find Skilled Workers Near You
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default Logo;
