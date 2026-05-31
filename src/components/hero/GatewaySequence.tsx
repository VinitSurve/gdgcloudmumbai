'use client';

import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

const TOTAL_FRAMES = 80;
const INTERPOLATION_FACTOR = 0.15;
const FRAME_EPSILON = 0.01;
const LOADING_STEP = 5;
const DPR_CAP = 1.5;
const SCROLL_GAIN = 1.2;

const FRAME_SOURCES = Array.from(
  { length: TOTAL_FRAMES },
  (_, index) =>
    `https://cdn.jsdelivr.net/gh/randomaiphoto/cloud-media@main/frame_${String(index + 1).padStart(3, "0")}.webp`,
);

type StoryAlignment = "left" | "center" | "right";

type StorySection = {
  start: number;
  end: number;
  label: string;
  title: string;
  description: string;
  alignment: StoryAlignment;
};

const STORY_SECTIONS: StorySection[] = [
  {
    start: 0,
    end: 0.2,
    label: "GDG CLOUD MUMBAI",
    title: "A community at the gateway of everything.",
    description: "Connecting developers through Google technologies.",
    alignment: "center",
  },
  {
    start: 0.2,
    end: 0.4,
    label: "LEARN",
    title: "Learn from industry experts.",
    description:
      "Workshops, study jams, and hands-on sessions designed to help you grow.",
    alignment: "left",
  },
  {
    start: 0.4,
    end: 0.6,
    label: "BUILD",
    title: "Build real-world projects.",
    description: "Cloud, AI, Android, Web, and modern developer tools.",
    alignment: "right",
  },
  {
    start: 0.6,
    end: 0.8,
    label: "CONNECT",
    title: "Meet developers across Mumbai.",
    description:
      "Students, professionals, creators, and future founders.",
    alignment: "left",
  },
  {
    start: 0.8,
    end: 1,
    label: "GROW",
    title: "Build with Google. Grow with Community.",
    description:
      "Join GDG Cloud Mumbai and be part of something bigger.",
    alignment: "center",
  },
];

