import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { Clock3, Loader2, Lock, LogOut, ShieldX } from "lucide-react";
import type { ReactNode } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";

/**
 * Protege rotas da beta fechada.
 *
 * Estar logado não basta: o backend também exige aprovação, e esta tela
 * apenas explica o estado para quem ainda está pendente ou foi recusado.
 */
export function RequireAuth({
  children,
  title = "Entre para continuar",
  description = "Esta página é exclusiva para participantes aprovados da beta.",
  redirectImmediately = false,
}: {
  children: ReactNode;
  title?: string;
  description?: string;
  redirectImmediately?: boolean;
}) {
  const { isLoading, isAuthenticated, access, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </main>
    );
  }

  if (!isAuthenticated) {
    const returnTo = `${location.pathname}${location.search}`;
    const signInHref = `/auth?returnTo=${encodeURIComponent(returnTo)}`;

    if (redirectImmediately) {
      return <Navigate to={signInHref} replace />;
    }

    return (
      <main className="flex min-h-screen items-center justify-center bg-background p-6">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center">
              <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted">
                <Lock className="size-5 text-muted-foreground" />
              </div>
            </div>
            <CardTitle className="text-xl">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent className="text-center text-sm text-muted-foreground">
            Depois de entrar, você volta para esta página se seu acesso já
            estiver aprovado.
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <Button className="w-full" onClick={() => navigate(signInHref)}>
              Entrar
            </Button>
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => navigate("/")}
            >
              Voltar ao início
            </Button>
          </CardFooter>
        </Card>
      </main>
    );
  }

  if (!access?.isApproved) {
    const rejected = access?.betaAccessStatus === "rejected";
    return (
      <main className="flex min-h-screen items-center justify-center bg-background p-6">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center">
              <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted">
                {rejected ? (
                  <ShieldX className="size-5 text-muted-foreground" />
                ) : (
                  <Clock3 className="size-5 text-muted-foreground" />
                )}
              </div>
            </div>
            <CardTitle className="text-xl">
              {rejected ? "Acesso não aprovado" : "Acesso aguardando aprovação"}
            </CardTitle>
            <CardDescription>
              {rejected
                ? "Sua conta não foi liberada para esta beta fechada."
                : "Sua conta foi criada, mas ainda precisa ser aprovada pelo administrador antes de acessar questões e sessões."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-center text-sm text-muted-foreground">
            {access?.email && <p>Conta: {access.email}</p>}
            <p>
              {rejected
                ? "Se isso foi um engano, fale com quem te convidou."
                : "Avise quem te convidou para aprovar seu cadastro. Depois, recarregue esta página."}
            </p>
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <Button className="w-full" onClick={() => window.location.reload()}>
              Verificar novamente
            </Button>
            <Button
              variant="ghost"
              className="w-full"
              onClick={async () => {
                await signOut();
                navigate("/");
              }}
            >
              <LogOut className="mr-2 size-4" />
              Sair
            </Button>
          </CardFooter>
        </Card>
      </main>
    );
  }

  return children;
}
