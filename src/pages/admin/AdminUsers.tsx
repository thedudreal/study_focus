import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useMutation, useQuery } from "convex/react";
import { Check, Clock3, Loader2, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type BetaAccessStatus = "pending" | "approved" | "rejected";

const STATUS_LABEL: Record<BetaAccessStatus, string> = {
  pending: "Pendente",
  approved: "Aprovado",
  rejected: "Recusado",
};

export default function AdminUsers() {
  const users = useQuery(api.access.listBetaUsers);
  const setBetaAccess = useMutation(api.access.setBetaAccess);
  const [savingId, setSavingId] = useState<string | null>(null);

  const updateAccess = async (
    userId: Id<"users">,
    status: BetaAccessStatus,
  ) => {
    setSavingId(userId);
    try {
      await setBetaAccess({ userId, status });
      toast.success(
        status === "approved"
          ? "Acesso aprovado."
          : status === "rejected"
            ? "Acesso recusado."
            : "Usuário devolvido para pendente.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível atualizar o acesso.",
      );
    } finally {
      setSavingId(null);
    }
  };

  if (users === undefined) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Carregando usuários…
      </div>
    );
  }

  const pending = users.filter((user) => user.betaAccessStatus === "pending");
  const others = users.filter((user) => user.betaAccessStatus !== "pending");

  const renderUser = (user: (typeof users)[number]) => {
    const saving = savingId === user.userId;
    const isAdmin = user.role === "admin";
    return (
      <div
        key={user.userId}
        className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium">{user.name ?? "Sem nome"}</p>
            <Badge variant={user.betaAccessStatus === "approved" ? "default" : "secondary"}>
              {STATUS_LABEL[user.betaAccessStatus]}
            </Badge>
            {isAdmin && (
              <Badge variant="outline">
                <ShieldCheck className="mr-1 size-3" />
                Admin
              </Badge>
            )}
          </div>
          <p className="mt-1 truncate text-sm text-muted-foreground">
            {user.email ?? "E-mail não informado"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Cadastro em {new Date(user.createdAt).toLocaleDateString("pt-BR")}
          </p>
        </div>

        {!isAdmin && (
          <div className="flex shrink-0 flex-wrap gap-2">
            {user.betaAccessStatus !== "approved" && (
              <Button
                size="sm"
                disabled={saving}
                onClick={() => updateAccess(user.userId, "approved")}
              >
                {saving ? (
                  <Loader2 className="mr-1 size-4 animate-spin" />
                ) : (
                  <Check className="mr-1 size-4" />
                )}
                Aprovar
              </Button>
            )}
            {user.betaAccessStatus !== "rejected" && (
              <Button
                size="sm"
                variant="outline"
                disabled={saving}
                onClick={() => updateAccess(user.userId, "rejected")}
              >
                <X className="mr-1 size-4" />
                Recusar
              </Button>
            )}
            {user.betaAccessStatus !== "pending" && (
              <Button
                size="sm"
                variant="ghost"
                disabled={saving}
                onClick={() => updateAccess(user.userId, "pending")}
              >
                <Clock3 className="mr-1 size-4" />
                Pendente
              </Button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Aguardando aprovação</CardTitle>
          <CardDescription>
            Cadastro não libera questões. Aprove somente colegas convidados.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {pending.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum cadastro pendente.
            </p>
          ) : (
            pending.map(renderUser)
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Usuários da beta</CardTitle>
          <CardDescription>
            Aprovados, recusados e administradores.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {others.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum outro usuário cadastrado.
            </p>
          ) : (
            others.map(renderUser)
          )}
        </CardContent>
      </Card>
    </div>
  );
}
