import { Reveal } from '../animations/Reveal';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
}

export function SectionHeading({ eyebrow, title, description }: SectionHeadingProps) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <span className="text-xs font-semibold uppercase tracking-[0.3em] text-accent-cyan">
        {eyebrow}
      </span>
      <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{title}</h2>
      {description ? <p className="mt-4 text-base text-slate-400">{description}</p> : null}
    </Reveal>
  );
}

export default SectionHeading;
