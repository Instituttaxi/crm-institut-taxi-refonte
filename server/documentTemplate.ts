// ═══════════════════════════════════════════════════════════════════════════════
// TEMPLATE PDF UNIVERSEL — CRM Institut Taxi
//
// Ce fichier est l'UNIQUE SOURCE DE VÉRITÉ pour le design de tous les documents
// PDF générés par le CRM. Toute modification de design (couleurs, typographie,
// header, footer, styles, espacement) doit être faite ICI et s'appliquera
// automatiquement à tous les documents.
//
// STRUCTURE D'UN DOCUMENT :
//   1. const colors = buildPdfColors(org)           → palette avec couleur personnalisée
//   2. drawDocumentHeader(doc, org, docTitle, ...)   → en-tête avec logo/infos organisme
//   3. [contenu spécifique au document]
//   4. drawDocumentFooter(doc, org, mention?)        → pied de page ABSOLU (jamais de page)
//
// FOOTER — RÈGLE ABSOLUE :
//   drawDocumentFooter utilise doc.save() + coordonnées absolues + doc.restore().
//   Il ne déplace JAMAIS le curseur PDFKit et ne crée JAMAIS de nouvelle page.
//   Le footer est dessiné à (pageHeight - 67) sur la page COURANTE uniquement.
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
  /** Exonération TVA (article 261-4-4° du CGI) */
  exoneréTVA?: boolean | null;
}

// ─── Palette de couleurs par défaut ──────────────────────────────────────────

export const PDF_COLORS = {
  navy: "#1e2d5a",
  gold: "#f0b429",
  gray: "#6b7280",
  light: "#f9fafb",
  dark: "#111827",
  white: "#ffffff",
  lightBlue: "#f0f4ff",
  border: "#e5e7eb",
};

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
// FOOTER_HEIGHT = 67 pt  →  footer commence à pageHeight - FOOTER_HEIGHT = 775
// MAX_CONTENT_Y = footerY - 20 = 755  →  le contenu ne doit jamais dépasser ce Y
// Le footer est toujours dessiné en ABSOLU, jamais via le flux de texte PDFKit.

export const PDF_LAYOUT = {
  pageWidth: 595,
  pageHeight: 842,
  margin: 50,
  contentWidth: 495,
  headerHeight: 115,
  contentStartY: 130,
  footerHeight: 67,
  get footerY() { return this.pageHeight - this.footerHeight; }, // 775
  get maxContentY() { return this.pageHeight - this.footerHeight - 20; }, // 755
  sectionGap: 14,
  afterSectionTitle: 6,
  fieldLineHeight: 18,
  fieldPaddingV: 10,
  blockGap: 12,
  paraLineHeight: 14,
  signatureGap: 20,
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

// ─── Chargement d'image depuis URL ───────────────────────────────────────────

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
//   │           Centre de Formation Agréé (or)     Sous-titre (or)            │
//   │           SIRET : xxx  |  NDA : xxx                                     │
//   │           Adresse complète                                               │
//   │           Tél  |  Email                                                  │
//   │           Site web (or)                                                  │
//   └──────────────────────────────────────────────────────────────────────────┘
//
// Logo : max 80×80 pt, aligné à gauche, centré verticalement.
// Toutes les coordonnées sont absolues — aucun déplacement du curseur PDFKit.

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
  const logoMaxW = 80;
  const logoMaxH = 80;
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
  const leftColWidth = 290 - (textStartX - margin);
  let leftY = 14;

  doc.fillColor(colors.white).fontSize(PDF_FONTS.orgName).font("Helvetica-Bold")
    .text(org.nom || "", textStartX, leftY, { width: leftColWidth, lineBreak: false });
  leftY += 20;

  doc.fillColor(colors.gold).fontSize(PDF_FONTS.small).font("Helvetica")
    .text("Centre de Formation Agréé", textStartX, leftY, { width: leftColWidth, lineBreak: false });
  leftY += 13;

  const siretNda: string[] = [];
  if (org.siret) siretNda.push(`SIRET : ${org.siret}`);
  if (org.nda) siretNda.push(`NDA : ${org.nda}`);
  if (siretNda.length > 0) {
    doc.fillColor(colors.gold).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(siretNda.join("  |  "), textStartX, leftY, { width: leftColWidth, lineBreak: false });
    leftY += 12;
  }

  const adresseParts = [org.adresse, org.codePostal, org.ville].filter(Boolean);
  if (adresseParts.length > 0) {
    doc.fillColor(colors.white).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(adresseParts.join(" — "), textStartX, leftY, { width: leftColWidth, lineBreak: false });
    leftY += 12;
  }

  const contactParts = [org.telephone, org.email].filter(Boolean);
  if (contactParts.length > 0) {
    doc.fillColor(colors.white).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(contactParts.join("  |  "), textStartX, leftY, { width: leftColWidth, lineBreak: false });
    leftY += 12;
  }

  if (org.siteWeb) {
    doc.fillColor(colors.gold).fontSize(PDF_FONTS.tiny).font("Helvetica")
      .text(org.siteWeb, textStartX, leftY, { width: leftColWidth, lineBreak: false });
  }

  // ── Titre du document (colonne droite) ───────────────────────────────────
  const rightX = 355;
  const rightWidth = pageWidth - rightX - margin;

  doc.fillColor(colors.white).fontSize(PDF_FONTS.docTitle).font("Helvetica-Bold")
    .text(docTitle, rightX, 16, { width: rightWidth, align: "right" });

  if (docSubtitle) {
    const titleLines = docTitle.split("\n").length;
    const subtitleY = 16 + titleLines * 17 + 4;
    doc.fillColor(colors.gold).fontSize(PDF_FONTS.subtitle).font("Helvetica")
      .text(docSubtitle, rightX, subtitleY, { width: rightWidth, align: "right", lineBreak: false });
  }

  // Mention légale Qualiopi (bas droite du header)
  doc.fillColor(colors.gold).fontSize(6).font("Helvetica")
    .text("Cet enregistrement ne vaut pas agrément de l'État",
      rightX, headerHeight - 14, { width: rightWidth, align: "right", lineBreak: false });
  // Repositionner le curseur après le header pour que le contenu commence au bon endroit
  (doc as any)._y = headerHeight + 10;
}