function clampProgress(value: number) {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function getStorySectionIndex(progress: number) {
  const clampedProgress = clampProgress(progress);

  for (let index = 0; index < STORY_SECTIONS.length; index += 1) {
    const section = STORY_SECTIONS[index];
    const isLast = index === STORY_SECTIONS.length - 1;
    if (
      clampedProgress >= section.start &&
      (clampedProgress < section.end || isLast)
    ) {
      return index;
    }
  }

  return STORY_SECTIONS.length - 1;
}

function mapProgressToFrame(progress: number) {
  const adjustedProgress = Math.min(clampProgress(progress) * SCROLL_GAIN, 1);
  return adjustedProgress * (TOTAL_FRAMES - 1);
}

async function waitForImageDecode(image: HTMLImageElement) {
  if (!image.complete) {
    await new Promise<void>((resolve) => {
      const finalize = () => {
        image.onload = null;
        image.onerror = null;
        resolve();
      };

      image.onload = finalize;
      image.onerror = finalize;
    });
  }

  if (typeof image.decode === "function") {
    try {
      await image.decode();
    } catch {
      // Ignore decode failures and rely on the loaded bitmap.
    }
  }
}

export default function GatewaySequence() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const targetFrameRef = useRef(0);
  const currentFrameRef = useRef(0);
  const renderedFrameRef = useRef(-1);
  const loadedCountRef = useRef(0);
  const isReadyRef = useRef(false);
  const rafIdRef = useRef<number | null>(null);
  const resizeRafIdRef = useRef<number | null>(null);
  const forceDrawRef = useRef(false);
  const activeSectionIndexRef = useRef(0);

  const [isLoaded, setIsLoaded] = useState(false);
  const [loadingPercent, setLoadingPercent] = useState(0);
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const textOpacity = useTransform(scrollYProgress, [0.85, 0.9], [1, 0]);
  const overlayOpacity = useTransform(scrollYProgress, [0.9, 1], [0, 1]);
  const overlayScale = useTransform(scrollYProgress, [0.9, 1], [0.85, 1]);
  const overlayY = useTransform(scrollYProgress, [0.9, 1], [80, 0]);

  const drawFrame = useCallback((frameIndex: number, force = false) => {
    const safeFrame = Math.max(0, Math.min(TOTAL_FRAMES - 1, frameIndex));
    if (!force && renderedFrameRef.current === safeFrame) return;

    const canvas = canvasRef.current;
    const context = contextRef.current;
    const image = imagesRef.current[safeFrame];

    if (!canvas || !context || !image || !image.complete) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    if (canvasWidth === 0 || canvasHeight === 0) return;

    const imageAspect = image.naturalWidth / image.naturalHeight;
    const canvasAspect = canvasWidth / canvasHeight;

    let drawWidth = canvasWidth;
    let drawHeight = canvasHeight;

    if (imageAspect > canvasAspect) {
      drawWidth = canvasHeight * imageAspect;
      drawHeight = canvasHeight;
    } else {
      drawWidth = canvasWidth;
      drawHeight = canvasWidth / imageAspect;
    }

    const offsetX = (canvasWidth - drawWidth) * 0.5;
    const offsetY = (canvasHeight - drawHeight) * 0.5;

    context.clearRect(0, 0, canvasWidth, canvasHeight);
    context.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);

    renderedFrameRef.current = safeFrame;
  }, []);

  const startRenderLoop = useCallback(() => {
    if (rafIdRef.current !== null) return;

    const render = () => {
      const delta = targetFrameRef.current - currentFrameRef.current;
      currentFrameRef.current += delta * INTERPOLATION_FACTOR;

      if (Math.abs(delta) < FRAME_EPSILON) {
        currentFrameRef.current = targetFrameRef.current;
      }

      const shouldForce = forceDrawRef.current;
      forceDrawRef.current = false;

      drawFrame(Math.round(currentFrameRef.current), shouldForce);

      const shouldContinue =
        forceDrawRef.current ||
        Math.abs(targetFrameRef.current - currentFrameRef.current) >=
          FRAME_EPSILON;

      if (shouldContinue) {
        rafIdRef.current = window.requestAnimationFrame(render);
        return;
      }

      rafIdRef.current = null;
    };

    rafIdRef.current = window.requestAnimationFrame(render);
  }, [drawFrame]);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return false;

    const viewport = window.visualViewport;
    const width = viewport ? Math.floor(viewport.width) : window.innerWidth;
    const height = viewport ? Math.floor(viewport.height) : window.innerHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, DPR_CAP);

    const nextWidth = Math.max(1, Math.floor(width * pixelRatio));
    const nextHeight = Math.max(1, Math.floor(height * pixelRatio));
    const sizeChanged =
      canvas.width !== nextWidth || canvas.height !== nextHeight;

    if (sizeChanged) {
      canvas.width = nextWidth;
      canvas.height = nextHeight;
    }

    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    if (!contextRef.current) {
      contextRef.current = canvas.getContext("2d", {
        alpha: false,
        willReadFrequently: true,
      });
    }

    if (contextRef.current) {
      contextRef.current.imageSmoothingEnabled = true;
      contextRef.current.imageSmoothingQuality = "medium";
    }

    return sizeChanged;
  }, []);

  useEffect(() => {
    resizeCanvas();

    const handleResize = () => {
      if (resizeRafIdRef.current !== null) return;

      resizeRafIdRef.current = window.requestAnimationFrame(() => {
        resizeRafIdRef.current = null;
        const sizeChanged = resizeCanvas();
        if (!sizeChanged || !isReadyRef.current) return;
        forceDrawRef.current = true;
        startRenderLoop();
      });
    };

    const viewport = window.visualViewport;

    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("orientationchange", handleResize, {
      passive: true,
    });
    viewport?.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      viewport?.removeEventListener("resize", handleResize);

      if (resizeRafIdRef.current !== null) {
        window.cancelAnimationFrame(resizeRafIdRef.current);
        resizeRafIdRef.current = null;
      }

      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [resizeCanvas, startRenderLoop]);

  useEffect(() => {
    let cancelled = false;

    isReadyRef.current = false;
    loadedCountRef.current = 0;
    renderedFrameRef.current = -1;
    currentFrameRef.current = 0;
    targetFrameRef.current = 0;

    const images = FRAME_SOURCES.map((src) => {
      const image = new Image();
      image.decoding = "async";
      image.src = src;
      return image;
    });

    imagesRef.current = images;

    const preload = async () => {
      await Promise.all(
        images.map(async (image) => {
          await waitForImageDecode(image);
          if (cancelled) return;

          loadedCountRef.current += 1;
          const loadedCount = loadedCountRef.current;
          if (loadedCount === TOTAL_FRAMES || loadedCount % LOADING_STEP === 0) {
            setLoadingPercent(Math.round((loadedCount / TOTAL_FRAMES) * 100));
          }
        }),
      );

      if (cancelled) return;

      isReadyRef.current = true;
      setLoadingPercent(100);
      setIsLoaded(true);

      const initialProgress = clampProgress(scrollYProgress.get());
      const initialSectionIndex = getStorySectionIndex(initialProgress);
      if (initialSectionIndex !== activeSectionIndexRef.current) {
        activeSectionIndexRef.current = initialSectionIndex;
        setActiveSectionIndex(initialSectionIndex);
      }

      const initialTarget = mapProgressToFrame(initialProgress);
      targetFrameRef.current = initialTarget;
      currentFrameRef.current = initialTarget;
      forceDrawRef.current = true;
      startRenderLoop();
    };

    preload();

    return () => {
      cancelled = true;

      images.forEach((image) => {
        image.onload = null;
        image.onerror = null;
      });

      imagesRef.current = [];
      isReadyRef.current = false;
    };
  }, [scrollYProgress, startRenderLoop]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const progress = clampProgress(latest);
    targetFrameRef.current = mapProgressToFrame(progress);

    const nextSectionIndex = getStorySectionIndex(progress);
    if (nextSectionIndex !== activeSectionIndexRef.current) {
      activeSectionIndexRef.current = nextSectionIndex;
      setActiveSectionIndex(nextSectionIndex);
    }

    if (!isReadyRef.current) return;
    startRenderLoop();
  });

  const activeSection = STORY_SECTIONS[activeSectionIndex];
  const alignmentClass =
    activeSection.alignment === "center"
      ? "items-center"
      : activeSection.alignment === "left"
        ? "items-start"
        : "items-end";
  const textAlignmentClass =
    activeSection.alignment === "center"
      ? "text-center"
      : activeSection.alignment === "left"
        ? "text-left"
        : "text-right";

  return (
    <section ref={containerRef} className="relative h-[180vh] bg-[#050505]">
      <div className="sticky top-0 h-screen w-screen overflow-hidden">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full"
          aria-label="Gateway sequence animation"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60" />

        {!isLoaded ? (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#050505]/60">
            <div className="h-12 w-12 animate-spin rounded-full border-2 border-white/20 border-t-white/90" />
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-white/80">
              Loading {loadingPercent}%
            </p>
          </div>
        ) : null}

        <motion.div style={{ opacity: textOpacity }} className="pointer-events-none absolute inset-0 z-10 flex items-center px-6 sm:px-10 lg:px-16">
          <div className={`flex w-full ${alignmentClass}`}>
            <AnimatePresence mode="wait">
              <motion.article
                key={activeSection.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className={`max-w-[32rem] space-y-4 ${textAlignmentClass}`}
              >
                <p className="text-xs font-medium uppercase tracking-[0.25em] text-white/50">
                  {activeSection.label}
                </p>
                <h2 className="text-[clamp(1.75rem,4.2vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-white">
                  {activeSection.title}
                </h2>
                <p className="text-[clamp(1rem,1.7vw,1.25rem)] leading-relaxed text-white/75">
                  {activeSection.description}
                </p>
              </motion.article>
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div
          style={{
            opacity: overlayOpacity,
            scale: overlayScale,
            y: overlayY,
            backgroundColor: "#ffffff",
          }}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none text-black px-6 md:px-12 origin-center"
        >
          <div className="max-w-4xl flex flex-col items-center w-full">
            <h2 className="font-sans text-4xl md:text-6xl lg:text-8xl font-light tracking-tight leading-tight mb-8 text-center">
              Empowering developers, startups, and tech leaders.
            </h2>
            <p className="text-xl md:text-3xl text-black/60 font-display text-center mb-20 max-w-3xl">
              We build a thriving ecosystem for cloud and AI innovation through collaborative events, hackathons, and study jams.
            </p>

            <div className="w-full h-[1px] bg-black/10 mb-20"></div>
            
            <div className="flex flex-col md:flex-row gap-12 md:gap-24 items-center justify-center w-full">
               <div className="flex flex-col gap-2 items-center">
                 <h3 className="font-display text-5xl md:text-6xl font-bold tracking-tighter">10K+</h3>
                 <p className="text-sm md:text-base text-black/60 uppercase tracking-widest font-semibold">Developers</p>
               </div>
               <div className="flex flex-col gap-2 items-center">
                 <h3 className="font-display text-5xl md:text-6xl font-bold tracking-tighter">100+</h3>
                 <p className="text-sm md:text-base text-black/60 uppercase tracking-widest font-semibold">Events Annually</p>
               </div>
               <div className="flex flex-col gap-2 items-center">
                 <h3 className="font-display text-5xl md:text-6xl font-bold tracking-tighter">1M+</h3>
                 <p className="text-sm md:text-base text-black/60 uppercase tracking-widest font-semibold">Community Reach</p>
               </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
