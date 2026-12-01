import { SectionHeading } from '../components/SectionHeading';
import { ProjectCard } from '../projects/ProjectCard';
import { projects } from '../data/projects';

export function Projects() {
  return (
    <section id="projects" className="relative py-24" aria-label="Projects">
      <div className="section-pad">
        <SectionHeading
          eyebrow="Projects"
          title="Systems I've shipped"
          description="Production pipelines, from-scratch RAG, and applied ML — each with real architecture, not just a demo."
        />

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Projects;
