import { profile } from '../data/profile';

export function Footer() {
  return (
    <footer className="border-t border-white/5 py-8">
      <div className="section-pad flex flex-col items-center justify-between gap-3 text-xs text-slate-500 sm:flex-row">
        <p>
          © {new Date().getFullYear()} {profile.name}. Built with React, Three.js & a lot of coffee.
        </p>
        <p>Designed & engineered end-to-end.</p>
      </div>
    </footer>
  );
}

export default Footer;
