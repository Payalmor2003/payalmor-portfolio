import { ArrowRight, Download, MessageSquare, Send } from 'lucide-react';
import { motion } from 'framer-motion';
import { profile } from '../data/profile';
import { useRoleCycler } from '../hooks/useRoleCycler';
import { Button } from '../components/Button';
import { HeroVisual } from '../components/HeroVisual';

interface HeroProps {
  onOpenChat: () => void;
}

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function Hero({ onOpenChat }: HeroProps) {
  const role = useRoleCycler(profile.hero.roles);

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden pt-28 pb-16"
      aria-label="Introduction"
    >
      <div className="absolute inset-0 bg-grid" aria-hidden="true" />
      <div className="section-pad relative grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div>
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-slate-300 shadow-glow-cyan"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent-cyan" aria-hidden="true" />
            {profile.currentRole.title} · {profile.currentRole.company}
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-6 text-4xl font-bold leading-[1.1] text-white sm:text-5xl lg:text-6xl"
          >
            {profile.hero.heading}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 max-w-xl text-lg text-slate-400"
          >
            {profile.hero.intro}
          </motion.p>

          <div className="mt-5 flex h-7 items-center text-base font-medium text-accent-cyan">
            <span>{role}</span>
            <span className="ml-0.5 inline-block h-5 w-[2px] animate-blink bg-accent-cyan" aria-hidden="true" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-9 flex flex-wrap gap-3"
          >
            <Button onClick={() => scrollToSection('projects')} icon={<ArrowRight size={16} />}>
              Explore My Work
            </Button>
            <Button
              variant="secondary"
              onClick={() => scrollToSection('contact')}
              icon={<Send size={16} />}
            >
              Let's Connect
            </Button>
            <Button variant="secondary" icon={<MessageSquare size={16} />} onClick={onOpenChat}>
              Ask My AI
            </Button>
            <a
              href="/resume.pdf"
              download
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-slate-300 hover:text-accent-cyan transition-colors"
            >
              <Download size={16} />
              Download Resume
            </a>
          </motion.div>
        </div>

        <div aria-hidden="true" className="relative">
          <div className="absolute inset-0 -z-10 rounded-full bg-gradient-to-br from-accent-blue/25 via-accent-purple/20 to-transparent blur-[90px]" />
          <HeroVisual />
        </div>
      </div>
    </section>
  );
}

export default Hero;
