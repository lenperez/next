import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from "motion/react";
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, X, Image as ImageIcon, ZoomIn } from "lucide-react";
import { ImageWithFallback } from "./ImageWithFallback";
import { PurchasingPlatformAnimatedBanner } from "./PurchasingPlatformAnimatedBanner";
import { GraingerAnimatedBanner } from "./GraingerAnimatedBanner";
import { CoffeeTableBookAnimatedBanner } from "./CoffeeTableBookAnimatedBanner";
import { AmericanFamilyInsuranceAnimatedBanner } from "./AmericanFamilyInsuranceAnimatedBanner";
import { useTheme } from "../context/ThemeContext";
import { Tooltip } from "./Tooltip";

export interface ProcessStep {
  label: string;
  description: string;
  image?: string;
  imageAlt?: string;
  placeholder?: boolean | string;
  placeholderText?: string;
}

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  synopsis: string;
  image: string;
  tag: string;
  year?: string;
  steps: ProcessStep[];
  showStepPlaceholders?: boolean;
  hidden?: boolean;
  comingSoon?: boolean;
}

interface ProjectCardProps {
  project: Project;
  index: number;
}

interface LightboxItem {
  stepLabel: string;
  src: string;
  alt: string;
  title: string;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Grainger Card Thumbnail Blue Background & Architectural Grid style
const graingerStepBgStyle: React.CSSProperties = {
  backgroundColor: "#173d72",
  backgroundImage: `
    linear-gradient(to right, rgba(255, 255, 255, 0.08) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 1px, transparent 1px),
    radial-gradient(circle at 48% 42%, rgba(59, 130, 246, 0.3) 0%, rgba(14, 165, 233, 0.14) 50%, rgba(18, 46, 87, 0) 100%),
    radial-gradient(circle at 50% 45%, #2d66bd 0%, #1e4a87 50%, #122e57 100%)
  `,
  backgroundSize: "25% 20%, 25% 20%, 100% 100%, 100% 100%",
  backgroundPosition: "0 0, 0 0, 0 0, 0 0",
};

function setElementInert(el: HTMLElement | null, inert: boolean) {
  if (!el) return;
  const inertEl = el as HTMLElement & { inert: boolean };
  if ("inert" in inertEl) {
    inertEl.inert = inert;
  }
  if (inert) {
    el.setAttribute("aria-hidden", "true");
  } else {
    el.removeAttribute("aria-hidden");
  }
}

function ProcessModal({
  project,
  onClose,
  triggerElement,
}: {
  project: Project;
  onClose: () => void;
  triggerElement: HTMLElement | null;
}) {
  const { isDark } = useTheme();
  const modalBackdropRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const lightboxCloseBtnRef = useRef<HTMLButtonElement>(null);
  const lightboxTriggerRef = useRef<HTMLButtonElement | null>(null);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [hasOverflow, setHasOverflow] = useState(false);

  const isLightboxOpen = lightboxIndex !== null;
  const isLightboxOpenRef = useRef(isLightboxOpen);
  isLightboxOpenRef.current = isLightboxOpen;

  const imageSteps = useMemo<LightboxItem[]>(
    () =>
      project.steps
        .filter((s) => Boolean(s.image))
        .map((s) => ({
          stepLabel: s.label,
          src: s.image!,
          alt: s.imageAlt || `${s.label} artifact`,
          title: `${s.label} — ${project.title}`,
        })),
    [project.steps, project.title]
  );

  const currentLightboxItem =
    lightboxIndex !== null && imageSteps[lightboxIndex]
      ? imageSteps[lightboxIndex]
      : null;

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    requestAnimationFrame(() => {
      lightboxTriggerRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const showPrevLightbox = useCallback(() => {
    if (imageSteps.length <= 1) return;
    setLightboxIndex((prev) =>
      prev === null ? 0 : (prev - 1 + imageSteps.length) % imageSteps.length
    );
  }, [imageSteps.length]);

  const showNextLightbox = useCallback(() => {
    if (imageSteps.length <= 1) return;
    setLightboxIndex((prev) =>
      prev === null ? 0 : (prev + 1) % imageSteps.length
    );
  }, [imageSteps.length]);

  // Check if content overflows to ensure scrollbar is rendered immediately when not all content is visible
  useEffect(() => {
    const checkOverflow = () => {
      if (modalRef.current) {
        const { scrollHeight, clientHeight } = modalRef.current;
        setHasOverflow(scrollHeight > clientHeight + 4);
      }
    };

    checkOverflow();

    const el = modalRef.current;
    if (!el) return;

    window.addEventListener("resize", checkOverflow);
    const t1 = setTimeout(checkOverflow, 80);
    const t2 = setTimeout(checkOverflow, 300);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(checkOverflow);
      observer.observe(el);
      Array.from(el.children).forEach((child) => observer?.observe(child));
    }

    return () => {
      window.removeEventListener("resize", checkOverflow);
      clearTimeout(t1);
      clearTimeout(t2);
      observer?.disconnect();
    };
  }, [project]);

  // Main Modal lifecycle: scroll lock, background #root inertness, initial focus, Tab trap & Escape (WCAG 2.1 Dialog Pattern)
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const rootEl = document.getElementById("root");
    setElementInert(rootEl, true);

    if (modalRef.current) {
      modalRef.current.scrollTop = 0;
    }

    const timer = setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      // Defer all keyboard handling to the Lightbox when it is active
      if (isLightboxOpenRef.current) return;

      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) {
          e.preventDefault();
          modalRef.current.focus();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (!active || !modalRef.current.contains(active)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && (active === first || active === modalRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = originalOverflow;
      setElementInert(rootEl, false);
      window.removeEventListener("keydown", handleKeyDown);
      // Restore focus back to the exact triggering element on modal close
      triggerElement?.focus({ preventScroll: true });
    };
  }, [onClose, triggerElement]);

  // Lightbox lifecycle: inert underlying modal, move focus to Lightbox close button, trap Tab, handle Escape & Arrow keys
  useEffect(() => {
    const backdropEl = modalBackdropRef.current;
    if (!isLightboxOpen) {
      setElementInert(backdropEl, false);
      return;
    }

    setElementInert(backdropEl, true);

    const timer = setTimeout(() => {
      lightboxCloseBtnRef.current?.focus({ preventScroll: true });
    }, 40);

    const handleLightboxKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeLightbox();
        return;
      }

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        showPrevLightbox();
        return;
      }

      if (e.key === "ArrowRight") {
        e.preventDefault();
        showNextLightbox();
        return;
      }

      if (e.key === "Tab" && lightboxRef.current) {
        const focusables = Array.from(
          lightboxRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) {
          e.preventDefault();
          lightboxRef.current.focus();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (!active || !lightboxRef.current.contains(active)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && (active === first || active === lightboxRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleLightboxKeyDown);

    return () => {
      clearTimeout(timer);
      setElementInert(backdropEl, false);
      window.removeEventListener("keydown", handleLightboxKeyDown);
    };
  }, [isLightboxOpen, closeLightbox, showPrevLightbox, showNextLightbox]);

  return createPortal(
    <>
      <AnimatePresence>
        <div
          ref={modalBackdropRef}
          className={`fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-0 lg:p-6 ${
            isDark ? "bg-black/80" : "bg-black/50"
          }`}
          onClick={onClose}
        >
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`modal-title-${project.id}`}
            aria-describedby={`modal-synopsis-${project.id}`}
            tabIndex={0}
            data-focus-inset="true"
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{
              duration: 0.3,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={`
              relative w-full h-[100dvh] max-h-[100dvh] lg:h-auto lg:max-h-[85vh] lg:w-[75vw] lg:max-w-[75vw]
              ${hasOverflow ? "overflow-y-scroll" : "overflow-y-auto"} modal-scrollable rounded-none lg:rounded-2xl border-0 lg:border shadow-2xl flex flex-col
              ${isDark ? "bg-[#111318] lg:border-white/15 text-white" : "bg-white lg:border-black/15 text-neutral-900"}
            `}
            style={{ overscrollBehavior: "contain", WebkitOverflowScrolling: "touch" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Close button: 0-height container so image flows flush to the top edge */}
            <div className="sticky top-0 z-30 flex justify-end pointer-events-none h-0 overflow-visible">
              <div className="p-3 sm:p-4">
                <Tooltip content="Close (Esc)" position="bottom">
                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={onClose}
                    aria-label={`Close modal for ${project.title}`}
                    className={`pointer-events-auto flex items-center justify-center w-10 h-10 rounded-full transition-all shadow-xl backdrop-blur-md border cursor-pointer ${
                      isDark
                        ? "bg-[#111318]/85 hover:bg-[#1c202a] text-white border-white/25 focus-visible:ring-2 focus-visible:ring-blue-400"
                        : "bg-white/90 hover:bg-neutral-100 text-neutral-900 border-black/15 focus-visible:ring-2 focus-visible:ring-blue-600"
                    }`}
                  >
                    <X size={20} aria-hidden="true" />
                  </button>
                </Tooltip>
              </div>
            </div>

            {/* Image banner - flows flush to the very top */}
            <div className="w-full h-56 sm:h-72 lg:h-80 xl:h-96 shrink-0 relative overflow-hidden lg:rounded-t-2xl">
              {project.id === "purchasing-platform" ? (
                <PurchasingPlatformAnimatedBanner />
              ) : project.id === "grainger" ? (
                <GraingerAnimatedBanner />
              ) : project.id === "coffee-table-book" ? (
                <CoffeeTableBookAnimatedBanner />
              ) : project.id === "american-family-insurance" ? (
                <AmericanFamilyInsuranceAnimatedBanner />
              ) : (
                <ImageWithFallback
                  src={project.image}
                  alt={`Visual preview of ${project.title}`}
                  className="w-full h-full object-cover object-top lg:rounded-t-2xl"
                />
              )}
            </div>

            <div className="px-3 py-6 sm:px-8 lg:px-12 flex-1">
              {/* Header */}
              <div className="flex items-center gap-3 mb-3">
                <span className={`text-xs tracking-widest uppercase px-3 py-1 rounded-full font-semibold ${
                  isDark ? "text-blue-300 bg-blue-500/20" : "text-blue-800 bg-blue-100"
                }`}>
                  {project.tag}
                </span>
                {project.year && project.year.toLowerCase() !== "case study" && (
                  <span className={`text-xs font-medium ${isDark ? "text-white/75" : "text-neutral-700"}`}>
                    {project.year}
                  </span>
                )}
              </div>

              <h2
                id={`modal-title-${project.id}`}
                className={`${isDark ? "text-white" : "text-neutral-900"} mb-1.5 transition-colors`}
                style={{
                  fontSize: "clamp(1.4rem, 2.4vw, 2.2rem)",
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                }}
              >
                {project.title}
              </h2>
              <p className={`${isDark ? "text-blue-400" : "text-blue-700"} text-xs sm:text-sm font-semibold uppercase tracking-wider mb-4`}>
                {project.subtitle}
              </p>
              <p
                id={`modal-synopsis-${project.id}`}
                className={`${isDark ? "text-white/85" : "text-neutral-700"} text-sm sm:text-base leading-relaxed mb-8 max-w-4xl transition-colors`}
              >
                {project.synopsis}
              </p>

              {/* Process steps */}
              <h3 className={`${isDark ? "text-white/75" : "text-neutral-700"} text-xs font-bold tracking-widest uppercase mb-4`}>
                Process &amp; Approach
              </h3>
              <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 pb-4 list-none p-0 m-0">
                {project.steps.map((step, i) => {
                  const hasImage = Boolean(step.image);
                  const imageIdx = hasImage
                    ? imageSteps.findIndex((item) => item.stepLabel === step.label && item.src === step.image)
                    : -1;
                  const hasPlaceholder = Boolean(
                    step.placeholder ||
                    (project.id === "purchasing-platform" && !hasImage) ||
                    (project.showStepPlaceholders && !hasImage)
                  );

                  return (
                    <li
                      key={step.label}
                      className={`border rounded-xl p-4 sm:p-5 transition-colors flex flex-col justify-between ${
                        isDark
                          ? "bg-white/[0.04] border-white/10"
                          : "bg-neutral-50 border-black/10"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2.5 mb-2.5">
                          <span
                            className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-bold shrink-0 ${
                              isDark ? "bg-blue-600/35 text-blue-200" : "bg-blue-600 text-white"
                            }`}
                            aria-hidden="true"
                          >
                            {i + 1}
                          </span>
                          <h4
                            className={`${isDark ? "text-white" : "text-neutral-900"} text-xs tracking-wider uppercase font-semibold`}
                          >
                            <span className="sr-only">Step {i + 1}: </span>
                            {step.label}
                          </h4>
                        </div>

                        {/* Step Visual Artifact (Rendered with Grainger Blue Background) */}
                        {hasImage ? (
                          <div
                            style={graingerStepBgStyle}
                            className="my-3 overflow-hidden rounded-lg border border-[#2d66bd]/40 relative group/stepimg shadow-md transition-all hover:border-blue-400/60"
                          >
                            <button
                              type="button"
                              data-focus-on-blue="true"
                              onClick={(e) => {
                                lightboxTriggerRef.current = e.currentTarget;
                                setLightboxIndex(imageIdx >= 0 ? imageIdx : 0);
                              }}
                              className="w-full text-left block relative cursor-zoom-in group-hover/stepimg:opacity-95 transition-opacity rounded-lg"
                              aria-label={`Expand full-size artifact for step ${i + 1}, ${step.label}`}
                            >
                              <img
                                src={step.image}
                                alt={step.imageAlt || `${step.label} artifact`}
                                referrerPolicy="no-referrer"
                                className="w-full h-auto aspect-video object-contain object-center rounded-lg p-2 relative z-10 transition-transform duration-300 group-hover/stepimg:scale-[1.02]"
                              />
                              <div className="absolute inset-0 bg-black/0 group-hover/stepimg:bg-black/20 group-focus-within/stepimg:bg-black/20 transition-colors flex items-end justify-end p-2 pointer-events-none z-20">
                                <span className="bg-black/85 text-white text-[10px] font-medium px-2 py-0.5 rounded backdrop-blur-xs flex items-center gap-1 opacity-0 group-hover/stepimg:opacity-100 group-focus-within/stepimg:opacity-100 transition-opacity shadow-sm">
                                  <ZoomIn size={11} aria-hidden="true" />
                                  <span>Expand</span>
                                </span>
                              </div>
                            </button>
                          </div>
                        ) : hasPlaceholder ? (
                          <div
                            style={graingerStepBgStyle}
                            className="my-3 h-32 rounded-lg border border-dashed border-blue-400/40 flex flex-col items-center justify-center text-center p-3 transition-colors relative shadow-md"
                            role="img"
                            aria-label={`Placeholder for ${step.label} artifact`}
                          >
                            <div className="w-8 h-8 rounded-full flex items-center justify-center mb-1.5 bg-blue-500/25 border border-blue-400/30 text-blue-200 relative z-10 shadow-sm">
                              <ImageIcon size={15} aria-hidden="true" />
                            </div>
                            <span className="text-[11px] font-semibold tracking-wide uppercase text-white/95 relative z-10">
                              {typeof step.placeholder === "string"
                                ? step.placeholder
                                : step.placeholderText || "Artifact Placeholder"}
                            </span>
                            <span className="text-[10px] mt-0.5 text-blue-100/90 relative z-10">
                              Documentation asset
                            </span>
                          </div>
                        ) : null}
                      </div>

                      <p className={`${isDark ? "text-white/80" : "text-neutral-700"} text-xs leading-relaxed mt-1`}>
                        {step.description}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>
          </motion.div>
        </div>
      </AnimatePresence>

      {/* Lightbox for viewing full-size artifact with full keyboard navigation & focus trap */}
      <AnimatePresence>
        {currentLightboxItem && lightboxIndex !== null && (
          <div
            ref={lightboxRef}
            className="fixed inset-0 z-[70] bg-black/92 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto modal-scrollable"
            onClick={closeLightbox}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-dialog-title"
            aria-describedby="lightbox-dialog-counter"
            tabIndex={-1}
          >
            <div
              className="w-full max-w-6xl flex justify-between items-center gap-3 mb-3 px-2 shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0 flex items-center gap-3">
                <h2
                  id="lightbox-dialog-title"
                  className="text-white text-sm sm:text-base font-semibold truncate"
                >
                  {currentLightboxItem.title}
                </h2>
                {imageSteps.length > 1 && (
                  <span
                    id="lightbox-dialog-counter"
                    aria-live="polite"
                    className="text-xs text-white/75 shrink-0 font-medium"
                  >
                    {lightboxIndex + 1} / {imageSteps.length}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {imageSteps.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={showPrevLightbox}
                      aria-label="Previous artifact (Left Arrow)"
                      className="flex items-center justify-center w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
                    >
                      <ChevronLeft size={18} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={showNextLightbox}
                      aria-label="Next artifact (Right Arrow)"
                      className="flex items-center justify-center w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
                    >
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  </>
                )}
                <button
                  ref={lightboxCloseBtnRef}
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close image preview (Escape)"
                  className="flex items-center justify-center w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div
              style={graingerStepBgStyle}
              tabIndex={0}
              data-focus-on-blue="true"
              aria-label={`Full-size preview viewport: ${currentLightboxItem.alt}`}
              className="max-w-6xl max-h-[85vh] w-full rounded-xl overflow-y-auto modal-scrollable shadow-2xl p-3 sm:p-5 flex items-center justify-center relative border border-blue-400/30"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={currentLightboxItem.src}
                alt={currentLightboxItem.alt}
                referrerPolicy="no-referrer"
                className="w-full h-auto max-h-[78vh] object-contain rounded-lg relative z-10 shadow-lg"
              />
            </div>

            {imageSteps.length > 1 && (
              <p className="sr-only">
                Use Left and Right Arrow keys to browse artifacts, or press Escape to return to the case study modal.
              </p>
            )}
          </div>
        )}
      </AnimatePresence>
    </>,
    document.body,
  );
}

export function ProjectCard({
  project,
  index,
}: ProjectCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const imageTriggerRef = useRef<HTMLButtonElement | null>(null);
  const lastActiveTrigger = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const { isDark } = useTheme();

  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });

  const imageY = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [-22, 22]
  );

  const handleOpenModal = (trigger: HTMLElement | null) => {
    lastActiveTrigger.current = trigger;
    setModalOpen(true);
  };

  return (
    <>
      <motion.article
        ref={cardRef}
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{
          duration: 0.7,
          delay: index * 0.15,
          ease: [0.16, 1, 0.3, 1],
        }}
        aria-label={`${project.title} - ${project.subtitle}`}
        className="group"
      >
        <div
          className={`rounded-2xl overflow-hidden border transition-all duration-300 backdrop-blur-[30px] ${
            expanded
              ? isDark
                ? "border-blue-500/40 bg-black/70"
                : "border-blue-600/40 bg-white"
              : isDark
                ? "border-white/10 bg-black/50 hover:border-white/20 hover:bg-black/60"
                : "border-black/10 bg-white/90 shadow-sm hover:border-black/20 hover:bg-white"
          }`}
        >
          {/* Header */}
          <div className="flex flex-col md:flex-row gap-0 items-stretch">
            {/* Image display / button */}
            {project.comingSoon ? (
              <div className="w-full md:w-2/5 overflow-hidden relative md:self-stretch block p-0 select-none">
                <div className="w-full h-56 sm:h-64 md:h-full md:min-h-full md:absolute md:inset-0 overflow-hidden">
                  <motion.div
                    style={{ y: imageY }}
                    className="w-full h-full will-change-transform"
                  >
                    <ImageWithFallback
                      src={project.image}
                      alt={`Preview sketch for ${project.title}: ${project.subtitle} (coming soon)`}
                      className="w-full h-full object-cover scale-[1.05]"
                    />
                  </motion.div>
                </div>
              </div>
            ) : (
              <Tooltip content={`View ${project.title}`} position="top">
                <button
                  ref={imageTriggerRef}
                  type="button"
                  data-focus-inset="true"
                  onClick={() => handleOpenModal(imageTriggerRef.current)}
                  aria-label={`Open full case study details for ${project.title}`}
                  className="w-full text-left md:w-2/5 overflow-hidden group/img relative cursor-pointer md:self-stretch block p-0 border-0"
                >
                  <div className="w-full h-56 sm:h-64 md:h-full md:min-h-full md:absolute md:inset-0 overflow-hidden">
                    <motion.div
                      style={{ y: imageY }}
                      className="w-full h-full will-change-transform"
                    >
                      <ImageWithFallback
                        src={project.image}
                        alt={`Visual representation of ${project.title}`}
                        className={`w-full h-full object-cover scale-[1.10] transition-transform duration-700 ease-out group-hover/img:scale-[1.16] ${
                          project.id === "coffee-table-book" ? "object-bottom" : "object-top"
                        }`}
                      />
                    </motion.div>
                  </div>
                </button>
              </Tooltip>
            )}

            {/* Content */}
            <div className="md:w-3/5 px-3 py-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className={`text-xs tracking-widest uppercase px-3 py-1 rounded-full font-semibold ${
                    isDark ? "text-blue-300 bg-blue-500/20" : "text-blue-800 bg-blue-100"
                  }`}>
                    {project.tag}
                  </span>
                  {project.year && project.year.toLowerCase() !== "case study" && (
                    <span className={`text-xs font-medium ${isDark ? "text-white/75" : "text-neutral-700"}`}>
                      {project.year}
                    </span>
                  )}
                </div>

                <h3
                  className={`${isDark ? "text-white" : "text-neutral-900"} mb-2 transition-colors`}
                  style={{
                    fontSize: "1.6rem",
                    fontWeight: 700,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {project.title}
                </h3>
                <p className={`${isDark ? "text-blue-400" : "text-blue-700"} text-sm font-medium leading-relaxed mb-3 transition-colors`}>
                  {project.subtitle}
                </p>
                <p className={`${isDark ? "text-white/85" : "text-neutral-700"} text-sm leading-relaxed line-clamp-3 transition-colors`}>
                  {project.synopsis}
                </p>
              </div>

              <div className="flex items-center justify-between mt-6">
                {project.comingSoon ? (
                  <span
                    role="status"
                    aria-label={`${project.title} ${project.subtitle} — Coming Soon`}
                    className={`text-sm font-semibold inline-flex items-center px-4 py-2 rounded-full border select-none ${
                      isDark
                        ? "text-neutral-300 bg-white/5 border-white/15"
                        : "text-neutral-700 bg-black/5 border-black/15"
                    }`}
                  >
                    Coming Soon
                  </span>
                ) : (
                  <>
                    {/* Quick Overview — accessible interactive button */}
                    <Tooltip content={expanded ? "Collapse overview" : "Expand quick overview"} position="top">
                      <button
                        type="button"
                        onClick={() => setExpanded(!expanded)}
                        aria-expanded={expanded}
                        aria-controls={`process-steps-${project.id}`}
                        aria-label={`${expanded ? "Collapse" : "Expand"} quick overview for ${project.title}`}
                        className={`text-sm font-semibold flex items-center gap-2 px-4 py-2 rounded-full transition-all cursor-pointer ${
                          isDark
                            ? "text-blue-400 hover:bg-blue-500/15 hover:text-blue-300"
                            : "text-blue-700 hover:bg-blue-100 hover:text-blue-900"
                        }`}
                      >
                        <span>{expanded ? "Collapse" : "Quick Overview"}</span>
                        <motion.div
                          animate={{ rotate: expanded ? 180 : 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <ChevronDown size={16} aria-hidden="true" />
                        </motion.div>
                      </button>
                    </Tooltip>

                    {/* Full Story — opens modal */}
                    <Tooltip content={`Read full story for ${project.title}`} position="top">
                      <button
                        ref={triggerRef}
                        type="button"
                        onClick={() => handleOpenModal(triggerRef.current)}
                        aria-label={`Full Story for ${project.title}`}
                        className={`text-sm font-semibold inline-flex items-center gap-1.5 px-4 py-2 rounded-full transition-all cursor-pointer ${
                          isDark
                            ? "hover:bg-white/10 text-white/80 hover:text-white"
                            : "hover:bg-black/5 text-neutral-700 hover:text-black"
                        }`}
                      >
                        <span>Full Story</span>
                        <ArrowUpRight
                          size={18}
                          aria-hidden="true"
                          className="transition-colors shrink-0"
                        />
                      </button>
                    </Tooltip>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Inline expanded process steps */}
          <AnimatePresence>
            {expanded && (
              <motion.div
                id={`process-steps-${project.id}`}
                role="region"
                aria-label={`Process and approach steps for ${project.title}`}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{
                  duration: 0.45,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="overflow-hidden"
              >
                <div className={`border-t px-3 py-6 sm:px-8 sm:py-8 ${isDark ? "border-white/10" : "border-black/10"}`}>
                  <h4 className={`${isDark ? "text-white/75" : "text-neutral-700"} text-xs font-bold tracking-widest uppercase mb-6`}>
                    Process &amp; Approach
                  </h4>
                  <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 list-none p-0 m-0">
                    {project.steps.map((step, i) => (
                      <li
                        key={step.label}
                        className={`border rounded-xl p-4 transition-colors flex flex-col justify-between ${
                          isDark
                            ? "bg-black/60 border-white/10 hover:border-blue-500/30"
                            : "bg-neutral-50 border-black/10 hover:border-blue-600/30 shadow-xs"
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <span
                              className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold shrink-0 ${
                                isDark ? "bg-blue-600/35 text-blue-200" : "bg-blue-600 text-white"
                              }`}
                              aria-hidden="true"
                            >
                              {i + 1}
                            </span>
                            <h5
                              className={`${isDark ? "text-white" : "text-neutral-900"} text-xs tracking-wider uppercase font-semibold`}
                            >
                              <span className="sr-only">Step {i + 1}: </span>
                              {step.label}
                            </h5>
                          </div>

                          <p className={`${isDark ? "text-white/80" : "text-neutral-700"} text-xs leading-relaxed`}>
                            {step.description}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.article>

      {modalOpen && (
        <ProcessModal
          project={project}
          triggerElement={lastActiveTrigger.current}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}

