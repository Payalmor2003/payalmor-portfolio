import { SectionHeading } from '../components/SectionHeading';
import { AiTerminal } from '../components/AiTerminal';

export function Terminal() {
  return (
    <section id="terminal" className="relative py-24" aria-label="Interactive AI terminal">
      <div className="section-pad">
        <SectionHeading
          eyebrow="Try it"
          title="AI Terminal"
          description="Type a command to jump straight to a section — try 'help' to see what's available."
        />
        <div className="mt-12">
          <AiTerminal />
        </div>
      </div>
    </section>
  );
}

export default Terminal;
