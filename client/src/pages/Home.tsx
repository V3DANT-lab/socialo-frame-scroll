/**
 * Liquid Editorial reminder: this page is a scroll-stage where the supplied image sequence
 * directs the experience; glass panels and thin type should support, never obscure, the frames.
 */
import { ArrowDownRight, ChevronDown, Menu, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { frameUrls, TOTAL_FRAMES } from "@/lib/frameUrls";

const storySteps = [
  { number: "01", label: "Connect", text: "Choose the channels, teammates, and publishing windows that matter this week." },
  { number: "02", label: "Gather", text: "Pull ideas, source files, and campaign context into one clear working view." },
  { number: "03", label: "Shape", text: "Turn raw notes into a shared content rhythm with one voice across every channel." },
  { number: "04", label: "Review", text: "Invite the right eyes, resolve comments, and make approval visible." },
  { number: "05", label: "Publish", text: "Move from an approved plan to a confident release without losing momentum." },
];

const navSections = [
  { id: "how-it-works", label: "Process" },
  { id: "rewrite", label: "Rewrite" },
  { id: "start", label: "Start plan" },
];

const KEYFRAME_INTERVAL = 12;
const isAnchorFrame = (frame: number) => frame % KEYFRAME_INTERVAL === 0 || frame === TOTAL_FRAMES - 1;

function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, width: number, height: number) {
  const imageRatio = image.naturalWidth / image.naturalHeight;
  const canvasRatio = width / height;
  let drawWidth = width;
  let drawHeight = height;
  let x = 0;
  let y = 0;

  if (imageRatio > canvasRatio) {
    drawHeight = height;
    drawWidth = height * imageRatio;
    x = (width - drawWidth) / 2;
  } else {
    drawWidth = width;
    drawHeight = width / imageRatio;
    y = (height - drawHeight) / 2;
  }

  ctx.drawImage(image, x, y, drawWidth, drawHeight);
}

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageCache = useRef(new Map<number, HTMLImageElement>());
  const currentFrame = useRef(0);
  const targetFrame = useRef(0);
  const lastDrawnFrame = useRef(-1);
  const lastReportedFrame = useRef(1);
  const [frameStatus, setFrameStatus] = useState(1);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("top");
  const [navPulse, setNavPulse] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let animationId = 0;
    let scrollRaf = 0;
    let lastTarget = 0;
    let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      lastDrawnFrame.current = -1;
    };

    const cacheFrame = (frame: number) => {
      const boundedFrame = Math.max(0, Math.min(TOTAL_FRAMES - 1, frame));
      if (imageCache.current.has(boundedFrame)) return;
      const image = new Image();
      image.decoding = "async";
      image.fetchPriority = Math.abs(boundedFrame - Math.round(targetFrame.current)) < 10 ? "high" : "auto";
      image.src = frameUrls[boundedFrame];
      image.onload = () => {
        if (boundedFrame === Math.round(currentFrame.current) || lastDrawnFrame.current === -1) {
          lastDrawnFrame.current = -1;
        }
      };
      imageCache.current.set(boundedFrame, image);
    };

    const preloadAnchorFrames = () => {
      for (let frame = 0; frame < TOTAL_FRAMES; frame += KEYFRAME_INTERVAL) cacheFrame(frame);
      cacheFrame(TOTAL_FRAMES - 1);
    };

    const preloadWindow = (center: number, direction = 1) => {
      const lead = direction >= 0 ? 96 : 38;
      const trail = direction >= 0 ? 38 : 96;
      for (let index = center - trail; index <= center + lead; index += 1) cacheFrame(index);

      imageCache.current.forEach((image, key) => {
        if (!isAnchorFrame(key) && (key < center - 118 || key > center + 124)) {
          image.src = "";
          imageCache.current.delete(key);
        }
      });
    };

    const updateTargetFromScroll = () => {
      const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const progress = Math.max(0, Math.min(1, window.scrollY / scrollable));
      targetFrame.current = progress * (TOTAL_FRAMES - 1);
      if (!scrollRaf) {
        scrollRaf = window.requestAnimationFrame(() => {
          const direction = targetFrame.current >= lastTarget ? 1 : -1;
          lastTarget = targetFrame.current;
          preloadWindow(Math.round(targetFrame.current), direction);
          scrollRaf = 0;
        });
      }
    };

    const nearestReadyImage = (frame: number) => {
      for (let offset = 0; offset < 34; offset += 1) {
        const candidates = offset === 0 ? [frame] : [frame + offset, frame - offset];
        for (const candidate of candidates) {
          const image = imageCache.current.get(candidate);
          if (image?.complete && image.naturalWidth) return { image, frame: candidate };
        }
      }
      return null;
    };

    const renderFrame = () => {
      const distance = Math.abs(targetFrame.current - currentFrame.current);
      const catchUp = distance > 54 ? 0.8 : distance > 24 ? 0.66 : distance > 8 ? 0.54 : 0.44;
      currentFrame.current = reducedMotion
        ? 80
        : distance > 72
          ? targetFrame.current
          : currentFrame.current + (targetFrame.current - currentFrame.current) * catchUp;
      const requestedFrame = Math.round(currentFrame.current);
      const selection = nearestReadyImage(requestedFrame);
      if (selection && selection.frame !== lastDrawnFrame.current) {
        const width = window.innerWidth;
        const height = window.innerHeight;
        ctx.fillStyle = "#03050b";
        ctx.fillRect(0, 0, width, height);
        drawCover(ctx, selection.image, width, height);
        lastDrawnFrame.current = selection.frame;
        const nextStatus = selection.frame + 1;
        if (Math.abs(nextStatus - lastReportedFrame.current) >= 3 || nextStatus === 1 || nextStatus === TOTAL_FRAMES) {
          lastReportedFrame.current = nextStatus;
          setFrameStatus(nextStatus);
        }
      }
      animationId = window.requestAnimationFrame(renderFrame);
    };

    resizeCanvas();
    preloadAnchorFrames();
    for (let index = 0; index < 32; index += 1) cacheFrame(index);
    preloadWindow(0);
    updateTargetFromScroll();
    renderFrame();

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("scroll", updateTargetFromScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(animationId);
      window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("scroll", updateTargetFromScroll);
      imageCache.current.forEach((image) => { image.src = ""; });
      imageCache.current.clear();
    };
  }, []);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-nav-section]"));
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((first, second) => second.intersectionRatio - first.intersectionRatio);
      if (visible[0]) setActiveSection(visible[0].target.id);
    }, { rootMargin: "-30% 0px -52% 0px", threshold: [0.1, 0.34, 0.58] });

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const scrollToStory = (id: string) => {
    setActiveSection(id);
    setNavPulse((pulse) => pulse + 1);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setIsMenuOpen(false);
  };

  return (
    <main className="liquid-editorial">
      <header className="glass-nav" aria-label="Primary navigation">
        <span className="nav-lens-flash" key={navPulse} aria-hidden="true" />
        <button className={activeSection === "top" ? "brand-lockup is-active" : "brand-lockup"} onClick={() => scrollToStory("top")} aria-label="Back to the top">
          <img src="/manus-storage/socialo-aperture-mark_2014faf7.png" alt="" className="brand-mark" />
          <span>Socialo</span>
        </button>
        <nav className={isMenuOpen ? "nav-links is-open" : "nav-links"} aria-label="Page sections">
          {navSections.map((section) => (
            <button key={section.id} className={activeSection === section.id ? "is-active" : ""} onClick={() => scrollToStory(section.id)}>{section.label}</button>
          ))}
        </nav>
        <div className="nav-actions">
          <span className="nav-status"><i /> Publishing flow</span>
          <button className="nav-cta" onClick={() => scrollToStory("start")}>Plan with Socialo <ArrowDownRight size={14} /></button>
          <button className="menu-toggle" aria-label="Toggle navigation" aria-expanded={isMenuOpen} onClick={() => setIsMenuOpen((open) => !open)}><Menu size={18} /></button>
        </div>
      </header>

      <section className="scroll-story" aria-label="Socialo product story">
        <div className="frame-stage" aria-hidden="true">
          <canvas ref={canvasRef} className="frame-canvas" />
          <div className="frame-vignette" />
          <div className="frame-index"><span>Frame</span><strong>{String(frameStatus).padStart(3, "0")}</strong><em> / {TOTAL_FRAMES}</em></div>
          <div className="sequence-rail" aria-hidden="true">
            <span>Sequence</span>
            <div className="sequence-track"><i style={{ transform: `scaleY(${frameStatus / TOTAL_FRAMES})` }} /></div>
            <strong>{String(frameStatus).padStart(3, "0")}</strong>
          </div>
          <div className="stage-edge-note">Scroll to direct the signal <ChevronDown size={14} /></div>
        </div>

        <div className="story-content">
          <section className="story-step hero-step" id="top" data-nav-section aria-labelledby="hero-heading">
            <div className="hero-copy ghost-panel">
              <div className="hero-brand-signature"><img src="/manus-storage/socialo-aperture-mark_2014faf7.png" alt="" /><span>S O C I A L O</span></div>
              <p className="eyebrow"><Sparkles size={13} /> Social publishing, in motion</p>
              <h1 id="hero-heading">Make every social <span>moment</span> read clearly.</h1>
              <p className="lede">Socialo pulls scattered ideas, visual assets, channel context, and review notes into one publishing rhythm so your team knows exactly what is ready to move.</p>
              <button className="text-cta" onClick={() => scrollToStory("how-it-works")}>Direct the story <ArrowDownRight size={18} /></button>
            </div>
            <p className="hero-side-note">No black box. Every decision, comment, and publishing handoff stays visible while the work moves.</p>
          </section>

          <section className="story-step process-step" id="how-it-works" data-nav-section aria-labelledby="process-heading">
            <div className="process-intro ghost-panel">
              <p className="eyebrow">01—05 / The sequence</p>
              <h2 id="process-heading">From raw ideas to <span>published rhythm</span> in five steps.</h2>
            </div>
            <div className="process-list" aria-label="Socialo review steps">
              {storySteps.map((step) => (
                <article className="process-item" key={step.number}>
                  <span>{step.number}</span>
                  <div><h3>{step.label}</h3><p>{step.text}</p></div>
                </article>
              ))}
            </div>
          </section>

          <section className="story-step rewrite-step" id="rewrite" data-nav-section aria-labelledby="rewrite-heading">
            <div className="rewrite-panel ghost-panel">
              <p className="eyebrow">A clearer signal</p>
              <h2 id="rewrite-heading">A publishing plan you can <span>actually use.</span></h2>
              <p>Socialo doesn't just collect posts — it gives your team the copy, sequence, context, and approval trail needed to make each channel feel deliberate.</p>
            </div>
            <div className="feature-grid">
              <article className="feature-card"><span>01</span><h3>Clearer captions</h3><p>Sharper, channel-aware copy that still sounds like your team and meets the moment.</p></article>
              <article className="feature-card feature-card-image"><img src="/manus-storage/socialo-profile-orbit_bc5e70cd.png" alt="Abstract translucent content card floating in orbit" /><span>02</span><h3>Publishing sequence</h3><p>What should lead, what should wait, and how the campaign should unfold across channels.</p></article>
              <article className="feature-card"><span>03</span><h3>One plan, all channels</h3><p>A single workspace for social planning, review, and publishing — without scattered spreadsheets.</p></article>
            </div>
          </section>

          <section className="story-step proof-step" aria-labelledby="proof-heading">
            <div className="proof-copy ghost-panel">
              <p className="eyebrow">Before / after</p>
              <h2 id="proof-heading">Same idea, <span>sharper signal.</span></h2>
              <p>A small example of what a scattered content thought can become when the team gives it one clear direction.</p>
            </div>
            <div className="quote-grid">
              <blockquote><small>FIRST DRAFT</small><p>“We made a new update. Check it out when you have time.”</p></blockquote>
              <blockquote className="after-quote"><small>PUBLISH-READY</small><p>“A calmer way to keep your content moving: one shared rhythm for ideas, review, and every channel your audience sees.”</p></blockquote>
            </div>
          </section>

          <section className="story-step final-step" id="start" data-nav-section aria-labelledby="start-heading">
            <div className="final-panel ghost-panel">
              <img src="/manus-storage/socialo-signal-field_67aed9a3.png" alt="Abstract social signals flowing through a dark field" className="signal-field" />
              <div className="final-content">
                <p className="eyebrow">Your next move</p>
                <h2 id="start-heading">Ready to plan your next <span>publish?</span></h2>
                <p>Bring the next campaign into view. Keep the work clear from first note to final post.</p>
                <button className="primary-cta">Start your plan <ArrowDownRight size={18} /></button>
              </div>
            </div>
            <footer>
              <p>Socialo is a social publishing workspace for planning, organizing, reviewing, and publishing with more clarity.</p>
              <span>© 2026 Socialo. Built as an academic project.</span>
            </footer>
          </section>
        </div>
      </section>
    </main>
  );
}
