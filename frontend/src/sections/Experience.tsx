import { useState } from 'react';
import { ChevronDown, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Reveal } from '../animations/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { TechChip } from '../components/TechChip';
import { experience } from '../data/experience';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export function Experience() {
  const [expandedId, setExpandedId] = useState<string | null>(experience[0]?.id ?? null);
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <section id="experience" className="relative py-24" aria-label="Professional experience">
      <div className="section-pad">
        <SectionHeading
          eyebrow="Experience"
          title="Where I've built"
          description="A timeline of production systems, internships, and the AI they put into the world."
        />

        <ol className="relative mx-auto mt-14 max-w-3xl border-l border-white/10 pl-8">
          {experience.map((entry, index) => {
            const isOpen = expandedId === entry.id;
            return (
              <Reveal as="li" key={entry.id} className="relative mb-10 last:mb-0" delay={index * 0.08}>
                <span
                  className="absolute -left-[2.35rem] top-1.5 h-3 w-3 rounded-full bg-gradient-to-br from-accent-blue to-accent-purple shadow-glow"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : entry.id)}
                  aria-expanded={isOpen}
                  className="focus-ring glass-panel w-full p-5 text-left transition-colors hover:border-accent-cyan/40 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{entry.role}</h3>
                      <p className="mt-1 text-sm text-accent-cyan">{entry.company}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right text-xs text-slate-400">
                        <p>{entry.period}</p>
                        <p className="mt-1 flex items-center justify-end gap-1">
                          <MapPin size={12} /> {entry.location}
                        </p>
                      </div>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-slate-300">
                          {entry.highlights.map((highlight) => (
                            <li key={highlight}>{highlight}</li>
                          ))}
                        </ul>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {entry.tech.map((tech) => (
                            <TechChip key={tech} label={tech} />
                          ))}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </button>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export default Experience;
