import { describe, expect, it } from "vitest";
import {
  betaAccessStatusFor,
  isAdmin,
  isBetaApproved,
} from "../betaAccess";

describe("betaAccess", () => {
  it("trata usuário novo ou legado sem status como pendente", () => {
    expect(betaAccessStatusFor({ role: "user" })).toBe("pending");
    expect(isBetaApproved({ role: "user" })).toBe(false);
    expect(isBetaApproved(null)).toBe(false);
  });

  it("só aprova usuário comum com status explícito", () => {
    expect(isBetaApproved({ role: "user", betaAccessStatus: "approved" })).toBe(true);
    expect(isBetaApproved({ role: "user", betaAccessStatus: "rejected" })).toBe(false);
  });

  it("admin legado tem acesso mesmo sem o campo novo", () => {
    expect(betaAccessStatusFor({ role: "admin" })).toBe("approved");
    expect(isAdmin({ role: "admin" })).toBe(true);
  });

  it("conta anônima legada não fura a beta fechada", () => {
    expect(
      isBetaApproved({
        role: "admin",
        betaAccessStatus: "approved",
        isAnonymous: true,
      }),
    ).toBe(false);
    expect(isAdmin({ role: "admin", isAnonymous: true })).toBe(false);
  });
});
