import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';
import { SeoHead } from '../components/shared/SeoHead';
import { HeroSection } from '../components/portfolio/HeroSection';
import { AboutSection } from '../components/portfolio/AboutSection';
import { EducationSection } from '../components/portfolio/EducationSection';
import { SkillsSection } from '../components/portfolio/SkillsSection';
import { ProjectsSection } from '../components/portfolio/ProjectsSection';
import { ExperienceSection } from '../components/portfolio/ExperienceSection';
import { CredentialsSection } from '../components/portfolio/CredentialsSection';
import { CodingAndLearningSection } from '../components/portfolio/CodingAndLearningSection';
import { EditorialExtrasSection } from '../components/portfolio/EditorialExtrasSection';
import { ContactSection } from '../components/portfolio/ContactSection';

export function HomePage() {
  const { data } = usePortfolio();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        window.setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
      }
    }
  }, [location.hash]);

  return (
    <>
      <SeoHead
        title={data.settings.site_title}
        description={data.settings.meta_description}
      />
      <HeroSection />
      <AboutSection />
      <EducationSection />
      <SkillsSection />
      <ProjectsSection />
      <ExperienceSection />
      <CredentialsSection />
      <CodingAndLearningSection />
      <EditorialExtrasSection />
      <ContactSection />
    </>
  );
}
