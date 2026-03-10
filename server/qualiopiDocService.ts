// ════════════════════════════════════════════════════════════════════════════════
// SERVICE DE GÉNÉRATION DE DOCUMENTS QUALIOPI
// Tous les documents conformes aux exigences Qualiopi pour la formation
// professionnelle (taxi, VTC, VMDTR, capacité de transport)
//
// ⚠️  Le design (couleurs, header, footer, styles) est centralisé dans
//     server/documentTemplate.ts — modifier ce fichier pour changer le design
//     de TOUS les documents PDF.
// ═══════════════════════════════════════════════════════════════════════════════

import {
  buildPdfColors,
  loadOrganismeLogo,
  loadOrganismeCachet,
  drawDocumentHeader,
  drawDocumentFooter,
  drawSectionTitle as drawSectionTitleTemplate,
  drawInfoBox as drawInfoBoxTemplate,
  drawSignatureBlock,
  todayFr,
  OrganismeTemplate,
  createPdfDocument,
  PDF_LAYOUT,
  checkPageBreak,
  ensureSignatureSpace,
} from "./documentTemplate";


// ─── Types ───────────────────────────────────────────────────────────────────

export interface OrganismeData {
  nom: string;
  siret: string;
  nda: string; // Numéro de déclaration d'activité
  adresse: string;
  codePostal: string;
  ville: string;
  telephone: string;
  email: string;
  siteWeb?: string;
  logoUrl?: string;
  couleurPrincipale?: string;
  tvaIntracommunautaire?: string;
  iban?: string;
  bic?: string;
  signatureUrl?: string;
  tamponsUrl?: string;
  cachetUrl?: string | null;
  mentionsLegales?: string;
}

export interface StagiaireData {
  id: number;
  nom: string;
  prenom: string | null;
  phone: string;
  email: string | null;
  adresse: string | null;
  codePostal: string | null;
  ville: string | null;
  formation: string | null;
  financement: string | null;
  montantTotal: string | null;
  dateInscription?: string;
  dureePersonnalisee?: number | null;
  formule?: string | null;
  numeroCMA?: string | null; // utilisé comme numéro dossier CPF si financement === "CPF"
  dateNaissance?: string | null;
  lieuNaissance?: string | null;
  numCarteProf?: string | null;
  prefectureDelivrance?: string | null;
  typeFormationFCO?: string | null;
  dateAttestationFCO?: string | null;
}

// Durées standard par formule
export const FORMULES_DUREES: Record<string, number> = {
  "Initiale Jour": 90,
  "Initiale Soir": 60,
  "Initiale Week-end": 60,
  "Passerelle": 30,
  "Mobilité": 35,
  "Formation Continue": 14,
};

export function resolveDureeFormation(
  stagiaire: StagiaireData,
  sessionDureeHeures?: number | null
): { duree: number | null; formuleNom: string | null } {
  // Priorité 1 : durée personnalisée du stagiaire
  if (stagiaire.dureePersonnalisee && stagiaire.dureePersonnalisee > 0) {
    return { duree: stagiaire.dureePersonnalisee, formuleNom: stagiaire.formule ?? null };
  }
  // Priorité 2 : durée de la formule
  if (stagiaire.formule && FORMULES_DUREES[stagiaire.formule]) {
    return { duree: FORMULES_DUREES[stagiaire.formule], formuleNom: stagiaire.formule };
  }
  // Priorité 3 : durée de la session
  if (sessionDureeHeures && sessionDureeHeures > 0) {
    return { duree: sessionDureeHeures, formuleNom: null };
  }
  return { duree: null, formuleNom: null };
}

export interface SessionData {
  id: number;
  titre: string;
  typeFormation: string;
  dateDebut: string;
  dateFin: string;
  heureDebut: string | null;
  heureFin: string | null;
  lieu: string | null;
  formateur: string | null;
  capaciteMax: number;
  dureeHeures?: number | null;
  modalite?: string | null;
}

// ─── Utilitaires ─────────────────────────────────────────────────────────────

function formatDateFr(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  } catch {
    return dateStr;
  }
}

function fullName(s: StagiaireData): string {
  return `${(s.prenom ?? "").trim()} ${s.nom.trim()}`.trim();
}

// today() délègue au template universel
function today(): string {
  return todayFr();
}

// drawHeader est remplacé par drawDocumentHeader du template universel
// Wrapper pour compatibilité avec l'interface OrganismeData locale
function drawHeader(doc: PDFKit.PDFDocument, org: OrganismeData, docTitle: string, logoBuffer?: Buffer | null) {
  drawDocumentHeader(doc, org as OrganismeTemplate, docTitle, undefined, logoBuffer);
}

// drawFooter est remplacé par drawDocumentFooter du template universel
// Wrapper pour compatibilité avec l'interface OrganismeData locale
function drawFooter(doc: PDFKit.PDFDocument, org: OrganismeData, mention?: string) {
  drawDocumentFooter(doc, org as OrganismeTemplate, mention || "Document conforme aux exigences Qualiopi");
}

// drawSectionTitle délègue au template universel
function drawSectionTitle(doc: PDFKit.PDFDocument, y: number, title: string): number {
  return drawSectionTitleTemplate(doc, y, title);
}

// drawInfoBox délègue au template universel
function drawInfoBox(doc: PDFKit.PDFDocument, y: number, lines: { label: string; value: string }[], colors?: any): number {
  return drawInfoBoxTemplate(doc, y, lines, colors);
}

// ═══════════════════════════════════════════════════════════════════════════════
// BLOC INSCRIPTION
// ═══════════════════════════════════════════════════════════════════════════════

// 1. Bulletin d'inscription
export async function generateBulletinInscription(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);

    const { doc, getBuffer } = createPdfDocument();

    const colors = buildPdfColors(org as OrganismeTemplate);

    drawHeader(doc, org, "BULLETIN\nD'INSCRIPTION", logoBuffer);

    let y = 125;
    y = drawSectionTitle(doc, y, "INFORMATIONS DU CANDIDAT");
    y = drawInfoBox(doc, y, [
      { label: "Nom", value: stagiaire.nom },
      { label: "Prénom", value: stagiaire.prenom || "—" },
      { label: "Téléphone", value: stagiaire.phone },
      { label: "Email", value: stagiaire.email || "—" },
      ...(stagiaire.adresse ? [{ label: "Adresse", value: stagiaire.adresse }] : []),
      ...((stagiaire.codePostal || stagiaire.ville) ? [{ label: "Code postal / Ville", value: `${stagiaire.codePostal || ""} ${stagiaire.ville || ""}`.trim() }] : []),
    ]);

    y = drawSectionTitle(doc, y, "FORMATION CHOISIE");
    y = drawInfoBox(doc, y, [
      { label: "Formation", value: stagiaire.formation || "—" },
      { label: "Intitulé de la session", value: session.titre },
      { label: "Type de formation", value: session.typeFormation },
      { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Horaires", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
      { label: "Lieu", value: session.lieu || "—" },
       ...(session.formateur ? [{ label: "Formateur", value: session.formateur }] : []),
    ]);
    y = drawSectionTitle(doc, y, "MODE DE FINANCEMENT");
    y = drawInfoBox(doc, y, [
      { label: "Financement", value: stagiaire.financement || "—" },
      { label: "Montant total", value: stagiaire.montantTotal ? `${stagiaire.montantTotal} €` : "—" },
    ]);

    // Mention légale
    y += 10;
    doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold")
      .text("En signant ce bulletin, je déclare avoir pris connaissance des conditions générales de vente et du règlement intérieur.", 50, y, { width: 495, lineBreak: false });
    y += 20;
     // Saut de page automatique si besoin avant le bloc signature
    y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "BULLETIN\nD'INSCRIPTION", "Bulletin d'inscription — Conforme Qualiopi", logoBuffer, cachetBuffer);
    drawSignatureBlock(doc, y,
      { title: "Signature du candidat", name: fullName(stagiaire), mention: "(précédée de la mention « Lu et approuvé »)" },
      { title: "Signature de l'organisme", name: org.nom },
      colors, cachetBuffer
    );

    drawFooter(doc, org, "Bulletin d'inscription — Conforme Qualiopi");
    const bufferPromise = getBuffer();
    doc.end();
    return bufferPromise;
}

// 2. Convention de formation
export async function generateConventionFormation(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);

    const { doc, getBuffer } = createPdfDocument();

    const colors = buildPdfColors(org as OrganismeTemplate);

    drawHeader(doc, org, "CONVENTION\nDE FORMATION", logoBuffer);

    let y = 125;
    const convYear = new Date().getFullYear();
    const convNumero = `CONV-${convYear}-${String(session.id).padStart(3, "0")}-${String(stagiaire.id).padStart(3, "0")}`;
    doc.fillColor(colors.navy).fontSize(9).font("Helvetica")
      .text(`Convention n° : ${convNumero}`, 50, y);
    y += 20;

    // Article 1 - Objet
    y = drawSectionTitle(doc, y, "ARTICLE 1 — OBJET");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text(`La présente convention a pour objet la réalisation de l'action de formation suivante, conformément aux dispositions de l'article L.6353-1 du Code du travail :`, 50, y, { width: 495, lineBreak: false });
    y += 30;
    y = drawInfoBox(doc, y, [
      { label: "Formation", value: stagiaire.formation || "—" },
      { label: "Intitulé de la session", value: session.titre },
      { label: "Type", value: session.typeFormation },
      { label: "Objectifs", value: "Acquisition des compétences nécessaires à l'exercice de la profession" },
      { label: "Contenu", value: "Programme conforme à la réglementation en vigueur" },
      { label: "Nature de l'action", value: "Action de formation (Art. L.6313-1 du Code du travail)" },
    ]);

    // Article 2 - Durée
    y = checkPageBreak(doc, y, 80);
    y = drawSectionTitle(doc, y, "ARTICLE 2 — DURÉE ET DATES");
    const { duree: convDuree, formuleNom: convFormule } = resolveDureeFormation(stagiaire, session.dureeHeures);
    const modaliteLabel = session.modalite === "distanciel" ? "Distanciel" : session.modalite === "hybride" ? "Mixte" : "Présentiel";
    const convRows: { label: string; value: string }[] = [
      { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Horaires", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
      { label: "Lieu", value: session.lieu || "—" },
      { label: "Modalité", value: modaliteLabel },
    ];
    if (convDuree) convRows.unshift({ label: "Durée totale", value: `${convDuree} heures` });
    if (convFormule) convRows.splice(convDuree ? 1 : 0, 0, { label: "Formule", value: convFormule });
    if (session.formateur) convRows.push({ label: "Formateur", value: session.formateur });
    y = drawInfoBox(doc, y, convRows);

    // Article 3 - Moyens
    y = checkPageBreak(doc, y, 80);
    y = drawSectionTitle(doc, y, "ARTICLE 3 — MOYENS PÉDAGOGIQUES ET TECHNIQUES");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Supports de cours remis aux stagiaires\n• Exercices pratiques et mises en situation\n• Salle de formation équipée\n• Véhicule(s) de formation pour la pratique", 60, y, { width: 485, lineBreak: false });
    y += 55;

    // Article 4 - Évaluation
    y = checkPageBreak(doc, y, 80);
    y = drawSectionTitle(doc, y, "ARTICLE 4 — MODALITÉS D'ÉVALUATION");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Évaluation de positionnement en début de formation\n• Évaluations intermédiaires en cours de formation\n• Évaluation finale des acquis\n• Attestation de fin de formation remise au stagiaire", 60, y, { width: 485, lineBreak: false });
    y += 55;

    // Article 5 - Prix
    y = checkPageBreak(doc, y, 80);
    y = drawSectionTitle(doc, y, "ARTICLE 5 — PRIX ET MODALITÉS DE RÈGLEMENT");
    y = drawInfoBox(doc, y, [
       { label: "Montant total", value: stagiaire.montantTotal ? `${stagiaire.montantTotal} € TTC` : "Selon devis" },
      { label: "Financement", value: stagiaire.financement || "—" },
      ...(stagiaire.financement === "CPF" && stagiaire.numeroCMA ? [{ label: "N° dossier CPF", value: stagiaire.numeroCMA }] : []),
      { label: "Modalités", value: "Selon conditions générales de vente" },
    ]);
    // Article 6 - Rétractation
    y = checkPageBreak(doc, y, 80);
    y = drawSectionTitle(doc, y, "ARTICLE 6 — CONDITIONS DE RÉTRACTATION");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("Le stagiaire dispose d'un délai de rétractation de 14 jours à compter de la signature de la présente convention, conformément à l'article L.6353-5 du Code du travail.", 50, y, { width: 495, lineBreak: false });
    y += 30;

    // Article 7 - Sanction
    y = checkPageBreak(doc, y, 80);
    y = drawSectionTitle(doc, y, "ARTICLE 7 — SANCTION DE LA FORMATION");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("À l'issue de la formation, une attestation de fin de formation sera remise au stagiaire, mentionnant les objectifs, la nature et la durée de l'action ainsi que les résultats de l'évaluation des acquis.", 50, y, { width: 495, lineBreak: false });
    y += 40;
    // Saut de page automatique si besoin avant le bloc signature
    y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "CONVENTION\nDE FORMATION", "Convention de formation — Art. L.6353-1 Code du travail — Conforme Qualiopi", logoBuffer, cachetBuffer);
    y += 10;
    doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold")
      .text("Fait en deux exemplaires originaux.", 50, y, { lineBreak: false, width: 495 });
    y += 16;
    drawSignatureBlock(doc, y,
      { title: "Le stagiaire", name: fullName(stagiaire), mention: "(précédée de « Lu et approuvé »)" },
      { title: "Pour l'organisme de formation", name: org.nom },
      colors, cachetBuffer
    );

    drawFooter(doc, org, "Convention de formation — Art. L.6353-1 Code du travail — Conforme Qualiopi");
    const bufferPromise = getBuffer();
    doc.end();
    return bufferPromise;
}

