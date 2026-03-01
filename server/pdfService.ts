import PDFDocument from "pdfkit";
import { Facture } from "../drizzle/schema";

// Couleurs Institut Taxi
const NAVY = "#1e2d5a";
const GOLD = "#f0b429";
const GRAY = "#6b7280";
const LIGHT = "#f9fafb";

export async function generateFacturePdf(facture: Facture): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const lignes = (facture.lignes as { description: string; quantite: number; prixUnitaire: number; tva: number }[]) || [];
    const totalHT = parseFloat(String(facture.totalHT) || "0");
    const totalTVA = parseFloat(String(facture.totalTVA) || "0");
    const totalTTC = parseFloat(String(facture.totalTTC) || "0");
    const remise = parseFloat(String(facture.remise) || "0");

    // ── En-tête ──────────────────────────────────────────────────────────────
    // Fond bleu marine en-tête
    doc.rect(0, 0, 595, 120).fill(NAVY);

    // Logo / Nom organisme
    doc.fillColor("white")
      .fontSize(22)
      .font("Helvetica-Bold")
      .text("INSTITUT TAXI", 50, 35);

    doc.fillColor(GOLD)
      .fontSize(10)
      .font("Helvetica")
      .text("Centre de Formation Agréé", 50, 62);

    doc.fillColor("white")
      .fontSize(9)
      .text("contact@institut-taxi.fr  |  www.institut-taxi.fr", 50, 80)
      .text("SIRET : 000 000 000 00000  |  NDA : 00000000000", 50, 95);

    // Type de document
    const docLabel = facture.type === "devis" ? "DEVIS" : "FACTURE";
    doc.fillColor("white")
      .fontSize(28)
      .font("Helvetica-Bold")
      .text(docLabel, 400, 30, { align: "right", width: 145 });

    doc.fillColor(GOLD)
      .fontSize(12)
      .font("Helvetica")
      .text(facture.numero, 400, 65, { align: "right", width: 145 });

    // ── Infos document ───────────────────────────────────────────────────────
    doc.fillColor(NAVY).fontSize(9).font("Helvetica");

    const infoY = 140;
    doc.text(`Date d'émission : ${facture.dateEmission}`, 50, infoY);
    if (facture.dateEcheance) {
      doc.text(`Date d'échéance : ${facture.dateEcheance}`, 50, infoY + 14);
    }

    // Statut badge
    const statutColors: Record<string, string> = {
      Brouillon: "#6b7280",
      Envoyé: "#2563eb",
      Payé: "#16a34a",
      Annulé: "#dc2626",
    };
    const statutColor = statutColors[facture.statut] || GRAY;
    doc.roundedRect(400, infoY - 4, 145, 22, 4).fill(statutColor);
    doc.fillColor("white").fontSize(10).font("Helvetica-Bold")
      .text(facture.statut, 400, infoY + 2, { align: "center", width: 145 });

    // ── Client ───────────────────────────────────────────────────────────────
    const clientY = 200;
    doc.rect(50, clientY, 240, 90).fill(LIGHT);
    doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold")
      .text("DESTINATAIRE", 60, clientY + 10);
    doc.fillColor("#111827").fontSize(11).font("Helvetica-Bold")
      .text(facture.nomClient, 60, clientY + 26);
    doc.fillColor(GRAY).fontSize(9).font("Helvetica");
    if (facture.emailClient) doc.text(facture.emailClient, 60, clientY + 44);
    if (facture.adresseClient) doc.text(facture.adresseClient, 60, clientY + 58, { width: 220 });

    // ── Tableau des lignes ───────────────────────────────────────────────────
    const tableY = 315;
    const colWidths = [240, 60, 80, 50, 65];
    const colX = [50, 290, 350, 430, 480];
    const headers = ["Description", "Qté", "Prix unitaire HT", "TVA", "Total HT"];

    // En-tête tableau
    doc.rect(50, tableY, 495, 22).fill(NAVY);
    doc.fillColor("white").fontSize(9).font("Helvetica-Bold");
    headers.forEach((h, i) => {
      doc.text(h, colX[i]!, tableY + 6, { width: colWidths[i], align: i === 0 ? "left" : "right" });
    });

    // Lignes
    let rowY = tableY + 22;
    lignes.forEach((ligne, idx) => {
      const bg = idx % 2 === 0 ? "white" : LIGHT;
      doc.rect(50, rowY, 495, 22).fill(bg);

      const ligneHT = ligne.quantite * ligne.prixUnitaire;
      doc.fillColor("#111827").fontSize(9).font("Helvetica");
      doc.text(ligne.description, colX[0]!, rowY + 6, { width: colWidths[0], align: "left" });
      doc.text(String(ligne.quantite), colX[1]!, rowY + 6, { width: colWidths[1], align: "right" });
      doc.text(`${ligne.prixUnitaire.toFixed(2)} €`, colX[2]!, rowY + 6, { width: colWidths[2], align: "right" });
      doc.text(`${ligne.tva}%`, colX[3]!, rowY + 6, { width: colWidths[3], align: "right" });
      doc.text(`${ligneHT.toFixed(2)} €`, colX[4]!, rowY + 6, { width: colWidths[4], align: "right" });

      rowY += 22;
    });

    // Bordure tableau
    doc.rect(50, tableY, 495, rowY - tableY).stroke("#e5e7eb");

    // ── Totaux ───────────────────────────────────────────────────────────────
    const totauxX = 350;
    let totauxY = rowY + 20;

    const addTotalLine = (label: string, value: string, bold = false, color = "#111827") => {
      doc.fillColor(GRAY).fontSize(9).font("Helvetica").text(label, totauxX, totauxY, { width: 120 });
      doc.fillColor(color).fontSize(9).font(bold ? "Helvetica-Bold" : "Helvetica")
        .text(value, totauxX + 120, totauxY, { width: 75, align: "right" });
      totauxY += 16;
    };

    addTotalLine("Sous-total HT", `${totalHT.toFixed(2)} €`);
    if (remise > 0) addTotalLine(`Remise (${remise}%)`, `-${(totalHT * remise / 100).toFixed(2)} €`, false, "#dc2626");
    addTotalLine("TVA", `${totalTVA.toFixed(2)} €`);

    // Ligne séparatrice
    doc.moveTo(totauxX, totauxY).lineTo(totauxX + 195, totauxY).stroke(NAVY);
    totauxY += 8;

    // Total TTC
    doc.rect(totauxX - 5, totauxY - 4, 200, 26).fill(NAVY);
    doc.fillColor("white").fontSize(11).font("Helvetica-Bold")
      .text("TOTAL TTC", totauxX, totauxY + 3, { width: 120 });
    doc.fillColor(GOLD).fontSize(13).font("Helvetica-Bold")
      .text(`${totalTTC.toFixed(2)} €`, totauxX + 120, totauxY + 1, { width: 75, align: "right" });

    // ── Notes ────────────────────────────────────────────────────────────────
    if (facture.notes) {
      const notesY = totauxY + 60;
      doc.rect(50, notesY, 495, 1).fill("#e5e7eb");
      doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold").text("Notes :", 50, notesY + 10);
      doc.fillColor(GRAY).fontSize(9).font("Helvetica").text(facture.notes, 50, notesY + 24, { width: 495 });
    }

    // ── Pied de page ─────────────────────────────────────────────────────────
    doc.rect(0, 780, 595, 62).fill(NAVY);
    doc.fillColor("white").fontSize(8).font("Helvetica")
      .text("Institut Taxi — Centre de Formation Agréé", 50, 792, { align: "center", width: 495 });
    doc.fillColor(GOLD).fontSize(8)
      .text("Merci de votre confiance", 50, 808, { align: "center", width: 495 });

    doc.end();
  });
}
