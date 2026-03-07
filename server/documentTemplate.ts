// ═══════════════════════════════════════════════════════════════════════════════
// TEMPLATE PDF UNIVERSEL — CRM Institut Taxi
//
// Ce fichier est l'UNIQUE SOURCE DE VÉRITÉ pour le design de tous les documents
// PDF générés par le CRM. Toute modification de design (couleurs, typographie,
// header, footer, styles, espacement) doit être faite ICI et s'appliquera
// automatiquement à tous les documents.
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
  cachetUrl?: string | null;
  mentionsLegales?: string | null;
  /** Couleur principale personnalisée (format hex, ex: "#2e4a8c"). Si null, utilise la couleur par défaut. */
  couleurPrincipale?: string | null;
}

// ─── Palette de couleurs par défaut ──────────────────────────────────────────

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
 */
export function buildPdfColors(org?: OrganismeTemplate | null): typeof PDF_COLORS {
  if (org?.couleurPrincipale) {
    return { ...PDF_COLORS, navy: org.couleurPrincipale };
  }
  return PDF_COLORS;
}

// ─── Typographie ─────────────────────────────────────────────────────────────

export const PDF_FONTS = {
  orgName: 16,
  docTitle: 13,
  sectionTitle: 9,
  body: 9,
  small: 8,
  tiny: 7,
  subtitle: 9,
};

// ─── Mise en page ─────────────────────────────────────────────────────────────
//
// Règles d'espacement vertical (toutes les valeurs en points PDF) :
//   HEADER_HEIGHT      : hauteur du bloc header (fond coloré)
//   CONTENT_START_Y    : Y de départ du contenu après le header
//   SECTION_GAP        : espace vertical entre deux sections (avant drawSectionTitle)
//   AFTER_SECTION_TITLE: espace entre le titre de section et le premier contenu
//   FIELD_LINE_HEIGHT  : hauteur d'une ligne de champ label:valeur
//   PARA_LINE_HEIGHT   : hauteur d'une ligne de paragraphe normal
//   BLOCK_GAP          : espace après un bloc (infoBox, tableau, paragraphe)
//   SIGNATURE_GAP      : espace avant la zone de signatures
//   FOOTER_Y           : Y de départ du footer (depuis le haut de la page)
//   MAX_CONTENT_Y      : Y maximum avant de déclencher un saut de page
//   MARGIN             : marge gauche/droite
//   CONTENT_WIDTH      : largeur utile du contenu (595 - 2*50)

