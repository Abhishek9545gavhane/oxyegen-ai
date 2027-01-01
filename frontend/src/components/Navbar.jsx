import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { BRAND } from '../data/siteContent';
import { OxyegenMark } from './OxyegenMark';

const NAV_ITEMS = [
  { id: 'services', label: 'Services' },
  { id: 'approach', label: 'Approach' },
  { id: 'careers', label: 'Careers' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({ activeSection }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const closeMenu = () => setMobileOpen(false);

  return (
    <>
      <header className={`navbar ${scrolled || mobileOpen ? 'navbar--scrolled' : ''}`}>
        <div className="container navbar__inner">
          <a href="#top" className="brand-link" id="nav-brand" onClick={closeMenu}>
            <OxyegenMark size={24} />
            <span>{BRAND.name}</span>
          </a>

          <nav aria-label="Primary navigation">
            <ul className="nav-links">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    id={`nav-link-${item.id}`}
                    className={activeSection === item.id ? 'is-active' : ''}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-actions">
            <a href="#careers" id="nav-apply-cta" className="btn btn-primary btn-compact">
              Apply now
              <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
            </a>
          </div>

          <button
            type="button"
            id="nav-mobile-toggle"
            className="menu-toggle"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <div
        id="mobile-navigation-drawer"
        className={`mobile-drawer ${mobileOpen ? 'is-open' : ''}`}
        aria-hidden={!mobileOpen}
      >
        <ul className="mobile-drawer__list">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`} id={`mobile-nav-${item.id}`} onClick={closeMenu}>
                <span>{item.label}</span>
                <ArrowUpRight size={20} strokeWidth={1.6} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>

        <div style={{ paddingBottom: '24px' }}>
          <a
            href="#careers"
            id="mobile-apply-cta"
            className="btn btn-primary"
            style={{ width: '100%' }}
            onClick={closeMenu}
          >
            Open application
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </>
  );
}
