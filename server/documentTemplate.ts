// ═══════════════════════════════════════════════════════════════════════════════
// TEMPLATE PDF UNIVERSEL — CRM Institut Taxi
//
// Ce fichier est l'UNIQUE SOURCE DE VÉRITÉ pour le design de tous les documents
// PDF générés par le CRM. Toute modification de design (couleurs, typographie,
// header, footer, styles) doit être faite ICI et s'appliquera automatiquement
// à tous les documents.
//
// UTILISATION :
//   import { drawDocumentHeader, drawDocumentFooter, PDF_STYLES,
//            drawSectionTitle, drawInfoBox, buildPdfColors } from "./documentTemplate";
//
// STRUCTURE D'UN DOCUMENT :
//   1. const colors = buildPdfColors(org)           → palette avec couleur personnalisée
//   2. drawDocumentHeader(doc, org, docTitle, ...)   → en-tête avec logo/infos organisme
//   3. [contenu spécifique au document]
//   4. drawDocumentFooter(doc, org, mention?)        → pied de page avec SIRET/mentions
//
// COULEUR PERSONNALISÉE :
//   Si organisme.couleurPrincipale est défini (ex: "#2e4a8c"), il remplace
//   PDF_COLORS.navy dans TOUS les éléments de design (header, footer, sections...).
//
// ═══════════════════════════════════════════════════════════════════════════════

import PDFDocument from "pdfkit";
import https from "https";
import http from "http";

// ─── Informations organisme ──────────────────────────────────────────────────
// Toutes les fonctions acceptent ce type pour récupérer les infos de l'organisme
// automatiquement depuis "Mon Organisme" (passé depuis le router).
// Aucune valeur n'est codée en dur — tout vient de la base de données.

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
  /** Couleur principale personnalisée (format hex, ex: "#2e4a8c"). Si null, utilise la couleur par défaut. */
  couleurPrincipale?: string | null;
}

// ─── Palette de couleurs par défaut ──────────────────────────────────────────
// Modifier ces valeurs pour changer les couleurs par défaut de TOUS les documents.
// Pour une couleur personnalisée par organisme, utiliser buildPdfColors(org).

