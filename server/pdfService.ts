// ═══════════════════════════════════════════════════════════════════════════════
// SERVICE DE GÉNÉRATION DE DOCUMENTS PDF
//
// ⚠️  Le design (couleurs, header, footer, styles) est centralisé dans
//     server/documentTemplate.ts — modifier ce fichier pour changer le design
//     de TOUS les documents PDF.
//
// Ce fichier contient uniquement la LOGIQUE MÉTIER de chaque document :
//   - Factures / Devis
//   - Feuilles d'émargement
//   - Annuaire partenaires
//   - Planning théorique
//   - Planning pratique
// ═══════════════════════════════════════════════════════════════════════════════

import PDFDocument from "pdfkit";
import { Facture } from "../drizzle/schema";
import {
  PDF_COLORS,
  buildPdfColors,
  drawDocumentHeader,
  drawDocumentFooter,
  loadOrganismeLogo,
  createPdfDocument,
  OrganismeTemplate,
} from "./documentTemplate";

// ─── Types ────────────────────────────────────────────────────────────────────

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

// OrganismeInfo est maintenant un alias de OrganismeTemplate pour compatibilité
export type OrganismeInfo = OrganismeTemplate;

export interface PartenaireInfo {
  id: number;
  categorie: string;
  nom: string;
  contact: string | null;
  telephone: string | null;
  email: string | null;
  adresse: string | null;
  codePostal: string | null;
  ville: string | null;
  siteWeb: string | null;
  specialite: string | null;
  tarifs: string | null;
  horaires: string | null;
  notes: string | null;
  recommande: boolean;
}

// ─── Constantes de catégories partenaires ─────────────────────────────────────

const CATEGORIE_LABELS: Record<string, string> = {
  cabinet_comptable: "Cabinets comptables",
  assurance: "Assurances",
  medecin: "Médecins (visites médicales)",
  prefecture: "Préfectures",
  auto_ecole: "Auto-écoles",
  banque: "Banques",
  avocat: "Avocats",
  autre: "Autres partenaires",
};

const CATEGORIE_COLORS: Record<string, string> = {
  cabinet_comptable: "#3b82f6",
  assurance: "#22c55e",
  medecin: "#ef4444",
  prefecture: "#8b5cf6",
  auto_ecole: "#f59e0b",
  banque: "#06b6d4",
  avocat: "#ec4899",
  autre: "#6b7280",
};

const FORMULE_COLORS: Record<string, { bg: string; text: string }> = {
  jour: { bg: "#fef3c7", text: "#92400e" },
  soir: { bg: "#e0e7ff", text: "#3730a3" },
  weekend: { bg: "#d1fae5", text: "#065f46" },
};

const FORMATION_BG: Record<string, string> = {
  taxi_vtc: "#dbeafe",
  taxi: "#fef9c3",
  vtc: "#cffafe",
  passerelle: "#ede9fe",
};

// ─── Utilitaire de formatage de date ──────────────────────────────────────────

