import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, Menu, Upload, Video } from "lucide-react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import BottomSheet from "../components/ds/BottomSheet";
import Button from "../components/ds/Button";
import HandTrace from "../components/ds/HandTrace";
import Logo from "../components/ds/Logo";
import {
  ISHARA_CINEMATIC_EASE,
  ISHARA_EASE,
  MagneticHover,
  NavActiveIndicator,
  usePrefersReducedMotion,
} from "../components/ds/MotionPrimitives";
import HeroMotionStage from "../components/landing/HeroMotionStage";
import WorkflowWalkthrough from "../components/landing/WorkflowWalkthrough";

const NAV_SECTIONS = [
  { id: "how-it-works", label: "How it works" },
  { id: "two-ways-to-start", label: "Two ways to start" },
  { id: "easy-to-use", label: "Accessibility" },
];

const QUALITIES = [
  {
    title: "Clear framing without distractions",
    description:
      "Camera previews keep your upper body and hand movement natural and unmirrored so every sign reads accurately.",
  },
  {
    title: "Honest status at every step",
    description:
      "Browser permissions, file format checks, and service availability are explained plainly—never hidden behind fake progress.",
  },
  {
    title: "Readable on every screen",
    description:
      "High-contrast editorial typography, 44px touch targets, and keyboard-first controls adapt across mobile, tablet, and desktop.",
  },
  {
    title: "Accessible by design",
    description:
      "Respects reduced-motion preferences, announces live status updates, and supports full keyboard navigation throughout.",
  },
];

const revealVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.64,
      delay,
      ease: ISHARA_CINEMATIC_EASE,
    },
  }),
};

