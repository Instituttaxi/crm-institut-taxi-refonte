import { describe, it, expect } from "vitest";

describe("SMTP Configuration", () => {
  it("should have SMTP environment variables configured", () => {
    expect(process.env.SMTP_HOST).toBe("smtp.gmail.com");
    expect(process.env.SMTP_PORT).toBe("587");
    expect(process.env.SMTP_USER).toBe("taxi.institut@gmail.com");
    expect(process.env.SMTP_PASS).toBeTruthy();
    expect(process.env.SMTP_FROM).toContain("taxi.institut@gmail.com");
  });

  it("should be able to create a nodemailer transport", async () => {
    const nodemailer = await import("nodemailer");
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    expect(transport).toBeTruthy();
    expect(transport.options).toBeTruthy();
  });
});
