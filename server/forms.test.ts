import { describe, expect, it } from "vitest";

// Helper functions that mirror the form logic
function getInitials(name: string): string {
  return name.trim().split(/\s+/).map(w => w[0]?.toUpperCase() || "").slice(0, 2).join("");
}

function validateProspectForm(form: { nom: string; phone: string; email: string; source: string }) {
  const errors: Record<string, string> = {};
  if (!form.nom.trim()) errors.nom = "Le nom est obligatoire";
  if (!form.phone.trim()) errors.phone = "Le téléphone est obligatoire";
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = "Email invalide";
  if (!form.source) errors.source = "La source est obligatoire";
  return errors;
}

function validateStagiaireForm(form: { nom: string; phone: string; email: string; montantTotal: string; montantAcompte: string }) {
  const errors: Record<string, string> = {};
  if (!form.nom.trim()) errors.nom = "Le nom est obligatoire";
  if (!form.phone.trim()) errors.phone = "Le téléphone est obligatoire";
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = "Email invalide";
  if (form.montantTotal && isNaN(Number(form.montantTotal))) errors.montantTotal = "Montant invalide";
  if (form.montantAcompte && isNaN(Number(form.montantAcompte))) errors.montantAcompte = "Montant invalide";
  return errors;
}

describe("getInitials", () => {
  it("extracts initials from a full name", () => {
    expect(getInitials("Mohamed Amara")).toBe("MA");
    expect(getInitials("Hanene TOUATI")).toBe("HT");
    expect(getInitials("Youssef LAGTAR")).toBe("YL");
  });

  it("handles single name", () => {
    expect(getInitials("Mohamed")).toBe("M");
  });

  it("handles extra spaces", () => {
    expect(getInitials("  Sophie   Bernard  ")).toBe("SB");
  });
});

describe("validateProspectForm", () => {
  it("returns no errors for valid form", () => {
    const errors = validateProspectForm({
      nom: "Amara",
      phone: "06 12 34 56 78",
      email: "m.amara@email.com",
      source: "MaFormation",
    });
    expect(Object.keys(errors)).toHaveLength(0);
  });

  it("requires nom", () => {
    const errors = validateProspectForm({ nom: "", phone: "06 12 34 56 78", email: "", source: "MaFormation" });
    expect(errors.nom).toBeDefined();
  });

  it("requires phone", () => {
    const errors = validateProspectForm({ nom: "Amara", phone: "", email: "", source: "MaFormation" });
    expect(errors.phone).toBeDefined();
  });

  it("requires source", () => {
    const errors = validateProspectForm({ nom: "Amara", phone: "06 12 34 56 78", email: "", source: "" });
    expect(errors.source).toBeDefined();
  });

  it("rejects invalid email", () => {
    const errors = validateProspectForm({ nom: "Amara", phone: "06 12 34 56 78", email: "not-an-email", source: "MaFormation" });
    expect(errors.email).toBeDefined();
  });

  it("accepts empty email (optional)", () => {
    const errors = validateProspectForm({ nom: "Amara", phone: "06 12 34 56 78", email: "", source: "MaFormation" });
    expect(errors.email).toBeUndefined();
  });
});

describe("validateStagiaireForm", () => {
  it("returns no errors for valid form", () => {
    const errors = validateStagiaireForm({
      nom: "TOUATI",
      phone: "06 12 34 56 78",
      email: "h.touati@email.com",
      montantTotal: "1350",
      montantAcompte: "500",
    });
    expect(Object.keys(errors)).toHaveLength(0);
  });

  it("requires nom", () => {
    const errors = validateStagiaireForm({ nom: "", phone: "06 12 34 56 78", email: "", montantTotal: "", montantAcompte: "" });
    expect(errors.nom).toBeDefined();
  });

  it("requires phone", () => {
    const errors = validateStagiaireForm({ nom: "TOUATI", phone: "", email: "", montantTotal: "", montantAcompte: "" });
    expect(errors.phone).toBeDefined();
  });

  it("rejects non-numeric montantTotal", () => {
    const errors = validateStagiaireForm({ nom: "TOUATI", phone: "06 12 34 56 78", email: "", montantTotal: "abc", montantAcompte: "" });
    expect(errors.montantTotal).toBeDefined();
  });

  it("accepts zero montant (no payment)", () => {
    const errors = validateStagiaireForm({ nom: "TOUATI", phone: "06 12 34 56 78", email: "", montantTotal: "0", montantAcompte: "0" });
    expect(Object.keys(errors)).toHaveLength(0);
  });
});