// 3. Contrat de formation professionnelle (autofinancement)
export async function generateContratFormation(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData, contratNumeroParam?: string
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org as OrganismeTemplate);
  const { margin, contentWidth, blockGap } = PDF_LAYOUT;

  // En-tête
  drawHeader(doc, org, "CONTRAT DE\nFORMATION PROFESSIONNELLE", logoBuffer);
  let y = PDF_LAYOUT.contentStartY;

  // Sous-titre avec numéro de contrat
  doc.fillColor(colors.navy).fontSize(10).font("Helvetica-Bold")
    .text(`Préparation à l'examen : ${stagiaire.formation || session.titre}`, margin, y, { width: contentWidth, align: "center", lineBreak: false });
  y += 16;
  const resolvedContratNumero = contratNumeroParam || `CONT-${new Date().getFullYear()}-${String(stagiaire.id).padStart(3, "0")}-${String(session.id).padStart(3, "0")}`;
  doc.fillColor(colors.gold).fontSize(9).font("Helvetica-Bold")
    .text(`N° ${resolvedContratNumero}`, margin, y, { width: contentWidth, align: "center", lineBreak: false });
  y += 14;
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
    .text("(Articles L.6353-3 à L.6353-7 du Code du travail — Financement personnel)", margin, y, { width: contentWidth, align: "center", lineBreak: false });
  y += 16;

  // SECTION 1 — IDENTIFICATION DU STAGIAIRE
  y = drawSectionTitle(doc, y, "SECTION 1 — IDENTIFICATION DU STAGIAIRE");
  const adresseComplete = [stagiaire.adresse, [stagiaire.codePostal, stagiaire.ville].filter(Boolean).join(" ")].filter(Boolean).join(" — ") || "—";
  y = drawInfoBox(doc, y, [
    { label: "Nom", value: fullName(stagiaire) },
    { label: "Téléphone", value: stagiaire.phone || "—" },
    { label: "Email", value: stagiaire.email || "—" },
    { label: "Adresse", value: adresseComplete },
    { label: "Mode de financement", value: stagiaire.financement || "—" },
  ], colors);

  // SECTION 2 — OBJET DU CONTRAT
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "SECTION 2 — OBJET DU CONTRAT");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      `Le présent contrat a pour objet la participation du stagiaire à la formation : ${stagiaire.formation || session.titre}.\n` +
      `Objectif : préparer le stagiaire à l'examen d'accès à la profession conformément à la réglementation en vigueur.`,
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // SECTION 3 — DURÉE ET ORGANISATION
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "SECTION 3 — DURÉE ET ORGANISATION");
  const { duree: dureeResolue, formuleNom } = resolveDureeFormation(stagiaire, session.dureeHeures);
  const dureeLabel = dureeResolue ? `${dureeResolue} heures` : "—";
  const section3Rows: { label: string; value: string }[] = [
    { label: "Durée totale", value: dureeLabel },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Lieu", value: session.lieu || [org.adresse, org.codePostal, org.ville].filter(Boolean).join(", ") || "—" },
  ];
  if (formuleNom) section3Rows.splice(1, 0, { label: "Formule", value: formuleNom });
  y = drawInfoBox(doc, y, section3Rows, colors);

  // SECTION 4 — DÉLAI D'ACCÈS
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle(doc, y, "SECTION 4 — DÉLAI D'ACCÈS");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      `L'entrée en formation intervient le ${formatDateFr(session.dateDebut)}, ` +
      `sous réserve de validation du dossier administratif et de la disponibilité des places.`,
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // SECTION 5 — PROGRAMME
  y = checkPageBreak(doc, y, 50);
  y = drawSectionTitle(doc, y, "SECTION 5 — PROGRAMME");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text("Le programme détaillé de la formation est remis au stagiaire avant l'entrée en formation.", margin, y, { width: contentWidth, lineGap: 3 });
  y = doc.y + blockGap;

  // SECTION 6 — MOYENS PÉDAGOGIQUES
  y = checkPageBreak(doc, y, 70);
  y = drawSectionTitle(doc, y, "SECTION 6 — MOYENS PÉDAGOGIQUES");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "La formation est dispensée par des formateurs qualifiés. Les moyens pédagogiques comprennent :\n" +
      "• Supports pédagogiques  • QCM  • Examens blancs  • Salles équipées  • Vidéoprojecteur",
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // SECTION 7 — MODALITÉS DE SUIVI
  y = checkPageBreak(doc, y, 70);
  y = drawSectionTitle(doc, y, "SECTION 7 — MODALITÉS DE SUIVI");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "Le suivi est assuré par : feuilles d'émargement, évaluations pédagogiques, examens blancs.\n" +
      "Une attestation de fin de formation est remise au stagiaire.",
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // SECTION 8 — PRIX DE LA FORMATION
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle(doc, y, "SECTION 8 — PRIX DE LA FORMATION");
  y = drawInfoBox(doc, y, [
    { label: "Montant total", value: stagiaire.montantTotal ? `${stagiaire.montantTotal} €` : "Selon devis" },
  ], colors);

  // SECTION 9 — MODALITÉS DE PAIEMENT
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle(doc, y, "SECTION 9 — MODALITÉS DE PAIEMENT");
  y = drawInfoBox(doc, y, [
    { label: "Modalité", value: stagiaire.financement || "—" },
  ], colors);

  // SECTION 10 — DÉLAI DE RÉTRACTATION
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle(doc, y, "SECTION 10 — DÉLAI DE RÉTRACTATION");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "Le stagiaire dispose d'un délai de 14 jours à compter de la signature du présent contrat " +
      "pour exercer son droit de rétractation, conformément à l'article L.6353-5 du Code du travail.",
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // SECTION 11 — ABANDON OU RÉSILIATION
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle(doc, y, "SECTION 11 — ABANDON OU RÉSILIATION");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "En cas d'abandon de la formation par le stagiaire, seules les prestations effectivement " +
      "dispensées sont dues au prorata temporis.",
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // SIGNATURES
  y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "CONTRAT DE\nFORMATION", "Contrat de formation professionnelle — Art. L.6353-3 — Conforme Qualiopi", logoBuffer, cachetBuffer);
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
    .text(`Fait à ${org.ville || "—"}, le ${today()}`, margin, y, { width: contentWidth, lineBreak: false });
  y += 16;
  drawSignatureBlock(doc, y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: "(précédée de la mention \"Lu et approuvé\")" },
    { title: "Cachet et signature de l'organisme", name: org.nom },
    colors, cachetBuffer
  );

  drawFooter(doc, org, "Contrat de formation professionnelle — Art. L.6353-3 Code du travail — Conforme Qualiopi & DREETS");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}

// 4. Convocation à la formation
export async function generateConvocation(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);

    const { doc, getBuffer } = createPdfDocument();

    const colors = buildPdfColors(org as OrganismeTemplate);

    drawHeader(doc, org, "CONVOCATION\nÀ LA FORMATION", logoBuffer);

    let y = 125;
    // Destinataire
    doc.fillColor(colors.navy).fontSize(10).font("Helvetica-Bold")
      .text(`${fullName(stagiaire)}`, 50, y);
    y += 14;
    doc.fillColor(colors.gray).fontSize(9).font("Helvetica");
    if (stagiaire.ville) { doc.text(stagiaire.ville, 50, y, { lineBreak: false }); y += 14; }
    if (stagiaire.email) { doc.text(stagiaire.email, 50, y, { lineBreak: false }); y += 14; }
    if (stagiaire.phone) { doc.text(stagiaire.phone, 50, y, { lineBreak: false }); y += 14; }

    y += 15;
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text(`Objet : Convocation à la formation « ${session.titre} »`, 50, y, { width: 495, lineBreak: false });
    y += 25;

    doc.text(`Madame, Monsieur ${fullName(stagiaire)},`, 50, y, { width: 495, lineBreak: false });
    y += 20;
    doc.text(`Nous avons le plaisir de vous confirmer votre inscription à la formation suivante :`, 50, y, { width: 495, lineBreak: false });
    y += 20;

    y = drawInfoBox(doc, y, [
      { label: "Formation", value: stagiaire.formation || "—" },
      { label: "Intitulé de la session", value: session.titre },
      { label: "Type", value: session.typeFormation },
      { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Horaires", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
      { label: "Durée totale", value: (() => { const { duree } = resolveDureeFormation(stagiaire, session.dureeHeures); return duree ? `${duree} heures` : "—"; })() },
      { label: "Lieu", value: session.lieu || "À confirmer" },
      ...(session.formateur ? [{ label: "Formateur", value: session.formateur }] : []),
    ]);

    y += 5;
    doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold")
      .text("Documents à apporter le jour de la formation :", 50, y);
    y += 16;
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Pièce d'identité en cours de validité\n• Permis de conduire\n• Photo d'identité\n• Justificatif de domicile de moins de 3 mois\n• Tout document relatif à votre financement", 60, y, { width: 485, lineBreak: false });
    y += 70;

    doc.text("Nous vous prions de bien vouloir confirmer votre présence en retournant ce document signé.", 50, y, { width: 495, lineBreak: false });
    y += 25;
    doc.fillColor("#111827").text(`Cordialement,\n${org.nom}`, 50, y);
     y += 35;
    y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "CONVOCATION", "Convocation — Conforme Qualiopi", logoBuffer, cachetBuffer);
    drawSignatureBlock(doc, y,
      { title: "Signature du stagiaire", name: fullName(stagiaire) },
      { title: "Cachet de l'organisme", name: org.nom },
      colors, cachetBuffer
    );
    drawFooter(doc, org, "Convocation — Conforme Qualiopi");
    const bufferPromise = getBuffer();
    doc.end();
    return bufferPromise;
}