export default function Landing() {
  const heroRef = useRef(null);
  const workflowRef = useRef(null);
  const closingRef = useRef(null);
  const reduced = usePrefersReducedMotion();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const heroPointerX = useMotionValue(0);
  const heroPointerY = useMotionValue(0);

  const { scrollY, scrollYProgress } = useScroll();
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const { scrollYProgress: workflowScrollProgress } = useScroll({
    target: workflowRef,
    offset: ["start 82%", "end 20%"],
  });
  const { scrollYProgress: closingScrollProgress } = useScroll({
    target: closingRef,
    offset: ["start end", "end start"],
  });

  const heroCopyY = useTransform(heroScrollProgress, [0, 1], [0, -40]);
  const smoothWorkflowProgress = useSpring(workflowScrollProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.45,
  });
  const workflowTrackScaleX = useTransform(smoothWorkflowProgress, [0, 1], [0.05, 1]);
  const closingTraceY = useTransform(closingScrollProgress, [0, 1], [28, -28]);

  function handleHeroPointerMove(e) {
    if (reduced || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
    heroPointerX.set(Math.max(-1, Math.min(1, nx)));
    heroPointerY.set(Math.max(-1, Math.min(1, ny)));
  }

  function handleHeroPointerLeave() {
    heroPointerX.set(0);
    heroPointerY.set(0);
  }

  const updateScrollState = useCallback(() => {
    const heroHeight = heroRef.current?.offsetHeight || 560;
    const pastHero = window.scrollY > Math.max(heroHeight - 88, 280);
    setIsScrolled((prev) => (prev === pastHero ? prev : pastHero));

    const anchorY = window.innerHeight * 0.36;
    let current = "";
    for (const item of NAV_SECTIONS) {
      const el = document.getElementById(item.id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= anchorY && rect.bottom > 96) {
        current = item.id;
      }
    }
    setActiveSection((prev) => (prev === current ? prev : current));
  }, []);

  useMotionValueEvent(scrollY, "change", () => {
    updateScrollState();
  });

  useEffect(() => {
    document.title = "ISHARA AI — Communication Without Barriers";
    updateScrollState();

    const hash = window.location.hash.replace("#", "");
    if (hash) {
      const target = document.getElementById(hash);
      if (target) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: "auto", block: "start" });
          updateScrollState();
        });
      }
    }

    window.addEventListener("resize", updateScrollState, { passive: true });
    return () => window.removeEventListener("resize", updateScrollState);
  }, [updateScrollState]);

  const scrollToSection = useCallback(
    (sectionId) => {
      setMobileMenuOpen(false);
      if (sectionId === "hero-panel") {
        window.scrollTo({
          top: 0,
          behavior: reduced ? "auto" : "smooth",
        });
        return;
      }
      const target = document.getElementById(sectionId);
      if (target) {
        const headerEl = document.querySelector(".ds-landing-header");
        const headerOffset = headerEl ? headerEl.getBoundingClientRect().height : 72;
        const targetTop = target.getBoundingClientRect().top + window.pageYOffset;
        window.scrollTo({
          top: Math.max(0, targetTop - headerOffset - 20),
          behavior: reduced ? "auto" : "smooth",
        });
      }
    },
    [reduced]
  );

  function handleNavClick(e, sectionId) {
    e.preventDefault();
    scrollToSection(sectionId);
  }

  return (
    <div className="ds-landing ds-landing-page">
      <a className="ds-skip-link" href="#landing-main">
        Skip to main content
      </a>

      <header
        className={`ds-landing-header ${isScrolled ? "is-scrolled" : "ds-on-dark"}`.trim()}
      >
        <div className="ds-landing-header-inner">
          <a
            href="#hero-panel"
            onClick={(e) => handleNavClick(e, "hero-panel")}
            className="ds-landing-logo-anchor"
            aria-label="ISHARA AI home"
          >
            <Logo surface={isScrolled ? "light" : "dark"} />
          </a>

          <nav className="ds-landing-nav-desktop" aria-label="Landing navigation">
            {NAV_SECTIONS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={isActive ? "is-active" : undefined}
                  onClick={(e) => handleNavClick(e, item.id)}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <NavActiveIndicator
                      layoutId="landing-nav-active"
                      className="ds-nav-active-pill"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="ds-landing-header-actions">
            <Button variant={isScrolled ? "tertiary" : "on-dark-tertiary"} size="sm" to="/login">
              Sign in
            </Button>
            <Button variant={isScrolled ? "primary" : "on-dark-secondary"} size="sm" to="/signup">
              Create account
            </Button>
          </div>

          <button
            type="button"
            className={`ds-icon-btn ${isScrolled ? "" : "ds-icon-btn--on-dark"} ds-landing-menu-btn`.trim()}
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-haspopup="dialog"
          >
            <Menu size={22} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <motion.div
          className="ds-landing-scroll-progress"
          aria-hidden="true"
          style={reduced ? { scaleX: 0 } : { scaleX: scrollYProgress }}
        />
      </header>

      <main id="landing-main" className="ds-landing-main" tabIndex={-1}>
        {/* SECTION 01 — Full-Viewport Ocean-Teal Hero with Masked Typography & 3D Centerpiece */}
        <section
          id="hero-panel"
          ref={heroRef}
          className="ds-hero-band ds-on-dark"
          aria-label="Brand introduction and hero"
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
        >
          <div className="ds-landing-shell ds-hero-shell">
            <div className="ds-hero-grid">
              <motion.div
                className="ds-hero-copy-col"
                style={reduced ? undefined : { y: heroCopyY }}
              >
                <motion.span
                  className="ds-hero-kicker"
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduced ? 0.01 : 0.52, delay: 0.04, ease: ISHARA_CINEMATIC_EASE }}
                >
                  Pakistan Sign Language
                </motion.span>

                <h1 className="ds-hero-display">
                  <span className="ds-hero-line-mask">
                    <span className="ds-hero-word-mask">
                      <motion.span
                        className="ds-hero-display-word"
                        initial={reduced ? false : { y: "115%", opacity: 0 }}
                        animate={{ y: "0%", opacity: 1 }}
                        transition={{
                          duration: reduced ? 0.01 : 0.82,
                          delay: 0.10,
                          ease: ISHARA_CINEMATIC_EASE,
                        }}
                      >
                        Communication
                      </motion.span>
                    </span>
                  </span>
                  <span className="ds-hero-line-mask">
                    <span className="ds-hero-word-mask">
                      <motion.span
                        className="ds-hero-display-word ds-serif-accent ds-hero-word--accent-1"
                        initial={reduced ? false : { y: "115%", opacity: 0 }}
                        animate={{ y: "0%", opacity: 1 }}
                        transition={{
                          duration: reduced ? 0.01 : 0.84,
                          delay: 0.22,
                          ease: ISHARA_CINEMATIC_EASE,
                        }}
                      >
                        without
                      </motion.span>
                    </span>
                    <span className="ds-hero-word-mask">
                      <motion.span
                        className="ds-hero-display-word ds-serif-accent ds-hero-word--accent-2"
                        initial={reduced ? false : { y: "115%", opacity: 0 }}
                        animate={{ y: "0%", opacity: 1 }}
                        transition={{
                          duration: reduced ? 0.01 : 0.88,
                          delay: 0.32,
                          ease: ISHARA_CINEMATIC_EASE,
                        }}
                      >
                        barriers.
                      </motion.span>
                    </span>
                  </span>
                </h1>

                <motion.p
                  className="ds-landing-hero-lead"
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduced ? 0.01 : 0.70,
                    delay: 0.44,
                    ease: ISHARA_CINEMATIC_EASE,
                  }}
                >
                  A calm, accessible platform to record or upload Pakistan Sign
                  Language videos—designed for clear framing, honest feedback,
                  and everyday connection.
                </motion.p>

                <motion.div
                  className="ds-landing-hero-ctas"
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduced ? 0.01 : 0.66,
                    delay: 0.54,
                    ease: ISHARA_CINEMATIC_EASE,
                  }}
                >
                  <MagneticHover strength={0.22} radius={70}>
                    <Button variant="yellow" size="hero" to="/signup">
                      <span>Create account</span>
                      <ArrowRight
                        size={18}
                        strokeWidth={2}
                        className="ds-rtl-flip"
                        aria-hidden="true"
                      />
                    </Button>
                  </MagneticHover>
                  <MagneticHover strength={0.16} radius={60}>
                    <Button variant="on-dark-secondary" size="hero" to="/login">
                      Sign in
                    </Button>
                  </MagneticHover>
                </motion.div>
              </motion.div>

              <div className="ds-hero-visual-col">
                <HeroMotionStage
                  scrollProgress={heroScrollProgress}
                  pointerX={heroPointerX}
                  pointerY={heroPointerY}
                />
              </div>
            </div>

            <motion.div
              className="ds-hero-bottom-strip"
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduced ? 0.01 : 0.62,
                delay: 0.68,
                ease: ISHARA_CINEMATIC_EASE,
              }}
            >
              <p className="ds-hero-principles">
                <span>Live browser capture</span>
                <span aria-hidden="true">·</span>
                <span>Video upload</span>
                <span aria-hidden="true">·</span>
                <span>Unmirrored framing</span>
              </p>

              <button
                type="button"
                className="ds-hero-scroll-link"
                onClick={() => scrollToSection("how-it-works")}
                aria-label="Scroll to How it works"
              >
                <span>Scroll to explore</span>
                <span className="ds-hero-scroll-line" aria-hidden="true">
                  <ArrowDown size={14} strokeWidth={2} />
                </span>
              </button>
            </motion.div>
          </div>
        </section>

        {/* SECTION 02 — How It Works (Horizontal Staggered Tri-Column Flow + Scroll Progress Hairline) */}
        <section
          id="how-it-works"
          ref={workflowRef}
          className="ds-band-workflow"
          aria-labelledby="how-it-works-title"
        >
          <div className="ds-landing-shell">
            <motion.div
              className="ds-workflow-header-row"
              variants={revealVariants}
              initial={reduced ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              custom={0.04}
            >
              <div className="ds-workflow-heading-group">
                <span className="ds-eyebrow">Workflow</span>
                <h2 id="how-it-works-title" className="ds-display-l">
                  How it works
                </h2>
              </div>
              <p className="ds-body-lg ds-workflow-intro-copy">
                Three quiet steps from recording or uploading to reviewed sign
                language translation.
              </p>
            </motion.div>

            {/* Scroll-driven continuous progress rail connecting the 3 horizontal steps */}
            <div className="ds-workflow-progress-rail" aria-hidden="true">
              <motion.div
                className="ds-workflow-progress-fill"
                style={reduced ? { scaleX: 1 } : { scaleX: workflowTrackScaleX, transformOrigin: "left center" }}
              />
            </div>

            <WorkflowWalkthrough reduced={reduced} scrollProgress={smoothWorkflowProgress} />
          </div>
        </section>

        {/* SECTION 03 — Two Ways to Start (Full-Width Unboxed Showcase Rows — Zero Rounded Cards) */}
        <section
          id="two-ways-to-start"
          className="ds-band-start"
          aria-labelledby="two-ways-title"
        >
          <div className="ds-landing-shell">
            <motion.div
              className="ds-start-header-split"
              variants={revealVariants}
              initial={reduced ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              custom={0.04}
            >
              <div>
                <span className="ds-eyebrow">Recording &amp; Upload</span>
                <h2 id="two-ways-title" className="ds-display-l">
                  Two ways to start
                </h2>
              </div>
              <p className="ds-body-lg ds-start-lead">
                Capture sign expressions directly in your browser or select a
                pre-recorded clip for playback review.
              </p>
            </motion.div>

            <div className="ds-ways-showcase">
              <motion.article
                className="ds-way-row ds-way-row--camera"
                variants={revealVariants}
                initial={reduced ? false : "hidden"}
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                custom={0.08}
                whileHover={reduced ? undefined : { y: -4, transition: { duration: 0.22, ease: ISHARA_CINEMATIC_EASE } }}
              >
                <div className="ds-way-row-meta">
                  <span className="ds-way-index" aria-hidden="true">01</span>
                  <span className="ds-way-icon ds-way-icon--primary" aria-hidden="true">
                    <Video size={22} strokeWidth={1.85} />
                  </span>
                  <span className="ds-way-tag">Real-time browser capture</span>
                </div>

                <div className="ds-way-row-content">
                  <h3 className="ds-h1">Use Live Camera</h3>
                  <p className="ds-body-lg">
                    Preview your framing in real time, capture one complete
                    thought with your webcam, and review your recording before
                    submitting.
                  </p>
                  <div className="ds-way-interactive-preview ds-way-camera-reticle" aria-hidden="true">
                    <span className="ds-reticle-corner ds-reticle-tl" />
                    <span className="ds-reticle-corner ds-reticle-tr" />
                    <span className="ds-reticle-corner ds-reticle-bl" />
                    <span className="ds-reticle-corner ds-reticle-br" />
                    <span className="ds-reticle-status">
                      <span className="ds-reticle-dot" />
                      <span>30 FPS · Live Unmirrored Framing</span>
                    </span>
                  </div>
                </div>

                <div className="ds-way-row-action">
                  <MagneticHover strength={0.18}>
                    <Button variant="primary" size="lg" to="/signup">
                      <span>Start with Live Camera</span>
                      <ArrowRight
                        size={17}
                        strokeWidth={2}
                        className="ds-rtl-flip"
                        aria-hidden="true"
                      />
                    </Button>
                  </MagneticHover>
                </div>
              </motion.article>

              <motion.article
                className="ds-way-row ds-way-row--upload"
                variants={revealVariants}
                initial={reduced ? false : "hidden"}
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                custom={0.16}
                whileHover={reduced ? undefined : { y: -4, transition: { duration: 0.22, ease: ISHARA_CINEMATIC_EASE } }}
              >
                <div className="ds-way-row-meta">
                  <span className="ds-way-index" aria-hidden="true">02</span>
                  <span className="ds-way-icon ds-way-icon--secondary" aria-hidden="true">
                    <Upload size={22} strokeWidth={1.85} />
                  </span>
                  <span className="ds-way-tag">MP4 · WebM · AVI up to 250 MB</span>
                </div>

                <div className="ds-way-row-content">
                  <h3 className="ds-h1">Upload a Video</h3>
                  <p className="ds-body-lg">
                    Select a previously recorded MP4, WebM, or browser-playable
                    AVI file up to 250 MB and verify playback first.
                  </p>
                  <div className="ds-way-interactive-preview ds-way-upload-tray" aria-hidden="true">
                    <div className="ds-upload-tray-file">
                      <span className="ds-upload-file-icon">MP4</span>
                      <div className="ds-upload-file-details">
                        <span className="ds-upload-file-name">psl-greeting.mp4</span>
                        <div className="ds-upload-progress-track">
                          <span className="ds-upload-progress-bar" />
                        </div>
                      </div>
                    </div>
                    <span className="ds-upload-status-badge">Format verified</span>
                  </div>
                </div>

                <div className="ds-way-row-action">
                  <MagneticHover strength={0.18}>
                    <Button variant="secondary" size="lg" to="/login">
                      <span>Sign in to upload</span>
                      <ArrowRight
                        size={17}
                        strokeWidth={2}
                        className="ds-rtl-flip"
                        aria-hidden="true"
                      />
                    </Button>
                  </MagneticHover>
                </div>
              </motion.article>
            </div>
          </div>
        </section>

        {/* SECTION 04 — Accessibility (Editorial Pull-Quote Stage + Offset Vertical Ledger) */}
        <section
          id="easy-to-use"
          className="ds-band-accessibility"
          aria-labelledby="qualities-title"
        >
          <div className="ds-landing-shell">
            <motion.div
              className="ds-access-statement"
              variants={revealVariants}
              initial={reduced ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              custom={0.04}
            >
              <div className="ds-access-title-col">
                <span className="ds-eyebrow">Standards</span>
                <h2 id="qualities-title" className="ds-display-l">
                  Designed to be easy to use
                </h2>
              </div>

              <div className="ds-accessibility-quote-block">
                <div className="ds-access-arc">
                  <HandTrace variant="arc" animated={!reduced} />
                </div>
                <blockquote className="ds-serif-accent ds-accessibility-quote">
                  “Every gesture carries meaning. Every conversation deserves
                  clear space.”
                </blockquote>
              </div>
            </motion.div>

            <div className="ds-access-ledger-wrap">
              <div className="ds-access-ledger">
                {QUALITIES.map((item, idx) => (
                  <motion.article
                    key={item.title}
                    className="ds-quality-row"
                    variants={revealVariants}
                    initial={reduced ? false : "hidden"}
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    custom={0.06 + idx * 0.06}
                  >
                    <span className="ds-quality-index" aria-hidden="true">
                      0{idx + 1}
                    </span>
                    <h3 className="ds-h3">{item.title}</h3>
                    <p className="ds-body ds-quality-copy">{item.description}</p>
                  </motion.article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 05 — Closing Call to Action (Ocean-Teal Signature Band with Scroll Parallax) */}
        <section
          id="closing-cta"
          ref={closingRef}
          className="ds-band-closing ds-on-dark"
          aria-labelledby="closing-cta-title"
        >
          {/* Reintroduced Hero gesture-inspired visual motif with multi-layer depth & landmarks */}
          <motion.div
            className="ds-closing-bg-trace"
            aria-hidden="true"
            style={reduced ? undefined : { y: closingTraceY }}
          >
            <svg
              className="ds-closing-trace-svg"
              viewBox="0 0 400 300"
              fill="none"
              preserveAspectRatio="xMidYMid meet"
              focusable="false"
            >
              <defs>
                <linearGradient id="ishClosingTraceGrad" x1="0%" y1="90%" x2="100%" y2="10%">
                  <stop offset="0%" stopColor="rgba(196, 243, 231, 0.45)" />
                  <stop offset="60%" stopColor="rgba(255, 255, 255, 0.88)" />
                  <stop offset="100%" stopColor="#ffd84d" />
                </linearGradient>
                <filter id="ishClosingGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="5.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Luminous soft underglow */}
              <path
                d="M24 252C76 154 148 112 204 142C252 168 186 238 148 206C106 170 176 74 282 72C324 71 348 86 364 102"
                stroke="rgba(196, 243, 231, 0.35)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#ishClosingGlow)"
              />

              {/* Signature gesture line */}
              <motion.path
                d="M24 252C76 154 148 112 204 142C252 168 186 238 148 206C106 170 176 74 282 72C324 71 348 86 364 102"
                stroke="url(#ishClosingTraceGrad)"
                strokeWidth="2.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={reduced ? false : { pathLength: 0.35, opacity: 0.5 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: reduced ? 0.01 : 1.35, ease: ISHARA_CINEMATIC_EASE }}
              />

              {/* Landmark nodes */}
              <circle cx="132" cy="168" r="5" fill="#108f78" stroke="#ffffff" strokeWidth="2" />
              <circle cx="296" cy="72" r="5" fill="#108f78" stroke="#ffffff" strokeWidth="2" />
              <circle cx="372" cy="110" r="6" fill="#ffd84d" stroke="#ffffff" strokeWidth="2" />
            </svg>
          </motion.div>

          <div className="ds-landing-shell ds-closing-center">
            <motion.div
              className="ds-closing-inner"
              initial={reduced ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: reduced ? 0 : 0.08,
                    delayChildren: reduced ? 0 : 0.05,
                  },
                },
              }}
            >
              <motion.span
                className="ds-eyebrow"
                style={{ color: "var(--ds-text-on-brand-accent)" }}
                variants={revealVariants}
                custom={0.04}
              >
                Get Started
              </motion.span>

              <h2
                id="closing-cta-title"
                className="ds-display-xl"
                style={{ textWrap: "balance" }}
              >
                <span className="ds-hero-line-mask">
                  <span className="ds-hero-word-mask">
                    <motion.span
                      className="ds-hero-display-word"
                      initial={reduced ? false : { y: "115%", opacity: 0 }}
                      whileInView={{ y: "0%", opacity: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: reduced ? 0.01 : 0.72, delay: 0.06, ease: ISHARA_CINEMATIC_EASE }}
                    >
                      Ready
                    </motion.span>
                  </span>
                  <span className="ds-hero-word-mask">
                    <motion.span
                      className="ds-hero-display-word"
                      initial={reduced ? false : { y: "115%", opacity: 0 }}
                      whileInView={{ y: "0%", opacity: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: reduced ? 0.01 : 0.74, delay: 0.12, ease: ISHARA_CINEMATIC_EASE }}
                    >
                      to
                    </motion.span>
                  </span>
                  <span className="ds-hero-word-mask">
                    <motion.span
                      className="ds-hero-display-word"
                      initial={reduced ? false : { y: "115%", opacity: 0 }}
                      whileInView={{ y: "0%", opacity: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: reduced ? 0.01 : 0.76, delay: 0.18, ease: ISHARA_CINEMATIC_EASE }}
                    >
                      connect
                    </motion.span>
                  </span>
                  <span className="ds-hero-word-mask">
                    <motion.span
                      className="ds-hero-display-word"
                      initial={reduced ? false : { y: "115%", opacity: 0 }}
                      whileInView={{ y: "0%", opacity: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: reduced ? 0.01 : 0.78, delay: 0.24, ease: ISHARA_CINEMATIC_EASE }}
                    >
                      through
                    </motion.span>
                  </span>
                </span>
                <span className="ds-hero-line-mask">
                  <span className="ds-hero-word-mask">
                    <motion.span
                      className="ds-hero-display-word ds-serif-accent ds-hero-word--accent-2"
                      initial={reduced ? false : { y: "115%", opacity: 0 }}
                      whileInView={{ y: "0%", opacity: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: reduced ? 0.01 : 0.84, delay: 0.32, ease: ISHARA_CINEMATIC_EASE }}
                    >
                      ISHARA&nbsp;AI?
                    </motion.span>
                  </span>
                </span>
              </h2>

              <motion.p
                className="ds-body-lg"
                variants={revealVariants}
                custom={0.22}
              >
                Create your account or sign in to access your recording
                workspace and translation history.
              </motion.p>

              <motion.div
                className="ds-landing-hero-ctas"
                variants={revealVariants}
                custom={0.30}
              >
                <MagneticHover strength={0.22} radius={70}>
                  <Button variant="yellow" size="lg" to="/signup">
                    <span>Create account</span>
                    <ArrowRight
                      size={18}
                      strokeWidth={2}
                      className="ds-rtl-flip"
                      aria-hidden="true"
                    />
                  </Button>
                </MagneticHover>
                <MagneticHover strength={0.16} radius={60}>
                  <Button variant="on-dark-secondary" size="lg" to="/login">
                    Sign in
                  </Button>
                </MagneticHover>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </main>

      <motion.footer
        className="ds-landing-footer ds-on-dark"
        initial={reduced ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: reduced ? 0.01 : 0.6, ease: ISHARA_CINEMATIC_EASE }}
      >
        <div className="ds-landing-footer-inner">
          <div className="ds-landing-footer-brand">
            <a
              href="#hero-panel"
              onClick={(e) => handleNavClick(e, "hero-panel")}
              className="ds-landing-logo-anchor"
              aria-label="Back to top"
            >
              <Logo surface="dark" />
            </a>
            <span className="ds-landing-footer-copy">
              © 2026 ISHARA AI — Pakistani Sign Language Communication Platform
            </span>
          </div>

          <nav className="ds-landing-footer-links" aria-label="Footer navigation">
            <Link to="/login">Sign in</Link>
            <Link to="/signup">Create account</Link>
            <Link to="/forgot-password">Forgot password</Link>
          </nav>
        </div>
      </motion.footer>

      <BottomSheet
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="ISHARA AI"
        ariaLabel="Landing navigation menu"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--ds-space-2)" }}>
          {NAV_SECTIONS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="ds-menu-item"
              onClick={(e) => handleNavClick(e, item.id)}
            >
              {item.label}
            </a>
          ))}
          <hr
            style={{
              border: 0,
              borderBlockStart: "1px solid var(--ds-border-divider)",
              marginBlock: "var(--ds-space-2)",
            }}
          />
          <Button variant="primary" fullWidth to="/signup" onClick={() => setMobileMenuOpen(false)}>
            Create account
          </Button>
          <Button variant="secondary" fullWidth to="/login" onClick={() => setMobileMenuOpen(false)}>
            Sign in
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
