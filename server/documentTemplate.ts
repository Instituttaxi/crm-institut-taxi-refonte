// ═══════════════════════════════════════════════════════════════════════════════
// TEMPLATE PDF UNIVERSEL — CRM Institut Taxi
//
// Ce fichier est l'unique source de vérité pour le design de tous les documents
// PDF générés par le CRM. Toute modification de design (couleurs, typographie,
// header, footer, styles) doit être faite ICI et s'appliquera automatiquement
// à tous les documents.
//
// UTILISATION :
//   import { drawDocumentHeader, drawDocumentFooter, PDF_STYLES, PDF_LAYOUT,
//            drawSectionTitle, drawInfoBox } from "./documentTemplate";
//
// STRUCTURE D'UN DOCUMENT :
//   1. drawDocumentHeader(doc, org, docTitle)   → en-tête avec logo/infos organisme
//   2. [contenu spécifique au document]
//   3. drawDocumentFooter(doc, org, mention?)   → pied de page avec SIRET/mentions
//
// ═══════════════════════════════════════════════════════════════════════════════

import PDFDocument from "pdfkit";

// ─── Informations organisme ──────────────────────────────────────────────────
// Toutes les fonctions acceptent ce type pour récupérer les infos de l'organisme
// automatiquement depuis "Mon Organisme" (passé depuis le router).

export interface OrganismeTemplate {
  nom?: string | null;
  siret?: string | null;
  nda?: string | null;
  adresse?: string | null;
  codePostal?: string | null;
  ville?: string | null;
  telephone?: string | null;
  email?: string | null;
  siteWeb?: string | null;
  logoUrl?: string | null;
  tvaIntracommunautaire?: string | null;
  iban?: string | null;
  bic?: string | null;
  signatureUrl?: string | null;
  tamponsUrl?: string | null;
  mentionsLegales?: string | null;
}

// ─── Palette de couleurs ─────────────────────────────────────────────────────
// Modifier ces valeurs pour changer les couleurs de TOUS les documents PDF.

export const PDF_COLORS = {
  /** Bleu marine principal — fond header, titres de sections, accents */
  navy: "#1e2d5a",
  /** Or/Jaune — sous-titres header, numéros de document, totaux */
  gold: "#f0b429",
  /** Gris texte secondaire — labels, notes, mentions */
  gray: "#6b7280",
  /** Fond clair — lignes alternées, boîtes d'info */
  light: "#f9fafb",
  /** Texte principal sombre */
  dark: "#111827",
  /** Blanc pur */
  white: "#ffffff",
  /** Fond bleu très clair — blocs info session */
  lightBlue: "#f0f4ff",
  /** Bordure légère */
  border: "#e5e7eb",
};

// ─── Typographie ─────────────────────────────────────────────────────────────
// Tailles de police utilisées dans les documents.

export const PDF_FONTS = {
  /** Titre principal organisme dans le header */
  orgName: 18,
  /** Titre du document (ex: "FACTURE", "CONVOCATION") */
  docTitle: 14,
  /** Titre de section (bande navy) */
  sectionTitle: 10,
  /** Corps de texte standard */
  body: 9,
  /** Texte petit (mentions, labels) */
  small: 8,
  /** Texte très petit (footer) */
  tiny: 7,
  /** Sous-titre / numéro de document */
  subtitle: 10,
};

// ─── Mise en page ─────────────────────────────────────────────────────────────
// Dimensions et marges du document A4 portrait (595 × 842 pt).

export const PDF_LAYOUT = {
  /** Largeur de page A4 portrait */
  pageWidth: 595,
  /** Hauteur de page A4 portrait */
  pageHeight: 842,
  /** Marge gauche/droite standard */
  margin: 50,
  /** Largeur du contenu (pageWidth - 2 × margin) */
  contentWidth: 495,
  /** Hauteur du header */
  headerHeight: 110,
  /** Y de départ du contenu après le header */
  contentStartY: 125,
  /** Y de départ du footer */
  footerY: 780,
  /** Hauteur du footer */
  footerHeight: 62,
  /** Y maximum avant footer (limite de sécurité pour le contenu) */
  maxContentY: 760,
};

// ─── Utilitaires de date ──────────────────────────────────────────────────────

export function formatDateFrTemplate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  } catch {
    return dateStr;
  }
}

