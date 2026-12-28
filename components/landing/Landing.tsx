import Community from "@/components/landing/answers/Community";
import Experience from "@/components/landing/answers/Experience";
import Notes from "@/components/landing/answers/Notes";
import Speaking from "@/components/landing/answers/Speaking";
import { Ask } from "@/components/landing/ask/Ask";
import { Footer } from "@/components/landing/footer/Footer";
import { Hero } from "@/components/landing/hero/Hero";
import { Intro } from "@/components/landing/intro/Intro";
import { Projects } from "@/components/landing/projects/Projects";
import { FeevolCursor } from "@/components/ui/FeevolCursor";

const gutter = "px-4 sm:px-10 lg:px-16";

export function Landing() {
  return (
    <div className="relative">
      <Intro />
      <main id="content" tabIndex={-1} className="outline-none">
        <Hero />
        <Ask
          answers={{
            projects: <Projects />,
            experience: (
              <div className={gutter}>
                <Experience />
              </div>
            ),
            community: (
              <div className={gutter}>
                <Community />
              </div>
            ),
            speaking: (
              <div className={gutter}>
                <Speaking />
              </div>
            ),
            notes: (
              <div className={gutter}>
                <Notes />
              </div>
            ),
          }}
        />
      </main>
      <Footer />
      <FeevolCursor header className="text-sm sm:text-base" />
    </div>
  );
}
