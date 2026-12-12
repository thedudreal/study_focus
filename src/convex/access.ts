import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import type { GenericMutationCtx, GenericQueryCtx } from "convex/server";
import type { DataModel, Doc, Id } from "./_generated/dataModel";
import {
  internalMutation,
  mutation,
  query,
} from "./_generated/server";
import {
  betaAccessStatusFor,
  isAdmin,
  isBetaApproved,
} from "./lib/betaAccess";

type ReadCtx = GenericQueryCtx<DataModel> | GenericMutationCtx<DataModel>;

export const BETA_PENDING_MESSAGE =
  "Seu acesso à beta ainda não foi aprovado.";

async function currentUserDoc(ctx: ReadCtx): Promise<Doc<"users"> | null> {
  const userId = await getAuthUserId(ctx as never);
  if (userId === null) return null;
  return await ctx.db.get(userId as Id<"users">);
}

/**
 * Guard central da beta fechada. Use em toda query/mutation/action pública
 * que exponha questões, sessões, desempenho ou dados de outros usuários.
 */
export async function requireBetaUser(
  ctx: ReadCtx,
): Promise<Doc<"users">> {
  const user = await currentUserDoc(ctx);
  if (!user) throw new Error("Não autenticado");
  if (!isBetaApproved(user)) throw new Error(BETA_PENDING_MESSAGE);
  return user;
}

export async function requireBetaUserId(
  ctx: ReadCtx,
): Promise<Id<"users">> {
  const user = await requireBetaUser(ctx);
  return user._id;
}

export async function requireAdminUser(
  ctx: ReadCtx,
): Promise<Doc<"users">> {
  const user = await currentUserDoc(ctx);
  if (!user) throw new Error("Não autenticado");
  if (!isAdmin(user)) {
    throw new Error("Acesso restrito a administradores");
  }
  return user;
}

export async function requireAdminUserId(
  ctx: ReadCtx,
): Promise<Id<"users">> {
  const user = await requireAdminUser(ctx);
  return user._id;
}

/** Estado de acesso do usuário logado. Não expõe dados da plataforma. */
export const currentAccess = query({
  args: {},
  handler: async (ctx) => {
    const user = await currentUserDoc(ctx);
    if (!user) return null;
    const status = betaAccessStatusFor(user);
    return {
      userId: user._id,
      email: user.email,
      name: user.name,
      role: user.role ?? "user",
      betaAccessStatus: status,
      isApproved: status === "approved",
      isAdmin: isAdmin(user),
    };
  },
});

/** Lista usuários para o admin aprovar ou recusar colegas. */
export const listBetaUsers = query({
  args: {},
  handler: async (ctx) => {
    await requireAdminUser(ctx);
    const users = await ctx.db.query("users").collect();
    return users
      .filter((user) => !user.isAnonymous)
      .sort((a, b) => a._creationTime - b._creationTime)
      .map((user) => ({
        userId: user._id,
        email: user.email,
        name: user.name,
        role: user.role ?? "user",
        betaAccessStatus: betaAccessStatusFor(user),
        createdAt: user._creationTime,
        betaAccessUpdatedAt: user.betaAccessUpdatedAt,
      }));
  },
});

/** Aprova, recusa ou devolve um colega para pendente. Somente admin. */
export const setBetaAccess = mutation({
  args: {
    userId: v.id("users"),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected"),
    ),
  },
  handler: async (ctx, { userId, status }) => {
    const admin = await requireAdminUser(ctx);
    const target = await ctx.db.get(userId);
    if (!target || target.isAnonymous) {
      throw new Error("Usuário não encontrado");
    }
    if (target.role === "admin" && status !== "approved") {
      throw new Error("Não é possível retirar o acesso de um administrador");
    }
    await ctx.db.patch(userId, {
      betaAccessStatus: status,
      betaAccessUpdatedAt: Date.now(),
      betaAccessUpdatedBy: admin._id,
    });
    return { userId, betaAccessStatus: status };
  },
});

/**
 * Bootstrap do primeiro admin.
 *
 * É internalMutation: não pode ser chamada pelo navegador nem por usuário
 * comum. Só quem controla o deployment Convex consegue executá-la pelo
 * dashboard ou pela CLI autenticada. Ela também se recusa a rodar se já
 * existir qualquer admin, para não virar uma porta permanente de escalação.
 */
export const promoteFirstAdmin = internalMutation({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) throw new Error("Informe o e-mail da conta criada");

    const users = await ctx.db.query("users").collect();
    if (users.some((user) => user.role === "admin" && !user.isAnonymous)) {
      throw new Error("Já existe um administrador neste deployment");
    }

    const target = users.find(
      (user) =>
        !user.isAnonymous &&
        user.email?.trim().toLowerCase() === normalizedEmail,
    );
    if (!target) {
      throw new Error(
        "Conta não encontrada. Crie a conta na beta antes de promover o primeiro admin.",
      );
    }

    await ctx.db.patch(target._id, {
      role: "admin",
      betaAccessStatus: "approved",
      betaAccessUpdatedAt: Date.now(),
      betaAccessUpdatedBy: target._id,
    });
    return { userId: target._id, email: target.email, role: "admin" as const };
  },
});