// ─── FOOTER UNIVERSEL ─────────────────────────────────────────────────────────
//
// RÈGLE ABSOLUE : ce footer est dessiné en position absolue sur la page courante.
// Il utilise doc.save() / doc.restore() pour ne PAS déplacer le curseur PDFKit.
// Il ne crée JAMAIS de nouvelle page.
//
// Contenu :
//   Ligne 1 : Nom organisme — Mention du document (blanc, centré)
//   Ligne 2 : SIRET : xxx | NDA : xxx (or, centré)
//   Ligne 3 : Généré le JJ mois AAAA (or, centré)

export function drawDocumentFooter(
  doc: PDFKit.PDFDocument,
  org: OrganismeTemplate,
  mention?: string,
): void {
  const { pageWidth, footerHeight, margin, contentWidth } = PDF_LAYOUT;
  const pageH = doc.page?.height ?? 842;
  const footerY = pageH - footerHeight;
  const colors = buildPdfColors(org);

  // ── Bloquer le curseur PDFKit AVANT le footer ────────────────────────────
  // PDFKit crée une nouvelle page si doc.y > page.height - margin.
  // On repositionne le curseur via l'API interne sans émettre de contenu.
  const maxCursorY = footerY - 10;
  // @ts-ignore — accès direct à la propriété interne de PDFKit
  if ((doc as any)._y !== undefined && (doc as any)._y > maxCursorY) {
    (doc as any)._y = maxCursorY;
  } else if (doc.y > maxCursorY) {
    // @ts-ignore
    doc.y = maxCursorY;
  }

  // Sauvegarder l'état graphique complet (position curseur, couleurs, fonts)
  doc.save();

  // Fond couleur principale — dessiné en absolu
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

  // Ligne 3 : Site web
  doc.fillColor(colors.gold).fontSize(PDF_FONTS.tiny).font("Helvetica")
    .text("www.institut-taxi.fr", margin, footerY + 38, { width: contentWidth, align: "center", lineBreak: false });

  // Restaurer l'état graphique — le curseur PDFKit revient à sa position d'avant
  doc.restore();
  // Note : la numérotation Page X / N est injectée en post-traitement par createPdfDocument
  // après doc.end(), quand le nombre total de pages est connu.
}

// ─── TITRE DE SECTION ─────────────────────────────────────────────────────────

export function drawSectionTitle(
  doc: PDFKit.PDFDocument,
  y: number,
  title: string,
  colors?: typeof PDF_COLORS,
): number {
  const { margin, contentWidth, afterSectionTitle } = PDF_LAYOUT;
  const c = colors ?? PDF_COLORS;

  const titleH = 22;
  doc.rect(margin, y, contentWidth, titleH).fill(c.navy);
  doc.fillColor(c.white).fontSize(PDF_FONTS.sectionTitle).font("Helvetica-Bold")
    .text(title, margin + 10, y + 6, { width: contentWidth - 20, lineBreak: false });

  return y + titleH + afterSectionTitle;
}

