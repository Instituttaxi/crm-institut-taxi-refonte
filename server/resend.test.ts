import { describe, it, expect } from "vitest";

// Resend a été désactivé — tous les emails passent par Gmail SMTP.
// Ce test valide que les variables SMTP Gmail sont bien configurées.

describe("Gmail SMTP configuration", () => {
  it("should have SMTP_USER defined", () => {
    const user = process.env.SMTP_USER;
    expect(user, "SMTP_USER must be defined").toBeTruthy();
  });

  it("should have SMTP_PASS defined", () => {
    const pass = process.env.SMTP_PASS;
    expect(pass, "SMTP_PASS must be defined").toBeTruthy();
  });

  it("should have SMTP_HOST defined or default to smtp.gmail.com", () => {
    const host = process.env.SMTP_HOST ?? "smtp.gmail.com";
    expect(host).toBe("smtp.gmail.com");
  });
});
