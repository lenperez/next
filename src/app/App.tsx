import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { Contact } from "./components/Contact";
import { ProjectCard } from "./components/ProjectCard";
import type { Project } from "./components/ProjectCard";
import { PuzzleBackground } from "./components/PuzzleBackground";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { Tooltip } from "./components/Tooltip";
import { useState, useRef, useEffect } from "react";
import { m, AnimatePresence, MotionConfig, LazyMotion, domAnimation } from "motion/react";
import { ChevronDown } from "lucide-react";
import medtronicThumbnail from "../assets/images/medtronic_thumbnail_swapped_1796439077790.jpg";


const mainProjects: Project[] = [

  {
    id: "purchasing-platform",
    title: "Purchasing Platform",
    subtitle: "eProcurement Redesign — End-to-End",
    tag: "UX / Product Design",
    image: "/Thumbnail_PurchasingPlatform.svg",
    showStepPlaceholders: true,
    synopsis:
      "Tasked with redesigning a complete eProcurement platform from search & browse through to checkout. The process starts with an understanding of timing and resources needed to completion with KPIs and strategic goals in place. Understanding the current site's pain-points and technical (development) challenges is key in setting the correct approach to interaction design and overall page structure.",
    steps: [
      {
        label: "Timeline Development",
        description:
          "Established project timeline with KPIs and strategic goals. Mapped resource requirements and development constraints to set a realistic scope.",
        image: "/purchasing_platform_step1_schedule.svg",
        imageAlt: "Site Redesign Schedule — 16-Week Project Timeline & Stage Roadmap",
      },
      {
        label: "Heuristic Analysis",
        description:
          "Identified current site pain-points and technical challenges. Evaluated usability against established heuristics to surface interaction gaps.",
        image: "/assets/aistudio/pp-heuristic_27498d01.png",
        imageAlt: "Heuristic Evaluation Deck & Usability Audit — Purchasing Platform",
      },
      {
        label: "Competitive / Comparative Analysis",
        description:
          "Gathered insights from market competitors and like-minded establishments to glean best practices and proof-in-practice methodologies.",
        image: "/assets/aistudio/pp-competitive_d294c01e.png",
        imageAlt: "Competitive & Comparative Analysis Deck — Home Depot, Lowes & General Findings",
      },
      {
        label: "Persona Development",
        description:
          "Built evolving personas to understand different user groups' needs. These informed reasoning behind interaction and layout decisions.",
        image: "/assets/aistudio/pp-personas_3ee47985.png",
        imageAlt: "User Persona Sheets — Property Managers, Maintenance Technicians & Executive Leadership",
      },
      {
        label: "Storymapping",
        description:
          "Created storymaps showing streamlined user-flows through the site, indicating which back-end components would be needed at each step.",
        image: "/assets/aistudio/pp-storymap_e668e447.png",
        imageAlt: "Storymapping Whiteboard Session — Browse & Search Agile Story Maps",
      },
      {
        label: "Heat Mapping",
        description:
          "Used heat maps to see how users navigated the current structure — what was most used and what portions were essential for task completion.",
        image: "/assets/aistudio/pp-heatmap_2161d847.png",
        imageAlt: "Purchasing Platform Desktop Clickstream & Attention Heatmap Analysis",
      },
      {
        label: "Analytics",
        description:
          "Dove into numbers to inform decisions: screen sizes in use, bounce rates, drop-off points, and purchasing habits for marketing optimization.",
        image: "/assets/aistudio/pp-analytics_73b8c47e.png",
        imageAlt: "Visitor Insights Dashboard — Traffic, Screen Resolutions & Browser Bounce Rates",
      },
      {
        label: "User Flow",
        description:
          "Generated user flows highlighting challenges and identifying where processes could be streamlined for the quickest route to conversion.",
        image: "/assets/aistudio/pp-userflow_9f2d8eef.png",
        imageAlt: "Purchasing Platform User Flow Diagram & Architecture Blueprint",
      },
      {
        label: "Whiteboarding",
        description:
          "Heavy use of whiteboard sketching to rapidly iterate through ideas, facilitating group discussion around design decisions.",
        image: "/assets/aistudio/pp-whiteboard_4286b7c6.png",
        imageAlt: "Purchasing Platform Whiteboard Ideation Wall — Vendor Workflow, Architecture Matrix, Shipping Wireframes & Cart Accounting",
      },
      {
        label: "Lo-Fi Wireframing",
        description:
          "Created lo-fidelity wireframes and prototypes to understand page structure and user interactions, hammering out limitations early.",
        image: "/assets/aistudio/pp-lofi_bcaeb446.png",
        imageAlt: "Purchasing Platform Lo-Fi Wireframes — Responsive Desktop & Mobile Product Detail Page Prototype",
      },
      {
        label: "Hi-Fi Comps",
        description:
          "Produced high-fidelity comps using the established style-guide, giving the team a real feel for look and behavior across platforms.",
        image: "/assets/aistudio/pp-hifi_7e3fd050.png",
        imageAlt: "Purchasing Platform Hi-Fi Comps — Production Desktop, Tablet & Mobile Product Detail Page Comps",
      },
    ],
  },
  {
    id: "grainger",
    title: "Grainger",
    subtitle: "Benefit Management Tool — Scalability Upgrade",
    tag: "Enterprise UX",
    image: "/Thumbnail_Grainger.svg",
    showStepPlaceholders: true,
    synopsis:
      "Grainger had recently acquired a proprietary benefit management tool that handled a specific channel for their clients. They needed to upgrade its scalability to handle a variety of additional channels to cover all of the company's offerings.",
    steps: [
      {
        label: "Heuristic Review",
        description:
          "Got a thorough understanding of the system's components and the purpose each item served in completing the process.",
        image: "/assets/aistudio/gr-heuristic-clean_a63eb6eb.png",
        imageAlt: "Grainger Heuristic Review — Whiteboard Audit of System Components (Main, Required, Subsidy, Send)",
      },
      {
        label: "Extrapolation & Simplification",
        description:
          "Whiteboarding sessions iterated through restructuring components so they could be interchangeable while simplifying the interactions.",
        image: "/assets/aistudio/gr-extrapolation-clean_c1c168a0.png",
        imageAlt: "Grainger Extrapolation & Simplification — Whiteboard Component Restructuring & Modular Architecture",
      },
      {
        label: "Basic Wireframes",
        description:
          "Created initial wireframes for testing simple interactions with the team and stakeholders to ensure all scenarios were being addressed.",
        image: "/grainger_step3_wireframes.svg",
        imageAlt: "Grainger Benefit Management Tool — Cascading Wireframe Specifications for Main, Shoes, and Subsidy Modules",
      },
      {
        label: "Advanced Wireframes",
        description:
          "Once the basic structure was agreed upon, detailed wireframes were created with annotations and variants for all edge cases.",
        image: "/assets/aistudio/gr-advanced_1907e4c7.png",
        imageAlt: "Grainger Benefit Management Tool — Advanced Wireframes with Interaction Annotations & Edge Case Specifications",
      },
      {
        label: "Hi-Fi Comps",
        description:
          "In conjunction with advanced wireframes, hi-fi comps provided a 'real-world' view of visual hierarchy, ensuring information clarity.",
        image: "/assets/aistudio/gr-hifi_11e915db.png",
        imageAlt: "Grainger Benefit Management Tool — Production UI Comps",
      },
    ],
  },
  {
    id: "cdk-customer-details",
    tag: "Product Design",
    title: "CDK Global",
    subtitle: "CRM Redesign [Customer Details]",
    synopsis:
      "Spearheaded a workflow-driven overhaul of our CRM's experience through optimizing the Opportunity (Customer) Details experience, eliminating friction across high-frequency tasks to accelerate deal management and reinforce trust in the product.",
    image: "/Thumbnail_CDK_CustomerDetails.jpg",
    comingSoon: true,
    steps: [],
  },
  {
    id: "cdk-communication-interface",
    tag: "Product Design",
    title: "CDK Global",
    subtitle: "CRM Redesign [Communication Interface]",
    synopsis:
      "Designed a unified omni-channel communications hub within the CRM, consolidating SMS, email, voice, and video into a single interface to serve as the primary touchpoint across all client-facing workflows.",
    image: "/Thumbnail_CDK_CommunicationInterface.jpg",
    comingSoon: true,
    steps: [],
  },
];

