import PropTypes from "prop-types";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function TechTable({ technologies, searchQuery, onSearchChange }) {
  return (
    <Card className="border-border/60 bg-card/85">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="font-mono text-2xl tracking-wider text-foreground">
            MÓDULOS_DA_TRILHA
          </CardTitle>
          <CardDescription>
            Visão tabular das tecnologias para busca rápida e acompanhamento.
          </CardDescription>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filtrar tecnologia..."
            aria-label="Filtrar tecnologia na tabela"
            className="pl-9"
          />
        </div>
      </CardHeader>

      <CardContent>
        <div className="overflow-hidden rounded-lg border border-border/60">
          <Table>
            <TableHeader className="bg-muted/60">
              <TableRow>
                <TableHead>Tecnologia</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead className="hidden md:table-cell">Resumo</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {technologies.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Nenhum módulo corresponde à busca.
                  </TableCell>
                </TableRow>
              ) : (
                technologies.map((tech) => (
                  <TableRow key={tech.slug}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <img
                          src={tech.img}
                          alt=""
                          loading="lazy"
                          className="size-6 object-contain"
                        />
                        <span className="font-medium text-foreground">
                          {tech.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="border-secondary/35 text-secondary"
                      >
                        {tech.categoryLabel}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden max-w-md truncate text-muted-foreground md:table-cell">
                      {tech.summary}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge
                        variant="outline"
                        className="border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                      >
                        {tech.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

TechTable.propTypes = {
  technologies: PropTypes.arrayOf(
    PropTypes.shape({
      slug: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      categoryLabel: PropTypes.string.isRequired,
      img: PropTypes.string.isRequired,
      summary: PropTypes.string.isRequired,
      status: PropTypes.string.isRequired,
    })
  ).isRequired,
  searchQuery: PropTypes.string.isRequired,
  onSearchChange: PropTypes.func.isRequired,
};
