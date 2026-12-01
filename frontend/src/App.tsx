import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { Experience } from './sections/Experience';
import { Projects } from './sections/Projects';
import { Skills } from './sections/Skills';
import { AiLab } from './sections/AiLab';
import { Terminal } from './sections/Terminal';
import { Education } from './sections/Education';
import { Contact } from './sections/Contact';
import { ChatWidget } from './chatbot/ChatWidget';

function App() {
  const [isChatOpen, setChatOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-ink-950">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 left-[-10%] h-[520px] w-[520px] rounded-full bg-accent-blue/20 blur-[160px]" />
        <div className="absolute top-[40vh] right-[-15%] h-[560px] w-[560px] rounded-full bg-accent-purple/20 blur-[180px]" />
        <div className="absolute top-[85vh] left-[5%] h-[480px] w-[480px] rounded-full bg-accent-cyan/10 blur-[160px]" />
        <div className="absolute top-[140vh] right-[-10%] h-[520px] w-[520px] rounded-full bg-accent-violet/15 blur-[170px]" />
        <div className="absolute top-[200vh] left-[-10%] h-[520px] w-[520px] rounded-full bg-accent-blue/15 blur-[170px]" />
      </div>

      <div className="relative z-10">
        <a
          href="#main-content"
          className="focus-ring sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink-950"
        >
          Skip to main content
        </a>

        <Navbar onOpenChat={() => setChatOpen(true)} />

        <main id="main-content">
          <Hero onOpenChat={() => setChatOpen(true)} />
          <About />
          <Experience />
          <Projects />
          <Skills />
          <AiLab />
          <Terminal />
          <Education />
          <Contact />
        </main>

        <Footer />

        <ChatWidget isOpen={isChatOpen} onOpen={() => setChatOpen(true)} onClose={() => setChatOpen(false)} />
      </div>
    </div>
  );
}

export default App;
