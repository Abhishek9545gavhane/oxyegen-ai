import { useState } from 'react';
import { Plus } from 'lucide-react';
import { SERVICES } from '../data/siteContent';

export function Services() {
  const [openId, setOpenId] = useState(SERVICES[0].id);

  const toggleService = (id) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section id="services" className="section section-bordered" aria-labelledby="services-heading">
      <div className="container services-layout">
        <div className="services-sticky reveal">
          <p className="eyebrow">Services</p>
          <h2 id="services-heading" className="section-title">
            Focused systems, engineered end to end.
          </h2>
          <p className="section-lead">
            Every engagement targets a concrete operational bottleneck—never a
            research prototype disconnected from your software stack.
          </p>
        </div>

        <div className="services-list reveal">
          {SERVICES.map((service) => {
            const isOpen = openId === service.id;
            const panelId = `service-panel-${service.id}`;
            const triggerId = `service-trigger-${service.id}`;

            return (
              <article
                key={service.id}
                className={`service-row ${isOpen ? 'is-open' : ''}`}
              >
                <button
                  type="button"
                  id={triggerId}
                  className="service-row__trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleService(service.id)}
                >
                  <span className="service-row__index">{service.index}</span>
                  <span>
                    <span className="service-row__title" role="heading" aria-level="3">
                      {service.title}
                    </span>
                    <span className="service-row__summary">{service.summary}</span>
                  </span>
                  <span className="service-row__icon" aria-hidden="true">
                    <Plus size={20} strokeWidth={1.6} />
                  </span>
                </button>

                <div
                  id={panelId}
                  className="service-row__panel"
                  role="region"
                  aria-labelledby={triggerId}
                >
                  <div className="service-row__panel-inner">
                    <div className="service-row__details">
                      <ul className="deliverables-list">
                        {service.deliverables.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                      <p className="service-row__outcome">{service.outcome}</p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