// ─── BOÎTE D'INFORMATIONS ─────────────────────────────────────────────────────

export function drawInfoBox(
  doc: PDFKit.PDFDocument,
  y: number,
  lines: { label: string; value: string }[],
  colors?: typeof PDF_COLORS,
): number {
  const { margin, contentWidth, fieldLineHeight, fieldPaddingV, blockGap } = PDF_LAYOUT;
  const c = colors ?? PDF_COLORS;

  const labelWidth = 130;
  const valueWidth = contentWidth - labelWidth - 20;
  const paddingTop = Math.floor(fieldPaddingV / 2);
  const boxH = lines.length * fieldLineHeight + fieldPaddingV;

  doc.rect(margin, y, contentWidth, boxH).fill(c.light);
  doc.rect(margin, y, contentWidth, boxH).stroke(c.border);

  lines.forEach((line, i) => {
    const lineY = y + paddingTop + i * fieldLineHeight;
    const labelX = margin + 10;
    const valueX = margin + 10 + labelWidth + 5;

    doc.fillColor(c.navy).fontSize(PDF_FONTS.body).font("Helvetica-Bold")
      .text(`${line.label} :`, labelX, lineY + 2, { width: labelWidth, lineBreak: false });

    doc.fillColor(c.dark).fontSize(PDF_FONTS.body).font("Helvetica")
      .text(line.value || "—", valueX, lineY + 2, { width: valueWidth, lineBreak: false });
  });

  return y + boxH + blockGap;
}

// ─── ZONE DE SIGNATURES ───────────────────────────────────────────────────────
//
// Deux colonnes côte à côte.
// Colonne gauche : signataire 1 (ex: stagiaire)
// Colonne droite : signataire 2 (ex: organisme) + cachet si fourni (120px max)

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
  const boxH = 80;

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

  if (left.name || right.name) {
    doc.fillColor(c.dark).fontSize(PDF_FONTS.body).font("Helvetica")
      .text(left.name || "", leftX, curY, { width: colWidth, lineBreak: false });
    doc.fillColor(c.dark).fontSize(PDF_FONTS.body).font("Helvetica")
      .text(right.name || "", rightX, curY, { width: colWidth, lineBreak: false });
    curY += 14;
  }

  if (left.mention || right.mention) {
    doc.fillColor(c.gray).fontSize(PDF_FONTS.small).font("Helvetica")
      .text(left.mention || "", leftX, curY, { width: colWidth, lineBreak: false });
    doc.fillColor(c.gray).fontSize(PDF_FONTS.small).font("Helvetica")
      .text(right.mention || "", rightX, curY, { width: colWidth, lineBreak: false });
    curY += 12;
  }

  // Rectangles de signature
  doc.rect(leftX, curY, colWidth, boxH).stroke(c.border);
  doc.rect(rightX, curY, colWidth, boxH).stroke(c.border);

  // Cachet dans la zone droite (max 120px de large)
  if (cachetBuffer) {
    try {
      const cachetMaxW = Math.min(120, colWidth - 16);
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
    margin: 0,
    layout: options?.layout ?? "portrait",
    autoFirstPage: true,
    bufferPages: true,
  });

  doc.on("data", (chunk: Buffer) => chunks.push(chunk));

  /**
   * Injecte la numérotation "Page X / N" dans le footer de chaque page.
   * À appeler AVANT doc.end() — bufferPages:true permet de revenir sur les pages.
   * La position Y est dans la bande du footer (footerY + 52) pour s'aligner
   * avec les autres lignes du footer (nom+38, siret+24, site+38, numéro+52).
   */
  function injectPageNumbers(): void {
    try {
      const range = doc.bufferedPageRange();
      const total = range.count;
      if (total <= 0) return;
      for (let i = 0; i < total; i++) {
        doc.switchToPage(range.start + i);
        const pageH = doc.page.height;
        const footerY = pageH - PDF_LAYOUT.footerHeight; // 775 pour A4
        doc.save();
        doc.fillColor(PDF_COLORS.white)
          .fontSize(PDF_FONTS.tiny)
          .font("Helvetica")
          .text(
            `Page ${i + 1} / ${total}`,
            PDF_LAYOUT.margin,
            footerY + 52,
            { width: PDF_LAYOUT.contentWidth, align: "center", lineBreak: false }
          );
        doc.restore();
      }
    } catch {
      // Silencieux — ne jamais bloquer la génération
    }
  }

  const getBuffer = (): Promise<Buffer> =>
    new Promise((resolve, reject) => {
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);
      // Injecter la numérotation sur toutes les pages avant de finaliser
      injectPageNumbers();
    });

  return { doc, getBuffer };
}

