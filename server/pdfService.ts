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


// Feuille d emargement

export interface EmargementStagiaire {
  nom: string;
  prenom: string | null;
  formation: string | null;
  financement: string | null;
}

export interface EmargementSession {
  titre: string;
  typeFormation: string;
  dateDebut: string;
  dateFin: string;
  heureDebut: string | null;
  heureFin: string | null;
  lieu: string | null;
  formateur: string | null;
}

export interface OrganismeInfo {
  nom: string | null;
  siret: string | null;
  nda: string | null;
  adresse: string | null;
  codePostal: string | null;
  ville: string | null;
  telephone: string | null;
  email: string | null;
  logoUrl: string | null;
}

export async function generateEmargementPdf(
  session: EmargementSession,
  stagiaires: EmargementStagiaire[],
  organisme?: OrganismeInfo | null,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 40, layout: "portrait" });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const orgNom = organisme?.nom ?? "INSTITUT TAXI";
    const orgSiret = organisme?.siret ? `SIRET : ${organisme.siret}` : "";
    const orgNda = organisme?.nda ? `NDA : ${organisme.nda}` : "";
    const orgAdresse = [organisme?.adresse, organisme?.codePostal, organisme?.ville].filter(Boolean).join(" - ");
    const orgContact = [organisme?.telephone, organisme?.email].filter(Boolean).join("  |  ");

    doc.rect(0, 0, 595, 100).fill(NAVY);
    doc.fillColor("white").fontSize(18).font("Helvetica-Bold").text(orgNom, 40, 20, { width: 350 });
    doc.fillColor(GOLD).fontSize(8).font("Helvetica");
    let infoY = 48;
    if (orgSiret || orgNda) {
      doc.text([orgSiret, orgNda].filter(Boolean).join("  |  "), 40, infoY, { width: 350 });
      infoY += 14;
    }
    if (orgAdresse) { doc.fillColor("white").text(orgAdresse, 40, infoY, { width: 350 }); infoY += 14; }
    if (orgContact) { doc.fillColor("white").text(orgContact, 40, infoY, { width: 350 }); }
    doc.fillColor("white").fontSize(14).font("Helvetica-Bold").text("FEUILLE D EMARGEMENT", 380, 25, { width: 175, align: "right" });
    doc.fillColor(GOLD).fontSize(9).font("Helvetica").text("A signer par les stagiaires", 380, 50, { width: 175, align: "right" });

    let y = 115;
    doc.rect(40, y, 515, 90).fill("#f0f4ff").stroke(NAVY);
    y += 10;
    doc.fillColor(NAVY).fontSize(11).font("Helvetica-Bold").text(session.titre, 50, y, { width: 505 });
    y += 18;
    doc.fillColor(GRAY).fontSize(9).font("Helvetica");
    const dateStr = session.dateDebut === session.dateFin
      ? `Le ${session.dateDebut}`
      : `Du ${session.dateDebut} au ${session.dateFin}`;
    const heuresStr = session.heureDebut && session.heureFin
      ? `  -  ${session.heureDebut} - ${session.heureFin}` : "";
    doc.text(`Date : ${dateStr}${heuresStr}`, 50, y, { width: 250 });
    if (session.lieu) doc.text(`Lieu : ${session.lieu}`, 310, y, { width: 245 });
    y += 16;
    doc.text(`Type : ${session.typeFormation}`, 50, y, { width: 250 });
    if (session.formateur) doc.text(`Formateur : ${session.formateur}`, 310, y, { width: 245 });
    y += 16;
    doc.text(`Nombre de stagiaires : ${stagiaires.length}`, 50, y, { width: 505 });
    y += 30;

    const colWidths = [30, 155, 110, 85, 55, 55, 25];
    const colX = [40, 70, 225, 335, 420, 475, 530];
    const headers = ["N", "Nom complet", "Formation", "Financement", "Matin", "Apres-midi", ""];

    const drawHeaders = (yy: number) => {
      doc.rect(40, yy, 515, 22).fill(NAVY);
      doc.fillColor("white").fontSize(8).font("Helvetica-Bold");
      headers.forEach((h, i) => {
        const align = i >= 4 ? "center" : "left";
        doc.text(h, colX[i], yy + 7, { width: colWidths[i], align });
      });
    };
    drawHeaders(y);
    y += 22;

    stagiaires.forEach((s, idx) => {
      const rowH = 28;
      const bg = idx % 2 === 0 ? "#ffffff" : "#f8faff";
      doc.rect(40, y, 515, rowH).fill(bg).stroke("#e5e7eb");
      const fullName = `${(s.prenom ?? "").trim()} ${s.nom.trim()}`.trim().toUpperCase();
      const formation = s.formation ?? "-";
      const financement = s.financement ?? "-";
      doc.fillColor("#111827").fontSize(8).font("Helvetica");
      doc.text(String(idx + 1), colX[0], y + 10, { width: colWidths[0], align: "center" });
      doc.text(fullName, colX[1], y + 10, { width: colWidths[1] - 4 });
      doc.text(formation, colX[2], y + 10, { width: colWidths[2] - 4 });
      doc.text(financement, colX[3], y + 10, { width: colWidths[3] - 4 });
      [colX[4], colX[5]].forEach(cx => { doc.rect(cx + 15, y + 8, 12, 12).stroke(NAVY); });
      doc.moveTo(colX[6] + 2, y + 22).lineTo(colX[6] + colWidths[6] - 2, y + 22).stroke(GRAY);
      y += rowH;
      if (y > 750 && idx < stagiaires.length - 1) {
        doc.addPage();
        y = 40;
        drawHeaders(y);
        y += 22;
      }
    });

    y += 20;
    if (y > 700) { doc.addPage(); y = 40; }
    doc.rect(40, y, 515, 70).fill("#fffbeb").stroke(GOLD);
    y += 10;
    doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold")
      .text("Signature du formateur / responsable pedagogique :", 50, y, { width: 505 });
    y += 14;
    doc.fillColor(GRAY).fontSize(8).font("Helvetica")
      .text("Nom et prenom : ______________________________________", 50, y, { width: 250 });
    doc.text("Date : ______________________________", 310, y, { width: 245 });
    y += 20;
    doc.text("Signature :", 50, y, { width: 100 });
    doc.moveTo(120, y + 14).lineTo(340, y + 14).stroke(GRAY);

    doc.rect(0, 802, 595, 40).fill(NAVY);
    doc.fillColor("white").fontSize(7).font("Helvetica")
      .text(
        `${orgNom}  -  Document genere le ${new Date().toLocaleDateString("fr-FR")}  -  Conforme aux exigences Qualiopi`,
        40, 814, { align: "center", width: 515 }
      );

    doc.end();
  });
}
