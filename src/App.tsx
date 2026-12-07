import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AboutSection } from './components/AboutSection';
import { AchievementsSection } from './components/AchievementsSection';
import { CertificationsSection } from './components/CertificationsSection';
import { Footer } from './components/Footer';
import { JourneySection } from './components/JourneySection';
import { Navbar } from './components/Navbar';
import { PhotoHero } from './components/PhotoHero';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export function App() {
  useEffect(() => {
    const refreshTriggers = () => ScrollTrigger.refresh();
    window.addEventListener('load', refreshTriggers);
    return () => window.removeEventListener('load', refreshTriggers);
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-bg text-text">
      <Navbar />
      <main>
        <PhotoHero />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <JourneySection />
        <AchievementsSection />
        <CertificationsSection />
      </main>
      <Footer />
    </div>
  );
}

export default App;
