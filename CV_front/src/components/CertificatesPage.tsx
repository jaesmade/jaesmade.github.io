import { useEffect, useRef, useState } from "react";
import { profile, type Certificate } from "../data/portfolio";
import Icon from "./Icon";
import "./CertificatesPage.css";

const base = import.meta.env.BASE_URL;
const preview = (cert: Certificate, thumb = false) =>
  base + cert.file.replace(/\.pdf$/, thumb ? "-thumb.webp" : ".webp");

function CertificateViewer({ cert, onClose }: { cert: Certificate; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(100);
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const viewer = dialog.current!;
    const overflow = document.body.style.overflow;
    const syncFullscreen = () => setExpanded(document.fullscreenElement === panel.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    viewer.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      document.body.style.overflow = overflow;
      viewer.close();
    };
  }, []);

  async function toggleFullscreen() {
    if (document.fullscreenElement === panel.current) {
      await document.exitFullscreen();
    } else if (expanded) {
      setExpanded(false);
    } else {
      // Keep an edge-to-edge mode available on phones without the Fullscreen API.
      try {
        await panel.current!.requestFullscreen();
      } catch {
        setExpanded(true);
      }
    }
  }

  return (
    <dialog className={"certificate-viewer" + (expanded ? " expanded" : "")}
      ref={dialog} aria-labelledby="certificate-title"
      onClose={e => { if (!e.currentTarget.open) onClose(); }}
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div ref={panel} className="certificate-panel">
        <header>
          <h2 id="certificate-title">{cert.title}</h2>
          <button type="button" aria-label="Close certificate" onClick={() => dialog.current?.close()}>
            <Icon name="close" />
          </button>
        </header>
        <div className="certificate-tools">
          <button type="button" aria-label="Zoom out" disabled={zoom <= 100} onClick={() => setZoom(zoom - 25)}>-</button>
          <button type="button" aria-label="Reset zoom" onClick={() => setZoom(100)}>{zoom}%</button>
          <button type="button" aria-label="Zoom in" disabled={zoom >= 300} onClick={() => setZoom(zoom + 25)}>+</button>
          <button type="button" aria-label={expanded ? "Exit fullscreen" : "Enter fullscreen"} onClick={toggleFullscreen}>
            <Icon name={expanded ? "collapse" : "expand"} />
          </button>
          <a href={base + cert.file} target="_blank" rel="noreferrer">Open PDF <Icon name="arrow" /></a>
          <a href={base + cert.file} download>Download <Icon name="download" /></a>
        </div>
        <div className="certificate-canvas" role="region" aria-label="Certificate preview" tabIndex={0}>
          {failed ? <p role="status">Preview unavailable. Open the PDF to view the certificate.</p> :
            <img src={preview(cert)} alt={cert.title + " participation certificate for " + profile.name}
              style={{ width: zoom + "%", maxWidth: zoom * 1.414 + "cqh" }} onError={() => setFailed(true)} />}
        </div>
      </div>
    </dialog>
  );
}

export default function CertificatesPage() {
  const [selected, setSelected] = useState<Certificate | null>(null);
  return (
    <>
      <ul className="certificate-grid">
        {profile.certificates.map(cert => (
          <li key={cert.id}>
            <button type="button" aria-label={"View certificate: " + cert.title}
              aria-haspopup="dialog" onClick={() => setSelected(cert)}>
              <img loading="lazy" src={preview(cert, true)} alt="" width="640" height="453" />
              <span className="certificate-caption">
                <small>{cert.issuer} &middot; {cert.issued}</small>
                <strong>{cert.title}</strong>
                <Icon name="expand" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {selected && <CertificateViewer cert={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