function formatDateFrPdf(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

// ═══════════════════════════════════════════════════════════════════════════════
// FACTURE / DEVIS
// ═══════════════════════════════════════════════════════════════════════════════

export async function generateFacturePdf(
  facture: Facture,
  organisme?: OrganismeTemplate | null,
): Promise<Buffer> {
  // Charger le logo et le cachet en amont (opérations async, avant création du document)
  const logoBuffer = await loadOrganismeLogo(organisme);
  const cachetBuffer = organisme?.cachetUrl ? await (async () => {
    const { loadOrganismeCachet } = await import('./documentTemplate');
    return loadOrganismeCachet(organisme);
  })() : null;

  const { doc, getBuffer } = createPdfDocument();
  const bufferPromise = getBuffer();

    const colors = buildPdfColors(organisme);
    const lignes = (facture.lignes as { description: string; quantite: number; prixUnitaire: number; tva: number }[]) || [];
    const totalHT = parseFloat(String(facture.totalHT) || "0");
    const totalTVA = parseFloat(String(facture.totalTVA) || "0");
    const totalTTC = parseFloat(String(facture.totalTTC) || "0");
    const remise = parseFloat(String(facture.remise) || "0");

    // ── En-tête universel ────────────────────────────────────────────────────
    const docLabel = facture.type === "devis" ? "DEVIS" : "FACTURE";
    drawDocumentHeader(doc, organisme ?? {}, docLabel, facture.numero, logoBuffer);

    // ── Infos document ───────────────────────────────────────────────────────
    const infoY = 118;
    // Bloc infos gauche
    doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold")
      .text("Date d'émission :", 50, infoY, { width: 110, lineBreak: false });
    doc.fillColor(colors.dark).fontSize(8).font("Helvetica")
      .text(facture.dateEmission, 165, infoY, { lineBreak: false });
    if (facture.dateEcheance) {
      doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold")
        .text("Date d'\u00e9ch\u00e9ance :", 50, infoY + 13, { width: 110, lineBreak: false });
      doc.fillColor(colors.dark).fontSize(8).font("Helvetica")
        .text(facture.dateEcheance, 165, infoY + 13, { lineBreak: false });
    }
    // Statut badge (droite) — affich\u00e9 uniquement si diff\u00e9rent de Brouillon
    if (facture.statut && facture.statut !== "Brouillon") {
      const statutColors: Record<string, string> = {
        Envoy\u00e9: "#2563eb",
        Pay\u00e9: "#16a34a",
        Annul\u00e9: "#dc2626",
      };
      const statutColor = statutColors[facture.statut] || colors.gray;
      doc.roundedRect(400, infoY - 2, 145, 20, 4).fill(statutColor);
      doc.fillColor(colors.white).fontSize(9).font("Helvetica-Bold")
        .text(facture.statut, 400, infoY + 4, { align: "center", width: 145, lineBreak: false });
    }

    // ── Client ───────────────────────────────────────────────────────────────
    const clientY = 150;
    const clientBoxH = facture.adresseClient ? 90 : 76;
    doc.rect(50, clientY, 495, clientBoxH).fill(colors.light);
    doc.rect(50, clientY, 495, clientBoxH).stroke(colors.border);
    doc.rect(50, clientY, 4, clientBoxH).fill(colors.navy); // barre lat\u00e9rale
    doc.fillColor(colors.navy).fontSize(7).font("Helvetica-Bold")
      .text("DESTINATAIRE", 62, clientY + 8, { lineBreak: false });
    doc.fillColor(colors.dark).fontSize(10).font("Helvetica-Bold")
      .text(facture.nomClient, 62, clientY + 22, { lineBreak: false });
    doc.fillColor(colors.gray).fontSize(8).font("Helvetica");
    if (facture.emailClient) doc.text(facture.emailClient, 62, clientY + 38, { lineBreak: false });
    if (facture.adresseClient) doc.text(facture.adresseClient, 62, clientY + 52, { width: 460, lineBreak: false });

    // ── Tableau des lignes ───────────────────────────────────────────────────
    const tableY = 242;
    // Colonnes : Description | Qt\u00e9 | Prix HT | TVA | Total
    const colWidths = [245, 45, 80, 50, 75];
    const colX     = [50,  295, 340, 420, 470];
    const headers  = ["Description", "Qt\u00e9", "Prix HT", "TVA", "Total"];

    // En-t\u00eate tableau
    doc.rect(50, tableY, 495, 20).fill(colors.navy);
    doc.fillColor(colors.white).fontSize(8).font("Helvetica-Bold");
    headers.forEach((h, i) => {
      const align = i === 0 ? "left" : i === 1 ? "center" : "right";
      doc.text(h, colX[i]!, tableY + 5, { width: colWidths[i], align, lineBreak: false });
    });

    // Lignes
    let rowY = tableY + 20;
    lignes.forEach((ligne, idx) => {
      const bg = idx % 2 === 0 ? colors.white : colors.light;
      doc.rect(50, rowY, 495, 20).fill(bg);

      const ligneHT = ligne.quantite * ligne.prixUnitaire;
      doc.fillColor(colors.dark).fontSize(8).font("Helvetica");
      doc.text(ligne.description, colX[0]!, rowY + 5, { width: colWidths[0], align: "left",   lineBreak: false });
      doc.text(String(ligne.quantite), colX[1]!, rowY + 5, { width: colWidths[1], align: "center", lineBreak: false });
      doc.text(`${ligne.prixUnitaire.toFixed(2)} \u20ac`, colX[2]!, rowY + 5, { width: colWidths[2], align: "right",  lineBreak: false });
      doc.text(`${ligne.tva}%`, colX[3]!, rowY + 5, { width: colWidths[3], align: "right",  lineBreak: false });
      doc.text(`${ligneHT.toFixed(2)} \u20ac`, colX[4]!, rowY + 5, { width: colWidths[4], align: "right",  lineBreak: false });

      rowY += 20;
    });

    // Bordure tableau
    doc.rect(50, tableY, 495, rowY - tableY).stroke(colors.border);

    // ── Totaux ───────────────────────────────────────────────────────────────
    const totauxX = 350;
    let totauxY = rowY + 14;

    const addTotalLine = (label: string, value: string, bold = false, color = colors.dark) => {
      doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text(label, totauxX, totauxY, { width: 120, lineBreak: false });
      doc.fillColor(color).fontSize(8).font(bold ? "Helvetica-Bold" : "Helvetica")
        .text(value, totauxX + 120, totauxY, { width: 75, align: "right", lineBreak: false });
      totauxY += 14;
    };

    addTotalLine("Sous-total HT", `${totalHT.toFixed(2)} €`);
    if (remise > 0) addTotalLine(`Remise (${remise}%)`, `-${(totalHT * remise / 100).toFixed(2)} €`, false, "#dc2626");
    addTotalLine("TVA", `${totalTVA.toFixed(2)} €`);

    // Ligne séparatrice
    doc.moveTo(totauxX, totauxY).lineTo(totauxX + 195, totauxY).stroke(colors.navy);
    totauxY += 6;

    // Total TTC
    doc.rect(totauxX - 5, totauxY - 3, 200, 24).fill(colors.navy);
    doc.fillColor(colors.white).fontSize(10).font("Helvetica-Bold")
      .text("TOTAL TTC", totauxX, totauxY + 3, { width: 120, lineBreak: false });
    doc.fillColor(colors.gold).fontSize(12).font("Helvetica-Bold")
      .text(`${totalTTC.toFixed(2)} €`, totauxX + 120, totauxY + 2, { width: 75, align: "right", lineBreak: false });

    // ── Mention TVA + IBAN/BIC + Conditions de paiement ────────────────────
    let infoBlockY = totauxY + 28;
    doc.rect(50, infoBlockY, 495, 1).fill(colors.border);
    infoBlockY += 6;
    if (organisme?.exoneréTVA !== false) {
      doc.fillColor(colors.gray).fontSize(7).font("Helvetica-Oblique")
        .text("TVA non applicable \u2013 article 261-4-4\u00b0 du CGI. Organisme de formation exon\u00e9r\u00e9 de TVA.",
          50, infoBlockY, { width: 495, lineBreak: false });
      infoBlockY += 14;
    } else if (organisme?.tvaIntracommunautaire) {
      doc.fillColor(colors.gray).fontSize(7).font("Helvetica-Oblique")
        .text(`TVA Intracommunautaire : ${organisme.tvaIntracommunautaire}`,
          50, infoBlockY, { width: 495, lineBreak: false });
      infoBlockY += 14;
    }

    // Coordonn\u00e9es bancaires sous les totaux
    if (organisme?.iban || organisme?.bic) {
      doc.fillColor(colors.navy).fontSize(7).font("Helvetica-Bold")
        .text("COORDONN\u00c9ES BANCAIRES", 50, infoBlockY, { lineBreak: false });
      infoBlockY += 11;
      if (organisme.iban) {
        doc.fillColor(colors.navy).fontSize(7).font("Helvetica-Bold").text("IBAN :", 50, infoBlockY, { lineBreak: false });
        doc.fillColor(colors.dark).fontSize(7).font("Helvetica").text(organisme.iban, 85, infoBlockY, { lineBreak: false });
        infoBlockY += 11;
      }
      if (organisme.bic) {
        doc.fillColor(colors.navy).fontSize(7).font("Helvetica-Bold").text("BIC :", 50, infoBlockY, { lineBreak: false });
        doc.fillColor(colors.dark).fontSize(7).font("Helvetica").text(organisme.bic, 85, infoBlockY, { lineBreak: false });
        infoBlockY += 11;
      }
    }

    // Conditions de paiement
    const conditionsPaiement = (facture as any).conditionsPaiement as string | null | undefined;
    if (conditionsPaiement) {
      doc.fillColor(colors.navy).fontSize(7).font("Helvetica-Bold")
        .text("Conditions de paiement :", 50, infoBlockY, { lineBreak: false });
      doc.fillColor(colors.dark).fontSize(7).font("Helvetica")
        .text(conditionsPaiement, 175, infoBlockY, { lineBreak: false });
      infoBlockY += 11;
    }

    // ── Notes ────────────────────────────────────────────────────────────────
    if (facture.notes) {
      const notesY = infoBlockY + 6;
      doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text("Notes :", 50, notesY, { lineBreak: false });
      doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text(facture.notes, 50, notesY + 13, { width: 495, lineBreak: false });
      infoBlockY = notesY + 26;
    }

    // ── Cachet / Signature organisme ─────────────────────────────────────────
    const cachetY = infoBlockY + 10;
    if (cachetBuffer) {
      doc.fillColor(colors.navy).fontSize(7).font("Helvetica-Bold")
        .text("Cachet et signature de l'organisme", 50, cachetY, { lineBreak: false });
      try {
        doc.image(cachetBuffer as Buffer, 50, cachetY + 10, { fit: [120, 60] });
      } catch { /* image non rendue */ }
    }

    // ── Pied de page universel ────────────────────────────────────────────────
    drawDocumentFooter(doc, organisme ?? {}, "Merci de votre confiance");

    doc.end();
    return bufferPromise;
}

// ═══════════════════════════════════════════════════════════════════════════════
// FEUILLE D'ÉMARGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

export async function generateEmargementPdf(
  session: EmargementSession,
  stagiaires: EmargementStagiaire[],
  organisme?: OrganismeInfo | null,
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(organisme);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 40, layout: "portrait" });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const colors = buildPdfColors(organisme);

    // ── En-tête universel ────────────────────────────────────────────────────
    drawDocumentHeader(doc, organisme ?? {}, "FEUILLE\nD'ÉMARGEMENT", "À signer par les stagiaires", logoBuffer);

    let y = 115;
    // Bloc info session — dates/horaires laissés vierges (à remplir au stylo)
    doc.rect(40, y, 515, 90).fill("#f0f4ff").stroke(colors.navy);
    y += 10;
    doc.fillColor(colors.navy).fontSize(11).font("Helvetica-Bold").text(session.titre, 50, y, { width: 505 });
    y += 18;
    doc.fillColor(colors.gray).fontSize(9).font("Helvetica");
    // Semaine / Date : ligne vierge à remplir au stylo
    doc.text("Semaine / Date : ", 50, y, { continued: true, width: 180 });
    doc.moveTo(195, y + 11).lineTo(380, y + 11).stroke(colors.gray);
    if (session.lieu) doc.text(`Lieu : ${session.lieu}`, 310, y, { width: 245 });
    y += 16;
    // Horaires : ligne vierge à remplir au stylo
    doc.text("Horaires : ", 50, y, { continued: true, width: 100 });
    doc.moveTo(130, y + 11).lineTo(300, y + 11).stroke(colors.gray);
    if (session.formateur) doc.text(`Formateur : ${session.formateur}`, 310, y, { width: 245 });
    y += 16;
    doc.fillColor(colors.gray).fontSize(9).font("Helvetica")
      .text(`Nombre de stagiaires : ${stagiaires.length}`, 50, y, { width: 505 });
    y += 30;

    // Tableau avec grandes cases de signature (hauteur 42px par ligne)
    const colWidths = [25, 175, 120, 90, 52, 52];
    const colX =     [40,  65, 240, 360, 450, 502];
    const tableHeaders = ["N°", "Nom complet", "Formation", "Financement", "Matin", "Après-midi"];
    const rowH = 42; // hauteur suffisante pour signer

    const drawHeaders = (yy: number) => {
      doc.rect(40, yy, 514, 22).fill(colors.navy);
      doc.fillColor(colors.white).fontSize(8).font("Helvetica-Bold");
      tableHeaders.forEach((h, i) => {
        const align = i >= 4 ? "center" : "left";
        doc.text(h, colX[i]!, yy + 7, { width: colWidths[i], align });
      });
    };
    drawHeaders(y);
    y += 22;

    stagiaires.forEach((s, idx) => {
      const bg = idx % 2 === 0 ? colors.white : "#f8faff";
      doc.rect(40, y, 514, rowH).fill(bg).stroke(colors.border);
      const fullName = `${(s.prenom ?? "").trim()} ${s.nom.trim()}`.trim().toUpperCase();
      const formation = s.formation ?? "-";
      const financement = s.financement ?? "-";
      doc.fillColor(colors.dark).fontSize(8).font("Helvetica");
      doc.text(String(idx + 1), colX[0]!, y + (rowH / 2) - 4, { width: colWidths[0], align: "center" });
      doc.text(fullName, colX[1]!, y + (rowH / 2) - 4, { width: colWidths[1]! - 4 });
      doc.text(formation, colX[2]!, y + (rowH / 2) - 4, { width: colWidths[2]! - 4 });
      doc.text(financement, colX[3]!, y + (rowH / 2) - 4, { width: colWidths[3]! - 4 });
      // Cases de signature larges et hautes pour signer confortablement
      [colX[4]!, colX[5]!].forEach(cx => {
        doc.rect(cx + 2, y + 4, colWidths[4] - 4, rowH - 8).stroke(colors.navy);
      });
      // Séparateur vertical entre les colonnes
      doc.moveTo(colX[4]!, y).lineTo(colX[4]!, y + rowH).stroke(colors.border);
      doc.moveTo(colX[5]!, y).lineTo(colX[5]!, y + rowH).stroke(colors.border);
      y += rowH;
      if (y > 730 && idx < stagiaires.length - 1) {
        doc.addPage();
        y = 40;
        drawHeaders(y);
        y += 22;
      }
    });

    y += 20;
    if (y > 700) { doc.addPage(); y = 40; }
    doc.rect(40, y, 515, 70).fill("#fffbeb").stroke(colors.gold);
    y += 10;
    doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold")
      .text("Signature du formateur / responsable pedagogique :", 50, y, { width: 505 });
    y += 14;
    doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
      .text("Nom et prenom : ______________________________________", 50, y, { width: 250 });
    doc.text("Date : ______________________________", 310, y, { width: 245 });
    y += 20;
    doc.text("Signature :", 50, y, { width: 100 });
    doc.moveTo(120, y + 14).lineTo(340, y + 14).stroke(colors.gray);

    // ── Pied de page universel ────────────────────────────────────────────────
    drawDocumentFooter(doc, organisme ?? {}, "Conforme aux exigences Qualiopi");

    doc.end();
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// ANNUAIRE PARTENAIRES
// ═══════════════════════════════════════════════════════════════════════════════

