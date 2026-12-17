import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { home, type Project } from "../data/portfolio";
import Icon from "./Icon";
import "./FeaturedProjects.css";

type FeaturedProjectsProps = {
  projects: Project[];
  intervalMs?: number;
  suspended?: boolean;
  renderImage: (project: Project, onLoad: () => void, onError: () => void) => ReactNode;
  onOpen: (project: Project, trigger: HTMLButtonElement) => void;
};

function FeaturedProjectMedia({ project, renderImage }: {
  project: Project;
  renderImage: FeaturedProjectsProps["renderImage"];
}) {
  const [state, setState] = useState<"loading" | "loaded" | "failed">("loading");

  return (
    <div className={`home-feature-media is-${state}`} aria-busy={state === "loading"}>
      {renderImage(project, () => setState("loaded"), () => setState("failed"))}
      {state !== "loaded" && (
        <span className="home-feature-media-message">
          {state === "loading" ? "Loading screenshot…" : "Screenshot unavailable"}
        </span>
      )}
    </div>
  );
}

export default function FeaturedProjects({
  projects,
  intervalMs = 6000,
  suspended = false,
  renderImage,
  onOpen,
}: FeaturedProjectsProps) {
  const id = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [visitedProjects, setVisitedProjects] = useState(() => new Set<string>());
  const [announcement, setAnnouncement] = useState("");
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(() => !document.hidden);
  const [inView, setInView] = useState(() => typeof IntersectionObserver === "undefined");
  const count = projects.length;
  const visibleIndex = count ? activeIndex % count : 0;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleMotionChange = () => {
      // A later preference change also stops rotation; Resume remains an explicit choice.
      if (preference.matches) setPaused(true);
    };
    preference.addEventListener("change", handleMotionChange);
    return () => preference.removeEventListener("change", handleMotionChange);
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => setDocumentVisible(!document.hidden);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(section);
    return () => observer.disconnect();
  }, [count]);

  useEffect(() => {
    if (count < 2 || paused || hovered || focused || suspended || !documentVisible || !inView) return;
    const timeout = window.setTimeout(() => {
      setVisitedProjects((visited) => new Set(visited).add(projects[visibleIndex].title));
      setAnnouncement("");
      setActiveIndex((index) => (index + 1) % count);
    }, intervalMs);
    return () => window.clearTimeout(timeout);
  }, [activeIndex, count, intervalMs, paused, hovered, focused, suspended, documentVisible, inView, projects, visibleIndex]);

  if (!count) return null;

  const move = (step: number) => {
    const nextIndex = (visibleIndex + step + count) % count;
    setVisitedProjects((visited) => new Set(visited).add(projects[visibleIndex].title));
    setActiveIndex(nextIndex);
    setAnnouncement(`${projects[nextIndex].title}, project ${nextIndex + 1} of ${count}`);
  };
  const rotationLabel = paused ? "Resume automatic project rotation" : "Pause automatic project rotation";

  return (
    <section
      ref={sectionRef}
      className="home-feature wide"
      aria-labelledby={`${id}-heading`}
      aria-roledescription="carousel"
      onPointerEnter={(event) => { if (event.pointerType !== "touch") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div className="home-feature-header">
        <b id={`${id}-heading`}><i><Icon name="folder" /></i>Featured project</b>
        {count > 1 && (
          <div className="home-feature-controls">
            <button type="button" aria-label="Previous project" title="Previous project" onClick={() => move(-1)}>
              <Icon name="previous" />
            </button>
            <button type="button" aria-label={rotationLabel} title={rotationLabel} onClick={() => setPaused(value => !value)}>
              <Icon name={paused ? "play" : "pause"} />
            </button>
            <button type="button" aria-label="Next project" title="Next project" onClick={() => move(1)}>
              <Icon name="next" />
            </button>
          </div>
        )}
      </div>
      <div className="home-feature-stage" aria-live="off">
        {projects.map((project, index) => {
          const active = index === visibleIndex;
          const titleId = `${id}-title-${index}`;
          return (
            <div
              key={project.title}
              className={`home-feature-slide home-feature-copy${active ? " is-active" : ""}`}
              role="group"
              aria-roledescription="slide"
              aria-labelledby={titleId}
              aria-hidden={!active}
              inert={!active}
            >
              {(active || index === (visibleIndex + 1) % count || visitedProjects.has(project.title))
                ? <FeaturedProjectMedia project={project} renderImage={renderImage} />
                : <div className="home-feature-media" />}
              <h3 id={titleId}>{project.title}</h3>
              <p>{home.summaries[project.title] ?? project.description}</p>
              <button
                className="text-link home-feature-action"
                type="button"
                aria-haspopup="dialog"
                aria-label={`View project: ${project.title}`}
                tabIndex={active ? 0 : -1}
                onClick={(event) => onOpen(project, event.currentTarget)}
              >
                View project <Icon name="arrow" />
              </button>
            </div>
          );
        })}
      </div>
      {count > 1 && (
        <div className="home-feature-progress" role="img" aria-label={`Project ${visibleIndex + 1} of ${count}`}>
          {projects.map((p, i) => <span key={p.title} className={i === visibleIndex ? "current" : undefined} />)}
        </div>
      )}
      <span className="home-feature-announcement" role="status" aria-live="polite" aria-atomic="true">{announcement}</span>
    </section>
  );
}
