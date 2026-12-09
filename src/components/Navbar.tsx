import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { cvData } from '../data/cv';
import { scrollToSection, siteNavLinks } from '../utils/navigation';

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4">
        <a
          href="#home"
          onClick={(e) => scrollToSection(e, 'home', () => setMenuOpen(false))}
          className="inline-flex min-h-[44px] items-center font-mono text-sm font-medium tracking-tight text-text transition-colors hover:text-accent"
        >
          <span className="text-accent">&gt;</span>&nbsp;{cvData.name}
        </a>

        {/* Desktop & tablet navigation */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-5 md:flex lg:gap-7"
        >
          {siteNavLinks.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => scrollToSection(e, link.id)}
              className="text-sm text-muted transition-colors hover:text-accent"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Mobile menu button (at least 44px touch target) */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-accent hover:text-accent md:hidden"
        >
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-border bg-surface px-4 py-3 sm:px-6 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {siteNavLinks.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  onClick={(e) =>
                    scrollToSection(e, link.id, () => setMenuOpen(false))
                  }
                  className="flex min-h-[44px] items-center text-sm text-muted transition-colors hover:text-accent"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
