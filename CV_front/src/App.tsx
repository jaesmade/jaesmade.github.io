import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { previewImage, resumeFile, resumeUrl } from "./data/documents";
import DocumentViewer from "./components/DocumentViewer";
import CertificatesPage from "./components/CertificatesPage";
import Icon from "./components/Icon";
import desk from "./assets/desk.svg";
import medal from "./assets/medal.svg";
import { home, profile, projects as catalog, type Project } from "./data/portfolio";
import ToolboxIcon from "./components/ToolboxIcon";
import ScreenshotViewer from "./components/ScreenshotViewer";
import FeaturedProjects from "./components/FeaturedProjects";
import "./index.css";
import "./gallery.css";
const projects = [...catalog].sort((a, b) => Number(b.category === "Web") - Number(a.category === "Web"));
const featuredProjects = home.featuredProjects.map(title => projects.find(p => p.title === title)).filter(p => !!p);
const liveSite = projects.find(p => p.title === "Municipal Siniloan Website");
const pages = ["home", "portfolio", "about", "skills", "certificates", "contact"] as const;
type Page = (typeof pages)[number];
const pageLabels: Record<Page, string> = {
  home: "Home",
  skills: "Skills",
  certificates: "Certificates",
  about: "About",
  portfolio: "Projects",
  contact: "Contact",
};
const projectCategories = ["All", "Web", "Automation", "AI / Data", "Systems"].filter(
  (category) => category === "All" || projects.some((project) => project.category === category),
);
const projectIcons: Record<string, string> = {
  SkillDis: "people",
  "Municipal Siniloan Website": "web",
};
const getPage = (): Page => {
  const hash = location.hash.slice(1).split("/")[0];
  if (hash === "resume") return "about";
  return pages.includes(hash as Page) ? (hash as Page) : "home";
};
const projectFromUrl = () => projects.find(p => location.hash === "#portfolio/" + p.slug) ?? null;