const graphicProjects: Project[] = [
  {
    id: "coffee-table-book",
    title: "Coffee Table Book",
    subtitle: "Personal Project — Editorial & Print Design",
    tag: "Print Design",
    image: "/Thumbnail_CoffeeTableBook.svg",
    showStepPlaceholders: true,
    synopsis:
      "A personal project — designed a 16\" × 10\" hardcover coffee-table book inspired by a favorite furniture design company. Built around the principle of \"form follows function,\" the layout makes efficient use of every spread while maintaining a sharp, considered aesthetic.",
    steps: [
      {
        label: "Concept & Direction",
        description:
          "Grounded the entire book in the \"form follows function\" principle — every layout decision driven by purpose, with no decorative element without intention.",
        image: "/coffeetablebook_cover.svg",
        imageAlt: "Classic Herman Miller — 16\" × 10\" Hardcover Coffee Table Book Cover",
      },
      {
        label: "Editorial Layout Design",
        description:
          "Designed a 16\" × 10\" hardcover format, optimizing each spread for spatial efficiency while preserving a clean, gallery-quality aesthetic throughout.",
        image: "/coffeetablebook_step1_spread.svg",
        imageAlt: "Charles and Ray Eames Editorial Double-Page Spread — Eames Wire Chairs & Modernist Design Reform",
      },
    ],
  },
  {
    id: "baker-mckenzie",
    title: "Baker & McKenzie",
    subtitle: "Law Firm Rebrand — Print & Collateral",
    tag: "Brand Design",
    image: "/Thumbnail_BakerMcKenzie.svg",
    showStepPlaceholders: true,
    synopsis:
      "While at Zün Partners, tasked with creating the look and feel of a rebrand for the law firm Baker & McKenzie. Centered on the theme of \"flow of motion,\" the system used a restrained color palette and \"energy bars\" to convey the ever-evolving nature of the legal world they operated in.",
    steps: [
      {
        label: "Brand Concept",
        description:
          "Developed the \"flow of motion\" creative direction — translating a dynamic, global law firm's identity into a visual language built around movement and energy.",
        image: "/bakermckenzie_step1_brandconcept.svg",
        imageAlt: "Baker & McKenzie Visual Rebrand — Flow of Motion Energy Bars",
      },
      {
        label: "Folders, Brochures & Posters",
        description:
          "Designed a suite of print collateral including folders, brochures, and posters, all unified by the energy bar motif and a consistent color palette.",
        image: "/bakermckenzie_step2_collateral.svg",
        imageAlt: "Baker & McKenzie Folders, Brochures & Posters Suite — Global Antitrust Brochure, Deep Roots Poster & San Francisco Folder",
      },
    ],
  },
];

