import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sparkles } from 'lucide-react';
import { navSections } from '../data/navigation';
import { useActiveSection } from '../hooks/useActiveSection';
import { profile } from '../data/profile';

const sectionIds = navSections.map((section) => section.id);

interface NavbarProps {
  onOpenChat: () => void;
}

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function Navbar({ onOpenChat }: NavbarProps) {
  const activeId = useActiveSection(sectionIds);
  const [isMobileOpen, setMobileOpen] = useState(false);

  const handleNavigate = (id: string) => {
    scrollToSection(id);
    setMobileOpen(false);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <nav
        aria-label="Primary"
        className="section-pad flex items-center justify-between py-3"
      >
        <div className="glass-panel flex w-full items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <button
            onClick={() => handleNavigate('home')}
            className="focus-ring rounded-md text-sm font-display font-bold text-white"
            aria-label="Go to home section"
          >
            {profile.name.split(' ')[0]}
            <span className="text-gradient">.ai</span>
          </button>

          <ul className="hidden items-center gap-1 lg:flex">
            {navSections.map((section) => (
              <li key={section.id}>
                <button
                  onClick={() => handleNavigate(section.id)}
                  className={`focus-ring rounded-full px-3 py-1.5 text-sm transition-colors ${
                    activeId === section.id
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  aria-current={activeId === section.id ? 'true' : undefined}
                >
                  {section.label}
                </button>
              </li>
            ))}
          </ul>

          <button
            className="focus-ring rounded-md p-2 text-slate-300 lg:hidden"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={isMobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileOpen}
          >
            {isMobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isMobileOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="section-pad lg:hidden"
          >
            <div className="glass-panel mt-2 flex flex-col gap-1 p-3">
              {navSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => handleNavigate(section.id)}
                  className={`focus-ring rounded-lg px-3 py-2 text-left text-sm ${
                    activeId === section.id
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {section.label}
                </button>
              ))}
              <button
                onClick={() => {
                  onOpenChat();
                  setMobileOpen(false);
                }}
                className="focus-ring mt-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-accent-blue to-accent-purple px-3.5 py-2 text-sm font-medium text-white"
              >
                <Sparkles size={15} aria-hidden="true" />
                Ask My AI
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

export default Navbar;