export const PDF_COLORS = {
  /** Bleu marine principal par défaut — fond header, titres de sections, accents */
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

/**
 * Construit la palette de couleurs en tenant compte de la couleur personnalisée
 * de l'organisme. Si organisme.couleurPrincipale est défini, il remplace navy.
 * Utiliser cette fonction dans chaque générateur PDF pour avoir les bonnes couleurs.
 */
export function buildPdfColors(org?: OrganismeTemplate | null): typeof PDF_COLORS {
  if (org?.couleurPrincipale) {
    return { ...PDF_COLORS, navy: org.couleurPrincipale };
  }
  return PDF_COLORS;
}

// ─── Typographie ─────────────────────────────────────────────────────────────

export const PDF_FONTS = {
  orgName: 18,
  docTitle: 14,
  sectionTitle: 10,
  body: 9,
  small: 8,
  tiny: 7,
  subtitle: 10,
};

// ─── Mise en page ─────────────────────────────────────────────────────────────

export const PDF_LAYOUT = {
  pageWidth: 595,
  pageHeight: 842,
  margin: 50,
  contentWidth: 495,
  headerHeight: 110,
  contentStartY: 125,
  footerY: 780,
  footerHeight: 62,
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

// ─── Chargement du logo ───────────────────────────────────────────────────────

/**
 * Télécharge une image depuis une URL et retourne un Buffer.
 * Retourne null si l'URL est invalide ou le téléchargement échoue.
 */
async function fetchImageBuffer(url: string): Promise<Buffer | null> {
  return new Promise((resolve) => {
    try {
      const protocol = url.startsWith("https") ? https : http;
      const req = protocol.get(url, (res) => {
        if (res.statusCode !== 200) { resolve(null); return; }
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => resolve(Buffer.concat(chunks)));
        res.on("error", () => resolve(null));
      });
      req.on("error", () => resolve(null));
      req.setTimeout(5000, () => { req.destroy(); resolve(null); });
    } catch {
      resolve(null);
    }
  });
}

// ─── HEADER UNIVERSEL ─────────────────────────────────────────────────────────
//
// Structure avec logo :
//   ┌──────────────────────────────────────────────────────────────┐
//   │  [LOGO]   Nom organisme              TITRE DU DOCUMENT       │
//   │           Sous-titre organisme       Numéro / sous-titre     │
//   │           SIRET | NDA                                        │
//   │           Adresse                                            │
//   │           Tél | Email | Site web                             │
//   └──────────────────────────────────────────────────────────────┘
//
// Si logoUrl est défini, le logo est affiché à gauche (max 80×80 pt).
// Les informations organisme sont décalées à droite du logo.
//
// Paramètres :
//   doc         — instance PDFDocument
//   org         — informations organisme (depuis "Mon Organisme")
//   docTitle    — titre du document affiché à droite (ex: "FACTURE")
//   docSubtitle — sous-titre optionnel (ex: numéro, date)
//   logoBuffer  — buffer de l'image logo (pré-chargé pour éviter async dans PDFKit)

export function drawDocumentHeader(
  doc: PDFKit.PDFDocument,
  org: OrganismeTemplate,
  docTitle: string,
  docSubtitle?: string,
  logoBuffer?: Buffer | null,
): void {
  const { pageWidth, headerHeight, margin, contentWidth } = PDF_LAYOUT;
  const colors = buildPdfColors(org);

  // Fond de la couleur principale
  doc.rect(0, 0, pageWidth, headerHeight).fill(colors.navy);

  // ── Logo (gauche) ─────────────────────────────────────────────────────────
  const logoMaxW = 80;
  const logoMaxH = 80;
  const logoX = margin;
  const logoY = (headerHeight - logoMaxH) / 2;
  let textStartX = margin;

  if (logoBuffer) {
    try {
      doc.image(logoBuffer, logoX, logoY, {
        fit: [logoMaxW, logoMaxH],
      });
      textStartX = logoX + logoMaxW + 12; // décaler le texte après le logo
    } catch {
      // Si le logo ne peut pas être affiché, on ignore et on garde textStartX = margin
    }
  }

  // ── Informations organisme (gauche, après logo éventuel) ──────────────────
  const textWidth = 300 - (textStartX - margin);
  let leftY = 16;

  // Nom organisme (obligatoire — si absent, afficher un espace vide)
  const orgNom = org.nom || "";
  doc.fillColor(colors.white).fontSize(PDF_FONTS.orgName).font("Helvetica-Bold")
    .text(orgNom, textStartX, leftY, { width: textWidth });
  leftY += 24;

  // Sous-titre fixe
  doc.fillColor(colors.gold).fontSize(PDF_FONTS.small).font("Helvetica")
    .text("Centre de Formation Agréé", textStartX, leftY, { width: textWidth });
  leftY += 13;

  // SIRET et NDA
  const siretNda: string[] = [];
  if (org.siret) siretNda.push(`SIRET : ${org.siret}`);
  if (org.nda) siretNda.push(`NDA : ${org.nda}`);
  if (siretNda.length > 0) {
    doc.fillColor(colors.gold).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(siretNda.join("  |  "), textStartX, leftY, { width: textWidth });
    leftY += 12;
  }

  // Adresse
  const adresseParts = [org.adresse, org.codePostal, org.ville].filter(Boolean);
  if (adresseParts.length > 0) {
    doc.fillColor(colors.white).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(adresseParts.join(" - "), textStartX, leftY, { width: textWidth });
    leftY += 12;
  }

  // Téléphone et email
  const contactParts = [org.telephone, org.email].filter(Boolean);
  if (contactParts.length > 0) {
    doc.fillColor(colors.white).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(contactParts.join("  |  "), textStartX, leftY, { width: textWidth });
    leftY += 12;
  }

  // Site web
  if (org.siteWeb) {
    doc.fillColor(colors.gold).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(org.siteWeb, textStartX, leftY, { width: textWidth });
  }

  // ── Titre du document (droite) ────────────────────────────────────────────
  const rightX = 360;
  const rightWidth = contentWidth - (rightX - margin);

  doc.fillColor(colors.white).fontSize(PDF_FONTS.docTitle).font("Helvetica-Bold")
    .text(docTitle, rightX, 20, { width: rightWidth, align: "right" });

  if (docSubtitle) {
    const titleLines = docTitle.split("\n").length;
    const subtitleY = 20 + titleLines * 18 + 4;
    doc.fillColor(colors.gold).fontSize(PDF_FONTS.subtitle).font("Helvetica")
      .text(docSubtitle, rightX, subtitleY, { width: rightWidth, align: "right" });
  }

  // Mention légale Qualiopi
  doc.fillColor(colors.gold).fontSize(6).font("Helvetica")
    .text("Cet enregistrement ne vaut pas agrément de l'État", rightX, 90, { width: rightWidth, align: "right" });
}

// ─── FOOTER UNIVERSEL ─────────────────────────────────────────────────────────
//
// Structure :
//   ┌──────────────────────────────────────────────────────────────┐
//   │  Nom organisme — Mention du document                         │
//   │  SIRET : xxx | NDA : xxx                                     │
//   │  Généré le JJ mois AAAA                                      │
//   └──────────────────────────────────────────────────────────────┘

export function drawDocumentFooter(
  doc: PDFKit.PDFDocument,
  org: OrganismeTemplate,
  mention?: string,
): void {
  const { pageWidth, footerY, footerHeight, margin, contentWidth } = PDF_LAYOUT;
  const colors = buildPdfColors(org);

  doc.rect(0, footerY, pageWidth, footerHeight).fill(colors.navy);

  // Ligne 1 : Nom organisme + mention
  const orgNom = org.nom || "";
  const line1 = mention && orgNom
    ? `${orgNom} — ${mention}`
    : mention || orgNom;
  doc.fillColor(colors.white).fontSize(PDF_FONTS.tiny).font("Helvetica")
    .text(line1, margin, footerY + 10, { align: "center", width: contentWidth });

  // Ligne 2 : SIRET + NDA
  const siretNda: string[] = [];
  if (org.siret) siretNda.push(`SIRET : ${org.siret}`);
  if (org.nda) siretNda.push(`NDA : ${org.nda}`);
  if (siretNda.length > 0) {
    doc.fillColor(colors.gold).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(siretNda.join("  |  "), margin, footerY + 24, { align: "center", width: contentWidth });
  }

  // Ligne 3 : Date de génération
  doc.fillColor(colors.gold).fontSize(PDF_FONTS.tiny).font("Helvetica")
    .text(`Généré le ${todayFr()}`, margin, footerY + 38, { align: "center", width: contentWidth });
}

// ─── COMPOSANTS RÉUTILISABLES ─────────────────────────────────────────────────

/**
 * Dessine un titre de section (bande couleur principale avec texte blanc).
 * Retourne le Y après le titre (y + 28).
 * Accepte un paramètre colors optionnel pour la couleur personnalisée.
 */
export function drawSectionTitle(
  doc: PDFKit.PDFDocument,
  y: number,
  title: string,
  colors?: typeof PDF_COLORS,
): number {
  const { margin, contentWidth } = PDF_LAYOUT;
  const c = colors ?? PDF_COLORS;

  doc.rect(margin, y, contentWidth, 22).fill(c.navy);
  doc.fillColor(c.white).fontSize(PDF_FONTS.sectionTitle).font("Helvetica-Bold")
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
  colors?: typeof PDF_COLORS,
): number {
  const { margin, contentWidth } = PDF_LAYOUT;
  const c = colors ?? PDF_COLORS;

  const boxH = Math.max(lines.length * 16 + 16, 50);
  doc.rect(margin, y, contentWidth, boxH).fill(c.light).stroke(c.border);

  let ly = y + 8;
  for (const line of lines) {
    doc.fillColor(c.navy).fontSize(PDF_FONTS.body).font("Helvetica-Bold")
      .text(line.label + " : ", margin + 10, ly, { continued: true, width: 160 });
    doc.fillColor(c.dark).font("Helvetica")
      .text(line.value || "—", { width: 310 });
    ly += 16;
  }
  return y + boxH + 8;
}

/**
 * Crée un nouveau document PDFKit avec les paramètres standard.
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

/**
 * Charge le logo de l'organisme depuis son URL.
 * Retourne null si logoUrl est absent ou si le chargement échoue.
 * À appeler AVANT de créer le document PDFKit (opération async).
 */
export async function loadOrganismeLogo(org: OrganismeTemplate | null | undefined): Promise<Buffer | null> {
  if (!org?.logoUrl) return null;
  return fetchImageBuffer(org.logoUrl);
}
