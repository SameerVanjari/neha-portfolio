import ProjectLightbox from "@/components/ProjectLightbox";
import Footer from "@/components/home/Footer";

/**
 * Wraps every `/projects` route. The lightbox it mounts is gated to detail
 * routes (`/projects/<id>`) inside the component, so the listing page is
 * unaffected.
 */
export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="projects-route">
      {children}
      <ProjectLightbox />
      <div className="projects-shared-footer">
        <Footer />
      </div>
    </div>
  );
}