export const PDF_LAYOUT = {
  pageWidth: 595,
  pageHeight: 842,
  margin: 50,
  contentWidth: 495,
  headerHeight: 115,
  contentStartY: 130,   // Y de départ après le header
  footerY: 775,
  footerHeight: 67,
  maxContentY: 755,     // saut de page si y > cette valeur
  // Espacements verticaux
  sectionGap: 14,       // espace AVANT un titre de section
  afterSectionTitle: 6, // espace entre le titre et le premier contenu
  fieldLineHeight: 18,  // hauteur d'une ligne label:valeur dans drawInfoBox
  fieldPaddingV: 10,    // padding vertical interne d'une infoBox (haut + bas)
  blockGap: 12,         // espace après un bloc (infoBox, paragraphe, tableau)
  paraLineHeight: 14,   // hauteur d'une ligne de paragraphe
  signatureGap: 20,     // espace avant la zone de signatures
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
// Structure :
//   ┌──────────────────────────────────────────────────────────────────────────┐
//   │  [LOGO]   Nom organisme (grand, blanc)       TITRE DU DOCUMENT (droite) │
//   │           Centre de Formation Agréé (or)     Numéro / sous-titre (or)   │
//   │           SIRET : xxx  |  NDA : xxx                                     │
//   │           Adresse complète                                               │
//   │           Tél  |  Email                                                  │
//   │           Site web (or)                                                  │
//   └──────────────────────────────────────────────────────────────────────────┘
//
// Règles de layout :
//   - Logo : max 80×80 pt, aligné verticalement au centre du header
//   - Texte organisme : commence à margin (ou margin+logo+gap si logo présent)
//   - Titre document : aligné à droite, Y=18, max 2 lignes
//   - Sous-titre : sous le titre, couleur or
//   - Mention Qualiopi : tout en bas à droite du header

export function drawDocumentHeader(
  doc: PDFKit.PDFDocument,
  org: OrganismeTemplate,
  docTitle: string,
  docSubtitle?: string,
  logoBuffer?: Buffer | null,
): void {
  const { pageWidth, headerHeight, margin, contentWidth } = PDF_LAYOUT;
  const colors = buildPdfColors(org);

  // Fond couleur principale
  doc.rect(0, 0, pageWidth, headerHeight).fill(colors.navy);

  // ── Logo (gauche, centré verticalement) ──────────────────────────────────
  const logoMaxW = 75;
  const logoMaxH = 75;
  const logoX = margin;
  const logoY = Math.floor((headerHeight - logoMaxH) / 2);
  let textStartX = margin;

  if (logoBuffer) {
    try {
      doc.image(logoBuffer, logoX, logoY, { fit: [logoMaxW, logoMaxH] });
      textStartX = logoX + logoMaxW + 14;
    } catch {
      // Logo non rendu — on garde textStartX = margin
    }
  }

  // ── Informations organisme (colonne gauche) ───────────────────────────────
  // Largeur de la colonne gauche : jusqu'à x=340 (laisse 200pt pour le titre)
  const leftColWidth = 340 - textStartX + margin;
  let leftY = 14;

  // Nom organisme
  doc.fillColor(colors.white).fontSize(PDF_FONTS.orgName).font("Helvetica-Bold")
    .text(org.nom || "", textStartX, leftY, { width: leftColWidth, lineBreak: false });
  leftY += 20;

  // Sous-titre fixe
  doc.fillColor(colors.gold).fontSize(PDF_FONTS.small).font("Helvetica")
    .text("Centre de Formation Agréé", textStartX, leftY, { width: leftColWidth, lineBreak: false });
  leftY += 13;

  // SIRET et NDA sur une seule ligne
  const siretNda: string[] = [];
  if (org.siret) siretNda.push(`SIRET : ${org.siret}`);
  if (org.nda) siretNda.push(`NDA : ${org.nda}`);
  if (siretNda.length > 0) {
    doc.fillColor(colors.gold).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(siretNda.join("  |  "), textStartX, leftY, { width: leftColWidth, lineBreak: false });
    leftY += 12;
  }

  // Adresse sur une ligne
  const adresseParts = [org.adresse, org.codePostal, org.ville].filter(Boolean);
  if (adresseParts.length > 0) {
    doc.fillColor(colors.white).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(adresseParts.join(" — "), textStartX, leftY, { width: leftColWidth, lineBreak: false });
    leftY += 12;
  }

  // Téléphone et email sur une ligne
  const contactParts = [org.telephone, org.email].filter(Boolean);
  if (contactParts.length > 0) {
    doc.fillColor(colors.white).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(contactParts.join("  |  "), textStartX, leftY, { width: leftColWidth, lineBreak: false });
    leftY += 12;
  }

  // Site web
  if (org.siteWeb) {
    doc.fillColor(colors.gold).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(org.siteWeb, textStartX, leftY, { width: leftColWidth, lineBreak: false });
  }

  // ── Titre du document (colonne droite) ───────────────────────────────────
  // Zone droite : x=355 à x=545, largeur=190
  const rightX = 355;
  const rightWidth = 190;

  doc.fillColor(colors.white).fontSize(PDF_FONTS.docTitle).font("Helvetica-Bold")
    .text(docTitle, rightX, 16, { width: rightWidth, align: "right", lineBreak: true });

  if (docSubtitle) {
    // Calculer Y après le titre (nombre de lignes × hauteur)
    const titleLines = docTitle.split("\n").length;
    const subtitleY = 16 + titleLines * 17 + 4;
    doc.fillColor(colors.gold).fontSize(PDF_FONTS.subtitle).font("Helvetica")
      .text(docSubtitle, rightX, subtitleY, { width: rightWidth, align: "right", lineBreak: false });
  }

  // Mention légale Qualiopi (bas droite du header)
  doc.fillColor(colors.gold).fontSize(6).font("Helvetica")
    .text("Cet enregistrement ne vaut pas agrément de l'État",
      rightX, headerHeight - 14, { width: rightWidth, align: "right", lineBreak: false });
}

// ─── FOOTER UNIVERSEL ─────────────────────────────────────────────────────────
//
// Structure (bande couleur principale en bas de page) :
//   Ligne 1 : Nom organisme — Mention du document (blanc, centré)
//   Ligne 2 : SIRET : xxx | NDA : xxx (or, centré)
//   Ligne 3 : Généré le JJ mois AAAA (or, centré)
//
// Le footer est toujours positionné à PDF_LAYOUT.footerY (fixe).
// Les générateurs doivent s'assurer que le contenu ne dépasse pas maxContentY.

export function drawDocumentFooter(
  doc: PDFKit.PDFDocument,
  org: OrganismeTemplate,
  mention?: string,
): void {
  const { pageWidth, footerY, footerHeight, margin, contentWidth } = PDF_LAYOUT;
  const colors = buildPdfColors(org);

  // Positionner le curseur PDFKit sur la page courante SANS créer de nouvelle page.
  // On sauvegarde/restaure l'état graphique pour ne pas perturber le flux.
  doc.save();

  // Fond
  doc.rect(0, footerY, pageWidth, footerHeight).fill(colors.navy);

  // Ligne 1 : Nom + mention
  const orgNom = org.nom || "";
  const line1 = mention && orgNom
    ? `${orgNom}  —  ${mention}`
    : mention || orgNom;
  if (line1) {
    doc.fillColor(colors.white).fontSize(PDF_FONTS.tiny).font("Helvetica-Bold")
      .text(line1, margin, footerY + 10, { width: contentWidth, align: "center", lineBreak: false });
  }

  // Ligne 2 : SIRET + NDA
  const siretNda: string[] = [];
  if (org.siret) siretNda.push(`SIRET : ${org.siret}`);
  if (org.nda) siretNda.push(`NDA : ${org.nda}`);
  if (siretNda.length > 0) {
    doc.fillColor(colors.gold).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(siretNda.join("  |  "), margin, footerY + 24, { width: contentWidth, align: "center", lineBreak: false });
  }

  // Ligne 3 : Date de génération
  doc.fillColor(colors.gold).fontSize(PDF_FONTS.tiny).font("Helvetica")
    .text(`Généré le ${todayFr()}`, margin, footerY + 38, { width: contentWidth, align: "center", lineBreak: false });

  doc.restore();
}

// ─── TITRE DE SECTION ─────────────────────────────────────────────────────────
//
// Bande pleine couleur principale avec texte blanc.
// Retourne le Y après le titre + afterSectionTitle gap.
//
// Usage : y = drawSectionTitle(doc, y, "TITRE", colors);
// Toujours appeler avec un y déjà espacé (ajouter sectionGap avant l'appel).

export function drawSectionTitle(
  doc: PDFKit.PDFDocument,
  y: number,
  title: string,
  colors?: typeof PDF_COLORS,
): number {
  const { margin, contentWidth, afterSectionTitle } = PDF_LAYOUT;
  const c = colors ?? PDF_COLORS;

  // Hauteur du titre : 22pt
  const titleH = 22;
  doc.rect(margin, y, contentWidth, titleH).fill(c.navy);
  doc.fillColor(c.white).fontSize(PDF_FONTS.sectionTitle).font("Helvetica-Bold")
    .text(title, margin + 10, y + 6, { width: contentWidth - 20, lineBreak: false });

  return y + titleH + afterSectionTitle;
}

// ─── BOÎTE D'INFORMATIONS ─────────────────────────────────────────────────────
//
// Affiche une liste de paires label:valeur dans un bloc avec fond clair.
// Chaque ligne est rendue séparément — aucune fusion possible.
// Retourne le Y après la boîte + blockGap.
//
// Règles de layout :
//   - Chaque ligne occupe exactement fieldLineHeight points
//   - Le label est en gras couleur navy, la valeur en texte normal
//   - Le label est tronqué à 130pt, la valeur occupe le reste (contentWidth - 130 - 20)
//   - Padding vertical : fieldPaddingV/2 en haut et en bas
//   - Bordure légère autour du bloc

export function drawInfoBox(
  doc: PDFKit.PDFDocument,
  y: number,
  lines: { label: string; value: string }[],
  colors?: typeof PDF_COLORS,
): number {
  const { margin, contentWidth, fieldLineHeight, fieldPaddingV, blockGap } = PDF_LAYOUT;
  const c = colors ?? PDF_COLORS;

  const labelWidth = 130;
  const valueWidth = contentWidth - labelWidth - 20; // 20 = padding interne gauche + séparateur
  const paddingTop = Math.floor(fieldPaddingV / 2);
  const boxH = lines.length * fieldLineHeight + fieldPaddingV;

  // Fond et bordure
  doc.rect(margin, y, contentWidth, boxH).fill(c.light);
  doc.rect(margin, y, contentWidth, boxH).stroke(c.border);

  // Chaque ligne sur sa propre ligne verticale
  lines.forEach((line, i) => {
    const lineY = y + paddingTop + i * fieldLineHeight;
    const labelX = margin + 10;
    const valueX = margin + 10 + labelWidth + 5;

    // Label (gras, navy)
    doc.fillColor(c.navy).fontSize(PDF_FONTS.body).font("Helvetica-Bold")
      .text(`${line.label} :`, labelX, lineY + 2, { width: labelWidth, lineBreak: false });

    // Valeur (normal, dark)
    doc.fillColor(c.dark).fontSize(PDF_FONTS.body).font("Helvetica")
      .text(line.value || "—", valueX, lineY + 2, { width: valueWidth, lineBreak: false });
  });

  return y + boxH + blockGap;
}

// ─── ZONE DE SIGNATURES ───────────────────────────────────────────────────────
//
// Affiche deux colonnes de signatures côte à côte.
// Colonne gauche : signataire 1 (ex: stagiaire)
// Colonne droite : signataire 2 (ex: organisme)
//
// Paramètres :
//   left  : { title, name?, mention? }
//   right : { title, name?, mention? }
// Retourne le Y après la zone de signatures.

export function drawSignatureBlock(
  doc: PDFKit.PDFDocument,
  y: number,
  left: { title: string; name?: string; mention?: string },
  right: { title: string; name?: string; mention?: string },
  colors?: typeof PDF_COLORS,
  cachetBuffer?: Buffer | null,
): number {
  const { margin, contentWidth, signatureGap } = PDF_LAYOUT;
  const c = colors ?? PDF_COLORS;

  const colWidth = Math.floor(contentWidth / 2) - 10;
  const leftX = margin;
  const rightX = margin + colWidth + 20;
  const boxH = 70; // hauteur de la zone de signature

  let curY = y + signatureGap;

  // Ligne de date
  doc.fillColor(c.gray).fontSize(PDF_FONTS.body).font("Helvetica")
    .text(`Fait le : ${todayFr()}`, leftX, curY, { width: contentWidth, lineBreak: false });
  curY += 20;

  // Titres des colonnes
  doc.fillColor(c.navy).fontSize(PDF_FONTS.body).font("Helvetica-Bold")
    .text(left.title, leftX, curY, { width: colWidth, lineBreak: false });
  doc.fillColor(c.navy).fontSize(PDF_FONTS.body).font("Helvetica-Bold")
    .text(right.title, rightX, curY, { width: colWidth, lineBreak: false });
  curY += 14;

  // Noms (si fournis)
  if (left.name || right.name) {
    doc.fillColor(c.dark).fontSize(PDF_FONTS.body).font("Helvetica")
      .text(left.name || "", leftX, curY, { width: colWidth, lineBreak: false });
    doc.fillColor(c.dark).fontSize(PDF_FONTS.body).font("Helvetica")
      .text(right.name || "", rightX, curY, { width: colWidth, lineBreak: false });
    curY += 14;
  }

  // Mentions (si fournies)
  if (left.mention || right.mention) {
    doc.fillColor(c.gray).fontSize(PDF_FONTS.small).font("Helvetica")
      .text(left.mention || "", leftX, curY, { width: colWidth, lineBreak: false });
    doc.fillColor(c.gray).fontSize(PDF_FONTS.small).font("Helvetica")
      .text(right.mention || "", rightX, curY, { width: colWidth, lineBreak: false });
    curY += 12;
  }

  // Zone de signature (rectangle vide)
  doc.rect(leftX, curY, colWidth, boxH).stroke(c.border);
  doc.rect(rightX, curY, colWidth, boxH).stroke(c.border);

  // Cachet/tampon de l'organisme dans la zone droite
  if (cachetBuffer) {
    try {
      const cachetMaxW = colWidth - 16;
      const cachetMaxH = boxH - 12;
      doc.image(cachetBuffer, rightX + 8, curY + 6, { fit: [cachetMaxW, cachetMaxH] });
    } catch {
      // Image non rendue — rectangle reste vide
    }
  }

  return curY + boxH + 10;
}

// ─── UTILITAIRES ─────────────────────────────────────────────────────────────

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
 * Retourne le nouveau Y (50 si saut de page, y sinon).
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

/**
 * Charge le cachet de l'organisme depuis cachetUrl.
 * Retourne null si absent ou si le chargement échoue.
 * À appeler AVANT de créer le document PDFKit (opération async).
 */
export async function loadOrganismeCachet(org: OrganismeTemplate | null | undefined): Promise<Buffer | null> {
  if (!org?.cachetUrl) return null;
  return fetchImageBuffer(org.cachetUrl);
}
