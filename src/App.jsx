import Nav from './site/Nav';
import Hero from './site/Hero';
import SecondShift, { Creds } from './site/SecondShift';
import Show from './site/Show';
import Speaking from './site/Speaking';
import Rules from './site/Rules';
import About from './site/About';
import Letters from './site/Letters';
import Footer from './site/Footer';
import StarterKit from './site/StarterKit';
import OlderPhones from './site/OlderPhones';
import KitTeaser from './site/KitTeaser';
import Commercial from './site/Commercial';
import Prompts from './site/Prompts';
import Work from './site/Work';
import Guest from './site/Guest';

// Five pages. /guest renders the podcast guest sheet, /starter-kit renders the Starter Kit, /starter-kit/prompts the
// Quick AI Index (the prompt library), /starter-kit/older-phones
// the update help for older phones; every other path (including
// the old /writing links) renders the home page, through the hosts'
// catch-all rewrite.
const PATH = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') : '';
const IS_KIT = PATH === '/starter-kit';
const IS_OLDER = PATH === '/starter-kit/older-phones';
const IS_PROMPTS = PATH === '/starter-kit/prompts';
const IS_GUEST = PATH === '/guest';

export default function App() {
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Nav />
      <main id="main">
        {IS_GUEST ? <Guest /> : IS_PROMPTS ? <Prompts /> : IS_OLDER ? <OlderPhones /> : IS_KIT ? <StarterKit /> : <>
        <Hero />
        <Commercial />
        <Creds />
        <SecondShift />
        <Show />
        <Speaking />
        <Rules />
        <Work />
        <KitTeaser />
        <About />
        <Letters />
        </>}
      </main>
      <Footer />
      <style>{`
        .skip { position: absolute; left: 1rem; top: -60px; z-index: 100; background: var(--ink); color: var(--paper); padding: .8rem 1.2rem; border-radius: 10px; font-weight: 700; }
        .skip:focus { top: 1rem; }
      `}</style>
    </>
  );
}
