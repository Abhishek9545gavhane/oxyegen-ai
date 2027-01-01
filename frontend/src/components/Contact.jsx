import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { BRAND } from '../data/siteContent';

export function Contact() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = BRAND.email;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <section id="contact" className="section section-bordered" aria-labelledby="contact-heading">
      <div className="container contact-layout reveal">
        <div>
          <p className="eyebrow">Contact</p>
          <h2 id="contact-heading" className="section-title">
            Let&rsquo;s build something durable.
          </h2>
          <p className="section-lead">
            Reach out directly with a brief outline of your problem, timeline,
            or partnership idea.
          </p>

          <a
            href={`mailto:${BRAND.email}`}
            id="contact-email-link"
            className="contact-email"
          >
            {BRAND.email}
          </a>

          <div className="contact-actions">
            <a
              href={`mailto:${BRAND.email}?subject=Project%20Inquiry%20%E2%80%94%20Oxyegen%20AI`}
              id="contact-mailto-btn"
              className="btn btn-primary"
            >
              Send an email
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <button
              type="button"
              id="contact-copy-email-btn"
              className="btn btn-secondary"
              onClick={handleCopyEmail}
            >
              {copied ? (
                <>
                  <Check size={15} aria-hidden="true" />
                  Email copied
                </>
              ) : (
                <>
                  <Copy size={15} aria-hidden="true" />
                  Copy address
                </>
              )}
            </button>
          </div>
        </div>

        <div className="contact-details">
          <div className="contact-detail-row">
            <span>Direct Email</span>
            <span>{BRAND.email}</span>
          </div>
          <div className="contact-detail-row">
            <span>Response Window</span>
            <span>Within 1–2 business days</span>
          </div>
          <div className="contact-detail-row">
            <span>Engagements</span>
            <span>Architecture, Applied AI, Advisory</span>
          </div>
          <div className="contact-detail-row">
            <span>Hiring</span>
            <span>
              <a href="#careers" style={{ color: 'var(--accent)' }}>
                Open applications accepted
              </a>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