// 5. Règlement intérieur
export async function generateReglementInterieur(
  session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);

  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org as OrganismeTemplate);

  drawHeader(doc, org, "RÈGLEMENT\nINTÉRIEUR", logoBuffer);

  let y = 125;

  // Bandeau de référence légale
  doc.rect(50, y, 495, 22).fill(colors.light);
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold")
    .text("Référence légale : Articles L.6352-3 et L.6352-4 du Code du travail", 60, y + 7, { width: 475, lineBreak: false });
  y += 30;

  // Introduction
  doc.fillColor("#374151").fontSize(9).font("Helvetica")
    .text(`Le présent règlement intérieur s'applique à l'ensemble des stagiaires inscrits aux formations dispensées par ${org.nom} (ci-après dénommé « l'organisme »). Il définit les règles relatives à l'hygiène, la sécurité, la discipline et les sanctions applicables.`, 50, y, { width: 495, lineBreak: false });
  y += 35;

  // Article 1
  y = drawSectionTitle(doc, y, "ARTICLE 1 — OBJET ET CHAMP D'APPLICATION");
  y = drawInfoBox(doc, y, [
    { label: "Champ d'application", value: `Toute personne inscrite à une formation dispensée par ${org.nom}` },
    { label: "Entrée en vigueur", value: "Dès la signature du bulletin d'inscription" },
  ], colors);

  // Article 2
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "ARTICLE 2 — HYGIÈNE ET SÉCURITÉ");
  doc.fillColor("#111827").fontSize(9).font("Helvetica")
    .text([
      "• Respecter les consignes de sécurité affichées dans les locaux.",
      "• Il est interdit de fumer dans les locaux de formation.",
      "• Signaler immédiatement tout incident ou accident au responsable de formation.",
      "• L'accès aux locaux est strictement réservé aux heures de formation.",
      "• Respecter les règles d'hygiène élémentaires en toutes circonstances.",
    ].join("\n"), 60, y, { width: 480, lineBreak: false });
  y += 72;

  // Article 3
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "ARTICLE 3 — DISCIPLINE GÉNÉRALE");
  doc.fillColor("#111827").fontSize(9).font("Helvetica")
    .text([
      "• Respecter scrupuleusement les horaires de formation.",
      "• Toute absence doit être justifiée et signalée au plus tôt à l'organisme.",
      "• L'utilisation du téléphone portable est interdite pendant les cours.",
      "• Adopter un comportement respectueux envers les formateurs et les autres stagiaires.",
      "• Toute forme de harcèlement ou de discrimination est strictement interdite.",
    ].join("\n"), 60, y, { width: 480, lineBreak: false });
  y += 72;

  // Article 4
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "ARTICLE 4 — SANCTIONS DISCIPLINAIRES");
  doc.fillColor("#374151").fontSize(9).font("Helvetica")
    .text("En cas de manquement au présent règlement, les sanctions suivantes peuvent être appliquées, par ordre croissant de gravité :", 50, y, { width: 495, lineBreak: false });
  y += 16;
  const sanctions = ["Avertissement oral", "Avertissement écrit", "Exclusion temporaire de la formation", "Exclusion définitive de la formation"];
  sanctions.forEach((s, i) => {
    doc.rect(50, y, 495, 18).fill(i % 2 === 0 ? colors.light : "white");
    doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text(`${i + 1}.`, 58, y + 5, { width: 20, lineBreak: false });
    doc.fillColor("#111827").fontSize(8).font("Helvetica").text(s, 78, y + 5, { width: 460, lineBreak: false });
    y += 18;
  });
  y += 6;
  doc.fillColor("#374151").fontSize(8).font("Helvetica-Oblique")
    .text("Toute sanction est notifiée par écrit au stagiaire, qui dispose d'un droit de réponse.", 50, y, { width: 495, lineBreak: false });
  y += 18;

  // Article 5
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "ARTICLE 5 — REPRÉSENTATION DES STAGIAIRES");
  doc.fillColor("#111827").fontSize(9).font("Helvetica")
    .text("Pour les formations d'une durée supérieure à 500 heures, les stagiaires élisent un délégué titulaire et un délégué suppléant. Les délégués sont les interlocuteurs des stagiaires auprès de l'organisme de formation.", 50, y, { width: 495, lineBreak: false });
  y += 35;

  // Article 6
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "ARTICLE 6 — PUBLICITÉ DU RÈGLEMENT");
  doc.fillColor("#111827").fontSize(9).font("Helvetica")
    .text("Le présent règlement intérieur est remis à chaque stagiaire avant le début de la formation. Un exemplaire est affiché dans les locaux de formation.", 50, y, { width: 495, lineBreak: false });
  y += 30;

  // Bloc accusé de réception
  // Saut de page automatique si besoin (bloc consomme ~128pt)
  y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "RÈGLEMENT\nINTÉRIEUR", "Règlement intérieur — Art. L.6352-3 Code du travail — Conforme Qualiopi", logoBuffer, cachetBuffer, 128);
  doc.rect(50, y, 495, 1).fill(colors.navy);
  y += 10;
  doc.fillColor(colors.navy).fontSize(10).font("Helvetica-Bold")
    .text("ACCUSÉ DE RÉCEPTION — SIGNATURE DU STAGIAIRE", 50, y, { width: 495, align: "center" });
  y += 18;
  doc.fillColor("#374151").fontSize(9).font("Helvetica")
    .text("Je soussigné(e) ____________________________________________ reconnais avoir pris connaissance du présent règlement intérieur et m'engage à en respecter les dispositions.", 50, y, { width: 495 });
  y += 24;
  doc.fillColor("#374151").fontSize(9).font("Helvetica")
    .text("Date : ___________________________", 50, y, { width: 240, lineBreak: false });
  doc.fillColor("#374151").fontSize(9).font("Helvetica")
    .text("Lieu : ___________________________", 310, y, { width: 235, lineBreak: false });
  y += 20;
  doc.rect(50, y, 220, 55).stroke(colors.navy);
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text("Signature du stagiaire :", 58, y + 6, { width: 200, lineBreak: false });
  doc.rect(310, y, 235, 55).stroke(colors.navy);
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text(`${org.nom} — Cachet et signature :`, 318, y + 6, { width: 215, lineBreak: false });
  if (cachetBuffer) {
    try { doc.image(cachetBuffer, 360, y + 12, { width: 60, height: 35 }); } catch {}
  }

  drawFooter(doc, org, "Règlement intérieur — Art. L.6352-3 Code du travail — Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}

// 6. Programme de formation détaillé
export async function generateProgrammeFormation(
  session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);

    const { doc, getBuffer } = createPdfDocument();

    const colors = buildPdfColors(org as OrganismeTemplate);

    drawHeader(doc, org, "PROGRAMME\nDE FORMATION", logoBuffer);

    let y = 125;
    y = drawInfoBox(doc, y, [
      { label: "Formation", value: "—" },
      { label: "Intitulé de la session", value: session.titre },
      { label: "Type", value: session.typeFormation },
      { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Durée", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
      { label: "Lieu", value: session.lieu || "—" },
      { label: "Formateur", value: session.formateur || "—" },
      { label: "Modalité", value: "Présentiel" },
    ]);

    y = drawSectionTitle(doc, y, "OBJECTIFS PÉDAGOGIQUES");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Acquérir les connaissances réglementaires nécessaires à l'exercice de la profession\n• Maîtriser les règles de sécurité routière et de conduite professionnelle\n• Connaître la réglementation spécifique au transport de personnes\n• Développer les compétences en gestion d'entreprise et relation client\n• Préparer l'examen professionnel", 60, y, { width: 485, lineBreak: false });
    y += 75;

    y = drawSectionTitle(doc, y, "PUBLIC VISÉ ET PRÉREQUIS");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Public : Toute personne souhaitant exercer la profession de conducteur de taxi, VTC ou VMDTR\n• Prérequis : Permis de conduire B en cours de validité, aptitude médicale", 60, y, { width: 485, lineBreak: false });
    y += 35;

    y = drawSectionTitle(doc, y, "MÉTHODES PÉDAGOGIQUES");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Cours magistraux et exposés interactifs\n• Études de cas et mises en situation\n• Travaux pratiques sur véhicule\n• Supports pédagogiques numériques et papier\n• QCM d'entraînement", 60, y, { width: 485, lineBreak: false });
    y += 75;

    y = drawSectionTitle(doc, y, "MODALITÉS D'ÉVALUATION");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Évaluation de positionnement en début de formation\n• Évaluations formatives en cours de formation (QCM, exercices)\n• Évaluation sommative en fin de formation\n• Attestation de fin de formation", 60, y, { width: 485, lineBreak: false });

    drawFooter(doc, org, "Programme de formation — Conforme Qualiopi");
    const bufferPromise = getBuffer();
    doc.end();
    return bufferPromise;
}

// 7. Livret d'accueil
export async function generateLivretAccueil(
  session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);

    const { doc, getBuffer } = createPdfDocument();

    const colors = buildPdfColors(org as OrganismeTemplate);

    drawHeader(doc, org, "LIVRET\nD'ACCUEIL", logoBuffer);

    let y = 125;
    doc.fillColor(colors.navy).fontSize(12).font("Helvetica-Bold")
      .text(`Bienvenue chez ${org.nom} !`, 50, y, { width: 495, align: "center", lineBreak: false });
    y += 30;

    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text(`Nous sommes heureux de vous accueillir pour votre formation « ${session.titre} ». Ce livret contient toutes les informations pratiques pour le bon déroulement de votre parcours.`, 50, y, { width: 495, lineBreak: false });
    y += 35;

    y = drawSectionTitle(doc, y, "VOTRE FORMATION");
    const attDuree = session.dureeHeures || null;
    y = drawInfoBox(doc, y, [
      { label: "Formation", value: session.titre },
      { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Horaires", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
      { label: "Durée", value: attDuree ? `${attDuree} heures` : "—" },
      { label: "Lieu", value: session.lieu || "—" },
    ]);

    y = drawSectionTitle(doc, y, "INFORMATIONS PRATIQUES");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Accueil : Présentez-vous 15 minutes avant le début de la formation\n• Pause déjeuner : 12h30 — 13h30 (restauration à proximité)\n• Stationnement : Parking gratuit disponible\n• Wi-Fi : Réseau disponible dans les locaux\n• Matériel : Un support de cours vous sera remis", 60, y, { width: 485, lineBreak: false });
    y += 75;

    y = drawSectionTitle(doc, y, "VOS CONTACTS");
    y = drawInfoBox(doc, y, [
      { label: "Accueil", value: org.telephone || "—" },
      { label: "Email", value: org.email || "—" },
      { label: "Adresse", value: [org.adresse, org.codePostal, org.ville].filter(Boolean).join(", ") },
      { label: "Site web", value: org.siteWeb || "—" },
    ]);

    y = drawSectionTitle(doc, y, "ENGAGEMENT QUALITÉ");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text(`${org.nom} est engagé dans une démarche qualité conforme au référentiel national Qualiopi. Votre satisfaction est notre priorité. N'hésitez pas à nous faire part de vos remarques.`, 50, y, { width: 495, lineBreak: false });
    y += 30;

    // Bloc signature stagiaire
    doc.rect(50, y, 495, 1).fill(colors.navy);
    y += 10;
    doc.fillColor(colors.navy).fontSize(10).font("Helvetica-Bold")
      .text("SIGNATURE DU STAGIAIRE", 50, y, { width: 495, align: "center" });
    y += 18;
    doc.fillColor("#374151").fontSize(9).font("Helvetica")
      .text("Je soussigné(e) ____________________________________________ atteste avoir reçu et pris connaissance du présent livret d'accueil.", 50, y, { width: 495 });
    y += 20;
    doc.fillColor("#374151").fontSize(9).font("Helvetica")
      .text("Date : ___________________________", 50, y, { width: 240, lineBreak: false });
    y += 20;
    doc.rect(50, y, 220, 50).stroke(colors.navy);
    doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text("Signature stagiaire :", 58, y + 6, { width: 200, lineBreak: false });

    drawFooter(doc, org, "Livret d'accueil — Conforme Qualiopi");
    const bufferPromise = getBuffer();
    doc.end();
    return bufferPromise;
}

// ═══════════════════════════════════════════════════════════════════════════════
// BLOC INTERMÉDIAIRE
// ═══════════════════════════════════════════════════════════════════════════════

// 8. Feuille d'émargement — déjà dans pdfService.ts, on réutilise

// 9. Évaluation intermédiaire
export async function generateEvaluationIntermediaire(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);

    const { doc, getBuffer } = createPdfDocument();

    const colors = buildPdfColors(org as OrganismeTemplate);

    drawHeader(doc, org, "ÉVALUATION\nINTERMÉDIAIRE", logoBuffer);

    let y = 125;
    y = drawInfoBox(doc, y, [
      { label: "Stagiaire", value: fullName(stagiaire) },
      { label: "Formation", value: stagiaire.formation || session.titre },
      { label: "Date de l'évaluation", value: today() },
      ...(session.formateur ? [{ label: "Nom du formateur", value: session.formateur }] : []),
    ]);
    y = drawSectionTitle(doc, y, "ÉVALUATION DES ACQUIS EN COURS DE FORMATION");;

    // Grille d'évaluation
    const competences = [
      "Réglementation du transport de personnes",
      "Sécurité routière",
      "Gestion d'entreprise",
      "Relation client et communication",
      "Connaissance du territoire",
      "Conduite professionnelle",
    ];

    const niveaux = ["Non acquis", "En cours", "Acquis", "Maîtrisé"];
    const colW = [220, 65, 65, 65, 65];
    const colX = [50, 270, 335, 400, 465];

    // Header
    doc.rect(50, y, 495, 20).fill(colors.navy);
    doc.fillColor("white").fontSize(8).font("Helvetica-Bold");
    doc.text("Compétence", colX[0] + 5, y + 5, { width: colW[0], lineBreak: false });
    niveaux.forEach((n, i) => {
      doc.text(n, colX[i + 1], y + 5, { width: colW[i + 1], align: "center", lineBreak: false });
    });
    y += 20;

    competences.forEach((comp, idx) => {
      const bg = idx % 2 === 0 ? "white" : colors.light;
      doc.rect(50, y, 495, 22).fill(bg).stroke("#e5e7eb");
      doc.fillColor("#111827").fontSize(9).font("Helvetica")
        .text(comp, colX[0] + 5, y + 6, { width: colW[0], lineBreak: false });
      // Checkbox squares
      niveaux.forEach((_, i) => {
        doc.rect(colX[i + 1] + 22, y + 4, 14, 14).stroke(colors.navy);
      });
      y += 22;
    });
    y += 20;
    y = checkPageBreak(doc, y, 80);
    y = drawSectionTitle(doc, y, "OBSERVATIONS DU FORMATEUR");
    doc.rect(50, y, 495, 80).stroke("#e5e7eb");
    y += 90;
    y = checkPageBreak(doc, y, 80);
    y = drawSectionTitle(doc, y, "PLAN D'ACTION / AXES D'AMÉLIORATION");
    doc.rect(50, y, 495, 60).stroke("#e5e7eb");
    y += 70;
    y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "ÉVALUATION\nINTERMÉDIAIRE", "Évaluation intermédiaire — Conforme Qualiopi", logoBuffer, cachetBuffer);
    drawSignatureBlock(doc, y,
      { title: "Signature du formateur" },
      { title: "Signature du stagiaire", name: fullName(stagiaire) },
      colors, cachetBuffer
    );
    drawFooter(doc, org, "Évaluation intermédiairee — Conforme Qualiopi");
    const bufferPromise = getBuffer();
    doc.end();
    return bufferPromise;
}

// 10. Attestation d'assiduité
export async function generateAttestationAssiduite(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);

    const { doc, getBuffer } = createPdfDocument();

    const colors = buildPdfColors(org as OrganismeTemplate);

    drawHeader(doc, org, "ATTESTATION\nD'ASSIDUÏTÉ", logoBuffer);

    let y = 125;
    const assidYear = new Date().getFullYear();
    const assidNumero = `ASSID-${assidYear}-${String(session.id).padStart(3, "0")}-${String(stagiaire.id).padStart(3, "0")}`;
    doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
      .text(`Réf. : ${assidNumero}`, 50, y, { width: 495, align: "right", lineBreak: false });
    y += 20;
    doc.fillColor(colors.navy).fontSize(11).font("Helvetica-Bold")
      .text("ATTESTATION D'ASSIDUÏTÉ", 50, y, { width: 495, align: "center", lineBreak: false });
    y += 30;

    doc.fillColor("#111827").fontSize(10).font("Helvetica")
      .text(`Je soussigné(e), représentant(e) de ${org.nom}, organisme de formation déclaré sous le numéro ${org.nda}, certifie que :`, 50, y, { width: 495, lineBreak: false });
    y += 35;

    const { duree: assidDuree } = resolveDureeFormation(stagiaire, session.dureeHeures);
    const assidModalite = session.modalite === "distanciel" ? "Distanciel" : session.modalite === "hybride" ? "Mixte" : "Présentiel";
    y = drawInfoBox(doc, y, [
      { label: "Stagiaire", value: fullName(stagiaire) },
      { label: "Formation", value: stagiaire.formation || "—" },
      { label: "Intitulé de la session", value: session.titre },
      { label: "Nature de l'action", value: "Action de formation (Art. L.6313-1 du Code du travail)" },
      { label: "Type", value: session.typeFormation },
      { label: "Modalité", value: assidModalite },
      ...(assidDuree ? [{ label: "Durée totale", value: `${assidDuree} heures` }] : []),
      { label: "Période", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Horaires", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
      { label: "Lieu", value: session.lieu || "—" },
      ...(session.formateur ? [{ label: "Formateur", value: session.formateur }] : []),
      ...(stagiaire.financement === "CPF" && stagiaire.numeroCMA ? [{ label: "N° dossier CPF", value: stagiaire.numeroCMA }] : []),
    ]);

    y += 10;
    doc.fillColor("#111827").fontSize(10).font("Helvetica")
      .text("a suivi la formation avec assiduité sur l'ensemble de la période indiquée.", 50, y, { width: 495, lineBreak: false });
    y += 25;
    doc.text("Cette attestation est délivrée pour servir et valoir ce que de droit.", 50, y, { width: 495, lineBreak: false });
    y += 40;
    y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "ATTESTATION\nD'ASSIDUITÉ", "Attestation d'assiduité — Conforme Qualiopi", logoBuffer, cachetBuffer);
    drawSignatureBlock(doc, y,
      { title: "Stagiaire", name: fullName(stagiaire) },
      { title: `Pour ${org.nom}`, name: "Le Directeur / Responsable pédagogique" },
      colors, cachetBuffer
    );
    drawFooter(doc, org, "Attestation d'assiduitéé — Conforme Qualiopi");
    const bufferPromise = getBuffer();
    doc.end();
    return bufferPromise;
}

// ═══════════════════════════════════════════════════════════════════════════════
// BLOC FINAL
// ═══════════════════════════════════════════════════════════════════════════════

