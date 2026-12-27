import { Link } from "react-router";
import { Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();
  const returnPath = isAuthenticated ? "/home" : "/login";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <Card className="w-full max-w-md border-primary/40 bg-card/90 text-center shadow-[0_0_32px_rgba(255,0,217,0.18)]">
        <CardHeader className="items-center space-y-2">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/40">
            <Terminal className="size-6" />
          </div>
          <CardTitle className="font-mono text-5xl font-bold tracking-widest text-primary">
            ERRO_404
          </CardTitle>
          <CardDescription className="font-mono text-base uppercase tracking-widest text-muted-foreground">
            Rota_não_encontrada_na_Trilha_Neon
          </CardDescription>
        </CardHeader>

        <CardContent className="text-sm text-muted-foreground">
          O endereço solicitado não existe ou foi movido. Retorne para a página
          principal para continuar navegando.
        </CardContent>

        <CardFooter className="justify-center">
          <Button
            asChild
            className="font-mono text-base font-bold uppercase tracking-[0.2em]"
          >
            <Link to={returnPath}>
              {isAuthenticated ? "VOLTAR_AO_DASHBOARD" : "IR_PARA_LOGIN"}
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