export function todayFr(): string {
  return new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
}

// ─── HEADER UNIVERSEL ─────────────────────────────────────────────────────────
//
// Structure :
//   ┌─────────────────────────────────────────────────────────┐
//   │  [LOGO]  Nom organisme              TITRE DU DOCUMENT   │
//   │          Sous-titre organisme       Numéro / sous-titre  │
//   │          SIRET | NDA                                     │
//   │          Adresse                                         │
//   │          Tél | Email                                     │
//   └─────────────────────────────────────────────────────────┘
//
// Paramètres :
//   doc       — instance PDFDocument
//   org       — informations organisme (depuis "Mon Organisme")
//   docTitle  — titre du document affiché à droite (ex: "FACTURE\nN° F-2025-001")
//   docSubtitle — sous-titre optionnel (ex: numéro, date)

export function drawDocumentHeader(
  doc: PDFKit.PDFDocument,
  org: OrganismeTemplate,
  docTitle: string,
  docSubtitle?: string,
): void {
  const { pageWidth, headerHeight, margin, contentWidth } = PDF_LAYOUT;
  const { navy, gold, white } = PDF_COLORS;

  // Fond bleu marine
  doc.rect(0, 0, pageWidth, headerHeight).fill(navy);

  // ── Informations organisme (gauche) ──────────────────────────────────────
  const orgNom = org.nom || "INSTITUT TAXI";
  let leftY = 18;

  doc.fillColor(white).fontSize(PDF_FONTS.orgName).font("Helvetica-Bold")
    .text(orgNom, margin, leftY, { width: 300 });
  leftY += 26;

  // Sous-titre organisme (Centre de Formation Agréé)
  doc.fillColor(gold).fontSize(PDF_FONTS.small).font("Helvetica")
    .text("Centre de Formation Agréé", margin, leftY, { width: 300 });
  leftY += 14;

  // SIRET et NDA
  const siretNda: string[] = [];
  if (org.siret) siretNda.push(`SIRET : ${org.siret}`);
  if (org.nda) siretNda.push(`NDA : ${org.nda}`);
  if (siretNda.length > 0) {
    doc.fillColor(gold).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(siretNda.join("  |  "), margin, leftY, { width: 300 });
    leftY += 12;
  }

  // Adresse
  const adresseParts = [org.adresse, org.codePostal, org.ville].filter(Boolean);
  if (adresseParts.length > 0) {
    doc.fillColor(white).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(adresseParts.join(" - "), margin, leftY, { width: 300 });
    leftY += 12;
  }

  // Téléphone et email
  const contactParts = [org.telephone, org.email].filter(Boolean);
  if (contactParts.length > 0) {
    doc.fillColor(white).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(contactParts.join("  |  "), margin, leftY, { width: 300 });
    leftY += 12;
  }

  // Site web
  if (org.siteWeb) {
    doc.fillColor(gold).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(org.siteWeb, margin, leftY, { width: 300 });
  }

  // ── Titre du document (droite) ────────────────────────────────────────────
  const rightX = 360;
  const rightWidth = contentWidth - (rightX - margin);

  doc.fillColor(white).fontSize(PDF_FONTS.docTitle).font("Helvetica-Bold")
    .text(docTitle, rightX, 22, { width: rightWidth, align: "right" });

  if (docSubtitle) {
    doc.fillColor(gold).fontSize(PDF_FONTS.subtitle).font("Helvetica")
      .text(docSubtitle, rightX, 22 + (docTitle.split("\n").length * 18) + 4, { width: rightWidth, align: "right" });
  }

  // Mention légale Qualiopi (petite, en bas à droite du header)
  doc.fillColor(gold).fontSize(6).font("Helvetica")
    .text("Cet enregistrement ne vaut pas agrément de l'État", rightX, 90, { width: rightWidth, align: "right" });
}

// ─── FOOTER UNIVERSEL ─────────────────────────────────────────────────────────
//
// Structure :
//   ┌─────────────────────────────────────────────────────────┐
//   │  Nom organisme — Mention du document                    │
//   │  Généré le JJ mois AAAA                                 │
//   └─────────────────────────────────────────────────────────┘
//
// Paramètres :
//   doc      — instance PDFDocument
//   org      — informations organisme
//   mention  — texte de mention légale (ex: "Conforme Qualiopi")

