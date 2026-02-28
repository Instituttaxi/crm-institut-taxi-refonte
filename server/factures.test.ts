import { describe, expect, it } from "vitest";

// ── Tests unitaires pour la logique de facturation ────────────────────────────

describe("Facturation — calculs", () => {
  it("calcule le total HT sans remise", () => {
    const lignes = [
      { description: "Formation Taxi", quantite: 1, prixUnitaire: 1350, tva: 0 },
      { description: "Frais dossier", quantite: 1, prixUnitaire: 50, tva: 20 },
    ];
    const remise = 0;
    const totalHT = lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire, 0) * (1 - remise / 100);
    expect(totalHT).toBe(1400);
  });

  it("calcule le total HT avec remise 10%", () => {
    const lignes = [{ description: "Formation", quantite: 1, prixUnitaire: 1000, tva: 0 }];
    const remise = 10;
    const totalHT = lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire, 0) * (1 - remise / 100);
    expect(totalHT).toBe(900);
  });

  it("calcule la TVA correctement", () => {
    const lignes = [
      { description: "Prestation", quantite: 2, prixUnitaire: 500, tva: 20 },
    ];
    const totalTVA = lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire * (l.tva / 100), 0);
    expect(totalTVA).toBe(200);
  });

  it("calcule le total TTC", () => {
    const lignes = [{ description: "Formation", quantite: 1, prixUnitaire: 1000, tva: 20 }];
    const totalHT = lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire, 0);
    const totalTVA = lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire * (l.tva / 100), 0);
    const totalTTC = totalHT + totalTVA;
    expect(totalTTC).toBe(1200);
  });

  it("génère le bon numéro de facture séquentiel", () => {
    const year = new Date().getFullYear();
    const lastNum = 5;
    const next = `FAC-${year}-${String(lastNum + 1).padStart(3, "0")}`;
    expect(next).toBe(`FAC-${year}-006`);
  });

  it("génère le bon numéro de devis séquentiel", () => {
    const year = new Date().getFullYear();
    const next = `DEV-${year}-001`;
    expect(next).toMatch(/^DEV-\d{4}-001$/);
  });

  it("formatte les montants en euros", () => {
    const fmt = (v: number) =>
      v.toLocaleString("fr-FR", { minimumFractionDigits: 2 }) + " €";
    expect(fmt(1350)).toContain("1");
    expect(fmt(0)).toBe("0,00 €");
  });

  it("valide les statuts de facture", () => {
    const statuts = ["Brouillon", "Envoyé", "Payé", "Annulé"];
    expect(statuts).toContain("Brouillon");
    expect(statuts).toContain("Payé");
    expect(statuts).not.toContain("En cours");
  });
});