export async function generatePartenairesPdf(
  partenaires: PartenaireInfo[],
  organisme?: OrganismeInfo | null,
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(organisme);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 40, layout: "portrait" });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const colors = buildPdfColors(organisme);

    // ── En-tête universel ────────────────────────────────────────────────────
    drawDocumentHeader(doc, organisme ?? {}, "ANNUAIRE\nPARTENAIRES", `${partenaires.length} contact${partenaires.length > 1 ? "s" : ""}`, logoBuffer);

    // ── Intro ────────────────────────────────────────────────────────────────
    let y = 120;
    doc.rect(40, y, 515, 40).fill("#f0f4ff");
    doc.fillColor(colors.navy).fontSize(9).font("Helvetica")
      .text(
        "Voici une sélection de partenaires professionnels que nous recommandons pour vous accompagner dans vos démarches. N'hésitez pas à les contacter de notre part.",
        50, y + 10, { width: 495, align: "center" }
      );
    y += 55;

    // ── Grouper par catégorie ────────────────────────────────────────────────
    const grouped: Record<string, PartenaireInfo[]> = {};
    for (const p of partenaires) {
      if (!grouped[p.categorie]) grouped[p.categorie] = [];
      grouped[p.categorie].push(p);
    }

    const orderedCats = [
      "cabinet_comptable", "assurance", "medecin", "prefecture",
      "auto_ecole", "banque", "avocat", "autre",
    ].filter(cat => grouped[cat]?.length);

    for (const cat of orderedCats) {
      const items = grouped[cat]!;
      const catLabel = CATEGORIE_LABELS[cat] ?? cat;
      const catColor = CATEGORIE_COLORS[cat] ?? colors.gray;

      if (y > 680) { doc.addPage(); y = 40; }

      // Titre catégorie
      doc.rect(40, y, 515, 24).fill(catColor);
      doc.fillColor(colors.white).fontSize(11).font("Helvetica-Bold")
        .text(`${catLabel}  (${items.length})`, 50, y + 6, { width: 495 });
      y += 32;

      for (const p of items) {
        let cardH = 60;
        if (p.adresse || p.ville) cardH += 14;
        if (p.horaires) cardH += 14;
        if (p.tarifs) cardH += 14;
        if (p.notes) cardH += 14;

        if (y + cardH > 760) { doc.addPage(); y = 40; }

        const cardTop = y;
        doc.rect(40, y, 515, cardH).fill("#fafafa").stroke(colors.border);
        doc.rect(40, y, 4, cardH).fill(catColor);
        y += 8;

        doc.fillColor(colors.navy).fontSize(11).font("Helvetica-Bold")
          .text(p.nom, 54, y, { width: 350 });
        if (p.recommande) {
          doc.fillColor(colors.gold).fontSize(8).font("Helvetica-Bold")
            .text("★ RECOMMANDÉ", 420, y + 2, { width: 130, align: "right" });
        }
        y += 16;

        const infoParts: string[] = [];
        if (p.contact) infoParts.push(`Contact : ${p.contact}`);
        if (p.specialite) infoParts.push(p.specialite);
        if (infoParts.length) {
          doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
            .text(infoParts.join("  |  "), 54, y, { width: 495 });
          y += 14;
        }

        const contactParts: string[] = [];
        if (p.telephone) contactParts.push(`Tél : ${p.telephone}`);
        if (p.email) contactParts.push(`Email : ${p.email}`);
        if (contactParts.length) {
          doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
            .text(contactParts.join("     "), 54, y, { width: 495 });
          y += 14;
        }

        if (p.adresse || p.ville) {
          const addr = [p.adresse, p.codePostal, p.ville].filter(Boolean).join(", ");
          doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
            .text(`Adresse : ${addr}`, 54, y, { width: 495 });
          y += 14;
        }

        if (p.siteWeb) {
          doc.fillColor("#2563eb").fontSize(8).font("Helvetica")
            .text(`Web : ${p.siteWeb}`, 54, y, { width: 495 });
          y += 14;
        }

        if (p.horaires) {
          doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
            .text(`Horaires : ${p.horaires}`, 54, y, { width: 495 });
          y += 14;
        }

        if (p.tarifs) {
          doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
            .text(`Tarifs : ${p.tarifs}`, 54, y, { width: 495 });
          y += 14;
        }

        if (p.notes) {
          doc.fillColor(colors.gray).fontSize(8).font("Helvetica-Oblique")
            .text(p.notes, 54, y, { width: 495 });
          y += 14;
        }

        y = cardTop + cardH + 8;
      }

      y += 8;
    }

    // ── Pied de page universel ────────────────────────────────────────────────
    drawDocumentFooter(doc, organisme ?? {}, "Document confidentiel");

    doc.end();
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// PLANNING THÉORIQUE PDF
// ═══════════════════════════════════════════════════════════════════════════════

