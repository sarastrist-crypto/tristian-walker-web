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
import KitTeaser from './site/KitTeaser';

// Two pages. /starter-kit renders the Starter Kit; every other path (including
// the old /writing links and /guest) renders the home page, through the hosts'
// catch-all rewrite.
const IS_KIT = typeof window !== 'undefined' && /^\/starter-kit\/?$/.test(window.location.pathname);

export default function App() {
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Nav />
      <main id="main">
        {IS_KIT ? <StarterKit /> : <>
        <Hero />
        <Creds />
        <SecondShift />
        <Show />
        <Speaking />
        <Rules />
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
