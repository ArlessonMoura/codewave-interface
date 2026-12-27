import { useState } from "react";
import { useSearchParams } from "react-router";
import { SectionCards } from "@/components/dashboard/SectionCards";
import { TechCatalog } from "@/components/dashboard/TechCatalog";
import { TechTable } from "@/components/dashboard/TechTable";
import { TECH_CATEGORIES, TECHNOLOGIES } from "@/data/technologies";

export default function HomePage() {
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");

  const activeCategory = searchParams.get("categoria") || "all";
  const categoryObj =
    TECH_CATEGORIES.find((c) => c.id === activeCategory) ?? TECH_CATEGORIES[0];

  const categoryFiltered =
    activeCategory === "all"
      ? TECHNOLOGIES
      : TECHNOLOGIES.filter((tech) => tech.category === activeCategory);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const tableFiltered = normalizedQuery
    ? categoryFiltered.filter(
        (tech) =>
          tech.name.toLowerCase().includes(normalizedQuery) ||
          tech.categoryLabel.toLowerCase().includes(normalizedQuery) ||
          tech.summary.toLowerCase().includes(normalizedQuery)
      )
    : categoryFiltered;

  return (
    <div className="flex flex-col gap-6">
      <SectionCards />
      <TechCatalog
        technologies={categoryFiltered}
        activeCategoryLabel={categoryObj.label}
      />
      <TechTable
        technologies={tableFiltered}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
    </div>
  );
}
