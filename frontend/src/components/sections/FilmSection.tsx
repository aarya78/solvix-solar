import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useGSAP } from "@gsap/react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "motion/react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Plus, X } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { visionIllustration, visionSteps } from "@/data/visionStory";
import "./vision-story.css";

type Step = (typeof visionSteps)[number];
const INTRO_STAGES = 2;
const SCROLL_STAGES = INTRO_STAGES + visionSteps.length - 1;

function BubbleShape() {
  return (
    <svg
      className="vision-bubble-shape"
      viewBox="0 0 240 120"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M23 7 Q8 7 8 25 L9 76 Q9 92 26 92 L153 93 Q168 112 194 111 Q177 103 179 92 L215 91 Q232 91 232 75 L231 26 Q231 9 213 9 Z" />
    </svg>
  );
}

export function FilmSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const illustrationRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const returnFocusRef = useRef<HTMLButtonElement | null>(null);
  const [active, setActive] = useState(-1);
  const [expanded, setExpanded] = useState<{
    step: Step;
    origin: string;
  } | null>(null);
  const reducedMotion = useReducedMotion();
  const current = visionSteps[Math.max(0, active)]!;
  const phase = active === 7 ? "night" : active === 6 ? "dusk" : "day";

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const trigger = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top 76px",
          end: "bottom bottom",
          snap: {
            snapTo: 1 / SCROLL_STAGES,
            duration: { min: 0.2, max: 0.5 },
            delay: 0.2,
            inertia: false,
          },
          onUpdate: (self) => {
            const stage = self.progress * SCROLL_STAGES;
            setActive(stage + 0.00001 < INTRO_STAGES ? -1 : Math.round(stage - INTRO_STAGES));
          },
        });
        triggerRef.current = trigger;
        gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 76px",
            end: () => trigger.start + (trigger.end - trigger.start) * INTRO_STAGES / SCROLL_STAGES,
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
          .fromTo(".vision-heading > *", { opacity: 0, y: 28 }, {
            opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: "power2.out",
          }, 0)
          .to(".vision-heading", { xPercent: -100, duration: 1, ease: "power2.inOut" }, 1)
          .fromTo(".vision-landscape", { xPercent: 100, autoAlpha: 0 }, {
            xPercent: 0, autoAlpha: 1, duration: 1, ease: "power2.inOut",
          }, 1);
        return () => {
          triggerRef.current = null;
        };
      });
      return () => media.revert();
    },
    { scope: sectionRef },
  );

  useEffect(() => {
    illustrationRef.current
      ?.querySelectorAll<SVGGElement>("[data-z]")
      .forEach((element) => {
        element.classList.toggle("on", active >= 0 && Number(element.dataset.z) <= current.id);
      });
  }, [active, current.id]);

  function navigate(index: number) {
    const next = Math.max(-1, Math.min(visionSteps.length - 1, index));
    const trigger = triggerRef.current;
    if (trigger && !reducedMotion) {
      window.scrollTo({
        top:
          trigger.start +
          ((trigger.end - trigger.start) * (next < 0 ? 1 : next + INTRO_STAGES)) / SCROLL_STAGES,
        // The pinned slide handles the transition without fighting scroll snapping.
        behavior: "instant",
      });
    } else {
      setActive(next);
    }
  }

  function open(step: Step, origin: string, button: HTMLButtonElement) {
    returnFocusRef.current = button;
    setExpanded({ step, origin });
  }

  return (
    <LayoutGroup id="solvix-vision">
      <section
        ref={sectionRef}
        id="film"
        className="svj vision-story"
        data-phase={phase}
        data-intro={active < 0}
        aria-labelledby="vision-title"
      >
        <div className="vision-stage" data-vision-stage data-step={active < 0 ? 0 : current.id}>
          <div className="vision-heading">
            <h2 id="vision-title">
              <span>The Solvix</span>{" "}<span>energy journey</span>
            </h2>
            <p>One system. Every step, connected.</p>
            <button type="button" onClick={() => navigate(0)}>Explore the journey <span aria-hidden="true">➡</span></button>
          </div>

          <div
            className="vision-landscape"
            inert={active < 0}
            style={
              {
                "--scene-focus": current.x / 100,
                "--scene-y": current.y / 100,
              } as CSSProperties
            }
          >
            <div
              ref={illustrationRef}
              className="vision-illustration"
              dangerouslySetInnerHTML={{ __html: visionIllustration }}
            />

            <div
              className="vision-current"
              aria-live="polite"
              aria-atomic="true"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.button
                  key={current.id}
                  layoutId={`current-${current.id}`}
                  type="button"
                  className="vision-bubble vision-current-bubble"
                  initial={{ opacity: 0, y: reducedMotion ? 0 : 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: reducedMotion ? 0 : -14 }}
                  transition={{ duration: reducedMotion ? 0 : 0.25 }}
                  onClick={(event) =>
                    open(current, `current-${current.id}`, event.currentTarget)
                  }
                  aria-haspopup="dialog"
                >
                  <BubbleShape />
                  <span className="vision-current-copy">
                    <span className="vision-step-label">
                      {String(current.id).padStart(2, "0")} / 08 ·{" "}
                      {current.label}
                    </span>
                    <span className="vision-current-title">
                      {current.title}
                    </span>
                    <span className="vision-open-hint">
                      Explore this step <Plus size={15} aria-hidden="true" />
                    </span>
                  </span>
                </motion.button>
              </AnimatePresence>
            </div>
          </div>
          {reducedMotion && active >= 0 && (
            <div className="vision-bottom vision-navigation">
              <button type="button" onClick={() => navigate(active - 1)} aria-label="Previous energy step">←</button>
              <span>{current.id} / 08</span>
              <button type="button" onClick={() => navigate(active + 1)} disabled={active === 7} aria-label="Next energy step">→</button>
            </div>
          )}
        </div>
      </section>

      {createPortal(
        <AnimatePresence>
          {expanded && (
            <DialogPrimitive.Root
              open
              onOpenChange={(isOpen) => {
                if (!isOpen) setExpanded(null);
              }}
            >
              <DialogPrimitive.Overlay asChild forceMount>
                <motion.div
                  className="vision-modal-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                />
              </DialogPrimitive.Overlay>
              <DialogPrimitive.Content
                asChild
                forceMount
                onCloseAutoFocus={(event) => {
                  event.preventDefault();
                  returnFocusRef.current?.focus({ preventScroll: true });
                }}
              >
                <motion.div
                  className="vision-detail"
                  data-lenis-prevent
                  layoutId={expanded.origin}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 260, damping: 28 }
                  }
                  aria-describedby="vision-detail-description"
                >
                  <DialogPrimitive.Close
                    className="vision-detail-close"
                    aria-label="Close step details"
                  >
                    <X size={22} />
                  </DialogPrimitive.Close>
                  <span className="vision-step-label">
                    The Solvix energy journey ·{" "}
                    {String(expanded.step.id).padStart(2, "0")} / 08
                  </span>
                  <DialogPrimitive.Title className="vision-detail-title">
                    {expanded.step.title}
                  </DialogPrimitive.Title>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: reducedMotion ? 0 : 0.15 }}
                  >
                    <p className="vision-detail-vision">
                      {expanded.step.vision}
                    </p>
                    <DialogPrimitive.Description
                      id="vision-detail-description"
                      className="vision-detail-description"
                    >
                      {expanded.step.description}
                    </DialogPrimitive.Description>
                    {expanded.step.services.length > 0 && (
                      <ul className="vision-services">
                        {expanded.step.services.map((service) => (
                          <li key={service}>{service}</li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                </motion.div>
              </DialogPrimitive.Content>
            </DialogPrimitive.Root>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </LayoutGroup>
  );
}