// 11. Attestation de fin de formation
export async function generateAttestationFinFormation(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);

    const { doc, getBuffer } = createPdfDocument();

    const colors = buildPdfColors(org as OrganismeTemplate);

    drawHeader(doc, org, "ATTESTATION DE\nFIN DE FORMATION", logoBuffer);

    let y = 125;
    const attfinYear = new Date().getFullYear();
    const attfinNumero = `ATTFIN-${attfinYear}-${String(session.id).padStart(3, "0")}-${String(stagiaire.id).padStart(3, "0")}`;
    doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
      .text(`Réf. : ${attfinNumero}`, 50, y, { width: 495, align: "right", lineBreak: false });
    y += 20;
    doc.fillColor(colors.navy).fontSize(11).font("Helvetica-Bold")
      .text("ATTESTATION DE FIN DE FORMATION", 50, y, { width: 495, align: "center", lineBreak: false });
    y += 30;

    doc.fillColor("#111827").fontSize(10).font("Helvetica")
      .text(`Je soussigné(e), représentant(e) de ${org.nom}, organisme de formation enregistré sous le numéro de déclaration d'activité ${org.nda}, certifie que :`, 50, y, { width: 495, lineBreak: false });
    y += 40;

    const { duree: attfinDuree } = resolveDureeFormation(stagiaire, session.dureeHeures);
    const attfinModalite = session.modalite === "distanciel" ? "Distanciel" : session.modalite === "hybride" ? "Mixte" : "Présentiel";
    y = drawInfoBox(doc, y, [
      { label: "Stagiaire", value: fullName(stagiaire) },
      { label: "Formation", value: stagiaire.formation || session.titre },
      { label: "Nature de l'action", value: "Action de formation (Art. L.6313-1 du Code du travail)" },
      { label: "Type", value: session.typeFormation },
      { label: "Modalité", value: attfinModalite },
      ...(attfinDuree ? [{ label: "Durée totale", value: `${attfinDuree} heures` }] : []),
      { label: "Période", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Lieu", value: session.lieu || "—" },
      ...(session.formateur ? [{ label: "Formateur", value: session.formateur }] : []),
      ...(stagiaire.financement === "CPF" && stagiaire.numeroCMA ? [{ label: "N° dossier CPF", value: stagiaire.numeroCMA }] : []),
    ]);

    y = checkPageBreak(doc, y, 80);
    y = checkPageBreak(doc, y, 80);
    y = drawSectionTitle(doc, y, "OBJECTIFS DE LA FORMATION");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("Acquisition des compétences nécessaires à l'exercice de la profession de conducteur de taxi / VTC / VMDTR, conformément à la réglementation en vigueur.", 50, y, { width: 495, lineBreak: false });
    y += 30;

    y = checkPageBreak(doc, y, 80);
    y = checkPageBreak(doc, y, 80);
    y = drawSectionTitle(doc, y, "RÉSULTATS DE L'ÉVALUATION DES ACQUIS");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("Le stagiaire a été évalué sur l'ensemble des compétences visées par la formation.", 50, y, { width: 495, lineBreak: false });
    y += 16;
    doc.text("Résultat global :   ☐ Acquis     ☐ Partiellement acquis     ☐ Non acquis", 50, y, { lineBreak: false });
    y += 30;

    doc.text("Observations : _______________________________________________________________", 50, y, { width: 495, lineBreak: false });
     y += 35;
    y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "ATTESTATION\nFIN DE FORMATION", "Attestation de fin de formation — Mentions obligatoires Art. L.6353-1 — Conforme Qualiopi", logoBuffer, cachetBuffer);
    drawSignatureBlock(doc, y,
      { title: "Stagiaire", name: fullName(stagiaire) },
      { title: `Pour ${org.nom}`, name: "Le Directeur / Responsable pédagogique" },
      colors, cachetBuffer
    );
    drawFooter(doc, org, "Attestation de fin de formation — Mentions obligatoires Art. L.6353-1 — Conforme Qualiopi");
    const bufferPromise = getBuffer();
    doc.end();
    return bufferPromise;
}

// 12. Attestation de compétences acquises
export async function generateAttestationCompetences(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);

    const { doc, getBuffer } = createPdfDocument();

    const colors = buildPdfColors(org as OrganismeTemplate);

    drawHeader(doc, org, "ATTESTATION DE\nCOMPÉTENCES", logoBuffer);

    let y = 140;
    doc.fillColor("#111827").fontSize(10).font("Helvetica")
      .text(`Je soussigné(e), représentant(e) de ${org.nom}, atteste que :`, 50, y, { width: 495, lineBreak: false });
    y += 25;

    y = drawInfoBox(doc, y, [
      { label: "Stagiaire", value: fullName(stagiaire) },
      { label: "Formation", value: stagiaire.formation || session.titre },
      { label: "Période", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    ]);

    y = drawSectionTitle(doc, y, "COMPÉTENCES ACQUISES");
    const competences = [
      "Réglementation du transport de personnes",
      "Sécurité routière et prévention des risques",
      "Gestion d'entreprise et comptabilité",
      "Relation client et qualité de service",
      "Connaissance du territoire et navigation",
      "Conduite professionnelle et éco-conduite",
      "Langue française et communication",
    ];
    competences.forEach((comp, idx) => {
      const bg = idx % 2 === 0 ? "white" : colors.light;
      doc.rect(50, y, 495, 20).fill(bg);
      doc.fillColor("#111827").fontSize(9).font("Helvetica")
        .text(`• ${comp}`, 60, y + 5, { width: 350, lineBreak: false });
      doc.text("☐ Acquis   ☐ Non acquis", 420, y + 5, { width: 120, lineBreak: false });
      y += 20;
    });

     y += 20;
    y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "ATTESTATION DE\nCOMPÉTENCES", "Attestation de compétences — Conforme Qualiopi", logoBuffer, cachetBuffer);
    drawSignatureBlock(doc, y,
      { title: "Stagiaire", name: fullName(stagiaire) },
      { title: "Cachet et signature de l'organisme", name: org.nom },
      colors, cachetBuffer
    );
    drawFooter(doc, org, "Attestation de compétences — Conforme Qualiopi");
    const bufferPromise = getBuffer();
    doc.end();
    return bufferPromise;
}

// 13. Certificat de réalisation
export async function generateCertificatRealisation(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);

    const { doc, getBuffer } = createPdfDocument();

    const colors = buildPdfColors(org as OrganismeTemplate);

    drawHeader(doc, org, "CERTIFICAT DE\nRÉALISATION", logoBuffer);

    let y = 140;
    doc.fillColor(colors.navy).fontSize(11).font("Helvetica-Bold")
      .text("CERTIFICAT DE RÉALISATION", 50, y, { width: 495, align: "center", lineBreak: false });
    y += 25;
    doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
      .text("(Conformément aux exigences de traçabilité des actions de formation)", 50, y, { width: 495, align: "center", lineBreak: false });
    y += 25;

    y = drawSectionTitle(doc, y, "ORGANISME DE FORMATION");
    y = drawInfoBox(doc, y, [
      { label: "Raison sociale", value: org.nom },
      { label: "N° SIRET", value: org.siret },
      { label: "N° déclaration d'activité", value: org.nda },
    ]);

    y = checkPageBreak(doc, y, 80);
    y = checkPageBreak(doc, y, 80);
    y = drawSectionTitle(doc, y, "STAGIAIRE");
    y = drawInfoBox(doc, y, [
      { label: "Nom et prénom", value: fullName(stagiaire) },
      ...(stagiaire.adresse ? [{ label: "Adresse", value: stagiaire.adresse }] : []),
      ...((stagiaire.codePostal || stagiaire.ville) ? [{ label: "Code postal / Ville", value: `${stagiaire.codePostal || ""} ${stagiaire.ville || ""}`.trim() }] : []),
      ...(stagiaire.financement === "CPF" && stagiaire.numeroCMA ? [{ label: "N° dossier CPF", value: stagiaire.numeroCMA }] : []),
    ]);

    const { duree: certDuree } = resolveDureeFormation(stagiaire, session.dureeHeures);
    const certModalite = session.modalite === "distanciel" ? "Distanciel" : session.modalite === "hybride" ? "Mixte" : "Présentiel";
    const certYear = new Date().getFullYear();
    const certNumero = `CERT-${certYear}-${String(session.id).padStart(3, "0")}-${String(stagiaire.id).padStart(3, "0")}`;
    doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
      .text(`Réf. : ${certNumero}`, 50, y, { width: 495, align: "right", lineBreak: false });
    y += 12;
    y = checkPageBreak(doc, y, 80);
    y = checkPageBreak(doc, y, 80);
    y = drawSectionTitle(doc, y, "ACTION DE FORMATION");
    y = drawInfoBox(doc, y, [
      { label: "Intitulé", value: stagiaire.formation || session.titre },
      { label: "Nature de l'action", value: "Action de formation (Art. L.6313-1)" },
      { label: "Type", value: session.typeFormation },
      { label: "Modalité", value: certModalite },
      { label: "Date de début", value: formatDateFr(session.dateDebut) },
      { label: "Date de fin", value: formatDateFr(session.dateFin) },
      ...(certDuree ? [{ label: "Durée effective", value: `${certDuree} heures` }] : []),
      ...(session.formateur ? [{ label: "Formateur", value: session.formateur }] : []),
    ]);

    y += 10;
    doc.fillColor("#111827").fontSize(10).font("Helvetica")
      .text("Je certifie que l'action de formation décrite ci-dessus a bien été réalisée.", 50, y, { width: 495, lineBreak: false });
     y += 30;
    y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "CERTIFICAT DE\nRÉALISATION", "Certificat de réalisation — Conforme Qualiopi", logoBuffer, cachetBuffer);
    drawSignatureBlock(doc, y,
      { title: "Stagiaire", name: fullName(stagiaire) },
      { title: "Le représentant de l'organisme", name: org.nom },
      colors, cachetBuffer
    );
    drawFooter(doc, org, "Certificat de réalisation — Conforme Qualiopi");
    const bufferPromise = getBuffer();
    doc.end();
    return bufferPromise;
}

// 14. Questionnaire de satisfaction (évaluation à chaud)
export async function generateQuestionnaireSatisfaction(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);

    const { doc, getBuffer } = createPdfDocument();

    const colors = buildPdfColors(org as OrganismeTemplate);

    drawHeader(doc, org, "QUESTIONNAIRE\nDE SATISFACTION", logoBuffer);

    let y = 125;
    y = drawInfoBox(doc, y, [
      { label: "Stagiaire", value: fullName(stagiaire) },
      { label: "Formation", value: stagiaire.formation || session.titre },
      { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    ]);

    doc.fillColor(colors.navy).fontSize(9).font("Helvetica")
      .text("Merci de répondre à ce questionnaire afin de nous aider à améliorer nos formations.", 50, y, { lineBreak: false });
    y += 20;

    const questions = [
      { q: "1. La formation a-t-elle répondu à vos attentes ?", type: "scale" },
      { q: "2. Le contenu était-il adapté à vos besoins ?", type: "scale" },
      { q: "3. Les méthodes pédagogiques étaient-elles adaptées ?", type: "scale" },
      { q: "4. Le formateur maîtrisait-il le sujet ?", type: "scale" },
      { q: "5. Les conditions matérielles étaient-elles satisfaisantes ?", type: "scale" },
      { q: "6. La durée de la formation était-elle adaptée ?", type: "scale" },
      { q: "7. Les supports de cours étaient-ils de qualité ?", type: "scale" },
      { q: "8. Recommanderiez-vous cette formation ?", type: "yesno" },
    ];

    const scaleLabels = ["Pas du tout", "Peu", "Moyennement", "Satisfait", "Très satisfait"];

    questions.forEach((item) => {
      doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold")
        .text(item.q, 50, y, { width: 495, lineBreak: false });
      y += 16;
      if (item.type === "scale") {
        scaleLabels.forEach((label, i) => {
          const x = 60 + i * 95;
          doc.rect(x, y, 12, 12).stroke(colors.navy);
          doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
           .text(label, x + 16, y + 1, { lineBreak: false });
        });
        y += 20;
      } else {
        doc.rect(60, y, 12, 12).stroke(colors.navy);
        doc.fillColor(colors.gray).fontSize(8).font("Helvetica").text("Oui", 76, y + 1, { lineBreak: false });
        doc.rect(130, y, 12, 12).stroke(colors.navy);
        doc.text("Non", 146, y + 1, { lineBreak: false });
        y += 20;
      }
      y += 5;
    });

    y += 5;
    doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold")
      .text("9. Commentaires et suggestions :", 50, y, { lineBreak: false });
    y += 16;
    doc.rect(50, y, 495, 60).stroke("#e5e7eb");
    y += 70;
    y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "QUESTIONNAIRE DE\nSATISFACTION", "Questionnaire de satisfaction — Conforme Qualiopi", logoBuffer, cachetBuffer);
    drawSignatureBlock(doc, y,
      { title: "Signature du stagiaire (facultative)", name: fullName(stagiaire) },
      { title: "Cachet de l'organisme", name: org.nom },
      colors, cachetBuffer
    );
    drawFooter(doc, org, "Questionnaire de satisfactionn — Conforme Qualiopi");
    const bufferPromise = getBuffer();
    doc.end();
    return bufferPromise;
}

