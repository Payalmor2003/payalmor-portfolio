import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Info } from 'lucide-react';
import { Reveal } from '../animations/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { miniGptConcepts, miniGptDisclaimer, miniGptSteps } from '../data/miniGpt';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export function AiLab() {
  const [activeStep, setActiveStep] = useState(0);
  const prefersReducedMotion = usePrefersReducedMotion();
  const step = miniGptSteps[activeStep];

  return (
    <section id="ai-lab" className="relative py-24" aria-label="Inside my AI lab">
      <div className="section-pad">
        <SectionHeading
          eyebrow="Inside My AI Lab"
          title="Decoder-only Mini-GPT, step by step"
          description="A conceptual walkthrough of how a decoder-only transformer turns text into a prediction."
        />

        <Reveal className="mx-auto mt-6 flex max-w-xl items-center justify-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/5 px-4 py-2 text-center text-xs text-amber-300">
          <Info size={14} className="shrink-0" aria-hidden="true" />
          {miniGptDisclaimer}
        </Reveal>

        <div className="mx-auto mt-12 max-w-4xl">
          <ol className="flex flex-wrap items-center justify-center gap-2">
            {miniGptSteps.map((s, index) => (
              <li key={s.id} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(index)}
                  aria-current={activeStep === index ? 'step' : undefined}
                  className={`focus-ring rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    activeStep === index
                      ? 'border-accent-cyan/60 bg-accent-cyan/10 text-accent-cyan'
                      : 'border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {index + 1}. {s.title}
                </button>
                {index < miniGptSteps.length - 1 ? (
                  <ArrowRight size={14} className="text-slate-600" aria-hidden="true" />
                ) : null}
              </li>
            ))}
          </ol>

          <motion.div
            key={step.id}
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="glass-panel mt-8 p-7 text-center sm:p-9"
          >
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-accent-cyan">
              Step {activeStep + 1} of {miniGptSteps.length}
            </span>
            <h3 className="mt-3 text-2xl font-semibold text-white">{step.title}</h3>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-400">
              {step.description}
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {miniGptConcepts.map((concept, index) => (
              <Reveal key={concept.id} delay={index * 0.08} className="glass-panel p-5">
                <h4 className="text-sm font-semibold text-accent-violet">{concept.title}</h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{concept.explanation}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AiLab;
