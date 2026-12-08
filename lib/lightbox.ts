import { projectImage } from "./images";
import { categoryLabel, type Project } from "@/content/projects";
import type { LightboxData } from "@/components/Lightbox";

/**
 * Alle foto's van een project (hero eerst) in het formaat van de lightbox.
 * - `link`: toont onderaan "Bekijk project" (naar de projectpagina)
 * - `detail`: projectweergave met tekstkolom (nummer, titel, categorie, beschrijving)
 *   en een eigen #slug in de URL — gebruikt door de projectkaarten op /projecten/.
 */
export function lightboxData(p: Project, opts: { link?: boolean; detail?: boolean } = {}): Omit<LightboxData, "index"> {
  const ids = [p.hero, ...p.gallery.map((g) => g.id).filter((id) => id !== p.hero)];
  return {
    title: p.title,
    label: [categoryLabel(p.categories[0]), p.location].filter(Boolean).join(" · "),
    href: opts.link ? `/projecten/${p.slug}/` : undefined,
    detail: opts.detail
      ? {
          slug: p.slug,
          number: String(p.order).padStart(2, "0"),
          category: categoryLabel(p.categories[0]),
          paragraphs: p.beschrijving,
        }
      : undefined,
    images: ids.map((id) => {
      const img = projectImage(p.slug, id);
      return {
        src: img.src,
        srcSet: img.srcSet,
        width: img.width,
        height: img.height,
        alt: p.gallery.find((g) => g.id === id)?.alt ?? p.title,
      };
    }),
  };
}