// 15. Bilan pédagogique
export async function generateBilanPedagogique(
  session: SessionData, org: OrganismeData, nbStagiaires: number
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);

    const { doc, getBuffer } = createPdfDocument();

    const colors = buildPdfColors(org as OrganismeTemplate);

    drawHeader(doc, org, "BILAN\nPÉDAGOGIQUE", logoBuffer);

    let y = 125;
    y = drawSectionTitle(doc, y, "INFORMATIONS GÉNÉRALES");
    y = drawInfoBox(doc, y, [
      { label: "Formation", value: session.titre },
      { label: "Intitulé de la session", value: session.titre },
      { label: "Type", value: session.typeFormation },
      { label: "Période", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Lieu", value: session.lieu || "—" },
      { label: "Formateur", value: session.formateur || "—" },
      { label: "Nombre de stagiaires", value: String(nbStagiaires) },
    ]);

    y = checkPageBreak(doc, y, 80);
    y = drawSectionTitle(doc, y, "DÉROULEMENT DE LA FORMATION");
    doc.rect(50, y, 495, 60).stroke("#e5e7eb");
    doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
      .text("(À compléter par le formateur)", 55, y + 5, { lineBreak: false });
    y += 68;

    y = checkPageBreak(doc, y, 80);
    y = drawSectionTitle(doc, y, "TAUX DE RÉUSSITE / RÉSULTATS");
    const rows = [
      ["Nombre de stagiaires inscrits", String(nbStagiaires)],
      ["Nombre de stagiaires ayant terminé", "___"],
      ["Taux de complétion", "___  %"],
      ["Taux de réussite à l'évaluation", "___  %"],
      ["Taux de satisfaction global", "___  / 5"],
    ];
    rows.forEach((row, idx) => {
      const bg = idx % 2 === 0 ? "white" : colors.light;
      doc.rect(50, y, 495, 20).fill(bg);
      doc.fillColor("#111827").fontSize(9).font("Helvetica")
        .text(row[0], 60, y + 5, { width: 350, lineBreak: false });
      doc.fillColor(colors.navy).font("Helvetica-Bold")
        .text(row[1], 420, y + 5, { width: 120, align: "right", lineBreak: false });
      y += 20;
    });

    y += 15;
    y = checkPageBreak(doc, y, 80);
    y = drawSectionTitle(doc, y, "POINTS FORTS / AXES D'AMÉLIORATION");
    doc.rect(50, y, 495, 60).stroke("#e5e7eb");
    doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
      .text("(À compléter)", 55, y + 5, { lineBreak: false });
     y += 68;
    y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "BILAN\nPÉDAGOGIQUE", "Bilan pédagogique — Conforme Qualiopi", logoBuffer, cachetBuffer);
    drawSignatureBlock(doc, y,
      { title: "Signature du formateur" },
      { title: "Signature du responsable", name: org.nom },
      colors, cachetBuffer
    );
    drawFooter(doc, org, "Bilan pédagogique — Conforme Qualiopi");
    const bufferPromise = getBuffer();
    doc.end();
    return bufferPromise;
}

// ═══════════════════════════════════════════════════════════════════════════════
// ATTESTATION D'ENTRÉE EN FORMATION
// ═══════════════════════════════════════════════════════════════════════════════

export async function generateAttestationEntreeFormation(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org as OrganismeTemplate);

  drawHeader(doc, org, "ATTESTATION\nD'ENTRÉE EN FORMATION", logoBuffer);

  let y = 125;
  const entreeYear = new Date().getFullYear();
  const entreeNumero = `ATTENT-${entreeYear}-${String(session.id).padStart(3, "0")}-${String(stagiaire.id).padStart(3, "0")}`;
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
    .text(`Réf. : ${entreeNumero}`, 50, y, { width: 495, align: "right", lineBreak: false });
  y += 20;

  doc.fillColor(colors.navy).fontSize(11).font("Helvetica-Bold")
    .text("ATTESTATION D'ENTRÉE EN FORMATION", 50, y, { width: 495, align: "center", lineBreak: false });
  y += 30;

  doc.fillColor("#111827").fontSize(10).font("Helvetica")
    .text(`Je soussigné(e), représentant(e) de ${org.nom}, organisme de formation déclaré sous le numéro ${org.nda}, atteste que :`, 50, y, { width: 495, lineBreak: false });
  y += 35;

  const { duree: entreeDuree } = resolveDureeFormation(stagiaire, session.dureeHeures);
  const entreeModalite = session.modalite === "distanciel" ? "Distanciel" : session.modalite === "hybride" ? "Mixte" : "Présentiel";
  y = drawInfoBox(doc, y, [
    { label: "Stagiaire", value: fullName(stagiaire) },
    ...(stagiaire.adresse ? [{ label: "Adresse", value: stagiaire.adresse }] : []),
    ...((stagiaire.codePostal || stagiaire.ville) ? [{ label: "Code postal / Ville", value: `${stagiaire.codePostal || ""} ${stagiaire.ville || ""}`.trim() }] : []),
    { label: "Formation", value: stagiaire.formation || session.titre },
    { label: "Nature de l'action", value: "Action de formation (Art. L.6313-1 du Code du travail)" },
    { label: "Type", value: session.typeFormation },
    { label: "Modalité", value: entreeModalite },
    ...(entreeDuree ? [{ label: "Durée totale", value: `${entreeDuree} heures` }] : []),
    { label: "Date de début", value: formatDateFr(session.dateDebut) },
    { label: "Date de fin prévue", value: formatDateFr(session.dateFin) },
    { label: "Lieu", value: session.lieu || "—" },
    ...(session.formateur ? [{ label: "Formateur", value: session.formateur }] : []),
    ...(stagiaire.financement ? [{ label: "Financement", value: stagiaire.financement }] : []),
    ...(stagiaire.financement === "CPF" && stagiaire.numeroCMA ? [{ label: "N° dossier CPF", value: stagiaire.numeroCMA }] : []),
  ]);

  y += 10;
  doc.fillColor("#111827").fontSize(10).font("Helvetica")
    .text("est bien entré(e) en formation à la date indiquée ci-dessus.", 50, y, { width: 495, lineBreak: false });
  y += 25;
  doc.text("Cette attestation est délivrée pour servir et valoir ce que de droit, notamment pour les organismes financeurs.", 50, y, { width: 495, lineBreak: false });
  y += 40;
  y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "ATTESTATION D'ENTRÉE\nEN FORMATION", "Attestation d'entrée en formation — Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(doc, y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: "(précédée de la mention \"Lu et approuvé\")" },
    { title: `Pour ${org.nom}`, name: "Le Directeur / Responsable pédagogique" },
    colors, cachetBuffer
  );
  drawFooter(doc, org, "Attestation d'entrée en formationn — Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAPPING TYPE → FONCTION DE GÉNÉRATION
// ═══════════════════════════════════════════════════════════════════════════════

export type QualiopiDocType =
  | "bulletin_inscription"
  | "convention"
  | "contrat"
  | "convocation"
  | "reglement_interieur"
  | "programme"
  | "livret_accueil"
  | "evaluation"
  | "attestation_assiduite"
  | "attestation"       // attestation fin de formation
  | "attestation_competences"
  | "certificat_realisation"
  | "questionnaire_satisfaction"
  | "bilan_pedagogique"
  | "attestation_entree" // attestation d'entrée en formation
  | "attestation_entree_fco"   // FCO : attestation d'entrée
  | "attestation_fin_fco"      // FCO : attestation de fin
  | "convocation_fco"          // FCO : convocation
  | "emargement_fco"          // FCO : feuille d'émargement
  | "attestation_fco_taxi"     // FCO : attestation réglementaire TAXI
  | "attestation_fco_vtc"      // FCO : attestation réglementaire VTC
  | "attestation_mobilite"     // Mobilité : attestation réglementaire Mobilité 75
  | "attestation_mobilite_92"   // Mobilité : attestation réglementaire Mobilité 92
  | "contrat_fco_taxi"          // FCO TAXI : contrat de formation
  | "contrat_fco_vtc"           // FCO VTC : contrat de formation
  | "contrat_mobilite_75"       // Mobilité 75 : contrat de formation
  | "contrat_mobilite_92"       // Mobilité 92 : contrat de formation
  | "programme_fco_taxi"        // FCO TAXI : programme détaillé
  | "programme_fco_vtc"         // FCO VTC : programme détaillé
  | "programme_mobilite_75"     // Mobilité 75 : programme détaillé
  | "programme_mobilite_92"     // Mobilité 92 : programme détaillé
  | "reglement_interieur_fco";  // FCO/Mobilité : règlement intérieur

export const DOC_TYPE_INFO: Record<QualiopiDocType, { label: string; bloc: "inscription" | "intermediaire" | "final"; needsStagiaire: boolean }> = {
  bulletin_inscription:       { label: "Bulletin d'inscription",           bloc: "inscription",    needsStagiaire: true },
  convention:                 { label: "Convention de formation",          bloc: "inscription",    needsStagiaire: true },
  contrat:                    { label: "Contrat de formation",             bloc: "inscription",    needsStagiaire: true },
  convocation:                { label: "Convocation à la formation",       bloc: "inscription",    needsStagiaire: true },
  reglement_interieur:        { label: "Règlement intérieur",              bloc: "inscription",    needsStagiaire: false },
  programme:                  { label: "Programme de formation",           bloc: "inscription",    needsStagiaire: false },
  livret_accueil:             { label: "Livret d'accueil",                 bloc: "inscription",    needsStagiaire: false },
  evaluation:                 { label: "Évaluation intermédiaire",         bloc: "intermediaire",  needsStagiaire: true },
  attestation_assiduite:      { label: "Attestation d'assiduité",          bloc: "intermediaire",  needsStagiaire: true },
  attestation:                { label: "Attestation de fin de formation",  bloc: "final",          needsStagiaire: true },
  attestation_competences:    { label: "Attestation de compétences",       bloc: "final",          needsStagiaire: true },
  certificat_realisation:     { label: "Certificat de réalisation",        bloc: "final",          needsStagiaire: true },
  questionnaire_satisfaction: { label: "Questionnaire de satisfaction",    bloc: "final",          needsStagiaire: true },
  bilan_pedagogique:          { label: "Bilan pédagogique",                bloc: "final",          needsStagiaire: false },
  attestation_entree:          { label: "Attestation d'entrée en formation", bloc: "inscription",     needsStagiaire: true },
  attestation_entree_fco:      { label: "Attestation d'entrée FCO",              bloc: "inscription",    needsStagiaire: true },
  attestation_fin_fco:         { label: "Attestation de fin FCO",                bloc: "final",          needsStagiaire: true },
  convocation_fco:             { label: "Convocation FCO/Mobilité",              bloc: "inscription",    needsStagiaire: true },
  emargement_fco:              { label: "Feuille d'émargement FCO",              bloc: "intermediaire",  needsStagiaire: false },
  attestation_fco_taxi:        { label: "Attestation FCO TAXI",                     bloc: "final",          needsStagiaire: true },
  attestation_fco_vtc:         { label: "Attestation FCO VTC",                      bloc: "final",          needsStagiaire: true },
  attestation_mobilite:        { label: "Attestation Mobilité 75",                  bloc: "final",          needsStagiaire: true },
  attestation_mobilite_92:     { label: "Attestation Mobilité 92",                  bloc: "final",          needsStagiaire: true },
  contrat_fco_taxi:            { label: "Contrat FCO TAXI",                         bloc: "inscription",    needsStagiaire: true },
  contrat_fco_vtc:             { label: "Contrat FCO VTC",                          bloc: "inscription",    needsStagiaire: true },
  contrat_mobilite_75:         { label: "Contrat Mobilité 75",                      bloc: "inscription",    needsStagiaire: true },
  contrat_mobilite_92:         { label: "Contrat Mobilité 92",                      bloc: "inscription",    needsStagiaire: true },
  programme_fco_taxi:          { label: "Programme détaillé FCO TAXI",              bloc: "inscription",    needsStagiaire: false },
  programme_fco_vtc:           { label: "Programme détaillé FCO VTC",               bloc: "inscription",    needsStagiaire: false },
  programme_mobilite_75:       { label: "Programme détaillé Mobilité 75",           bloc: "inscription",    needsStagiaire: false },
  programme_mobilite_92:       { label: "Programme détaillé Mobilité 92",           bloc: "inscription",    needsStagiaire: false },
  reglement_interieur_fco:     { label: "Règlement intérieur FCO/Mobilité",         bloc: "inscription",    needsStagiaire: false },
};

export async function generateQualiopiDocument(
  type: QualiopiDocType,
  stagiaire: StagiaireData | null,
  session: SessionData,
  org: OrganismeData,
  nbStagiaires?: number,
  contratNumeroParam?: string,
): Promise<Buffer> {
  switch (type) {
    case "bulletin_inscription":
      return generateBulletinInscription(stagiaire!, session, org);
    case "convention":
      return generateConventionFormation(stagiaire!, session, org);
    case "contrat":
      return generateContratFormation(stagiaire!, session, org, contratNumeroParam);
    case "convocation":
      return generateConvocation(stagiaire!, session, org);
    case "reglement_interieur":
      return generateReglementInterieur(session, org);
    case "programme":
      return generateProgrammeFormation(session, org);
    case "livret_accueil":
      return generateLivretAccueil(session, org);
    case "evaluation":
      return generateEvaluationIntermediaire(stagiaire!, session, org);
    case "attestation_assiduite":
      return generateAttestationAssiduite(stagiaire!, session, org);
    case "attestation":
      return generateAttestationFinFormation(stagiaire!, session, org);
    case "attestation_competences":
      return generateAttestationCompetences(stagiaire!, session, org);
    case "certificat_realisation":
      return generateCertificatRealisation(stagiaire!, session, org);
    case "questionnaire_satisfaction":
      return generateQuestionnaireSatisfaction(stagiaire!, session, org);
    case "bilan_pedagogique":
      return generateBilanPedagogique(session, org, nbStagiaires ?? 0);
    case "attestation_entree":
      return generateAttestationEntreeFormation(stagiaire!, session, org);
    case "attestation_entree_fco":
      return generateAttestationEntreeFCO(stagiaire!, session, org);
    case "attestation_fin_fco":
      return generateAttestationFinFCO(stagiaire!, session, org);
    case "convocation_fco":
      return generateConvocationFCO(stagiaire!, session, org);
    case "emargement_fco":
      return generateFeuilleEmargementFCO([], session, org);
    case "attestation_fco_taxi":
      return generateAttestationFCOTaxi(stagiaire!, session, org);
    case "attestation_fco_vtc":
      return generateAttestationFCOVtc(stagiaire!, session, org);
    case "attestation_mobilite":
      return generateAttestationMobilite(stagiaire!, session, org);
    case "attestation_mobilite_92":
      return generateAttestationMobilite92(stagiaire!, session, org);
    case "contrat_fco_taxi":
      return generateContratFCO(stagiaire!, session, org, "FCO TAXI", 14, contratNumeroParam);
    case "contrat_fco_vtc":
      return generateContratFCO(stagiaire!, session, org, "FCO VTC", 14, contratNumeroParam);
    case "contrat_mobilite_75":
      return generateContratFCO(stagiaire!, session, org, "Mobilité TAXI 75", 35, contratNumeroParam);
    case "contrat_mobilite_92":
      return generateContratFCO(stagiaire!, session, org, "Mobilité TAXI 92", 14, contratNumeroParam);
    case "programme_fco_taxi":
      return generateProgrammeFCO(session, org, "FCO TAXI", 14, [
        "Module A : Réglementation T3P",
        "Module B : Gestion",
        "Module C : Sécurité routière",
        "Module G : Réglementation nationale Taxi",
      ]);
    case "programme_fco_vtc":
      return generateProgrammeFCO(session, org, "FCO VTC", 14, [
        "Module A : Réglementation T3P",
        "Module B : Gestion",
        "Module C : Sécurité routière",
        "Module G : Réglementation nationale VTC",
      ]);
    case "programme_mobilite_75":
      return generateProgrammeFCO(session, org, "Mobilité TAXI 75", 35, [
        "Module F : Réglementation locale Taxi 75",
        "Module G : Réglementation nationale Taxi",
      ]);
    case "programme_mobilite_92":
      return generateProgrammeFCO(session, org, "Mobilité TAXI 92", 14, [
        "Module F : Réglementation locale Taxi 92",
        "Module G : Réglementation nationale Taxi",
      ]);
    case "reglement_interieur_fco":
      return generateReglementInterieurFCO(session, org);
    default:
      throw new Error(`Type de document inconnu : ${type}`);
  }
}

// ─── SITUATION FINANCIÈRE STAGIAIRE ──────────────────────────────────────────
export interface PaiementData {
  id: number;
  date: string;
  montant: number;
  mode: string;
  ref?: string | null;
}

export async function generateSituationFinanciere(
  stagiaire: StagiaireData,
  session: SessionData,
  org: OrganismeData,
  paiements: PaiementData[],
  montantTotal: number,
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org as OrganismeTemplate);
  drawHeader(doc, org, "SITUATION\nFINANCIÈRE", logoBuffer);
  let y = 125;
  y = drawSectionTitle(doc, y, "STAGIAIRE");
  y = drawInfoBox(doc, y, [
    { label: "Nom", value: stagiaire.nom },
    { label: "Prénom", value: stagiaire.prenom || "—" },
    { label: "Formation", value: stagiaire.formation || "—" },
    { label: "Session", value: session.titre },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Prix total formation", value: montantTotal > 0 ? `${montantTotal.toLocaleString("fr-FR")} €` : "—" },
  ]);
  y = drawSectionTitle(doc, y, "HISTORIQUE DES PAIEMENTS");
  // En-tête tableau
  const rowH = 20;
  doc.rect(50, y, 495, rowH).fill(colors.navy);
  doc.fillColor(colors.white).fontSize(9).font("Helvetica-Bold")
    .text("Date", 55, y + 5, { width: 140, lineBreak: false })
    .text("Montant", 205, y + 5, { width: 100, lineBreak: false })
    .text("Mode", 315, y + 5, { width: 80, lineBreak: false })
    .text("Référence", 405, y + 5, { width: 90, lineBreak: false });
  y += rowH;
  let totalPaye = 0;
  paiements.forEach((p, i) => {
    const bg = i % 2 === 0 ? colors.light : colors.white;
    doc.rect(50, y, 495, rowH).fill(bg).stroke(colors.border);
    doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
      .text(p.date, 55, y + 5, { width: 140, lineBreak: false })
      .text(`${Number(p.montant).toLocaleString("fr-FR")} €`, 205, y + 5, { width: 100, lineBreak: false })
      .text(p.mode || "—", 315, y + 5, { width: 80, lineBreak: false })
      .text(p.ref || "—", 405, y + 5, { width: 90, lineBreak: false });
    totalPaye += Number(p.montant);
    y += rowH;
  });
  if (paiements.length === 0) {
    doc.rect(50, y, 495, rowH).fill(colors.light).stroke(colors.border);
    doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
      .text("Aucun paiement enregistré", 55, y + 5, { width: 485, lineBreak: false });
    y += rowH;
  }
  y += 10;
  const resteAPayer = Math.max(0, montantTotal - totalPaye);
  y = drawSectionTitle(doc, y, "RÉCAPITULATIF");
  y = drawInfoBox(doc, y, [
    { label: "Total formation", value: montantTotal > 0 ? `${montantTotal.toLocaleString("fr-FR")} €` : "—" },
    { label: "Total payé", value: `${totalPaye.toLocaleString("fr-FR")} €` },
    { label: "Reste à payer", value: `${resteAPayer.toLocaleString("fr-FR")} €` },
    { label: "Date de génération", value: today() },
  ]);
  if (y > 660) y = 660;
  (doc as any)._y = y;
  drawFooter(doc, org, "Situation financière stagiaire — Document interne");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}

