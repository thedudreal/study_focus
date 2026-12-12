import type { AuthConfig } from "convex/server";

/**
 * Beta fechada: aceitar somente tokens emitidos pelo próprio deployment
 * Convex Auth. O provider federado externo do template foi removido para
 * não criar uma porta lateral de identidade fora do cadastro aprovado.
 */
export default {
  providers: [
    {
      domain: process.env.CONVEX_SITE_URL!,
      applicationID: "convex",
    },
  ],
} satisfies AuthConfig;
