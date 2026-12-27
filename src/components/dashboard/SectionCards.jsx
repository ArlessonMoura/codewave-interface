import { Code2, Database, Layers, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TECHNOLOGIES } from "@/data/technologies";

export function SectionCards() {
  const totalCount = TECHNOLOGIES.length;
  const frontendCount = TECHNOLOGIES.filter((t) => t.category === "frontend").length;
  const backendAndDbCount = TECHNOLOGIES.filter(
    (t) => t.category === "backend" || t.category === "database"
  ).length;
  const toolsCount = TECHNOLOGIES.filter((t) => t.category === "tools").length;

  const cards = [
    {
      label: "Total na Trilha Neon",
      value: String(totalCount),
      badge: "Full-Stack",
      footerTitle: "Stack completa mapeada",
      footerSubtitle: "Tecnologias ativas na versão 1.0",
      icon: Layers,
    },
    {
      label: "Trilha Frontend",
      value: String(frontendCount),
      badge: "Interface",
      footerTitle: "HTML5, CSS3, JS e React",
      footerSubtitle: "Base de construção de interfaces web",
      icon: Code2,
    },
    {
      label: "Backend & Bancos",
      value: String(backendAndDbCount),
      badge: "Servidor & Dados",
      footerTitle: "Node, Express, Postgres e Mongo",
      footerSubtitle: "APIs, persistência SQL e NoSQL",
      icon: Database,
    },
    {
      label: "Desktop & DevOps",
      value: String(toolsCount),
      badge: "Ecossistema",
      footerTitle: "Electron.js, GitHub e Linux",
      footerSubtitle: "Versionamento, desktop e ambiente",
      icon: Wrench,
    },
  ];

  return (
    <section
      aria-label="Indicadores da Trilha Neon"
      className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4"
    >
      {cards.map((item) => {
        const Icon = item.icon;
        return (
          <Card
            key={item.label}
            className="border-border/60 bg-gradient-to-t from-primary/5 to-card shadow-xs"
          >
            <CardHeader>
              <CardDescription className="text-muted-foreground">
                {item.label}
              </CardDescription>
              <CardTitle className="font-mono text-4xl font-bold tracking-tight text-foreground tabular-nums">
                {item.value}
              </CardTitle>
              <CardAction>
                <Badge
                  variant="outline"
                  className="border-secondary/40 text-secondary"
                >
                  <Icon className="size-3" />
                  {item.badge}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-col items-start gap-1 text-xs">
              <div className="font-medium text-foreground">
                {item.footerTitle}
              </div>
              <div className="text-muted-foreground">{item.footerSubtitle}</div>
            </CardFooter>
          </Card>
        );
      })}
    </section>
  );
}
