import { useSearchParams } from "react-router";
import { TechCatalog } from "@/components/dashboard/TechCatalog";
import { TECH_CATEGORIES, TECHNOLOGIES } from "@/data/technologies";

export default function HomePage() {
  const [searchParams] = useSearchParams();

  const activeCategory = searchParams.get("categoria") || "all";
  const categoryObj =
    TECH_CATEGORIES.find((c) => c.id === activeCategory) ?? TECH_CATEGORIES[0];

  const categoryFiltered =
    activeCategory === "all"
      ? TECHNOLOGIES
      : TECHNOLOGIES.filter((tech) => tech.category === activeCategory);

  return (
    <TechCatalog
      technologies={categoryFiltered}
      activeCategoryId={categoryObj.id}
      activeCategoryLabel={categoryObj.label}
    />
  );
}
