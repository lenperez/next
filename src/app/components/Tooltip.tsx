import React, { useState, useRef, useEffect, useId, ReactElement } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../context/ThemeContext";

export interface TooltipProps {
  content: string;
  position?: "top" | "bottom" | "left" | "right";
  delay?: number; // milliseconds before showing on hover, default 1500ms
  children: ReactElement;
  id?: string;
}

export function Tooltip({
  content,
  position = "top",
  delay = 1500,
  children,
  id,
}: TooltipProps) {
  const generatedId = useId();
  const tooltipId = id || `tooltip-${generatedId}`;

  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<{
    x: number;
    y: number;
    actualPosition: "top" | "bottom" | "left" | "right";
  } | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const { isDark } = useTheme();

  const clearTimers = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  const hideImmediate = () => {
    clearTimers();
    setVisible(false);
  };

  const scheduleHide = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
    }
    // Brief grace period so pointer users can hover over the tooltip (WCAG 1.4.13)
    hideTimerRef.current = setTimeout(() => {
      setVisible(false);
    }, 100);
  };

  const calculatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;

    let actualPosition = position;
    // Auto-flip if near the viewport boundary
    if (position === "top" && rect.top < 48) {
      actualPosition = "bottom";
    } else if (position === "bottom" && window.innerHeight - rect.bottom < 48) {
      actualPosition = "top";
    }

    let x = rect.left + rect.width / 2;
    let y = rect.top;

    if (actualPosition === "top") {
      y = rect.top - 8;
    } else if (actualPosition === "bottom") {
      y = rect.bottom + 8;
    } else if (actualPosition === "left") {
      x = rect.left - 8;
      y = rect.top + rect.height / 2;
    } else if (actualPosition === "right") {
      x = rect.right + 8;
      y = rect.top + rect.height / 2;
    }

    // Clamp horizontal coordinate to stay comfortably inside viewport
    const clampedX = Math.max(20, Math.min(window.innerWidth - 20, x));

    setCoords({ x: clampedX, y, actualPosition });
  };

  const show = (customDelay?: number) => {
    clearTimers();
    const waitMs = customDelay ?? delay;
    if (waitMs <= 0) {
      calculatePosition();
      setVisible(true);
      return;
    }
    timerRef.current = setTimeout(() => {
      calculatePosition();
      setVisible(true);
    }, waitMs);
  };

  // Dismiss on window scroll, resize, or Escape key press (WCAG 1.4.13 Dismissible)
  useEffect(() => {
    const handleScrollOrResize = () => {
      hideImmediate();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        hideImmediate();
      }
    };

    if (visible) {
      window.addEventListener("scroll", handleScrollOrResize, { passive: true });
      window.addEventListener("resize", handleScrollOrResize, { passive: true });
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [visible]);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  // Merge child ref with our triggerRef
  const handleRef = (node: HTMLElement | null) => {
    triggerRef.current = node;
    const childRef = (children as unknown as { ref?: React.Ref<HTMLElement> })?.ref;
    if (typeof childRef === "function") {
      childRef(node);
    } else if (childRef && typeof childRef === "object" && "current" in childRef) {
      (childRef as React.MutableRefObject<HTMLElement | null>).current = node;
    }
  };

  const childProps = children.props as Record<string, unknown>;
  const existingDescribedBy =
    typeof childProps["aria-describedby"] === "string"
      ? childProps["aria-describedby"]
      : undefined;
  const mergedDescribedBy = visible
    ? [existingDescribedBy, tooltipId].filter(Boolean).join(" ")
    : existingDescribedBy;

  const clonedChild = React.cloneElement(children, {
    ref: handleRef,
    "aria-describedby": mergedDescribedBy || undefined,
    onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
      if (typeof childProps.onMouseEnter === "function") {
        childProps.onMouseEnter(e);
      }
      show();
    },
    onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
      if (typeof childProps.onMouseLeave === "function") {
        childProps.onMouseLeave(e);
      }
      scheduleHide();
    },
    onMouseDown: (e: React.MouseEvent<HTMLElement>) => {
      if (typeof childProps.onMouseDown === "function") {
        childProps.onMouseDown(e);
      }
      hideImmediate();
    },
    onClick: (e: React.MouseEvent<HTMLElement>) => {
      if (typeof childProps.onClick === "function") {
        childProps.onClick(e);
      }
      hideImmediate();
    },
    onTouchStart: (e: React.TouchEvent<HTMLElement>) => {
      if (typeof childProps.onTouchStart === "function") {
        childProps.onTouchStart(e);
      }
      hideImmediate();
    },
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      if (typeof childProps.onFocus === "function") {
        childProps.onFocus(e);
      }
      // Show quickly for keyboard focus users (WCAG 1.4.13)
      const isKeyboardFocus =
        typeof e.currentTarget.matches === "function"
          ? e.currentTarget.matches(":focus-visible")
          : true;
      if (isKeyboardFocus) {
        show(350);
      }
    },
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      if (typeof childProps.onBlur === "function") {
        childProps.onBlur(e);
      }
      hideImmediate();
    },
  });

  return (
    <>
      {clonedChild}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {visible && coords && (
              <div
                className="fixed z-[99999] pointer-events-auto select-none"
                onMouseEnter={() => {
                  if (hideTimerRef.current) {
                    clearTimeout(hideTimerRef.current);
                    hideTimerRef.current = null;
                  }
                }}
                onMouseLeave={scheduleHide}
                style={{
                  top: coords.y,
                  left: coords.x,
                  transform:
                    coords.actualPosition === "top"
                      ? "translate(-50%, -100%)"
                      : coords.actualPosition === "bottom"
                      ? "translate(-50%, 0)"
                      : coords.actualPosition === "left"
                      ? "translate(-100%, -50%)"
                      : "translate(0, -50%)",
                }}
              >
                <motion.div
                  id={tooltipId}
                  role="tooltip"
                  initial={{
                    opacity: 0,
                    scale: 0.94,
                    y: coords.actualPosition === "top" ? 3 : coords.actualPosition === "bottom" ? -3 : 0,
                  }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                >
                  <div
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium tracking-wide shadow-xl border ${
                      isDark
                        ? "bg-[#181b22] text-white border-white/20 shadow-black/80"
                        : "bg-neutral-900 text-white border-neutral-800 shadow-neutral-900/30"
                    }`}
                    style={{ whiteSpace: "nowrap" }}
                  >
                    {content}
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
