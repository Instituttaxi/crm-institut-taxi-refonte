import { describe, it, expect } from "vitest";
import { Resend } from "resend";

describe("Resend API key validation", () => {
  it("should have RESEND_API_KEY defined and instantiate the client", () => {
    const apiKey = process.env.RESEND_API_KEY;
    expect(apiKey, "RESEND_API_KEY must be defined").toBeTruthy();
    expect(apiKey).toMatch(/^re_/); // Les clés Resend commencent toujours par re_

    // Vérifier que le client s'instancie sans erreur
    const resend = new Resend(apiKey!);
    expect(resend).toBeDefined();
    expect(resend.emails).toBeDefined();
  });
});
