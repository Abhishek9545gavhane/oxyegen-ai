import approachStudio from '../assets/approach-studio.jpg';
import { APPROACH_STEPS, PRINCIPLES } from '../data/siteContent';

export function Approach() {
  return (
    <section id="approach" className="section section-bordered" aria-labelledby="approach-heading">
      <div className="container">
        <div className="section-header reveal">
          <p className="eyebrow">Approach</p>
          <h2 id="approach-heading" className="section-title">
            Quiet rigor over hype cycles.
          </h2>
          <p className="section-lead">
            AI software earns trust the same way every resilient system does:
            clear boundaries, honest measurements, and maintainable code.
          </p>
        </div>

        <div className="approach-grid">
          <figure className="editorial-frame reveal" style={{ margin: 0 }}>
            <img
              src={approachStudio}
              alt="Layered matte charcoal aluminum fins and frosted glass plates in cool diffused light"
            />
            <figcaption className="editorial-frame__caption">
              <span>PRECISION ARCHITECTURE</span>
              <span>EVAL-DRIVEN DELIVERY</span>
            </figcaption>
          </figure>

          <div className="approach-steps reveal">
            {APPROACH_STEPS.map((step) => (
              <div key={step.index} className="approach-step">
                <span className="mono-index" style={{ paddingTop: '5px' }}>
                  {step.index}
                </span>
                <div>
                  <h3 className="approach-step__title">{step.title}</h3>
                  <p className="approach-step__desc">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="principles-strip reveal">
          {PRINCIPLES.map((item) => (
            <div key={item.metric}>
              <span className="mono-index">{item.metric}</span>
              <h3 className="principle-item__label">{item.label}</h3>
              <p className="principle-item__detail">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