interface PlanningTheoriquePdfData {
  titre: string;
  formule: string;
  dateDebut: string;
  dateFin: string;
  heureDebut: string;
  heureFin: string;
  creneaux: {
    date: string;
    jour: string;
    module: string;
    formateur: string;
    formationType: string;
    colonne: string;
  }[];
  organisme?: OrganismeTemplate | null;
}

export async function generatePlanningTheoriquePdf(data: PlanningTheoriquePdfData): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(data.organisme);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 30 });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const colors = buildPdfColors(data.organisme);
    const pageW = 842;
    const margin = 30;
    const contentW = pageW - margin * 2;

    // ── En-tête ──────────────────────────────────────────────────────────────
    doc.rect(0, 0, pageW, 80).fill(colors.navy);
    doc.fillColor(colors.white).fontSize(18).font("Helvetica-Bold")
      .text(data.titre.toUpperCase(), margin, 15, { width: contentW, align: "center" });

    const formuleLabel = data.formule === "jour" ? "JOUR" : data.formule === "soir" ? "SOIR" : "WEEKEND";
    const formuleColor = FORMULE_COLORS[data.formule] ?? FORMULE_COLORS.jour!;
    doc.fillColor(formuleColor.text).fontSize(12)
      .text(`FORMULE ${formuleLabel} — ${data.heureDebut} à ${data.heureFin}`, margin, 42, { width: contentW, align: "center" });

    doc.fillColor("#d1d5db").fontSize(9)
      .text(`Du ${formatDateFrPdf(data.dateDebut)} au ${formatDateFrPdf(data.dateFin)}`, margin, 58, { width: contentW, align: "center" });

    if (data.organisme?.nom) {
      doc.fillColor("#9ca3af").fontSize(8)
        .text(data.organisme.nom, margin, 68, { width: contentW, align: "center" });
    }

    let y = 95;

    // ── Grouper par semaine ──────────────────────────────────────────────────
    const allDates = Array.from(new Set(data.creneaux.map(c => c.date))).sort();
    const weeks: string[][] = [];
    let currentWeek: string[] = [];
    allDates.forEach((d, i) => {
      currentWeek.push(d);
      const dayOfWeek = new Date(d).getDay();
      const nextDate = allDates[i + 1];
      if (!nextDate || dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6) {
        weeks.push(currentWeek);
        currentWeek = [];
      } else {
        const nextDay = new Date(nextDate!).getDay();
        if (nextDay <= dayOfWeek && nextDay !== 0) {
          weeks.push(currentWeek);
          currentWeek = [];
        }
      }
    });
    if (currentWeek.length > 0) weeks.push(currentWeek);

    // ── Dessiner chaque semaine ──────────────────────────────────────────────
    weeks.forEach((week, wi) => {
      const weekCreneaux = data.creneaux.filter(c => week.includes(c.date));
      const hasSecondaire = weekCreneaux.some(c => c.colonne === "secondaire");
      const mainType = weekCreneaux.find(c => c.colonne === "principale")?.formationType ?? "taxi_vtc";
      const mainLabel = mainType === "taxi_vtc" ? "TAXI/VTC" : mainType === "passerelle" ? "PASSERELLE" : mainType.toUpperCase();

      const tableHeight = 25 + week.length * 22;
      if (y + tableHeight + 30 > 560) {
        doc.addPage({ size: "A4", layout: "landscape", margin: 30 });
        y = 30;
      }

      const bgColor = FORMATION_BG[mainType] ?? FORMATION_BG.taxi_vtc!;
      doc.rect(margin, y, contentW, 22).fill(bgColor);
      doc.fillColor(colors.navy).fontSize(10).font("Helvetica-Bold")
        .text(`${mainLabel} — Semaine ${wi + 1} (${formatDateFrPdf(week[0]!)} au ${formatDateFrPdf(week[week.length - 1]!)})`, margin + 8, y + 5);
      y += 22;

      const colWidths = hasSecondaire
        ? [80, 80, 200, 120, 200, 100]
        : [80, 100, 350, 150];
      doc.rect(margin, y, contentW, 20).fill("#f3f4f6");
      doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold");
      let x = margin + 5;
      const weekHeaders = hasSecondaire
        ? ["Jour", "Date", "Module", "Formateur", "Module (2)", "Formateur (2)"]
        : ["Jour", "Date", "Module", "Formateur"];
      weekHeaders.forEach((h, i) => {
        doc.text(h, x, y + 5, { width: colWidths[i]! });
        x += colWidths[i]!;
      });
      y += 20;

      week.forEach((date, ri) => {
        const principal = weekCreneaux.find(c => c.date === date && c.colonne === "principale");
        const secondaire = weekCreneaux.find(c => c.date === date && c.colonne === "secondaire");
        const d = new Date(date);
        const jourName = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"][d.getDay()];

        if (ri % 2 === 0) doc.rect(margin, y, contentW, 20).fill("#fafafa");
        else doc.rect(margin, y, contentW, 20).fill(colors.white);

        doc.fillColor("#374151").fontSize(8).font("Helvetica-Oblique");
        x = margin + 5;
        doc.text(jourName!, x, y + 5, { width: colWidths[0]! });
        x += colWidths[0]!;
        doc.font("Helvetica").text(formatDateFrPdf(date), x, y + 5, { width: colWidths[1]! });
        x += colWidths[1]!;

        if (principal) {
          const modBg = FORMATION_BG[principal.formationType] ?? "#dbeafe";
          doc.rect(x, y + 2, colWidths[2]! - 10, 16).fillAndStroke(modBg, modBg);
          doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold")
            .text(principal.module, x + 4, y + 5, { width: colWidths[2]! - 15 });
          x += colWidths[2]!;
          doc.fillColor("#374151").font("Helvetica")
            .text(principal.formateur, x, y + 5, { width: colWidths[3]! });
          x += colWidths[3]!;
        } else {
          doc.fillColor("#d1d5db").text("—", x, y + 5);
          x += colWidths[2]! + colWidths[3]!;
        }

        if (hasSecondaire) {
          if (secondaire) {
            const modBg = FORMATION_BG[secondaire.formationType] ?? "#cffafe";
            doc.rect(x, y + 2, colWidths[4]! - 10, 16).fillAndStroke(modBg, modBg);
            doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold")
              .text(secondaire.module, x + 4, y + 5, { width: colWidths[4]! - 15 });
            x += colWidths[4]!;
            doc.fillColor("#374151").font("Helvetica")
              .text(secondaire.formateur, x, y + 5, { width: colWidths[5]! });
          } else {
            doc.fillColor("#d1d5db").text("—", x, y + 5);
          }
        }

        y += 20;
      });

      y += 10;
    });

    // ── Pied de page universel ────────────────────────────────────────────────
    doc.rect(0, 560, pageW, 35).fill(colors.navy);
    const orgNom = data.organisme?.nom || "";
    doc.fillColor(colors.white).fontSize(7).font("Helvetica")
      .text(orgNom ? `${orgNom} — Planning théorique` : "Planning théorique", margin, 568, { width: contentW, align: "center" });
    const contact = [data.organisme?.telephone, data.organisme?.email].filter(Boolean).join(" | ");
    if (contact) {
      doc.fillColor(colors.gold).fontSize(7)
        .text(contact, margin, 578, { width: contentW, align: "center" });
    }

    doc.end();
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// PLANNING PRATIQUE PDF
// ═══════════════════════════════════════════════════════════════════════════════

