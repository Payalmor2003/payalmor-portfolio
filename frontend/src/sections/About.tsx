import { Reveal } from '../animations/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { profile } from '../data/profile';

export function About() {
  return (
    <section id="about" className="relative py-24" aria-label="About Payal Mor">
      <div className="section-pad">
        <SectionHeading eyebrow="About" title="My Engineering Journey" />

        <Reveal className="glass-panel mx-auto mt-12 max-w-3xl p-8 sm:p-10" delay={0.1}>
          <div className="space-y-5 text-base leading-relaxed text-slate-300 sm:text-lg">
            {profile.aboutParagraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-6 border-t border-white/10 pt-6 text-lg font-semibold text-gradient">
            {profile.positioningLine}
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export default About;
