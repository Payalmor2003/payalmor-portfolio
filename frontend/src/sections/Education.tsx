import { GraduationCap, Languages } from 'lucide-react';
import { Reveal } from '../animations/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { education, languages } from '../data/education';

export function Education() {
  return (
    <section id="education" className="relative py-24" aria-label="Education">
      <div className="section-pad">
        <SectionHeading eyebrow="Education" title="Academic foundation" />

        <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-5">
          {education.map((entry, index) => (
            <Reveal key={entry.id} delay={index * 0.08} className="glass-panel p-6 sm:p-7">
              <div className="flex items-start gap-4">
                <span className="mt-0.5 rounded-xl bg-white/5 p-2.5 text-accent-cyan">
                  <GraduationCap size={20} aria-hidden="true" />
                </span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-white">{entry.degree}</h3>
                    <span className="text-xs text-slate-400">{entry.period}</span>
                  </div>
                  <p className="mt-1 text-sm text-accent-cyan">{entry.institution}</p>
                  <p className="mt-2 text-sm text-slate-400">
                    {entry.status} · {entry.score}
                  </p>
                  {entry.coursework ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {entry.coursework.map((course) => (
                        <span
                          key={course}
                          className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-400"
                        >
                          {course}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </Reveal>
          ))}

          <Reveal delay={0.16} className="glass-panel flex items-center gap-4 p-6">
            <span className="rounded-xl bg-white/5 p-2.5 text-accent-violet">
              <Languages size={20} aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-white">Languages</h3>
              <p className="mt-1 text-sm text-slate-400">{languages.join(' · ')}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default Education;