// ═══════════════════════════════════════════════════════════════════════════════
// BLOC FCO / MOBILITÉ
// ═══════════════════════════════════════════════════════════════════════════════

// FCO-1. Attestation d'entrée en formation FCO/Mobilité
export async function generateAttestationEntreeFCO(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org as OrganismeTemplate);
  drawHeader(doc, org, "ATTESTATION\nD'ENTRÉE EN FORMATION", logoBuffer);
  let y = 125;
  y = drawSectionTitle(doc, y, "IDENTIFICATION DU STAGIAIRE");
  y = drawInfoBox(doc, y, [
    { label: "Nom", value: stagiaire.nom },
    { label: "Prénom", value: stagiaire.prenom || "—" },
    ...(stagiaire.dateNaissance ? [{ label: "Date de naissance", value: stagiaire.dateNaissance }] : []),
    ...(stagiaire.lieuNaissance ? [{ label: "Lieu de naissance", value: stagiaire.lieuNaissance }] : []),
    ...(stagiaire.numCarteProf ? [{ label: "N° carte professionnelle", value: stagiaire.numCarteProf }] : []),
    ...(stagiaire.prefectureDelivrance ? [{ label: "Préfecture de délivrance", value: stagiaire.prefectureDelivrance }] : []),
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "FORMATION");
  const { duree } = resolveDureeFormation(stagiaire, session.dureeHeures);
  y = drawInfoBox(doc, y, [
    { label: "Intitulé", value: session.titre },
    { label: "Type", value: stagiaire.typeFormationFCO || session.typeFormation },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
    { label: "Lieu", value: session.lieu || "—" },
    ...(duree ? [{ label: "Durée", value: `${duree} heures` }] : []),
    ...(session.formateur ? [{ label: "Formateur", value: session.formateur }] : []),
  ]);
  y = checkPageBreak(doc, y, 60);
  y += 10;
  doc.fillColor("#111827").fontSize(9).font("Helvetica")
    .text("Je soussigné(e) certifie l'entrée en formation du stagiaire désigné ci-dessus à la date indiquée.", 50, y, { width: 495, lineBreak: false });
  y += 20;
  y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "ATTESTATION\nD'ENTRÉE EN FORMATION", "Attestation entrée FCO — Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(doc, y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: "(Lu et approuvé)" },
    { title: "Signature de l'organisme", name: org.nom },
    colors, cachetBuffer
  );
  drawFooter(doc, org, "Attestation d'entrée en formation FCO — Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}

// FCO-2. Attestation de fin de formation FCO/Mobilité
export async function generateAttestationFinFCO(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org as OrganismeTemplate);
  drawHeader(doc, org, "ATTESTATION\nDE FIN DE FORMATION", logoBuffer);
  let y = 125;
  y = drawSectionTitle(doc, y, "IDENTIFICATION DU STAGIAIRE");
  y = drawInfoBox(doc, y, [
    { label: "Nom", value: stagiaire.nom },
    { label: "Prénom", value: stagiaire.prenom || "—" },
    ...(stagiaire.dateNaissance ? [{ label: "Date de naissance", value: stagiaire.dateNaissance }] : []),
    ...(stagiaire.lieuNaissance ? [{ label: "Lieu de naissance", value: stagiaire.lieuNaissance }] : []),
    ...(stagiaire.numCarteProf ? [{ label: "N° carte professionnelle", value: stagiaire.numCarteProf }] : []),
    ...(stagiaire.prefectureDelivrance ? [{ label: "Préfecture de délivrance", value: stagiaire.prefectureDelivrance }] : []),
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "FORMATION SUIVIE");
  const { duree } = resolveDureeFormation(stagiaire, session.dureeHeures);
  y = drawInfoBox(doc, y, [
    { label: "Intitulé", value: session.titre },
    { label: "Type", value: stagiaire.typeFormationFCO || session.typeFormation },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
    { label: "Lieu", value: session.lieu || "—" },
    ...(duree ? [{ label: "Durée", value: `${duree} heures` }] : []),
    ...(session.formateur ? [{ label: "Formateur", value: session.formateur }] : []),
    ...(stagiaire.dateAttestationFCO ? [{ label: "Date d'attestation FCO", value: stagiaire.dateAttestationFCO }] : []),
  ]);
  y = checkPageBreak(doc, y, 60);
  y += 10;
  doc.fillColor("#111827").fontSize(9).font("Helvetica")
    .text("Je soussigné(e) certifie que le stagiaire désigné ci-dessus a suivi et validé l'intégralité de la formation indiquée.", 50, y, { width: 495, lineBreak: false });
  y += 20;
  y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "ATTESTATION\nDE FIN DE FORMATION", "Attestation fin FCO — Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(doc, y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: "(Lu et approuvé)" },
    { title: "Signature de l'organisme", name: org.nom },
    colors, cachetBuffer
  );
  drawFooter(doc, org, "Attestation de fin de formation FCO — Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}

// FCO-3. Convocation FCO/Mobilité
export async function generateConvocationFCO(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org as OrganismeTemplate);
  drawHeader(doc, org, "CONVOCATION\nFCO / MOBILITÉ", logoBuffer);
  let y = 125;
  y = drawSectionTitle(doc, y, "STAGIAIRE CONVOQUÉ");
  y = drawInfoBox(doc, y, [
    { label: "Nom", value: stagiaire.nom },
    { label: "Prénom", value: stagiaire.prenom || "—" },
    { label: "Téléphone", value: stagiaire.phone },
    { label: "Email", value: stagiaire.email || "—" },
    ...(stagiaire.numCarteProf ? [{ label: "N° carte professionnelle", value: stagiaire.numCarteProf }] : []),
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "DÉTAILS DE LA FORMATION");
  const { duree } = resolveDureeFormation(stagiaire, session.dureeHeures);
  y = drawInfoBox(doc, y, [
    { label: "Intitulé", value: session.titre },
    { label: "Type", value: stagiaire.typeFormationFCO || session.typeFormation },
    { label: "Date", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
    { label: "Lieu", value: session.lieu || "—" },
    ...(duree ? [{ label: "Durée", value: `${duree} heures` }] : []),
    ...(session.formateur ? [{ label: "Formateur", value: session.formateur }] : []),
  ]);
  y = checkPageBreak(doc, y, 80);
  y += 10;
  doc.fillColor(colors.navy).fontSize(10).font("Helvetica-Bold")
    .text("DOCUMENTS À APPORTER LE JOUR DE LA FORMATION", 50, y, { width: 495, lineBreak: false });
  y += 18;
  const docs = [
    "Carte professionnelle de conducteur de taxi ou VTC",
    "Pièce d'identité en cours de validité",
    "Permis de conduire",
    "Justificatif de domicile de moins de 3 mois",
    "Attestation FCO précédente (si renouvellement)",
  ];
  docs.forEach(d => {
    y = checkPageBreak(doc, y, 18);
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text(`• ${d}`, 60, y, { width: 480, lineBreak: false });
    y += 16;
  });
  y += 10;
  y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "CONVOCATION\nFCO / MOBILITÉ", "Convocation FCO — Conforme Qualiopi", logoBuffer, cachetBuffer);
  drawSignatureBlock(doc, y,
    { title: "Accusé de réception stagiaire", name: fullName(stagiaire), mention: "(Date et signature)" },
    { title: "Signature de l'organisme", name: org.nom },
    colors, cachetBuffer
  );
  drawFooter(doc, org, "Convocation FCO/Mobilité — Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}

// FCO-4. Feuille d'émargement FCO/Mobilité
export async function generateFeuilleEmargementFCO(
  stagiaires: StagiaireData[], session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org as OrganismeTemplate);
  drawHeader(doc, org, "FEUILLE\nD'ÉMARGEMENT FCO", logoBuffer);
  let y = 125;
  y = drawSectionTitle(doc, y, "INFORMATIONS DE LA SESSION");
  const { duree } = resolveDureeFormation(stagiaires[0] ?? { id: 0, nom: "", prenom: null, phone: "", email: null, adresse: null, codePostal: null, ville: null, formation: null, financement: null, montantTotal: null }, session.dureeHeures);
  y = drawInfoBox(doc, y, [
    { label: "Intitulé", value: session.titre },
    { label: "Type", value: session.typeFormation },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
    { label: "Lieu", value: session.lieu || "—" },
    ...(duree ? [{ label: "Durée", value: `${duree} heures` }] : []),
    ...(session.formateur ? [{ label: "Formateur", value: session.formateur }] : []),
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "LISTE DES STAGIAIRES");
  // En-tête du tableau
  const colW = [30, 160, 130, 90, 85];
  const colX = [50, 80, 240, 370, 460];
  const headers = ["#", "Nom / Prénom", "N° Carte Pro", "Matin", "Après-midi"];
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold");
  headers.forEach((h, i) => {
    doc.text(h, colX[i], y + 5, { width: colW[i], lineBreak: false });
  });
  doc.rect(50, y, 495, 20).fillAndStroke(colors.light, colors.navy);
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold");
  headers.forEach((h, i) => {
    doc.text(h, colX[i], y + 6, { width: colW[i], lineBreak: false });
  });
  y += 22;
  // Lignes stagiaires
  stagiaires.forEach((s, idx) => {
    y = checkPageBreak(doc, y, 22);
    if (idx % 2 === 0) {
      doc.rect(50, y, 495, 20).fill("oklch(0.97 0.01 240)");
    }
    doc.fillColor("#111827").fontSize(8).font("Helvetica");
    doc.text(String(idx + 1), colX[0], y + 6, { width: colW[0], lineBreak: false });
    doc.text(fullName(s), colX[1], y + 6, { width: colW[1], lineBreak: false });
    doc.text(s.numCarteProf || s.numeroCMA || "—", colX[2], y + 6, { width: colW[2], lineBreak: false });
    // Colonnes signature (vides)
    doc.rect(colX[3] + 5, y + 3, 70, 14).stroke(colors.navy);
    doc.rect(colX[4] + 5, y + 3, 70, 14).stroke(colors.navy);
    y += 22;
  });
  y += 15;
  y = checkPageBreak(doc, y, 50);
  doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold")
    .text("Signature du formateur :", 50, y, { width: 200, lineBreak: false });
  doc.rect(250, y - 3, 295, 35).stroke(colors.navy);
  y += 45;
  drawFooter(doc, org, "Feuille d'émargement FCO — Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}

// ─── ATTESTATIONS RÉGLEMENTAIRES FCO / MOBILITÉ ──────────────────────────────
// Délivrées en fin de formation, conformément à la réglementation.
// Reprennent le modèle template CRM avec toutes les informations de l'organisme.

// ATT-FCO-TAXI. Attestation de Formation Continue TAXI
export async function generateAttestationFCOTaxi(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org as OrganismeTemplate);
  drawHeader(doc, org, "ATTESTATION DE\nFORMATION CONTINUE TAXI", logoBuffer);
  let y = 125;
  y = drawSectionTitle(doc, y, "VOS INFORMATIONS PERSONNELLES");
  y = drawInfoBox(doc, y, [
    { label: "Nom(s)", value: stagiaire.nom },
    { label: "Prénom(s)", value: stagiaire.prenom || "—" },
    { label: "Date et lieu de naissance", value: [stagiaire.dateNaissance, stagiaire.lieuNaissance].filter(Boolean).join(" — ") || "—" },
    { label: "Téléphone", value: stagiaire.phone || "—" },
    { label: "Adresse", value: [stagiaire.adresse, stagiaire.codePostal, stagiaire.ville].filter(Boolean).join(", ") || "—" },
    { label: "E-mail", value: stagiaire.email || "—" },
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "VOTRE CARTE PROFESSIONNELLE DE CONDUCTEUR DE TAXI");
  y = drawInfoBox(doc, y, [
    { label: "N° de carte professionnelle", value: stagiaire.numCarteProf || "—" },
    { label: "Préfecture de délivrance", value: stagiaire.prefectureDelivrance || "—" },
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "VOTRE STAGE");
  const { duree: dureeTaxi } = resolveDureeFormation(stagiaire, session.dureeHeures);
  y = drawInfoBox(doc, y, [
    { label: "Date du stage", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Date d'expiration", value: stagiaire.dateAttestationFCO ? formatDateFr(stagiaire.dateAttestationFCO) : "—" },
    { label: "Horaires", value: `${session.heureDebut || "09:30"} — ${session.heureFin || "17:30"}` },
    ...(dureeTaxi ? [{ label: "Durée", value: `${dureeTaxi} heures` }] : []),
    { label: "Lieu", value: session.lieu || "—" },
  ]);
  y = checkPageBreak(doc, y, 60);
  y += 10;
  doc.fillColor("#111827").fontSize(9).font("Helvetica")
    .text("Je soussigné(e) certifie que le stagiaire désigné ci-dessus a suivi et validé l'intégralité de la formation de conduite continue (FCO) TAXI.", 50, y, { width: 495 });
  y += 24;
  y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "ATTESTATION FCO TAXI", "Attestation FCO Taxi — Conforme réglementation", logoBuffer, cachetBuffer);
  drawSignatureBlock(doc, y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: "(Lu et approuvé)" },
    { title: "Signature et tampon de l'organisme", name: org.nom },
    colors, cachetBuffer
  );
  drawFooter(doc, org, "Attestation de Formation Continue TAXI — N° Agrément : 23/003");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}

// ATT-FCO-VTC. Attestation de Formation Continue VTC
export async function generateAttestationFCOVtc(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org as OrganismeTemplate);
  drawHeader(doc, org, "ATTESTATION DE\nFORMATION CONTINUE VTC", logoBuffer);
  let y = 125;
  y = drawSectionTitle(doc, y, "VOS INFORMATIONS PERSONNELLES");
  y = drawInfoBox(doc, y, [
    { label: "Nom(s)", value: stagiaire.nom },
    { label: "Prénom(s)", value: stagiaire.prenom || "—" },
    { label: "Date et lieu de naissance", value: [stagiaire.dateNaissance, stagiaire.lieuNaissance].filter(Boolean).join(" — ") || "—" },
    { label: "Téléphone", value: stagiaire.phone || "—" },
    { label: "Adresse", value: [stagiaire.adresse, stagiaire.codePostal, stagiaire.ville].filter(Boolean).join(", ") || "—" },
    { label: "E-mail", value: stagiaire.email || "—" },
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "VOTRE CARTE PROFESSIONNELLE DE CONDUCTEUR VTC");
  y = drawInfoBox(doc, y, [
    { label: "N° de carte professionnelle", value: stagiaire.numCarteProf || "—" },
    { label: "Préfecture de délivrance", value: stagiaire.prefectureDelivrance || "—" },
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "VOTRE STAGE");
  const { duree: dureeVtc } = resolveDureeFormation(stagiaire, session.dureeHeures);
  y = drawInfoBox(doc, y, [
    { label: "Date du stage", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Date d'expiration", value: stagiaire.dateAttestationFCO ? formatDateFr(stagiaire.dateAttestationFCO) : "—" },
    { label: "Horaires", value: `${session.heureDebut || "09:30"} — ${session.heureFin || "17:30"}` },
    ...(dureeVtc ? [{ label: "Durée", value: `${dureeVtc} heures` }] : []),
    { label: "Lieu", value: session.lieu || "—" },
  ]);
  y = checkPageBreak(doc, y, 60);
  y += 10;
  doc.fillColor("#111827").fontSize(9).font("Helvetica")
    .text("Je soussigné(e) certifie que le stagiaire désigné ci-dessus a suivi et validé l'intégralité de la formation de conduite continue (FCO) VTC.", 50, y, { width: 495 });
  y += 24;
  y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "ATTESTATION FCO VTC", "Attestation FCO VTC — Conforme réglementation", logoBuffer, cachetBuffer);
  drawSignatureBlock(doc, y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: "(Lu et approuvé)" },
    { title: "Signature et tampon de l'organisme", name: org.nom },
    colors, cachetBuffer
  );
  drawFooter(doc, org, "Attestation de Formation Continue VTC — N° Agrément : 23/003");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}

// ATT-MOBILITE. Attestation de Formation Mobilité 75
export async function generateAttestationMobilite(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org as OrganismeTemplate);
  drawHeader(doc, org, "ATTESTATION DE\nFORMATION MOBILITÉ 75", logoBuffer);
  let y = 125;
  y = drawSectionTitle(doc, y, "VOS INFORMATIONS PERSONNELLES");
  y = drawInfoBox(doc, y, [
    { label: "Nom(s)", value: stagiaire.nom },
    { label: "Prénom(s)", value: stagiaire.prenom || "—" },
    { label: "Né(e) le", value: stagiaire.dateNaissance || "—" },
    { label: "Lieu de naissance", value: stagiaire.lieuNaissance || "—" },
    { label: "Pays", value: "France" },
    { label: "Téléphone", value: stagiaire.phone || "—" },
    { label: "Adresse", value: [stagiaire.adresse, stagiaire.codePostal, stagiaire.ville].filter(Boolean).join(", ") || "—" },
    { label: "Mail", value: stagiaire.email || "—" },
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "VOTRE CARTE PROFESSIONNELLE DE CONDUCTEUR TAXI");
  y = drawInfoBox(doc, y, [
    { label: "N° de carte professionnelle", value: stagiaire.numCarteProf || "—" },
    { label: "Préfecture de délivrance", value: stagiaire.prefectureDelivrance || "—" },
  ]);
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "VOTRE STAGE");
  const { duree: dureeMob } = resolveDureeFormation(stagiaire, session.dureeHeures);
  y = drawInfoBox(doc, y, [
    { label: "Date de la formation", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "09:30"} — ${session.heureFin || "17:30"}` },
    ...(dureeMob ? [{ label: "Durée", value: `${dureeMob} heures` }] : []),
    { label: "Lieu", value: session.lieu || "—" },
  ]);
  y = checkPageBreak(doc, y, 60);
  y += 10;
  doc.fillColor("#111827").fontSize(9).font("Helvetica")
    .text("Je soussigné(e) certifie que le stagiaire désigné ci-dessus a suivi et validé l'intégralité de la formation Mobilité 75.", 50, y, { width: 495 });
  y += 24;
  y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "ATTESTATION\nMOBILITÉ 75", "Attestation Mobilité 75 — Conforme réglementation", logoBuffer, cachetBuffer);
  drawSignatureBlock(doc, y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: "(Lu et approuvé)" },
    { title: "Signature et tampon de l'organisme", name: org.nom },
    colors, cachetBuffer
  );
  drawFooter(doc, org, "Attestation de Formation Mobilité 75 — N° Agrément : 23/003");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}

// ─── CONTRAT FCO / MOBILITÉ ────────────────────────────────────────────────────
// Génère un contrat de formation pour FCO TAXI, FCO VTC, Mobilité 75 ou Mobilité 92.
// typeLabel : "FCO TAXI" | "FCO VTC" | "Mobilité TAXI 75" | "Mobilité TAXI 92"
// dureeHeures : 14 ou 35
export async function generateContratFCO(
  stagiaire: StagiaireData,
  session: SessionData,
  org: OrganismeData,
  typeLabel: string,
  dureeHeures: number,
  contratNumeroParam?: string,
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org as OrganismeTemplate);
  const { margin, contentWidth, blockGap } = PDF_LAYOUT;

  drawHeader(doc, org, `CONTRAT DE\nFORMATION ${typeLabel.toUpperCase()}`, logoBuffer);
  let y = PDF_LAYOUT.contentStartY;

  // Numéro de contrat
  const contratNumero = contratNumeroParam || `CTR-${new Date().getFullYear()}-0001`;
  doc.fillColor(colors.gold).fontSize(9).font("Helvetica-Bold")
    .text(`N° ${contratNumero}`, margin, y, { width: contentWidth, align: "center", lineBreak: false });
  y += 14;
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
    .text("(Articles L.6353-3 à L.6353-7 du Code du travail — Financement personnel)", margin, y, { width: contentWidth, align: "center", lineBreak: false });
  y += 16;

  // SECTION 1 — IDENTIFICATION DU STAGIAIRE
  y = drawSectionTitle(doc, y, "SECTION 1 — IDENTIFICATION DU STAGIAIRE");
  const adresse = [stagiaire.adresse, [stagiaire.codePostal, stagiaire.ville].filter(Boolean).join(" ")].filter(Boolean).join(" — ") || "—";
  y = drawInfoBox(doc, y, [
    { label: "Nom", value: fullName(stagiaire) },
    { label: "Date de naissance", value: stagiaire.dateNaissance || "—" },
    { label: "Lieu de naissance", value: stagiaire.lieuNaissance || "—" },
    { label: "Téléphone", value: stagiaire.phone || "—" },
    { label: "Email", value: stagiaire.email || "—" },
    { label: "Adresse", value: adresse },
    { label: "N° carte professionnelle", value: stagiaire.numCarteProf || "—" },
    { label: "Préfecture de délivrance", value: stagiaire.prefectureDelivrance || "—" },
    { label: "Mode de financement", value: stagiaire.financement || "—" },
  ], colors);

  // SECTION 2 — OBJET DU CONTRAT
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "SECTION 2 — OBJET DU CONTRAT");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      `Le présent contrat a pour objet la participation du stagiaire à la formation continue : ${typeLabel}.\n` +
      `Objectif : maintenir et actualiser les compétences du conducteur conformément à la réglementation en vigueur (Art. R.3120-9 du Code des transports).`,
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // SECTION 3 — DURÉE ET ORGANISATION
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "SECTION 3 — DURÉE ET ORGANISATION");
  y = drawInfoBox(doc, y, [
    { label: "Durée totale", value: `${dureeHeures} heures` },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "09:30"} — ${session.heureFin || "17:30"}` },
    { label: "Lieu", value: session.lieu || [org.adresse, org.codePostal, org.ville].filter(Boolean).join(", ") || "—" },
    { label: "Formateur", value: session.formateur || "—" },
    { label: "Modalité", value: "Présentiel" },
  ], colors);

  // SECTION 4 — PRIX ET MODALITÉS DE PAIEMENT
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "SECTION 4 — PRIX ET MODALITÉS DE PAIEMENT");
  y = drawInfoBox(doc, y, [
    { label: "Prix total de la formation", value: stagiaire.montantTotal ? `${stagiaire.montantTotal} €` : "—" },
    { label: "Mode de règlement", value: stagiaire.financement || "—" },
  ], colors);
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "Le règlement s'effectue avant le début de la formation, sauf accord préalable écrit de l'organisme.",
      margin, doc.y + 4, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // SECTION 5 — MOYENS PÉDAGOGIQUES
  y = checkPageBreak(doc, y, 70);
  y = drawSectionTitle(doc, y, "SECTION 5 — MOYENS PÉDAGOGIQUES");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "La formation est dispensée par des formateurs qualifiés. Les moyens pédagogiques comprennent :\n" +
      "• Supports pédagogiques  • Études de cas  • Mises en situation  • Salles équipées  • Vidéoprojecteur",
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // SECTION 6 — CONDITIONS DE RÉTRACTATION ET D'ABANDON
  y = checkPageBreak(doc, y, 70);
  y = drawSectionTitle(doc, y, "SECTION 6 — CONDITIONS DE RÉTRACTATION ET D'ABANDON");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "Le stagiaire dispose d'un délai de rétractation de 10 jours calendaires à compter de la signature du présent contrat.\n" +
      "En cas d'abandon en cours de formation, seules les prestations effectivement dispensées sont dues au prorata temporis.",
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // SECTION 7 — ABSENCES ET RETARDS
  y = checkPageBreak(doc, y, 70);
  y = drawSectionTitle(doc, y, "SECTION 7 — ABSENCES, RETARDS ET SANCTIONS");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "Toute absence doit être justifiée dans les 48 heures. Les retards répétés peuvent entraîner l'exclusion de la formation sans remboursement.\n" +
      "En cas d'absence supérieure à 20 % du volume horaire, l'attestation de formation ne pourra pas être délivrée.",
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // SECTION 8 — DÉMARCHES ADMINISTRATIVES
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle(doc, y, "SECTION 8 — DÉMARCHES ADMINISTRATIVES");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "Le stagiaire est responsable de ses démarches auprès de la préfecture pour le renouvellement de sa carte professionnelle. " +
      "L'organisme remet l'attestation de formation à l'issue du stage, sous réserve de présence complète.",
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // SECTION 9 — DONNÉES PERSONNELLES
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle(doc, y, "SECTION 9 — DONNÉES PERSONNELLES");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "Les données personnelles collectées sont traitées conformément au RGPD. Elles sont utilisées uniquement dans le cadre de la gestion administrative de la formation. " +
      "Le stagiaire dispose d'un droit d'accès, de rectification et de suppression de ses données.",
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // SIGNATURES
  y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, `CONTRAT\n${typeLabel.toUpperCase()}`, `Contrat de formation ${typeLabel} — Art. L.6353-3 — Conforme Qualiopi`, logoBuffer, cachetBuffer);
  doc.fillColor(colors.gray).fontSize(8).font("Helvetica")
    .text(`Fait à ${org.ville || "—"}, le ${today()}`, margin, y, { width: contentWidth, lineBreak: false });
  y += 16;
  drawSignatureBlock(doc, y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: "(précédée de la mention \"Lu et approuvé\")" },
    { title: "Cachet et signature de l'organisme", name: org.nom },
    colors, cachetBuffer
  );
  drawFooter(doc, org, `Contrat de formation ${typeLabel} — Art. L.6353-3 Code du travail — Conforme Qualiopi`);
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}

// ─── PROGRAMME DÉTAILLÉ FCO / MOBILITÉ ────────────────────────────────────────
// typeLabel : "FCO TAXI" | "FCO VTC" | "Mobilité TAXI 75" | "Mobilité TAXI 92"
// modules : liste des modules pédagogiques
export async function generateProgrammeFCO(
  session: SessionData,
  org: OrganismeData,
  typeLabel: string,
  dureeHeures: number,
  modules: string[],
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org as OrganismeTemplate);
  const { margin, contentWidth, blockGap } = PDF_LAYOUT;

  drawHeader(doc, org, `PROGRAMME\n${typeLabel.toUpperCase()}`, logoBuffer);
  let y = PDF_LAYOUT.contentStartY;

  // Informations session
  y = drawInfoBox(doc, y, [
    { label: "Formation", value: typeLabel },
    { label: "Intitulé de la session", value: session.titre },
    { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "09:30"} — ${session.heureFin || "17:30"}` },
    { label: "Durée totale", value: `${dureeHeures} heures` },
    { label: "Lieu", value: session.lieu || "—" },
    { label: "Formateur", value: session.formateur || "—" },
    { label: "Modalité", value: "Présentiel" },
    { label: "Référence réglementaire", value: "Art. R.3120-9 du Code des transports" },
  ], colors);

  // Objectifs pédagogiques
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "OBJECTIFS PÉDAGOGIQUES");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "• Maintenir et actualiser les compétences réglementaires du conducteur\n" +
      "• Renforcer les connaissances en sécurité routière et conduite professionnelle\n" +
      "• Actualiser les connaissances en réglementation nationale et locale\n" +
      "• Développer les compétences en gestion et relation client",
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // Public visé
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle(doc, y, "PUBLIC VISÉ ET PRÉREQUIS");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      `• Public : Conducteur titulaire d'une carte professionnelle ${typeLabel.includes("VTC") ? "VTC" : "Taxi"} en cours de validité\n` +
      "• Prérequis : Carte professionnelle valide, permis de conduire B en cours de validité",
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // Contenu des modules
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "CONTENU DE LA FORMATION");
  modules.forEach((mod, i) => {
    y = checkPageBreak(doc, y, 40);
    doc.rect(margin, y, contentWidth, 22).fill(i % 2 === 0 ? colors.light : "white");
    doc.fillColor(colors.navy).fontSize(9).font("Helvetica-Bold")
      .text(`${i + 1}.`, margin + 8, y + 7, { width: 20, lineBreak: false });
    doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
      .text(mod, margin + 28, y + 7, { width: contentWidth - 36, lineBreak: false });
    y += 22;
  });
  y += blockGap;

  // Méthodes pédagogiques
  y = checkPageBreak(doc, y, 70);
  y = drawSectionTitle(doc, y, "MÉTHODES PÉDAGOGIQUES");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "• Cours magistraux et exposés interactifs\n" +
      "• Études de cas et mises en situation professionnelle\n" +
      "• Supports pédagogiques numériques et papier\n" +
      "• Exercices pratiques et QCM d'entraînement",
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // Modalités d'évaluation
  y = checkPageBreak(doc, y, 70);
  y = drawSectionTitle(doc, y, "MODALITÉS D'ÉVALUATION ET DE SANCTION");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "• Évaluation de positionnement en début de formation\n" +
      "• Évaluations formatives en cours de formation (QCM, exercices)\n" +
      "• Attestation de formation délivrée en fin de stage (sous réserve de présence complète)\n" +
      "• La présence à l'intégralité des heures est obligatoire pour l'obtention de l'attestation",
      margin, y, { width: contentWidth, lineGap: 3 }
    );

  drawFooter(doc, org, `Programme de formation ${typeLabel} — Art. R.3120-9 Code des transports — Conforme Qualiopi`);
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}