function SocialIcon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    GitHub: "M12 .297a12 12 0 0 0-3.793 23.385c.6.111.82-.261.82-.577v-2.234c-3.338.726-4.043-1.416-4.043-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.418-1.305.762-1.605-2.665-.303-5.467-1.334-5.467-5.931 0-1.31.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.52 11.52 0 0 1 12 6.097c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.655 1.652.243 2.873.119 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.625-5.479 5.922.43.372.823 1.102.823 2.222v3.293c0 .319.216.694.825.576A12.001 12.001 0 0 0 12 .297Z",
    Facebook: "M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073c0 6.025 4.388 11.02 10.125 11.927v-8.437H7.078v-3.49h3.047v-2.66c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.235 2.686.235v2.971h-1.513c-1.49 0-1.956.931-1.956 1.887v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.093 24 18.098 24 12.073Z",
    LinkedIn: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124Zm1.782 13.019H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z",
  };
  return (
    <svg className="social-icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d={paths[name]} />
    </svg>
  );
}
function ProjectIcon({ project }: { project: Project }) {
  return project.icon
    ? <img className="project-brand-icon" src={`${import.meta.env.BASE_URL}${project.icon}`} width="32" height="32" alt="" aria-hidden="true" />
    : <Icon name={projectIcons[project.title] || "portfolio"} />;
}
function ProjectImage({ project, loading = "lazy", onLoad, onError }: { project: Pick<Project, "title" | "image" | "imageAlt">; loading?: "lazy" | "eager"; onLoad?: (image: HTMLImageElement) => void; onError?: () => void }) {
  const fallback = `${import.meta.env.BASE_URL}projects/placeholder.svg`;
  return (
    <img
      src={`${import.meta.env.BASE_URL}${project.image}`}
      alt={project.imageAlt}
      width="1280"
      height="720"
      loading={loading}
      decoding={loading === "eager" ? "sync" : "async"}
      onLoad={(event) => {
        const image = event.currentTarget;
        if (image.getAttribute("src") === fallback) image.dataset.fallbackLoaded = "true";
        else onLoad?.(image);
      }}
      onError={(event) => {
        onError?.();
        if (event.currentTarget.getAttribute("src") !== fallback) {
          event.currentTarget.src = fallback;
          event.currentTarget.alt = `Image unavailable for ${project.title}`;
        }
      }}
    />
  );
}
function ProjectGallery({ project }: { project: Project }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const screenshots = project.screenshots;
  const source = screenshots?.[activeIndex]?.src ?? project.image;
  const [loadedImage, setLoadedImage] = useState({ src: "", ratio: 16 / 9 });
  const imageAspectRatio = loadedImage.src === source ? loadedImage.ratio : 16 / 9;
  const mediaStyle = {
    "--screenshot-top-inset": `${50 * Math.max(0, 1 - (16 / 9) / imageAspectRatio)}%`,
    "--screenshot-right-inset": `${50 * Math.max(0, 1 - imageAspectRatio / (16 / 9))}%`,
  } as CSSProperties;
  const onImageLoad = (image: HTMLImageElement) => {
    if (image.naturalHeight) setLoadedImage({ src: source, ratio: image.naturalWidth / image.naturalHeight });
  };
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  if (!screenshots?.length) {
    return <div className="project-gallery">
      <div className="project-dialog-media" style={mediaStyle}>
        <ProjectImage project={project} loading="eager" onLoad={onImageLoad} />
        <ScreenshotViewer src={`${import.meta.env.BASE_URL}${project.image}`} alt={project.imageAlt} title={project.title} />
      </div>
    </div>;
  }
  const current = screenshots[activeIndex];
  const move = (step: number) => setActiveIndex((index) => (index + step + screenshots.length) % screenshots.length);
  return (
    <div
      className="project-gallery"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${project.title} screenshots`}
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") move(-1);
        else if (event.key === "ArrowRight") move(1);
        else if (event.key === "Home") setActiveIndex(0);
        else if (event.key === "End") setActiveIndex(screenshots.length - 1);
        else return;
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      <div
        className="project-dialog-media"
        style={mediaStyle}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchCancel={() => { touchStart.current = null; }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start) return;
          const touch = event.changedTouches[0];
          const distance = touch.clientX - start.x;
          if (Math.abs(distance) > 50 && Math.abs(distance) > Math.abs(touch.clientY - start.y)) move(distance < 0 ? 1 : -1);
        }}
      >
        <ProjectImage key={current.src} project={{ title: project.title, image: current.src, imageAlt: current.alt }} loading="eager" onLoad={onImageLoad} />
        <ScreenshotViewer src={`${import.meta.env.BASE_URL}${current.src}`} alt={current.alt} title={`${project.title} — ${current.caption}`} />
      </div>
      {screenshots.length > 1 && <div className="project-gallery-controls">
        <button type="button" aria-label="Previous screenshot" onClick={() => move(-1)}><Icon name="previous" /></button>
        <div className="project-gallery-caption" aria-live="polite" aria-atomic="true">
          <span>{current.caption}</span>
          <span className="project-gallery-count">{activeIndex + 1} / {screenshots.length}</span>
        </div>
        <button type="button" aria-label="Next screenshot" onClick={() => move(1)}><Icon name="next" /></button>
      </div>}
    </div>
  );
}
function ProjectDialog({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copy, setCopy] = useState("Copy link");
  useEffect(() => {
    if (copy === "Copy link") return;
    const timer = window.setTimeout(() => setCopy("Copy link"), 3000);
    return () => window.clearTimeout(timer);
  }, [copy]);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "explore">("overview");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useLayoutEffect(() => {
    bodyRef.current?.scrollTo(0, 0);
  }, [activeTab]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !project) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
    };
  }, [project]);

  return (
    <dialog
      ref={dialogRef}
      className="project-dialog"
      aria-labelledby="project-dialog-title"
      onClose={(event) => {
        // Ignore a queued close event if the dialog has already reopened.
        if (!event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
          event.currentTarget.close();
        }
      }}
    >
      {project && <div className="project-dialog-layout">
        <header className="project-dialog-header">
          <div className="project-dialog-heading">
            {project.icon ? <ProjectIcon project={project} /> : <Icon name="folder" />}
            <div>
              <h2 id="project-dialog-title">{project.title}</h2>
              <span className="project-dialog-category">{project.category}</span>
            </div>
          </div>
          <button
            className="project-dialog-close"
            type="button"
            aria-label={`Close ${project.title} details`}
            onClick={() => dialogRef.current?.close()}
          >
            <Icon name="close" />
          </button>
        </header>
        <div className="project-toolbar">
          <div className="project-dialog-tabs" role="tablist" aria-label="Project information">
            {(["overview", "explore"] as const).map((tab, index) => (
              <button
                key={tab}
                ref={(element) => { tabRefs.current[index] = element; }}
                id={`project-tab-${tab}`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                aria-controls={`project-panel-${tab}`}
                tabIndex={activeTab === tab ? 0 : -1}
                onClick={() => setActiveTab(tab)}
                onKeyDown={(event) => {
                  let nextIndex: number;
                  if (event.key === "ArrowRight" || event.key === "ArrowLeft") nextIndex = 1 - index;
                  else if (event.key === "Home") nextIndex = 0;
                  else if (event.key === "End") nextIndex = 1;
                  else return;
                  event.preventDefault();
                  setActiveTab(nextIndex === 0 ? "overview" : "explore");
                  tabRefs.current[nextIndex]?.focus();
                }}
              >
                {tab === "overview" ? "Overview" : "Details & links"}
              </button>
            ))}
          </div>
          <button className="share-project" type="button" aria-label="Copy project link" onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.href);
              setCopy("Copied");
            } catch {
              setCopy("Copy the address bar URL");
            }
          }}><Icon name="copy" /><span className={copy === "Copy link" ? "share-label" : "share-feedback"} aria-live="polite">{copy}</span></button>
        </div>
        <div className="project-dialog-body" ref={bodyRef}>
          <section
            className="project-tabpanel project-overview"
            id="project-panel-overview"
            role="tabpanel"
            aria-labelledby="project-tab-overview"
            tabIndex={0}
            hidden={activeTab !== "overview"}
          >
            <ProjectGallery project={project} />
            <div className="project-overview-copy">
              <h3>Problem</h3>
              <p>{project.problem}</p>
              <h3>Solution</h3>
              <p>{project.description}</p>
              {project.role && <p><strong>Role</strong> · {project.role}</p>}
              {project.contribution && <>
                <h3>My contribution</h3>
                <p>{project.contribution}</p>
              </>}
              {project.approach && <>
                <h3>Technical approach</h3>
                <p>{project.approach}</p>
              </>}
              <button className="project-details-link" type="button" onClick={() => {
                setActiveTab("explore");
                tabRefs.current[1]?.focus();
              }}>
                Details &amp; links
              </button>
            </div>
            <div className="project-dialog-tech">
              <h3>Tech stack</h3>
              <ul className="project-tech-list">
                {project.tech.map((technology) => <li key={technology}>{technology}</li>)}
              </ul>
            </div>
          </section>
          <section
            className="project-tabpanel project-explore"
            id="project-panel-explore"
            role="tabpanel"
            aria-labelledby="project-tab-explore"
            tabIndex={0}
            hidden={activeTab !== "explore"}
          >
            {(project.repository || project.download || project.liveUrl) && (
              <div className="project-dialog-links" aria-label="Project links">
                {project.repository && (
                  <a className="secondary-button" href={project.repository.url} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} GitHub repository (opens in a new tab)`}>
                    <SocialIcon name="GitHub" />
                    GitHub
                  </a>
                )}
                {project.download && (
                  <a className="secondary-button" href={project.download.url} aria-label={`${project.title}: ${project.download.label}`}>
                    <Icon name="download" />
                    {project.download.label}
                  </a>
                )}
                {project.liveUrl && (
                  <a className="secondary-button" href={project.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} live website (opens in a new tab)`}>
                    <Icon name="web" />
                    Live website
                  </a>
                )}
              </div>
            )}
            <div className="project-explanation">
              {project.details.map((detail) => {
                const content = <>
                  {detail.body && <p>{detail.body}</p>}
                  {detail.items && (detail.ordered
                    ? <ol>{detail.items.map((item) => <li key={item}>{item}</li>)}</ol>
                    : <ul>{detail.items.map((item) => <li key={item}>{item}</li>)}</ul>)}
                  {detail.code && <pre><code>{detail.code}</code></pre>}
                  {detail.after && <p>{detail.after}</p>}
                </>;
                return detail.collapsible ? <details className="project-technical-notes" key={detail.heading}>
                  <summary>{detail.heading}</summary>
                  <div>{content}</div>
                </details> : <section key={detail.heading}>
                  <h3>{detail.heading}</h3>
                  {content}
                </section>
              })}
            </div>
          </section>
        </div>
        <footer className="project-dialog-footer">
          <button className="secondary-button" type="button" onClick={() => dialogRef.current?.close()}>Close</button>
        </footer>
      </div>}
    </dialog>
  );
}
type OpenProject = (project: Project, trigger: HTMLButtonElement) => void;

function ProjectCard({ project, onOpen }: { project: Project; onOpen: OpenProject }) {
  return (
    <article className="work-card" aria-label={project.title}>
      <div className="work-shot"><ProjectImage project={project} /></div>
      <div className="work-copy">
        <h2><ProjectIcon project={project} />{project.title}</h2>
        <p>{project.summary}</p>
        <ul className="project-tech-list" aria-label="Technologies">
          {project.tech.map(tech => <li key={tech}>{tech}</li>)}
        </ul>
      </div>
      <div className="work-actions">
        <button type="button" className="work-open" aria-haspopup="dialog"
          aria-label={`View project: ${project.title}`} onClick={e => onOpen(project, e.currentTarget)}>
          View project <Icon name="next" />
        </button>
        {project.download && <a href={project.download.url} title={project.download.label}
          aria-label={`${project.title}: ${project.download.label}`}><Icon name="download" /></a>}
        {project.repository && <a href={project.repository.url} target="_blank" rel="noreferrer"
          aria-label={`${project.title} on GitHub`}><SocialIcon name="GitHub" /> GitHub</a>}
        {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer"
          aria-label={`${project.title} live website`}>Live site <Icon name="arrow" /></a>}
      </div>
    </article>
  );
}

const technologies = [...new Set(projects.flatMap(p => p.tech))].sort((a,b) => a.localeCompare(b));

function ProjectsPage({ onOpen }: { onOpen: OpenProject }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [tech, setTech] = useState("");
  const matches = projects.filter(p =>
    (!tech || p.tech.includes(tech)) &&
    [p.title, p.slug, p.description, p.summary, ...p.tech].some(value => value.toLowerCase().includes(query.toLowerCase().trim()))
  );
  const visible = matches.filter(p => category === "All" || p.category === category);
  const reset = () => { setCategory("All"); setQuery(""); setTech(""); };
  return (
    <div className="project-select">
      <div className="work-filters">
        <label><Icon name="search" /><input type="search" aria-label="Search projects" placeholder="Search projects" value={query}
          onChange={e => setQuery(e.target.value)} /></label>
        <select aria-label="Technology" value={tech} onChange={e => setTech(e.target.value)}>
          <option value="">All technologies</option>
          {technologies.map(t => <option key={t}>{t}</option>)}
        </select>
        <div className="filters" role="group" aria-label="Filter projects">
          {projectCategories.map(name => (
            <button type="button" key={name} aria-pressed={category === name} className={category === name ? "selected" : ""}
              onClick={() => setCategory(name)}>
              {name}<span className="filter-count">{name === "All" ? matches.length : matches.filter(p => p.category === name).length}</span>
            </button>
          ))}
        </div>
      </div>
      {visible.length ? (
        <div key={visible.map(p => p.slug).join(",")} className="work-grid" role="group" aria-label="Choose a project">
          {visible.map(p => <ProjectCard key={p.slug} project={p} onOpen={onOpen} />)}
        </div>
      ) : (
        <div className="work-empty" role="status">
          <p>No projects match those filters.</p>
          <button type="button" className="secondary-button" onClick={reset}>Clear filters</button>
        </div>
      )}
    </div>
  );
}

const philippineTime = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit", hour12: true,
});

function LocalTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer: number;
    const tick = () => {
      setNow(new Date());
      timer = window.setTimeout(tick, 60000 - Date.now() % 60000);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, []);

  return <time dateTime={now.toISOString()} title="Philippine time">
    {philippineTime.format(now)} PHT
  </time>;
}

function AboutPage({ onOpen, onPreview }: { onOpen: OpenProject; onPreview: () => void }) {
  return (
    <div className="about-grid">
      <div className="about-profile">
        <picture className="about-portrait">
          <source media="(min-width: 1121px)" srcSet={desk} />
          <img
            className="about-photo"
            src={profile.photo}
            alt=""
            width="1112"
            height="1414"
            loading="lazy"
            decoding="async"
          />
        </picture>
        <ul className="profile-facts" aria-label="Profile details">
          <li><Icon name="about" /><span>{profile.role}</span></li>
          <li><Icon name="location" /><span>{profile.location}</span></li>
          <li><Icon name="portfolio" /><span>{profile.status}</span></li>
        </ul>
        <div className="resume-card">
          <button type="button" aria-haspopup="dialog" onClick={onPreview}>
            <img src={previewImage(resumeFile, true)} loading="lazy" alt="" />
            <span>Preview résumé <Icon name="expand" /></span>
          </button>
          <a className="resume-download" href={resumeUrl} download>
            <Icon name="download" /> Download résumé (PDF)
          </a>
        </div>
      </div>
      <div className="about-story">
        <h2>{profile.name}</h2>
        <p className="about-intro">{profile.intro}</p>
        {profile.about.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <h2 className="timeline-heading">Experience &amp; education</h2>
        <div className="timeline">
          {profile.experience.map(job => (
            <section key={job.role} aria-label={job.role}>
              <Icon name="portfolio" />
              <div>
                <span className="timeline-date">{job.period}</span>
                <h3>{job.role}</h3>
                {job.organization && <p className="timeline-employer">{job.organization}</p>}
                <p>{job.summary}</p>
                {job.projects.map(slug => {
                  const project = projects.find(p => p.slug === slug);
                  return project && (
                    <button key={slug} type="button" aria-haspopup="dialog" onClick={e => onOpen(project, e.currentTarget)}>
                      {project.title} <Icon name="next" />
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
          <section aria-label="Education">
            <Icon name="education" />
            {profile.education.map(education => (
              <div key={education.degree}>
                <span className="timeline-date">Graduated {education.graduated}</span>
                <h3>{education.degree}</h3>
                <p>{education.school}<br />{education.detail}</p>
              </div>
            ))}
          </section>
          <section>
            <Icon name="certificate" />
            <div>
              <h3>Technical webinars</h3>
              <p>March–May 2025 · Koenig</p>
              <a href="#certificates">View participation certificates <Icon name="next" /></a>
            </div>
          </section>
        </div>
        <div className="about-actions">
          <a className="primary-button" href="#portfolio">
            View projects
            <Icon name="portfolio" />
          </a>
        </div>
      </div>
    </div>
  );
}

const primaryStack = ["React", "TypeScript", "JavaScript", "Python", "PostgreSQL"];
const skillSections = [
  { title: "Primary stack", skills: primaryStack },
  ...profile.skillGroups.map(group => ({
    ...group, skills: group.skills.filter(skill => !primaryStack.includes(skill)),
  })),
];

function projectsFor(skill: string) {
  if (skill === "GitHub" || skill === "Git") return projects.filter(p => p.repository);
  return projects.filter(p => p.tech.includes(skill === "HTML5" ? "HTML" : skill));
}

function SkillsPage({ onOpen }: { onOpen: OpenProject }) {
  const [selected, setSelected] = useState("");
  const matches = projectsFor(selected);
  const active = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    active.current?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  return (
    <div className="toolbox-groups">
      {skillSections.map(group => (
        <div className="toolbox-group" key={group.title}>
          <h2>{group.title}</h2>
          <ul className="toolbox-skills">
            {group.skills.map(skill => {
              const count = projectsFor(skill).length;
              return (
                <li key={skill}>
                  <button type="button" aria-expanded={selected === skill} aria-label={skill}
                    onClick={() => setSelected(selected === skill ? "" : skill)}>
                    <ToolboxIcon name={skill} />{skill}
                    {count > 0 && <span aria-hidden="true">{count}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          {group.skills.includes(selected) && (
            <section className="skill-projects" aria-label={selected + " projects"}>
              <div ref={active} role="status">
                {matches.length
                  ? `${matches.length} ${matches.length === 1 ? "project" : "projects"} using ${selected}`
                  : `No published projects list ${selected} yet.`}
              </div>
              {matches.length ? (
                <div className="work-grid">
                  {matches.map(p => <ProjectCard key={p.slug} project={p} onOpen={onOpen} />)}
                </div>
              ) : <a className="text-link" href="#portfolio">Browse all projects</a>}
            </section>
          )}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>(getPage);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(projectFromUrl);
  const projectTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const previousPageRef = useRef(page);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [theme, setTheme] = useState(() => {
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  });
  const openProject: OpenProject = (project, trigger) => {
    projectTriggerRef.current = trigger;
    history.pushState({ projectOrigin: page }, "", "#portfolio/" + project.slug);
    setSelectedProject(project);
  };
  const closeProject = () => {
    if (history.state?.projectOrigin) {
      history.back();
    } else {
      history.replaceState(null, "", "#portfolio");
      setSelectedProject(null);
      mainRef.current?.focus({ preventScroll: true });
    }
  };

  useEffect(() => {
    const update = () => {
      if (location.hash === "#main") return;
      setResumeOpen(false);
      const project = projectFromUrl();
      const next = project && history.state?.projectOrigin || getPage();
      setSelectedProject(project);
      setPage(next);
      if (previousPageRef.current !== next) window.scrollTo(0, 0);
      else if (!project) projectTriggerRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("cv-console-theme", theme);
    } catch {
      /* Optional storage. */
    }
  }, [theme]);
  useEffect(() => {
    document.title = `${profile.name} — ${selectedProject?.title ?? (page === "home" ? "Developer portfolio" : pageLabels[page])}`;
    if (previousPageRef.current !== page) mainRef.current?.focus({ preventScroll: true });
    previousPageRef.current = page;
  }, [page, selectedProject]);
  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = window.setTimeout(() => setCopyState("idle"), 5000);
    return () => window.clearTimeout(timeout);
  }, [copyState]);
  return (
    <>
      <a className="skip-link" href="#main" onClick={(event) => {
        event.preventDefault();
        mainRef.current?.focus();
      }}>
        Skip to content
      </a>
      <div className="shell">
        <aside>
          <a className="identity" href="#home">
            <div className="portrait-wrap">
              <img className="portrait" src={profile.photo} alt={`Portrait of ${profile.name}`} />
              <span className="availability" role="img" aria-label={profile.status} title={profile.status} />
            </div>
            <div><strong>{profile.name}</strong><span>@{profile.handle}</span><LocalTime /></div>
          </a>
          <div className="social">
            {profile.socials.map(s => (
              <a href={s.url} key={s.label} aria-label={s.label} target="_blank" rel="noreferrer">
                <SocialIcon name={s.label} />
              </a>
            ))}
            <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}>
              <Icon name={theme === "light" ? "moon" : "sun"} />
            </button>
          </div>
          <nav aria-label="Sections">
            {pages.map(p => (
              <a key={p} href={`#${p}`} aria-current={page === p ? "page" : undefined}>
                <Icon name={p === "certificates" ? "certificate" : p} />
                {pageLabels[p]}
              </a>
            ))}
          </nav>
          <div className="resume-actions">
            <button type="button" aria-label="Preview résumé" title="Preview résumé" aria-haspopup="dialog"
              onClick={() => setResumeOpen(true)}>
              <Icon name="resume" /><span>Preview résumé</span>
            </button>
            <a href={resumeUrl} download aria-label="Download résumé" title="Download résumé">
              <Icon name="download" />
            </a>
          </div>
        </aside>
        <main ref={mainRef} id="main" aria-label={pageLabels[page]} tabIndex={-1}>
          {page === "home" ? (
            <>
              <header className="hero">
                <h1>I build <span>web apps.</span></h1>
                <a className="primary" href="#contact">Get in touch <Icon name="arrow" /></a>
                <p>I’m Josh. I build tools for local government and agriculture, and automate repetitive work.</p>
              </header>
              <a className="tools" href="#skills">
                <span className="label">Tools I work with</span>
                <span className="marks">
                  {["ChatGPT", "TypeScript", "Node.js", "Python", "PostgreSQL", "VS Code"].map(name => (
                    <span key={name}><ToolboxIcon name={name} />{name}</span>
                  ))}
                </span>
              </a>
              <section className="board" aria-label="Portfolio highlights">
                <FeaturedProjects
                  projects={featuredProjects}
                  intervalMs={home.rotationIntervalMs}
                  suspended={selectedProject !== null || resumeOpen}
                  renderImage={(project, onLoad, onError) => <ProjectImage project={project} loading="eager" onLoad={onLoad} onError={onError} />}
                  onOpen={openProject}
                />
                <a href="#about">
                  <b><i><Icon name="about" /></i>About me</b>
                  <span>Computer Science graduate based in the Philippines.</span>
                  <img className="art" src={desk} alt="" />
                </a>
                {liveSite && <button className="live-site" aria-haspopup="dialog" onClick={e => openProject(liveSite, e.currentTarget)}>
                  <b><i><Icon name="web" /></i>Live website</b>
                  <span>Municipality of Siniloan, Laguna</span>
                  <img className="site" src={`${import.meta.env.BASE_URL}${liveSite.image}`} alt={liveSite.imageAlt} />
                </button>}
                <a className="cert" href="#certificates">
                  <b><i><Icon name="certificate" /></i>Certificates</b>
                  <span>{profile.certificates.length} webinars on cloud, AI and development.</span>
                  <img className="medal" src={medal} alt="" />
                </a>
                <a className="skills" href="#skills">
                  <b><i><Icon name="skills" /></i>Skills</b>
                  <span className="skillRows">
                    {[["Web development", "React"], ["Automation", "Playwright"], ["AI & data", "pandas"],
                      ["Databases", "PostgreSQL"], ["Tools & design", "Figma"]].map(([label, icon]) => (
                      <span key={label}><ToolboxIcon name={icon} />{label}<Icon name="next" /></span>
                    ))}
                  </span>
                </a>
                <div className="more wide">
                  <b><i><Icon name="grid" /></i>More web projects</b>
                  <div id="list">
                    {home.moreProjects.map(({title, caption}) => {
                      const project = projects.find(p => p.title === title);
                      return project && (
                        <button key={title} className="row" aria-haspopup="dialog" onClick={e => openProject(project, e.currentTarget)}>
                          <ProjectIcon project={project} />
                          <span><strong>{title}</strong>{caption}</span>
                          <Icon name="arrow" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </>
          ) : (
              <section className={`inner-page${page === "portfolio" ? " projects-page" : ""}`} key={page}>
                <header className="page-heading">
                  <a className="back-link" href="#home" aria-label="Back to home" title="Back to home">
                    <Icon name="back" />
                  </a>
                  <div className="page-heading-copy">
                    <h1>{page === "about" ? "About me" : pageLabels[page]}</h1>
                    {page === "skills" && <p>Choose a skill to see related projects. The numbers show how many use it.</p>}
                    {page === "certificates" && <p>Certificates of participation from technical webinars.</p>}
                    {page === "portfolio" && <p>Web apps, AI tools, automation and desktop software.</p>}
                  </div>
                </header>
                {page === "about" && <AboutPage onOpen={openProject} onPreview={() => setResumeOpen(true)} />}
                {page === "skills" && <SkillsPage onOpen={openProject} />}
                {page === "certificates" && <CertificatesPage />}
                {page === "portfolio" && <ProjectsPage onOpen={openProject} />}
                {page === "contact" && (
                  <div className="contact-panel">
                    <p>
                      <strong className="contact-status">{profile.status}</strong>
                      Email me about projects or job opportunities.
                    </p>
                    <div className="contact-actions">
                      <a className="primary-button" href={`mailto:${profile.email}`}>
                        <Icon name="contact" />
                        {profile.email}
                      </a>
                      <button className="copy-email" type="button" onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(profile.email);
                          setCopyState("copied");
                        } catch {
                          setCopyState("failed");
                        }
                      }}><Icon name="copy" />Copy email</button>
                    </div>
                    <p className="contact-copy-status" role="status">{copyState === "copied" ? "Email address copied." : copyState === "failed" ? "Select and copy the email address above." : ""}</p>
                    <div className="contact-socials">
                      {profile.socials.map((s) => (
                        <a
                          href={s.url}
                          key={s.label}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <SocialIcon name={s.label} />
                          {s.label} <Icon name="arrow" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}
          </main>
      </div>
      {resumeOpen && (
        <DocumentViewer
          kind="résumé"
          title="Résumé"
          file={resumeFile}
          alt={profile.name + " — Web development and automation résumé"}
          onClose={() => setResumeOpen(false)}
        />
      )}
      <ProjectDialog
        key={selectedProject?.title ?? "closed"}
        project={selectedProject}
        onClose={closeProject}
      />
    </>
  );
}
