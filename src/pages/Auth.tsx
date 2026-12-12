import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { ArrowRight, Loader2, Lock, Mail, UserRound } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";

interface AuthProps {
  redirectAfterAuth?: string;
}

type Mode = "signIn" | "signUp";

function resolveRedirectAfterAuth(returnTo: string | null, fallback = "/app") {
  if (returnTo?.startsWith("/") && !returnTo.startsWith("//")) {
    return returnTo;
  }
  return fallback;
}

function friendlyAuthError(error: unknown, mode: Mode): string {
  const message = error instanceof Error ? error.message : "";
  if (/invalid credentials/i.test(message)) {
    return "E-mail ou senha incorretos.";
  }
  if (/already exists|account.*exists|duplicate/i.test(message)) {
    return "Já existe uma conta com este e-mail. Entre com sua senha.";
  }
  if (/password/i.test(message) && /8|short|length/i.test(message)) {
    return "A senha precisa ter pelo menos 8 caracteres.";
  }
  if (/e-mail válido|email/i.test(message) && /valid|válido/i.test(message)) {
    return "Informe um e-mail válido.";
  }
  return mode === "signUp"
    ? "Não foi possível criar sua conta. Confira os dados e tente novamente."
    : "Não foi possível entrar. Confira os dados e tente novamente.";
}

function Auth({ redirectAfterAuth }: AuthProps = {}) {
  const { isLoading: authLoading, isAuthenticated, signIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = resolveRedirectAfterAuth(
    searchParams.get("returnTo"),
    redirectAfterAuth,
  );
  const [mode, setMode] = useState<Mode>("signIn");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(redirect);
    }
  }, [authLoading, isAuthenticated, navigate, redirect]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");
    const name = String(formData.get("name") ?? "").trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Informe um e-mail válido.");
      return;
    }
    if (password.length < 8) {
      setError("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }
    if (mode === "signUp" && name.length < 2) {
      setError("Informe seu nome para o administrador reconhecer seu cadastro.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const params = new FormData();
      params.set("email", email);
      params.set("password", password);
      params.set("flow", mode);
      if (mode === "signUp") params.set("name", name);
      await signIn("password", params);
      navigate(redirect);
    } catch (submitError) {
      console.error("Password sign-in error:", submitError);
      setError(friendlyAuthError(submitError, mode));
      setIsLoading(false);
    }
  };

  const switchMode = (nextMode: Mode) => {
    setMode(nextMode);
    setError(null);
  };

  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center justify-center gap-2">
            <span className="flex size-7 items-center justify-center rounded bg-primary font-mono-tech text-xs font-bold text-primary-foreground">
              SF
            </span>
            <span className="font-mono-tech text-base font-semibold">
              StudyFocus
            </span>
          </Link>

          <Card className="border-border shadow-lg">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">
                {mode === "signIn" ? "Entrar na beta" : "Criar conta na beta"}
              </CardTitle>
              <CardDescription>
                {mode === "signIn"
                  ? "Use seu e-mail e senha aprovados para a beta fechada."
                  : "Crie sua conta. O acesso às questões só é liberado depois da aprovação do administrador."}
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                {mode === "signUp" && (
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome</Label>
                    <div className="relative">
                      <UserRound className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="name"
                        name="name"
                        placeholder="Seu nome"
                        autoComplete="name"
                        className="pl-9"
                        disabled={isLoading}
                        required
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      name="email"
                      placeholder="seu@email.com"
                      type="email"
                      autoComplete="email"
                      className="pl-9"
                      disabled={isLoading}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      name="password"
                      placeholder="Mínimo de 8 caracteres"
                      type="password"
                      autoComplete={
                        mode === "signUp" ? "new-password" : "current-password"
                      }
                      className="pl-9"
                      disabled={isLoading}
                      minLength={8}
                      required
                    />
                  </div>
                </div>

                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                )}
              </CardContent>

              <CardFooter className="flex-col gap-3">
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {mode === "signUp" ? "Criando conta…" : "Entrando…"}
                    </>
                  ) : (
                    <>
                      {mode === "signUp" ? "Criar conta" : "Entrar"}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                  {mode === "signIn" ? "Ainda não tem conta?" : "Já tem conta?"}{" "}
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto p-0"
                    disabled={isLoading}
                    onClick={() =>
                      switchMode(mode === "signIn" ? "signUp" : "signIn")
                    }
                  >
                    {mode === "signIn" ? "Criar conta" : "Entrar"}
                  </Button>
                </p>
              </CardFooter>
            </form>

            <div className="rounded-b-lg border-t bg-secondary/50 px-6 py-4 text-center text-xs text-muted-foreground">
              Beta fechada para convidados. Cadastro não significa acesso
              automático.{" "}
              <Link to="/" className="underline hover:text-foreground">
                Voltar ao início
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage(props: AuthProps) {
  return (
    <Suspense>
      <Auth {...props} />
    </Suspense>
  );
}
