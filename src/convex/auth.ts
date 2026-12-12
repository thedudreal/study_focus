import { Password } from "@convex-dev/auth/providers/Password";
import { convexAuth } from "@convex-dev/auth/server";

/**
 * Login da beta fechada: e-mail e senha, sem gateway externo de OTP e sem
 * entrada anônima. Criar conta não libera a plataforma; o acesso continua
 * pendente até aprovação de um admin (ver access.ts e lib/betaAccess.ts).
 */
export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Password({
      profile(params) {
        const email =
          typeof params.email === "string"
            ? params.email.trim().toLowerCase()
            : "";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          throw new Error("Informe um e-mail válido.");
        }
        const name =
          typeof params.name === "string" && params.name.trim()
            ? params.name.trim()
            : undefined;
        return {
          email,
          ...(name ? { name } : {}),
          role: "user" as const,
          betaAccessStatus: "pending" as const,
        };
      },
      validatePasswordRequirements(password) {
        if (password.length < 8) {
          throw new Error("A senha precisa ter pelo menos 8 caracteres.");
        }
      },
    }),
  ],
});
