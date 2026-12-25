import { useEffect, useRef, useState } from "react";
import { previewImage } from "../data/documents";
import Icon from "./Icon";
import "./DocumentViewer.css";

const base = import.meta.env.BASE_URL;

type DocumentViewerProps = {
  kind: "certificate" | "résumé";
  title: string;
  file: string;
  alt: string;
  onClose: () => void;
};

export default function DocumentViewer({ kind, title, file, alt, onClose }: DocumentViewerProps) {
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
    <dialog className={"document-viewer" + (expanded ? " expanded" : "")}
      data-kind={kind} ref={dialog} aria-labelledby="document-title"
      onClose={e => { if (!e.currentTarget.open) onClose(); }}
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div ref={panel} className="document-panel">
        <header>
          <h2 id="document-title">{title}</h2>
          <button type="button" aria-label={"Close " + kind} onClick={() => dialog.current?.close()}>
            <Icon name="close" />
          </button>
        </header>
        <div className="document-tools">
          <button type="button" aria-label="Zoom out" disabled={zoom <= 100} onClick={() => setZoom(zoom - 25)}>-</button>
          <button type="button" aria-label="Reset zoom" onClick={() => setZoom(100)}>{zoom}%</button>
          <button type="button" aria-label="Zoom in" disabled={zoom >= 300} onClick={() => setZoom(zoom + 25)}>+</button>
          <button type="button" aria-label={expanded ? "Exit fullscreen" : "Enter fullscreen"} onClick={toggleFullscreen}>
            <Icon name={expanded ? "collapse" : "expand"} />
          </button>
          <a href={base + file} target="_blank" rel="noreferrer">Open PDF <Icon name="arrow" /></a>
          <a href={base + file} download>Download <Icon name="download" /></a>
        </div>
        <div className="document-canvas" role="region" aria-label={kind + " preview"} tabIndex={0}>
          {failed ? <p role="status">Preview unavailable. Open the PDF to view the {kind}.</p> :
            <img src={previewImage(file)} alt={alt}
              style={{ width: zoom + "%", maxWidth: kind === "certificate" ? zoom * 1.414 + "cqh" : "none" }} onError={() => setFailed(true)} />}
        </div>
      </div>
    </dialog>
  );
}
