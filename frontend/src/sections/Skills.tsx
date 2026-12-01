import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { Reveal } from '../animations/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { skillCategories } from '../data/skills';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export function Skills() {
  const [openId, setOpenId] = useState<string | null>(skillCategories[0]?.id ?? null);
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <section id="skills" className="relative py-24" aria-label="Skills">
      <div className="section-pad">
        <SectionHeading
          eyebrow="Skills"
          title="Toolkit & capabilities"
          description="Grouped by how I actually use them in production — not proficiency bars, just real tools."
        />

        <div className="mx-auto mt-14 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2">
          {skillCategories.map((category, index) => {
            const isOpen = openId === category.id;
            return (
              <Reveal key={category.id} delay={index * 0.05} className="h-fit">
                <div className="glass-panel overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : category.id)}
                    aria-expanded={isOpen}
                    className="focus-ring flex w-full items-center justify-between gap-3 p-5 text-left"
                  >
                    <span className="text-sm font-semibold text-white">{category.title}</span>
                    <ChevronDown
                      size={16}
                      className={`shrink-0 text-accent-cyan transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="flex flex-wrap gap-2 px-5 pb-5">
                          {category.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300 transition-colors hover:border-accent-cyan/40 hover:text-accent-cyan"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Skills;
