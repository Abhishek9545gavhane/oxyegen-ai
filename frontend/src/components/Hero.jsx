import { ArrowDownRight, ArrowRight } from 'lucide-react';
import heroAtmosphere from '../assets/hero-atmosphere.jpg';
import { HERO_DISCIPLINES } from '../data/siteContent';

export function Hero() {
  return (
    <section id="top" className="hero" aria-label="Introduction">
      <div className="hero__media" aria-hidden="true">
        <img
          src={heroAtmosphere}
          alt=""
          className="hero__image"
          fetchPriority="high"
        />
        <div className="hero__scrim" />
      </div>

      <div className="container hero__content">
        <p className="eyebrow">Oxyegen AI</p>
        <h1 className="display-title">
          Applied intelligence built to hold up in production.
        </h1>
        <p className="hero__copy">
          We partner with product and engineering teams to architect, evaluate,
          and deploy calm, reliable AI systems—from retrieval pipelines to
          tool-using workflows.
        </p>
        <div className="hero__actions">
          <a href="#contact" id="hero-contact-cta" className="btn btn-primary">
            Start a conversation
            <ArrowRight size={16} aria-hidden="true" />
          </a>
          <a href="#services" id="hero-services-cta" className="btn btn-secondary">
            Explore services
            <ArrowDownRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="hero__rail">
        <div className="container">
          <div className="hero__rail-grid">
            {HERO_DISCIPLINES.map((item) => (
              <div key={item.label} className="hero__rail-item">
                <span className="mono-index">{item.label}</span>
                <span className="hero__rail-text">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