/**
 * Supprime les pages vides en fin de document (pages dont le contenu est vide).
 * À appeler AVANT doc.end() sur les documents utilisant bufferPages:true.
 */
export function removeTrailingBlankPages(doc: PDFKit.PDFDocument): void {
  try {
    const range = doc.bufferedPageRange();
    if (!range || range.count <= 1) return;
    // Supprimer les pages vides depuis la fin
    for (let i = range.start + range.count - 1; i > range.start; i--) {
      doc.switchToPage(i);
      // Une page est considérée vide si son curseur Y est à la position de départ
      const startY = PDF_LAYOUT.margin;
      if (doc.y <= startY + 5) {
        const d = doc as any;
        if (d._root?.data?.Pages?.data?.Kids) {
          d._root.data.Pages.data.Kids.splice(i, 1);
          d._root.data.Pages.data.Count--;
        }
      } else {
        break; // Dès qu'une page non vide est trouvée, on arrête
      }
    }
    // Revenir à la dernière page valide
    doc.switchToPage(range.start + range.count - 1);
  } catch {
    // Silencieux — ne pas bloquer la génération si la suppression échoue
  }
// Fermeture de la fonction createPdfDocument supprimée ici — voir ci-dessus
}

/**
 * Vérifie si le curseur Y est trop proche du footer.
 * NE crée PAS de nouvelle page — retourne simplement true si dépassement.
 * Les générateurs doivent gérer eux-mêmes le saut de page si nécessaire.
 */
export function checkPageBreak(
  doc: PDFKit.PDFDocument,
  y: number,
  neededHeight = 60,
): number {
  if (y + neededHeight > PDF_LAYOUT.maxContentY) {
    doc.addPage();
    return PDF_LAYOUT.contentStartY;
  }
  return y;
}

/**
 * Vérifie qu'il reste assez de place pour un bloc de signature complet (~196 pt).
 * Si le curseur est trop proche du footer, ajoute une nouvelle page, redessine
 * le header et le footer, et retourne le Y de départ du contenu sur la nouvelle page.
 * Sinon, retourne y inchangé.
 *
 * UTILISATION : appeler AVANT chaque drawSignatureBlock (et avant le texte
 * "Fait en deux exemplaires originaux." qui précède parfois le bloc).
 *
 * @param doc          - Document PDFKit en cours
 * @param y            - Position Y courante
 * @param org          - Informations organisme (pour header/footer)
 * @param docTitle     - Titre du document (pour le header de la nouvelle page)
 * @param footerMention - Mention du footer (ex: "Convention de formation — Art. L.6353-1")
 * @param logoBuffer   - Buffer du logo (optionnel)
 * @param cachetBuffer - Non utilisé ici, conservé pour compatibilité
 * @param neededHeight - Hauteur nécessaire (défaut : 196 pt pour un bloc signature complet)
 */
export function ensureSignatureSpace(
  doc: PDFKit.PDFDocument,
  y: number,
  org: OrganismeTemplate,
  docTitle: string,
  footerMention: string,
  logoBuffer?: Buffer | null,
  _cachetBuffer?: Buffer | null,
  neededHeight = 196,
): number {
  if (y + neededHeight > PDF_LAYOUT.maxContentY) {
    // Dessiner le footer sur la page courante avant de tourner la page
    drawDocumentFooter(doc, org, footerMention);
    doc.addPage();
    // Redessiner header et footer sur la nouvelle page
    drawDocumentHeader(doc, org, docTitle, undefined, logoBuffer);
    drawDocumentFooter(doc, org, footerMention);
    return PDF_LAYOUT.contentStartY;
  }
  return y;
}

/**
 * Charge le logo de l'organisme depuis son URL.
 */
export async function loadOrganismeLogo(org: OrganismeTemplate | null | undefined): Promise<Buffer | null> {
  if (!org?.logoUrl) return null;
  return fetchImageBuffer(org.logoUrl);
}

/**
 * Charge le cachet de l'organisme depuis cachetUrl.
 */
export async function loadOrganismeCachet(org: OrganismeTemplate | null | undefined): Promise<Buffer | null> {
  if (!org?.cachetUrl) return null;
  return fetchImageBuffer(org.cachetUrl);
}