// ─── RÈGLEMENT INTÉRIEUR FCO / MOBILITÉ ───────────────────────────────────────
// Document unique réutilisable pour toutes les formations FCO et Mobilité.
export async function generateReglementInterieurFCO(
  session: SessionData,
  org: OrganismeData,
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org as OrganismeTemplate);
  const { margin, contentWidth, blockGap } = PDF_LAYOUT;

  drawHeader(doc, org, "RÈGLEMENT\nINTÉRIEUR FCO", logoBuffer);
  let y = PDF_LAYOUT.contentStartY;

  // Préambule
  y = drawSectionTitle(doc, y, "ARTICLE 1 — OBJET ET CHAMP D'APPLICATION");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "Le présent règlement intérieur s'applique à toutes les formations continues (FCO Taxi, FCO VTC, Mobilité Taxi 75, Mobilité Taxi 92) " +
      `organisées par ${org.nom}. Il s'impose à tous les stagiaires dès leur entrée en formation.`,
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // Article 2 — Hygiène et sécurité
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "ARTICLE 2 — HYGIÈNE ET SÉCURITÉ");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text([
      "• Respecter les consignes de sécurité affichées dans les locaux.",
      "• Il est strictement interdit de fumer dans les locaux de formation.",
      "• Signaler immédiatement tout incident ou accident au responsable de formation.",
      "• L'accès aux locaux est réservé aux heures de formation.",
      "• Respecter les règles d'hygiène élémentaires en toutes circonstances.",
    ].join("\n"), margin, y, { width: contentWidth, lineGap: 3 });
  y = doc.y + blockGap;

  // Article 3 — Discipline
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "ARTICLE 3 — DISCIPLINE GÉNÉRALE");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text([
      "• Respecter scrupuleusement les horaires de formation.",
      "• Toute absence doit être justifiée et signalée au plus tôt à l'organisme.",
      "• L'utilisation du téléphone portable est interdite pendant les cours.",
      "• Adopter un comportement respectueux envers les formateurs et les autres stagiaires.",
      "• Toute forme de harcèlement ou de discrimination est strictement interdite.",
    ].join("\n"), margin, y, { width: contentWidth, lineGap: 3 });
  y = doc.y + blockGap;

  // Article 4 — Alcool / Stupéfiants
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle(doc, y, "ARTICLE 4 — ALCOOL ET STUPÉFIANTS");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "Il est formellement interdit de se présenter en état d'ivresse ou sous l'emprise de stupéfiants. " +
      "Tout stagiaire se présentant dans cet état sera immédiatement exclu de la formation sans remboursement.",
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // Article 5 — Présence et attestation
  y = checkPageBreak(doc, y, 60);
  y = drawSectionTitle(doc, y, "ARTICLE 5 — PRÉSENCE OBLIGATOIRE ET ATTESTATION");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text(
      "La présence à l'intégralité des heures de formation est obligatoire pour l'obtention de l'attestation réglementaire. " +
      "En cas d'absence supérieure à 20 % du volume horaire, l'attestation ne pourra pas être délivrée.",
      margin, y, { width: contentWidth, lineGap: 3 }
    );
  y = doc.y + blockGap;

  // Article 6 — Sanctions
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "ARTICLE 6 — SANCTIONS DISCIPLINAIRES");
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text("En cas de manquement au présent règlement, les sanctions suivantes peuvent être appliquées :", margin, y, { width: contentWidth, lineGap: 3 });
  y = doc.y + 4;
  const sanctions = ["Avertissement oral", "Avertissement écrit", "Exclusion temporaire de la formation", "Exclusion définitive de la formation"];
  sanctions.forEach((s, i) => {
    doc.rect(margin, y, contentWidth, 18).fill(i % 2 === 0 ? colors.light : "white");
    doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text(`${i + 1}.`, margin + 8, y + 5, { width: 20, lineBreak: false });
    doc.fillColor(colors.dark).fontSize(8).font("Helvetica").text(s, margin + 28, y + 5, { width: contentWidth - 36, lineBreak: false });
    y += 18;
  });
  y += blockGap;

  // Accusé de réception
  y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "RÈGLEMENT\nINTÉRIEUR FCO", "Règlement intérieur FCO/Mobilité — Art. L.6352-3 Code du travail", logoBuffer, cachetBuffer, 128);
  doc.rect(margin, y, contentWidth, 1).fill(colors.navy);
  y += 10;
  doc.fillColor(colors.navy).fontSize(10).font("Helvetica-Bold")
    .text("ACCUSÉ DE RÉCEPTION — SIGNATURE DU STAGIAIRE", margin, y, { width: contentWidth, align: "center" });
  y += 18;
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text("Je soussigné(e) ____________________________________________ reconnais avoir pris connaissance du présent règlement intérieur et m'engage à en respecter les dispositions.", margin, y, { width: contentWidth });
  y += 24;
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text("Date : ___________________________", margin, y, { width: 240, lineBreak: false });
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text("Lieu : ___________________________", margin + 260, y, { width: 235, lineBreak: false });
  y += 20;
  doc.rect(margin, y, 220, 55).stroke(colors.navy);
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text("Signature du stagiaire :", margin + 8, y + 6, { width: 200, lineBreak: false });
  doc.rect(margin + 260, y, 235, 55).stroke(colors.navy);
  doc.fillColor(colors.navy).fontSize(8).font("Helvetica-Bold").text(`${org.nom} — Cachet et signature :`, margin + 268, y + 6, { width: 215, lineBreak: false });
  if (cachetBuffer) {
    try { doc.image(cachetBuffer, margin + 310, y + 12, { width: 60, height: 35 }); } catch {}
  }

  drawFooter(doc, org, "Règlement intérieur FCO/Mobilité — Art. L.6352-3 Code du travail — Conforme Qualiopi");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}

