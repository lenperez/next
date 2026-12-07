import { useState, useRef, lazy, Suspense } from "react";
import { m, AnimatePresence, useScroll, useTransform, useReducedMotion } from "motion/react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { ImageWithFallback } from "./ImageWithFallback";
import { useTheme } from "../context/ThemeContext";
import { Tooltip } from "./Tooltip";

const ProcessModal = lazy(() => import("./ProcessModal"));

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
      <m.article
        ref={cardRef}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{
          duration: 0.55,
          delay: Math.min(index * 0.1, 0.3),
          ease: [0.16, 1, 0.3, 1],
        }}
        aria-label={`${project.title} - ${project.subtitle}`}
        className="group"
      >
        <div
          className={`rounded-2xl overflow-hidden border transition-all duration-300 backdrop-blur-md ${
            expanded
              ? isDark
                ? "border-blue-500/40 bg-black/75"
                : "border-blue-600/40 bg-white"
              : isDark
                ? "border-white/10 bg-black/55 hover:border-white/20 hover:bg-black/65"
                : "border-black/10 bg-white/95 shadow-sm hover:border-black/20 hover:bg-white"
          }`}
        >
          {/* Header */}
          <div className="flex flex-col md:flex-row gap-0 items-stretch">
            {/* Image display / button */}
            {project.comingSoon ? (
              <div className="w-full md:w-2/5 overflow-hidden relative md:self-stretch block p-0 select-none">
                <div className="w-full h-56 sm:h-64 md:h-full md:min-h-full md:absolute md:inset-0 overflow-hidden">
                  <m.div
                    style={{ y: imageY }}
                    className="w-full h-full will-change-transform"
                  >
                    <ImageWithFallback
                      src={project.image}
                      alt={`Preview sketch for ${project.title}: ${project.subtitle} (coming soon)`}
                      className="w-full h-full object-cover scale-[1.05]"
                    />
                  </m.div>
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
                    <m.div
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
                    </m.div>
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
                        className={`text-sm font-normal flex items-center gap-2 px-4 py-2 rounded-full transition-all cursor-pointer ${
                          isDark
                            ? "text-blue-400 hover:bg-blue-500/15 hover:text-blue-300"
                            : "text-blue-700 hover:bg-blue-100 hover:text-blue-900"
                        }`}
                      >
                        <span>{expanded ? "Collapse" : "Quick Overview"}</span>
                        <m.div
                          animate={{ rotate: expanded ? 180 : 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <ChevronDown size={16} aria-hidden="true" />
                        </m.div>
                      </button>
                    </Tooltip>

                    {/* Full Story — opens modal */}
                    <Tooltip content={`Read full story for ${project.title}`} position="top">
                      <button
                        ref={triggerRef}
                        type="button"
                        onClick={() => handleOpenModal(triggerRef.current)}
                        aria-label={`Full Story for ${project.title}`}
                        className={`text-sm font-normal inline-flex items-center gap-1.5 px-4 py-2 rounded-full transition-all cursor-pointer ${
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
              <m.div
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
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </m.article>

      {modalOpen && (
        <Suspense fallback={null}>
          <ProcessModal
            project={project}
            triggerElement={lastActiveTrigger.current}
            onClose={() => setModalOpen(false)}
          />
        </Suspense>
      )}
    </>
  );
}