export function drawDocumentFooter(
  doc: PDFKit.PDFDocument,
  org: OrganismeTemplate,
  mention?: string,
): void {
  const { pageWidth, footerY, footerHeight, margin, contentWidth } = PDF_LAYOUT;
  const { navy, gold, white } = PDF_COLORS;

  const orgNom = org.nom || "Institut Taxi";

  // Fond bleu marine footer
  doc.rect(0, footerY, pageWidth, footerHeight).fill(navy);

  // Ligne 1 : Nom organisme + mention
  const line1 = mention
    ? `${orgNom} — ${mention}`
    : orgNom;
  doc.fillColor(white).fontSize(PDF_FONTS.tiny).font("Helvetica")
    .text(line1, margin, footerY + 12, { align: "center", width: contentWidth });

  // Ligne 2 : SIRET si disponible
  if (org.siret) {
    doc.fillColor(gold).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(`SIRET : ${org.siret}${org.nda ? `  |  NDA : ${org.nda}` : ""}`, margin, footerY + 26, { align: "center", width: contentWidth });
  }

  // Ligne 3 : Date de génération
  doc.fillColor(gold).fontSize(PDF_FONTS.tiny).font("Helvetica")
    .text(`Généré le ${todayFr()}`, margin, footerY + 40, { align: "center", width: contentWidth });
}

// ─── COMPOSANTS RÉUTILISABLES ─────────────────────────────────────────────────

/**
 * Dessine un titre de section (bande navy avec texte blanc).
 * Retourne le Y après le titre (y + 28).
 */
export function drawSectionTitle(
  doc: PDFKit.PDFDocument,
  y: number,
  title: string,
): number {
  const { margin, contentWidth } = PDF_LAYOUT;
  const { navy, white } = PDF_COLORS;

  doc.rect(margin, y, contentWidth, 22).fill(navy);
  doc.fillColor(white).fontSize(PDF_FONTS.sectionTitle).font("Helvetica-Bold")
    .text(title, margin + 10, y + 5, { width: contentWidth - 20 });
  return y + 28;
}

/**
 * Dessine une boîte d'informations avec des paires label/valeur.
 * Retourne le Y après la boîte.
 */
export function drawInfoBox(
  doc: PDFKit.PDFDocument,
  y: number,
  lines: { label: string; value: string }[],
): number {
  const { margin, contentWidth } = PDF_LAYOUT;
  const { navy, dark, light } = PDF_COLORS;

  const boxH = Math.max(lines.length * 16 + 16, 50);
  doc.rect(margin, y, contentWidth, boxH).fill(light).stroke(PDF_COLORS.border);

  let ly = y + 8;
  for (const line of lines) {
    doc.fillColor(navy).fontSize(PDF_FONTS.body).font("Helvetica-Bold")
      .text(line.label + " : ", margin + 10, ly, { continued: true, width: 160 });
    doc.fillColor(dark).font("Helvetica")
      .text(line.value || "—", { width: 310 });
    ly += 16;
  }
  return y + boxH + 8;
}

/**
 * Crée un nouveau document PDFKit avec les paramètres standard.
 * Retourne le document et un helper pour collecter les chunks.
 */
export function createPdfDocument(options?: {
  layout?: "portrait" | "landscape";
  margin?: number;
}): { doc: PDFKit.PDFDocument; getBuffer: () => Promise<Buffer> } {
  const chunks: Buffer[] = [];
  const doc = new PDFDocument({
    size: "A4",
    margin: options?.margin ?? PDF_LAYOUT.margin,
    layout: options?.layout ?? "portrait",
  });

  doc.on("data", (chunk: Buffer) => chunks.push(chunk));

  const getBuffer = (): Promise<Buffer> =>
    new Promise((resolve, reject) => {
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);
    });

  return { doc, getBuffer };
}

/**
 * Vérifie si le curseur Y est trop proche du footer et ajoute une nouvelle page si nécessaire.
 * Retourne le nouveau Y (inchangé ou 50 si nouvelle page).
 */
export function checkPageBreak(
  doc: PDFKit.PDFDocument,
  y: number,
  neededHeight = 60,
): number {
  if (y + neededHeight > PDF_LAYOUT.maxContentY) {
    doc.addPage();
    return 50;
  }
  return y;
}