interface PlanningPratiquePdfData {
  titre: string;
  lieu?: string;
  adresse?: string;
  formateurNom?: string;
  formateurTelephone?: string;
  dates: string[];
  creneaux: {
    heureDebut: string;
    heureFin: string;
    stagiaireId?: number | null;
    stagiaireNom?: string;
    stagiairePrenom?: string;
    intitule: string;
  }[];
  organisme?: OrganismeTemplate | null;
}

export async function generatePlanningPratiquePdf(data: PlanningPratiquePdfData): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(data.organisme);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 25 });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const colors = buildPdfColors(data.organisme);
    const pageW = 842;
    const margin = 25;
    const contentW = pageW - margin * 2;

    // ── En-tête ──────────────────────────────────────────────────────────────
    doc.rect(0, 0, pageW, 85).fill(colors.navy);

    doc.fillColor(colors.white).fontSize(16).font("Helvetica-Bold")
      .text(data.titre.toUpperCase(), margin, 12, { width: contentW, align: "center" });

    const datesLabel = data.dates.map(d => {
      const dt = new Date(d);
      return dt.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    }).join(" / ");
    doc.fillColor(colors.gold).fontSize(10).font("Helvetica-Bold")
      .text(datesLabel, margin, 35, { width: contentW, align: "center" });

    let infoLine = "";
    if (data.adresse) infoLine += `📍 ${data.adresse}`;
    if (data.formateurNom) infoLine += `  |  Formateur : ${data.formateurNom}`;
    if (data.formateurTelephone) infoLine += ` (${data.formateurTelephone})`;
    if (infoLine) {
      doc.fillColor("#d1d5db").fontSize(8).font("Helvetica")
        .text(infoLine, margin, 52, { width: contentW, align: "center" });
    }

    if (data.organisme?.nom) {
      doc.fillColor("#9ca3af").fontSize(8)
        .text(data.organisme.nom, margin, 65, { width: contentW, align: "center" });
    }

    let y = 95;

    // ── Table header ─────────────────────────────────────────────────────────
    const sigCols = data.dates.length;
    const fixedW = 60 + 120 + 100 + 80;
    const sigColW = Math.min(90, (contentW - fixedW) / Math.max(sigCols, 1));
    const colWidths = [60, 120, 100, 80, ...data.dates.map(() => sigColW)];

    doc.rect(margin, y, contentW, 28).fill(colors.gold);
    doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold");
    let x = margin + 4;
    const tableHeaders = ["INTITULÉ", "NOM", "PRÉNOM", "HORAIRES"];
    data.dates.forEach(d => {
      tableHeaders.push(`SIGNATURE\n${formatDateFrPdf(d)}`);
    });
    tableHeaders.forEach((h, i) => {
      doc.text(h, x, y + 4, { width: colWidths[i]!, align: "center" });
      x += colWidths[i]!;
    });
    y += 28;

    // ── Rows ─────────────────────────────────────────────────────────────────
    data.creneaux.forEach((c, ri) => {
      if (y + 22 > 560) {
        doc.addPage({ size: "A4", layout: "landscape", margin: 25 });
        y = 30;
        doc.rect(margin, y, contentW, 28).fill(colors.gold);
        doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold");
        x = margin + 4;
        tableHeaders.forEach((h, i) => {
          doc.text(h, x, y + 4, { width: colWidths[i]!, align: "center" });
          x += colWidths[i]!;
        });
        y += 28;
      }

      const rowBg = ri % 2 === 0 ? colors.white : "#f9fafb";
      doc.rect(margin, y, contentW, 20).fill(rowBg);
      doc.moveTo(margin, y + 20).lineTo(margin + contentW, y + 20).strokeColor(colors.border).lineWidth(0.5).stroke();

      x = margin + 4;
      doc.fontSize(8).font("Helvetica");

      const intBg = c.intitule === "vtc" ? "#cffafe" : c.intitule === "taxi" ? "#fef9c3" : "#dbeafe";
      const intColor = c.intitule === "vtc" ? "#0e7490" : c.intitule === "taxi" ? "#92400e" : "#1e40af";
      doc.rect(x, y + 3, colWidths[0]! - 8, 14).fillAndStroke(intBg, intBg);
      doc.fillColor(intColor).font("Helvetica-Bold")
        .text(c.intitule?.toUpperCase() ?? "", x + 2, y + 5, { width: colWidths[0]! - 10, align: "center" });
      x += colWidths[0]!;

      doc.fillColor(colors.dark).font("Helvetica-Bold")
        .text(c.stagiaireNom ?? "—", x, y + 5, { width: colWidths[1]! });
      x += colWidths[1]!;

      doc.fillColor("#374151").font("Helvetica")
        .text(c.stagiairePrenom ?? "—", x, y + 5, { width: colWidths[2]! });
      x += colWidths[2]!;

      doc.fillColor(colors.gray).font("Helvetica")
        .text(`${c.heureDebut} à ${c.heureFin}`, x, y + 5, { width: colWidths[3]!, align: "center" });
      x += colWidths[3]!;

      data.dates.forEach((_, si) => {
        doc.rect(x + 4, y + 3, colWidths[4 + si]! - 8, 14)
          .strokeColor("#d1d5db").lineWidth(0.5).stroke();
        x += colWidths[4 + si]!;
      });

      y += 20;
    });

    // ── Pied de page universel ────────────────────────────────────────────────
    const footerY = Math.max(y + 15, 560);
    doc.rect(0, footerY, pageW, 35).fill(colors.navy);
    const orgNom = data.organisme?.nom || "";
    doc.fillColor(colors.white).fontSize(7).font("Helvetica")
      .text(orgNom ? `${orgNom} — Planning pratique` : "Planning pratique", margin, footerY + 8, { width: contentW, align: "center" });
    const contact = [data.organisme?.telephone, data.organisme?.email].filter(Boolean).join(" | ");
    if (contact) {
      doc.fillColor(colors.gold).fontSize(7)
        .text(contact, margin, footerY + 18, { width: contentW, align: "center" });
    }

    doc.end();
  });
}
