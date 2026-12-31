import { useEffect, useRef, useState } from 'react';
import { FiMenu, FiX } from 'react-icons/fi';
import menuData from '../data/menu.json';
import ThemeToggle from '../components/ThemeToggle';
import { useScrollSpy } from '../hooks/useScrollSpy';
import { scrollToSection, setAddress } from '../utils/scrollToSection';
import { assetUrl } from '../utils/assetUrl';

const sections = menuData.map((item) => ({ id: item.link, label: item.title }));
const sectionOrder = sections.map((section) => section.id);

/**
 * The site header: name on the left, section links and the theme control on
 * the right. It sticks to the top of the viewport and gains a hairline and a
 * frosted ground once the page has scrolled beneath it.
 *
 * On a phone the links fold into a panel behind a "Menu" button (see "Small
 * screens" in styles.css). It is a disclosure, not a dialog: the links are the
 * same ones in the same place in the tab order, shown or hidden.
 */
const NavBar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const activeId = useScrollSpy(sectionOrder);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Escape, a tap elsewhere, or tabbing out of the header closes the menu.
  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    const closeIfOutside = (event: Event) => {
      if (!headerRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', closeIfOutside);
    document.addEventListener('focusin', closeIfOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', closeIfOutside);
      document.removeEventListener('focusin', closeIfOutside);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      className={`site-header${scrolled ? ' scrolled' : ''}${menuOpen ? ' menu-open' : ''}`}
    >
      <div className="site-header-inner">
        <a
          className="brand"
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            setMenuOpen(false);
            setAddress('');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          {/* Decorative: the name beside it is the link's text. */}
          <img src={assetUrl('/images/links/photo.jpeg')} alt="" width={32} height={32} />
          <span>Adrian Eyre</span>
        </a>
        {/* Named, because a screen-reader user picking from a landmark list needs to tell navigations apart. */}
        <nav className="nav" aria-label="Sections">
          <button
            ref={menuButtonRef}
            type="button"
            className="menu-button"
            aria-expanded={menuOpen}
            aria-controls="nav-links"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
            Menu
          </button>
          <ul className="nav-links" id="nav-links">
            {sections.map((section) => {
              const isActive = section.id === activeId;
              return (
                <li key={section.id}>
                  {/*
                    Real anchors: these navigate within the document, so they
                    announce as links and still work without scripting.
                    `aria-current="location"` marks the section in view.
                  */}
                  <a
                    href={`#${section.id}`}
                    className={isActive ? 'active' : undefined}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      setMenuOpen(false);
                      scrollToSection(section.id);
                    }}
                  >
                    {section.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
};

export default NavBar;