const otherProjects: Project[] = [
  {
    id: "american-family-insurance",
    title: "American Family Insurance",
    subtitle: "Coverage Assessment Tool — Interactive Web Experience",
    tag: "Web UX",
    hidden: true,
    image: "/Thumbnail_AmericanFamilyInsurance.svg",
    synopsis:
      "Interactive coverage assessment tool designed for American Family Insurance to help customers visualize and tailor their policy needs through an engaging multi-step visual workflow.",
    steps: [
      {
        label: "Timeline Development",
        description:
          "Established a project timeline with key milestones and resource allocation to guide the redesign from discovery through to final delivery.",
      },
      {
        label: "Heuristic Analysis",
        description:
          "Audited the existing mobile experience against usability heuristics to identify friction points in the checkout and registration flows.",
      },
      {
        label: "Competitive / Comparative Analysis",
        description:
          "Benchmarked against competing insurance apps and analogous mobile experiences to surface best practices for complex form-based interactions.",
      },
    ],
  },
  {
    id: "loislaw",
    title: "Loislaw",
    subtitle: "Mobile App — Checkout & Registration UX",
    tag: "Mobile UX",
    hidden: true,
    image:
      "https://images.unsplash.com/photo-1757301714935-c8127a21abc6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900&q=80",
    synopsis:
      "Create a user-friendly interface to handle some of the more complex portions of the Check-out process and Registration on the mobile app.",
    steps: [
      {
        label: "Timeline Development",
        description:
          "Established a project timeline aligned with business goals, mapping out resource requirements and key milestones for the mobile experience.",
      },
      {
        label: "Heuristic Analysis",
        description:
          "Evaluated the existing checkout and registration flows against usability heuristics to surface friction points and opportunities for simplification.",
      },
      {
        label: "Competitive / Comparative Analysis",
        description:
          "Researched competitor mobile checkout and registration experiences to identify best practices and benchmark interaction patterns.",
      },
    ],
  },
  {
    id: "medtronic",
    title: "Medtronic",
    subtitle: "Insulin Pump Instructional — Flash-Based Interactive App",
    tag: "UI / Interaction Design",
    image: medtronicThumbnail,
    showStepPlaceholders: true,
    synopsis:
      "Tasked with redesigning the Medtronic Insulin Pump instructional DVD given to all patients receiving the updated Paradigm Insulin Pump — transforming it into a Flash-based interactive application.",
    steps: [
      {
        label: "Wireframe & User Flow",
        description:
          "Working with IAs, created a basic site structure that closely followed the existing app while allowing for a new interactive timeline at the bottom for advanced navigation.",
        image: "/assets/aistudio/ui-md-wireframe-upload_576e97fc.png",
        imageAlt: "Medtronic Insulin Pump Instructional App — Table of Contents Wireframe & Information Architecture",
      },
      {
        label: "Ideation",
        description:
          "Went through multiple rounds of ideation, ultimately settling on a minimal gray theme that kept the Pump itself as the visual highlight of each page.",
        image: "/assets/aistudio/image_d91bb46a.png",
        imageAlt: "Medtronic Insulin Pump Instructional App — Multiple Rounds of Visual Ideation and Interface Explorations",
      },
      {
        label: "Flash-Based Interactive App",
        description:
          "Designed and built a fully interactive Flash application allowing patients to navigate instructions freely, with an advanced timeline for non-linear exploration.",
        image: "/assets/aistudio/ui-md-design-upload_807aff7c.png",
        imageAlt: "Medtronic Paradigm Insulin Pump Instructional — Interactive Flash Application Interface & Lesson Timeline",
      },
    ],
  },
  {
    id: "press-ganey",
    title: "Press Ganey",
    subtitle: "Dashboard & Medical Community Suite",
    tag: "Design Systems",
    image:
      "/Thumbnail_PressGaney.svg",
    showStepPlaceholders: true,
    synopsis:
      "Press Ganey needed a Style Guide and Specification Document for their second-generation user dashboard and medical community web software suite. Using the corporate style guide as a starting point, a secondary color palette and grid system were created for the suite of applications.",
    steps: [
      {
        label: "Style Guide",
        description:
          "Using the corporate style guide as a starting point, created a secondary color palette for the suite. Worked with UXAs to establish a grid system for all components.",
        image: "/assets/aistudio/pg-synopsis-upload_2bc0d73f.png",
        imageAlt: "Press Ganey Style Guide — Grid System, Typography & Color Palette Guidelines",
      },
      {
        label: "Spec. Documentation",
        description:
          "Designed the look and feel of the widget creator, dashboard, widgets, and web pages. Working with UXAs and Development to produce thorough specification docs.",
        image: "/assets/aistudio/pg-styleguide-upload_c3c957a7.png",
        imageAlt: "Press Ganey Specification Documentation — Header & Navigation and Widget Creation Specifications",
      },
      {
        label: "Dashboard Widgets",
        description:
          "Designed widgets to be distinctive, crisp, and clear — displaying an abundant amount of information concisely and in quick bites.",
        image: "/assets/aistudio/pg-specdocs-upload_6fdc5294.png",
        imageAlt: "Press Ganey Dashboard Widgets — Widgets Scorecard & Main Content Specifications",
      },
      {
        label: "Community Web Pages",
        description:
          "The Communities portion followed a more traditional layout but remained flexible enough to handle a variety of components and scalable scenarios.",
        image: "/assets/aistudio/pg-community_ee58e405.png",
        imageAlt: "Press Ganey Community Web Pages — Driving Targeted Performance Improvement & Groups Layouts",
      },
    ],
  },
];