// ─── ATTESTATION MOBILITÉ 92 ──────────────────────────────────────────────────
// Même structure que Mobilité 75 mais avec mention "92" et durée 14h.
export async function generateAttestationMobilite92(
  stagiaire: StagiaireData,
  session: SessionData,
  org: OrganismeData,
): Promise<Buffer> {
  const logoBuffer = await loadOrganismeLogo(org as OrganismeTemplate);
  const cachetBuffer = await loadOrganismeCachet(org as OrganismeTemplate);
  const { doc, getBuffer } = createPdfDocument();
  const colors = buildPdfColors(org as OrganismeTemplate);
  const { margin, contentWidth } = PDF_LAYOUT;

  drawHeader(doc, org, "ATTESTATION\nMOBILITÉ 92", logoBuffer);
  let y = PDF_LAYOUT.contentStartY;

  // Titre
  doc.fillColor(colors.navy).fontSize(11).font("Helvetica-Bold")
    .text("ATTESTATION DE FORMATION MOBILITÉ 92", margin, y, { width: contentWidth, align: "center" });
  y += 18;
  doc.fillColor(colors.gray).fontSize(9).font("Helvetica")
    .text("Délivrée en application de l'article R.3120-9 du Code des transports", margin, y, { width: contentWidth, align: "center" });
  y += 20;

  // Informations personnelles
  y = drawSectionTitle(doc, y, "VOS INFORMATIONS PERSONNELLES");
  y = drawInfoBox(doc, y, [
    { label: "Nom", value: fullName(stagiaire) },
    { label: "Date de naissance", value: stagiaire.dateNaissance || "—" },
    { label: "Lieu de naissance", value: stagiaire.lieuNaissance || "—" },
    { label: "Adresse", value: [stagiaire.adresse, [stagiaire.codePostal, stagiaire.ville].filter(Boolean).join(" ")].filter(Boolean).join(" — ") || "—" },
  ], colors);

  // Carte professionnelle
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "VOTRE CARTE PROFESSIONNELLE DE CONDUCTEUR TAXI");
  y = drawInfoBox(doc, y, [
    { label: "N° de carte professionnelle", value: stagiaire.numCarteProf || "—" },
    { label: "Préfecture de délivrance", value: stagiaire.prefectureDelivrance || "—" },
  ], colors);

  // Stage
  y = checkPageBreak(doc, y, 80);
  y = drawSectionTitle(doc, y, "VOTRE STAGE");
  y = drawInfoBox(doc, y, [
    { label: "Date de la formation", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    { label: "Horaires", value: `${session.heureDebut || "09:30"} — ${session.heureFin || "17:30"}` },
    { label: "Durée", value: "14 heures" },
    { label: "Lieu", value: session.lieu || "—" },
  ], colors);

  y = checkPageBreak(doc, y, 60);
  y += 10;
  doc.fillColor(colors.dark).fontSize(9).font("Helvetica")
    .text("Je soussigné(e) certifie que le stagiaire désigné ci-dessus a suivi et validé l'intégralité de la formation Mobilité 92.", margin, y, { width: contentWidth });
  y += 24;

  y = ensureSignatureSpace(doc, y, org as OrganismeTemplate, "ATTESTATION\nMOBILITÉ 92", "Attestation Mobilité 92 — Conforme réglementation", logoBuffer, cachetBuffer);
  drawSignatureBlock(doc, y,
    { title: "Signature du stagiaire", name: fullName(stagiaire), mention: "(Lu et approuvé)" },
    { title: "Signature et tampon de l'organisme", name: org.nom },
    colors, cachetBuffer
  );
  drawFooter(doc, org, "Attestation de Formation Mobilité 92 — N° Agrément : 23/003");
  const bufferPromise = getBuffer();
  doc.end();
  return bufferPromise;
}
