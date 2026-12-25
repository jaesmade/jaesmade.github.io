import { useState } from "react";
import { profile, type Certificate } from "../data/portfolio";
import { previewImage } from "../data/documents";
import DocumentViewer from "./DocumentViewer";
import Icon from "./Icon";
import "./CertificatesPage.css";

export default function CertificatesPage() {
  const [selected, setSelected] = useState<Certificate | null>(null);
  return (
    <>
      <ul className="certificate-grid">
        {profile.certificates.map(cert => (
          <li key={cert.id}>
            <button type="button" aria-label={"View certificate: " + cert.title}
              aria-haspopup="dialog" onClick={() => setSelected(cert)}>
              <img loading="lazy" src={previewImage(cert.file, true)} alt="" width="640" height="453" />
              <span className="certificate-caption">
                <small>{cert.issuer} &middot; {cert.issued}</small>
                <strong>{cert.title}</strong>
                <Icon name="expand" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {selected && (
        <DocumentViewer
          kind="certificate"
          title={selected.title}
          file={selected.file}
          alt={selected.title + " participation certificate for " + profile.name}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