const visualDesignProjects: Project[] = [
  {
    id: "associated-bank",
    title: "Associated Bank",
    subtitle: "Homepage Redesign — Web",
    tag: "UI Design",
    image:
      "https://images.unsplash.com/photo-1642132652860-471b4228023e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=900&q=80",
    synopsis:
      "Tasked with creating a homepage comp for a redesign of the Associated Bank website. Given a pre-set amount of information, the goal was to highlight new marketing initiatives while showcasing the bank's existing offerings — guided by their established color system.",
    steps: [
      {
        label: "Wireframe",
        description:
          "Created a quick set of wireframes to establish information hierarchy and page layout before committing to visual design.",
      },
      {
        label: "Homepage Comps",
        description:
          "Using Associated Bank's color guides as a foundation, designed high-fidelity homepage comps that balanced new marketing initiatives with existing product offerings.",
      },
    ],
  },
];

const ACCORDION_TRANSITION = {
  duration: 0.45,
  ease: [0.25, 0.1, 0.25, 1] as const,
};

function PortfolioContent() {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    "case-studies": true,
    additional: true,
  });
  const [statusMessage, setStatusMessage] = useState("");
  const caseStudiesRef = useRef<HTMLDivElement>(null);
  const additionalRef = useRef<HTMLDivElement>(null);
  const caseStudiesBtnRef = useRef<HTMLButtonElement>(null);
  const additionalBtnRef = useRef<HTMLButtonElement>(null);
  const scrollRafRef = useRef<number | null>(null);
  const { isDark } = useTheme();

  const HEADER_TARGET_TOP = 80; // 64px fixed header + 16px top breathing room
  const isAutoScrollingRef = useRef(false);

  const scrollToOpenAccordion = (ref: React.RefObject<HTMLDivElement | null>) => {
    if (!ref.current) return;
    if (scrollRafRef.current !== null) {
      cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = null;
    }

    const targetElement = ref.current;
    const startY = targetElement.getBoundingClientRect().top;

    // Respect user's reduced-motion preference
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      const delta = startY - HEADER_TARGET_TOP;
      if (Math.abs(delta) > 0.5) {
        window.scrollBy({ top: delta, behavior: "instant" as ScrollBehavior });
      }
      return;
    }

    isAutoScrollingRef.current = true;
    const distance = Math.abs(startY - HEADER_TARGET_TOP);
    const duration = Math.min(620, Math.max(480, 480 + (distance > 300 ? 80 : 0)));
    const startTime = performance.now();

    // Cubic ease-out: responsive start, gentle landing under header
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const step = (now: number) => {
      if (!targetElement) {
        isAutoScrollingRef.current = false;
        scrollRafRef.current = null;
        return;
      }

      const elapsed = now - startTime;
      const progress = Math.min(1, Math.max(0, elapsed / duration));
      const eased = easeOutCubic(progress);

      const desiredY = startY + (HEADER_TARGET_TOP - startY) * eased;
      const currentY = targetElement.getBoundingClientRect().top;
      const delta = currentY - desiredY;

      if (Math.abs(delta) > 0.5) {
        window.scrollBy({ top: delta, behavior: "instant" as ScrollBehavior });
      }

      if (progress < 1) {
        scrollRafRef.current = requestAnimationFrame(step);
      } else {
        const finalY = targetElement.getBoundingClientRect().top;
        const finalDelta = finalY - HEADER_TARGET_TOP;
        if (Math.abs(finalDelta) > 0.5) {
          window.scrollBy({ top: finalDelta, behavior: "instant" as ScrollBehavior });
        }
        scrollRafRef.current = null;
        isAutoScrollingRef.current = false;
      }
    };

    scrollRafRef.current = requestAnimationFrame(step);
  };

  // Interrupt auto-scroll if the user intentionally wheels or touches the screen
  useEffect(() => {
    const handleUserScrollInterrupt = () => {
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
        isAutoScrollingRef.current = false;
      }
    };

    window.addEventListener("wheel", handleUserScrollInterrupt, { passive: true });
    window.addEventListener("touchstart", handleUserScrollInterrupt, { passive: true });
    return () => {
      window.removeEventListener("wheel", handleUserScrollInterrupt);
      window.removeEventListener("touchstart", handleUserScrollInterrupt);
    };
  }, []);

  const toggle = (id: string, label: string, ref: React.RefObject<HTMLDivElement | null>) => {
    if (openSections[id]) {
      // User clicked the open accordion to close it
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
      isAutoScrollingRef.current = false;
      setOpenSections((prev) => ({ ...prev, [id]: false }));
      setStatusMessage(`${label} section collapsed`);
    } else {
      if (ref.current) {
        scrollToOpenAccordion(ref);
      }
      setOpenSections((prev) => ({ ...prev, [id]: true }));
      setStatusMessage(`${label} section expanded`);
    }
  };

  // WAI-ARIA APG Accordion Keyboard Navigation (ArrowUp, ArrowDown, Home, End)
  const handleAccordionKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    const buttons = [caseStudiesBtnRef.current, additionalBtnRef.current].filter(
      (btn): btn is HTMLButtonElement => btn !== null
    );
    if (buttons.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      buttons[(currentIndex + 1) % buttons.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      buttons[(currentIndex - 1 + buttons.length) % buttons.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      buttons[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      buttons[buttons.length - 1]?.focus();
    }
  };

  const goToWorkAndOpenCaseStudies = (moveFocus = false) => {
    setOpenSections((prev) => ({ ...prev, "case-studies": true }));

    if (caseStudiesRef.current) {
      scrollToOpenAccordion(caseStudiesRef);
    } else {
      const targetElement = document.getElementById("work");
      if (targetElement) {
        const targetY = targetElement.getBoundingClientRect().top + window.scrollY - HEADER_TARGET_TOP;
        const reduceMotion =
          typeof window !== "undefined" &&
          window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
        window.scrollTo({
          top: Math.max(0, targetY),
          behavior: reduceMotion ? ("instant" as ScrollBehavior) : "smooth",
        });
      }
    }

    if (moveFocus) {
      setTimeout(() => {
        caseStudiesBtnRef.current?.focus({ preventScroll: true });
      }, 60);
    }

    if (window.location.hash !== "#work") {
      window.history.pushState(null, "", "#work");
    }
  };

  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash === "#work") {
        setOpenSections((prev) => ({ ...prev, "case-studies": true }));
        if (caseStudiesRef.current) {
          scrollToOpenAccordion(caseStudiesRef);
        }
      }
    };

    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  return (
    <div className={`relative w-full min-h-screen overflow-x-hidden transition-colors duration-300 ${
      isDark ? "bg-[#0a0a0a] text-white" : "bg-[#F5F5F5] text-neutral-900"
    }`}>
      <PuzzleBackground />
      <Nav onNavigateToWork={goToWorkAndOpenCaseStudies} />

      <main id="main-content" tabIndex={-1} className="outline-none">
        <Hero onNavigateToWork={goToWorkAndOpenCaseStudies} />

        <section id="work" aria-label="Selected UX and Design Work" className="py-28 px-4 sm:px-7 relative overflow-hidden scroll-mt-24" style={{ zIndex: 1 }}>
          <div className="max-w-6xl mx-auto flex flex-col gap-4 relative z-10">

            {/* Case Studies panel */}
            <m.div
              ref={caseStudiesRef}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "200px 0px" }}
              transition={{ duration: 0.5 }}
              className={`rounded-2xl overflow-hidden border transition-colors ${
                isDark
                  ? "border-white/10 bg-[#111318]/90"
                  : "border-black/10 bg-white/95 shadow-sm"
              }`}
            >
              <h2 className="m-0">
                <Tooltip content={openSections["case-studies"] ? "Collapse Case Studies" : "Expand Case Studies"} position="top">
                  <button
                    ref={caseStudiesBtnRef}
                    id="accordion-case-studies"
                    type="button"
                    data-focus-inset="true"
                    aria-expanded={Boolean(openSections["case-studies"])}
                    aria-controls="panel-case-studies"
                    onClick={() => toggle("case-studies", "Case Studies", caseStudiesRef)}
                    onKeyDown={(e) => handleAccordionKeyDown(e, 0)}
                    className={`w-full flex items-center justify-between px-3 sm:px-8 cursor-pointer ${
                      openSections["case-studies"] ? "py-5 sm:py-6" : "py-4 sm:py-5"
                    } text-left transition-all duration-300 rounded-2xl ${
                      isDark ? "hover:bg-white/[0.04]" : "hover:bg-black/[0.03]"
                    }`}
                  >
                    <span
                      className={`${isDark ? "text-white" : "text-neutral-900"} transition-colors font-bold`}
                      style={{ fontSize: "clamp(1.2rem, 3vw, 1.8rem)", letterSpacing: "-0.02em" }}
                    >
                      Case Studies
                    </span>
                    <m.div animate={{ rotate: openSections["case-studies"] ? 180 : 0 }} transition={ACCORDION_TRANSITION}>
                      <ChevronDown size={22} aria-hidden="true" className={isDark ? "text-white/75" : "text-neutral-700"} />
                    </m.div>
                  </button>
                </Tooltip>
              </h2>

              <AnimatePresence initial={false}>
                {openSections["case-studies"] && (
                  <m.div
                    id="panel-case-studies"
                    role="region"
                    aria-labelledby="accordion-case-studies"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={ACCORDION_TRANSITION}
                    className="overflow-hidden"
                  >
                    <div className="flex flex-col gap-6 px-3 sm:px-8 pb-6 sm:pb-8">
                      {mainProjects.map((project, i) => (
                        <ProjectCard key={project.id} project={project} index={i} />
                      ))}
                    </div>
                  </m.div>
                )}
              </AnimatePresence>
            </m.div>

            {/* UI / UX Design panel */}
            <m.div
              ref={additionalRef}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "200px 0px" }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className={`rounded-2xl overflow-hidden border transition-colors ${
                isDark
                  ? "border-white/10 bg-[#111318]/90"
                  : "border-black/10 bg-white/95 shadow-sm"
              }`}
            >
              <h2 className="m-0">
                <Tooltip content={openSections["additional"] ? "Collapse UI / UX Design" : "Expand UI / UX Design"} position="top">
                  <button
                    ref={additionalBtnRef}
                    id="accordion-additional"
                    type="button"
                    data-focus-inset="true"
                    aria-expanded={Boolean(openSections["additional"])}
                    aria-controls="panel-additional"
                    onClick={() => toggle("additional", "UI / UX Design", additionalRef)}
                    onKeyDown={(e) => handleAccordionKeyDown(e, 1)}
                    className={`w-full flex items-center justify-between px-3 sm:px-8 cursor-pointer ${
                      openSections["additional"] ? "py-5 sm:py-6" : "py-4 sm:py-5"
                    } text-left transition-all duration-300 rounded-2xl ${
                      isDark ? "hover:bg-white/[0.04]" : "hover:bg-black/[0.03]"
                    }`}
                  >
                    <span
                      className={`${isDark ? "text-white" : "text-neutral-900"} transition-colors font-bold`}
                      style={{ fontSize: "clamp(1.2rem, 3vw, 1.8rem)", letterSpacing: "-0.02em" }}
                    >
                      UI / UX Design
                    </span>
                    <m.div animate={{ rotate: openSections["additional"] ? 180 : 0 }} transition={ACCORDION_TRANSITION}>
                      <ChevronDown size={22} aria-hidden="true" className={isDark ? "text-white/75" : "text-neutral-700"} />
                    </m.div>
                  </button>
                </Tooltip>
              </h2>

              <AnimatePresence initial={false}>
                {openSections["additional"] && (
                  <m.div
                    id="panel-additional"
                    role="region"
                    aria-labelledby="accordion-additional"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={ACCORDION_TRANSITION}
                    className="overflow-hidden"
                  >
                    <div className="flex flex-col gap-6 px-3 sm:px-8 pb-6 sm:pb-8">
                      {otherProjects
                        .filter((project) => !project.hidden)
                        .map((project, i) => (
                          <ProjectCard key={project.id} project={project} index={i} />
                        ))}
                    </div>
                  </m.div>
                )}
              </AnimatePresence>
            </m.div>

          </div>
        </section>

        <About />
        <Contact />
      </main>

      {/* Polite live region for screen reader accordion announcements */}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {statusMessage}
      </div>

      {/* Footer */}
      <footer role="contentinfo" className={`border-t py-8 px-4 sm:px-7 relative ${isDark ? "border-white/10" : "border-black/10"}`} style={{ zIndex: 1 }}>
        <div className="max-w-6xl mx-auto flex items-center justify-center">
          <p className={`${isDark ? "text-white/75" : "text-neutral-700"} text-sm tracking-wider font-medium text-center`}>
            Len Perez - Product • UX • Designer
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <PortfolioContent />
        </ThemeProvider>
      </MotionConfig>
    </LazyMotion>
  );
}

