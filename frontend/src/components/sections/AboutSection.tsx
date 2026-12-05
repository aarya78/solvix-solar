import { cmsValue } from "@/lib/cms";
import { Fragment, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Card, CardContent } from "@/components/ui/card";
import { MovingBorder } from "@/components/ui/moving-border";
import TextType from "@/components/TextType";
import { gsap } from "@/lib/gsap";

const QUOTE =
  "“बिजली का असली इम्तिहान शहर का पहला घर नहीं, गाँव का आख़िरी घर है।” The real test of power is not the first house in the city, but the last house in the village.";
function getQUOTE_PARTS() {
  return cmsValue("home.about", "quote", QUOTE).split(/\s+(?=The real test\b)/);
}

const PARAGRAPHS = [
  "We have all lived that moment. The lights go out in the evening, a child's studies stop mid-page, the fan slows to a halt, and the whole house waits for the power to come back. In villages it happens every day. In cities it happens on the hottest nights of the year.",
  "At Solvix Group, our dream is simple: every home in India should have power, all the time, from a village farmhouse and a small-town shop to a flat in a big city. Homes should not have to wait for electricity. They can make their own, with a rooftop that becomes a small power plant, a battery that keeps the lights on through the night, and solar, wind and smart electrical engineering under one roof. We started in Chhattisgarh, and more than 250 families already run on sunlight with us, bringing us closer to the day when no child in India studies by candlelight.",
];
const PROMISE = "“Har ghar, har pal, bijli. This is our promise, and we have only just begun.”";

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const quoteRef = useRef<HTMLDivElement>(null);
  const messageRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const scene = sceneRef.current!;
        const stage = stageRef.current!;
        const intro = introRef.current!;
        const quote = quoteRef.current!;
        const message = messageRef.current!;
        const parts = gsap.utils.toArray<HTMLElement>(
          "[data-founder-letter-part]",
          message,
        );

        // Only the short heading/quote stay sticky; the full letter can always scroll normally.
        gsap.set(scene, { height: "calc(350svh - 76px)" });
        gsap.set(stage, {
          position: "sticky",
          top: 76,
          height: "calc(100svh - 76px)",
          paddingTop: 0,
          paddingBottom: 0,
        });
        gsap.set([intro, quote], {
          position: "absolute",
          inset: 0,
          margin: 0,
          padding: "clamp(24px, 4vw, 64px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        });
        gsap.set(intro, { opacity: 0, y: 24, filter: "blur(10px)" });
        gsap.set(quote, {
          opacity: 0,
          y: 36,
          filter: "blur(12px)",
          color: "#FFFFFF",
        });
        gsap.set(quote.querySelector("blockquote"), {
          backgroundColor: "transparent",
          padding: 0,
        });

        const story = gsap.timeline({
          scrollTrigger: {
            id: "founder-story",
            trigger: scene,
            start: "top 80%",
            end: "bottom bottom",
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        });
        story
          .to(intro, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6 })
          .to(
            "[data-founder-flood]",
            {
              clipPath: "circle(150% at 50% 100%)",
              duration: 1.95,
              ease: "none",
            },
            0.9,
          )
          .to(
            intro,
            {
              scale: () =>
                Math.max(
                  0.28,
                  20 /
                    parseFloat(
                      getComputedStyle(intro.querySelector("h2")!).fontSize,
                    ),
                ),
              y: () => -stage.clientHeight * 0.36,
              duration: 0.7,
            },
            1.15,
          )
          .to(intro, { color: "#FFFFFF", duration: 0.3 }, 1.65)
          .to(
            quote,
            { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6 },
            1.65,
          )
          .fromTo(
            "[data-founder-word]",
            { opacity: 0.08, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.3,
              stagger: 0.025,
              ease: "power1.out",
            },
            1.65,
          )
          .to(
            "[data-founder-night]",
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.95,
              ease: "power1.inOut",
            },
            2.85,
          )
          .to(quote, { duration: 0.7 });

        gsap.fromTo(
          message.querySelectorAll("[data-founder-promise-word]"),
          { opacity: 0, yPercent: 100, filter: "blur(6px)" },
          {
            opacity: 1, yPercent: 0, filter: "blur(0px)",
            duration: 0.6, stagger: 0.045, ease: "power3.out",
            scrollTrigger: { trigger: parts[2], start: "top 90%", once: true },
          },
        );
      });
      return () => media.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="founder-title"
      className="relative isolate scroll-mt-[76px] overflow-clip bg-[#EEF5FC] text-ink"
    >
      <div ref={sceneRef} data-founder-scene className="relative">
        <div
          ref={stageRef}
          data-founder-stage
          className="relative isolate overflow-hidden px-6 py-16 sm:px-10 sm:py-20"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 [background:radial-gradient(ellipse_at_50%_100%,rgba(242,160,7,0.32),transparent_65%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-10 -z-10 blur-[20px]"
          >
            <div
              data-founder-flood
              className="absolute inset-0 bg-blue [clip-path:circle(0%_at_50%_100%)]"
            />
          </div>
          <div
            data-founder-night
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-ink [clip-path:inset(0%_0%_100%_0%)]"
          />
          <div
            ref={introRef}
            data-founder-intro
            className="text-center text-ink"
          >
            <h2
              id="founder-title"
              className="font-display text-[clamp(40px,7vw,96px)] leading-[1.08] font-semibold tracking-[-0.045em] text-current"
            >
              {cmsValue(
                "home.about",
                "text_Founders_Message",
                "Founder's Message",
              )}
            </h2>
          </div>
          <div
            ref={quoteRef}
            data-founder-quote
            className="mt-10 text-ink lg:mt-14"
          >
            <blockquote className="mx-auto max-w-[1060px] rounded-2xl bg-blue px-5 py-8 text-center font-display text-[clamp(26px,3.6vw,54px)] leading-[1.22] font-medium tracking-[-0.025em] text-white lg:rounded-none lg:bg-transparent lg:p-0 lg:text-current">
              {getQUOTE_PARTS().map((part, partIndex) => (
                <span
                  key={partIndex}
                  lang={partIndex > 0 ? "en" : "hi"}
                  className={partIndex > 0 ? "mt-5 block text-[clamp(16px,1.8vw,26px)] leading-relaxed tracking-normal" : "block font-devanagari leading-[1.5] tracking-normal"}
                >
                  {(partIndex > 0 ? `(${part})` : part).split(" ").map((word, index) => (
                    <Fragment key={index}>
                      {index > 0 ? " " : ""}
                      <span data-founder-word className="inline-block">{word}</span>
                    </Fragment>
                  ))}
                </span>
              ))}
            </blockquote>
          </div>
        </div>
      </div>
      <div
        ref={messageRef}
        data-founder-message
        className="relative bg-ink px-6 py-12 sm:px-10 sm:py-16"
      >
        <Card
          ref={letterRef}
          data-founder-letter
          className="relative mx-auto w-full max-w-[1120px] gap-0 overflow-hidden rounded-2xl border-0 bg-yellow-400/40 p-[4px] shadow-[0_20px_60px_-35px_rgba(10,27,51,0.35)]"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 motion-reduce:hidden">
            <MovingBorder duration={8000} rx="16" ry="16">
              <div className="h-48 w-48 bg-[radial-gradient(#facc15_40%,transparent_70%)]" />
            </MovingBorder>
          </div>
          <CardContent className="relative grid gap-7 rounded-[12px] bg-[#F8FBFF] p-6 sm:p-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:p-10">
            <p
              data-founder-letter-part
              className="grid font-display text-[clamp(18px,1.65vw,23px)] leading-[1.65] font-medium text-ink text-justify"
            >
              <span aria-hidden="true" className="invisible [grid-area:1/1]">{cmsValue("home.about", "paragraphs", PARAGRAPHS)[0]}</span>
              <TextType
                as="span"
                text={cmsValue("home.about", "paragraphs", PARAGRAPHS)[0]}
                className="w-full self-start whitespace-normal! [grid-area:1/1]"
                typingSpeed={12}
                loop={false}
                startOnVisible
                cursorColor="#facc15"
                cursorGlide={false}
              />
            </p>
            <div className="flex flex-col justify-between gap-7">
              <p
                data-founder-letter-part
                className="grid text-base leading-[1.8] text-[#415670] sm:text-[17px] text-justify"
              >
                <span aria-hidden="true" className="invisible [grid-area:1/1]">{cmsValue("home.about", "paragraphs", PARAGRAPHS)[1]}</span>
                <TextType
                  as="span"
                  text={cmsValue("home.about", "paragraphs", PARAGRAPHS)[1]}
                  className="w-full self-start whitespace-normal! [grid-area:1/1]"
                  typingSpeed={12}
                  loop={false}
                  startOnVisible
                  cursorColor="#facc15"
                  cursorGlide={false}
                />
              </p>
            </div>
            <p
              data-founder-letter-part
              className="text-center font-display text-lg leading-relaxed font-medium text-ink sm:text-xl lg:col-span-2"
            >
              <span className="sr-only">{PROMISE}</span>
              <span aria-hidden="true">
                {PROMISE.split(" ").map((word, index) => (
                  <Fragment key={index}>
                    {index > 0 ? " " : ""}
                    <span className="inline-block overflow-hidden align-bottom">
                      <span data-founder-promise-word className="inline-block">{word}</span>
                    </span>
                  </Fragment>
                ))}
              </span>
            </p>
              <p
                data-founder-letter-part
                className="flex items-center gap-3 font-display text-sm font-semibold text-ink sm:text-base"
              >
                <span aria-hidden="true" className="h-px w-8 shrink-0 bg-sun" />
                {cmsValue(
                  "home.about",
                  "text_Founder_Solvix_Group",
                  "Founder, Solvix Group",
                )}
              </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
