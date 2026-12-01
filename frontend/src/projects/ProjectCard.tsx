import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Code2, ExternalLink } from 'lucide-react';
import { TechChip } from '../components/TechChip';
import type { Project } from '../data/projects';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface ProjectCardProps {
  project: Project;
  index: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <motion.article
      initial={prefersReducedMotion ? undefined : { opacity: 0, y: 24 }}
      whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : (index % 3) * 0.08 }}
      className="glass-panel flex flex-col p-6 sm:p-7"
    >
      <header>
        <h3 className="text-xl font-semibold text-white">{project.name}</h3>
        <p className="mt-1.5 text-sm text-accent-cyan">{project.tagline}</p>
      </header>

      <p className="mt-4 text-sm leading-relaxed text-slate-300">{project.overview}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {project.tech.map((tech) => (
          <TechChip key={tech} label={tech} />
        ))}
      </div>

      {project.note ? (
        <p className="mt-4 rounded-lg border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-xs text-amber-300">
          {project.note}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:border-accent-cyan/50 hover:text-accent-cyan"
        >
          {isOpen ? 'Hide architecture & details' : 'View architecture & details'}
          <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>

        {project.github ? (
          <a
            href={project.github}
            target="_blank"
            rel="noreferrer noopener"
            className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:border-accent-cyan/50 hover:text-accent-cyan"
          >
            <Code2 size={14} aria-hidden="true" />
            Source
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        ) : null}
      </div>

      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-6 space-y-6 border-t border-white/10 pt-6">
              <div>
                <h4 className="text-sm font-semibold text-white">Problem Statement</h4>
                <p className="mt-1.5 text-sm text-slate-400">{project.problem}</p>
              </div>

              <div>
                <h4 className="mb-3 text-sm font-semibold text-white">Architecture Flow</h4>
                <ol className="flex flex-wrap items-stretch gap-2">
                  {project.architecture.map((step, stepIndex) => (
                    <li key={step.title} className="flex items-center gap-2">
                      <motion.div
                        initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                        whileInView={prefersReducedMotion ? undefined : { opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.3, delay: stepIndex * 0.05 }}
                        className="w-40 rounded-xl border border-white/10 bg-white/[0.03] p-3"
                      >
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-accent-cyan">
                          Step {stepIndex + 1}
                        </span>
                        <p className="mt-1 text-xs font-semibold text-white">{step.title}</p>
                        <p className="mt-1 text-[11px] leading-snug text-slate-400">{step.description}</p>
                      </motion.div>
                      {stepIndex < project.architecture.length - 1 ? (
                        <span className="text-accent-violet" aria-hidden="true">
                          →
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-white">Implementation Details</h4>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-slate-400">
                  {project.implementation.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-white">My Contribution</h4>
                <p className="mt-1.5 text-sm text-slate-400">{project.contribution}</p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-white">Verified Results</h4>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-slate-400">
                  {project.results.map((result) => (
                    <li key={result}>{result}</li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.article>
  );
}

export default ProjectCard;
