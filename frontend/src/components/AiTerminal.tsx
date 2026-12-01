import { useEffect, useRef, useState, type FormEvent } from 'react';
import { TerminalSquare } from 'lucide-react';

interface TerminalLine {
  id: number;
  type: 'input' | 'output';
  text: string;
}

const SECTION_MAP: Record<string, string> = {
  about: 'about',
  skills: 'skills',
  projects: 'projects',
  experience: 'experience',
  education: 'education',
  contact: 'contact',
};

const HELP_TEXT = [
  'Available commands:',
  '  help        show this help message',
  '  about       jump to the About section',
  '  skills      jump to the Skills section',
  '  projects    jump to the Projects section',
  '  experience  jump to the Experience section',
  '  education   jump to the Education section',
  '  contact     jump to the Contact section',
  '  clear       clear the terminal',
].join('\n');

let lineId = 0;
const nextId = () => {
  lineId += 1;
  return lineId;
};

export function AiTerminal() {
  const [lines, setLines] = useState<TerminalLine[]>([
    { id: nextId(), type: 'output', text: "Welcome to Payal's portfolio terminal. Type 'help' to get started." },
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  const runCommand = (rawCommand: string) => {
    const command = rawCommand.trim().toLowerCase();
    if (!command) return;

    setLines((prev) => [...prev, { id: nextId(), type: 'input', text: command }]);

    if (command === 'clear') {
      setLines([]);
      return;
    }

    if (command === 'help') {
      setLines((prev) => [...prev, { id: nextId(), type: 'output', text: HELP_TEXT }]);
      return;
    }

    const sectionId = SECTION_MAP[command];
    if (sectionId) {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setLines((prev) => [
        ...prev,
        { id: nextId(), type: 'output', text: `Navigating to "${sectionId}" section…` },
      ]);
      return;
    }

    setLines((prev) => [
      ...prev,
      { id: nextId(), type: 'output', text: `Command not found: ${command}. Type 'help' for a list of commands.` },
    ]);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    runCommand(input);
    setInput('');
  };

  return (
    <div className="glass-panel mx-auto max-w-2xl overflow-hidden font-mono">
      <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
        <TerminalSquare size={15} className="text-accent-cyan" aria-hidden="true" />
        <span className="text-xs text-slate-400">payal@ai-portfolio:~</span>
        <div className="ml-auto flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-500/70" />
        </div>
      </div>

      <div
        ref={scrollRef}
        className="h-64 overflow-y-auto px-4 py-4 text-xs leading-relaxed sm:text-sm"
        role="log"
        aria-live="polite"
      >
        {lines.map((line) => (
          <pre
            key={line.id}
            className={`whitespace-pre-wrap ${line.type === 'input' ? 'text-white' : 'text-slate-400'}`}
          >
            {line.type === 'input' ? `$ ${line.text}` : line.text}
          </pre>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-white/10 px-4 py-3">
        <span className="text-accent-cyan">$</span>
        <label htmlFor="ai-terminal-input" className="sr-only">
          Terminal command input
        </label>
        <input
          id="ai-terminal-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="type 'help'…"
          autoComplete="off"
          spellCheck={false}
          className="focus-ring flex-1 bg-transparent text-xs text-white outline-none placeholder:text-slate-600 sm:text-sm"
        />
        <span className="h-4 w-[2px] animate-blink bg-accent-cyan" aria-hidden="true" />
      </form>
    </div>
  );
}

export default AiTerminal;
