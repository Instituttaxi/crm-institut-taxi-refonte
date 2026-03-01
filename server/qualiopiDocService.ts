import PDFDocument from "pdfkit";

// ═══════════════════════════════════════════════════════════════════════════════
// SERVICE DE GÉNÉRATION DE DOCUMENTS QUALIOPI
// Tous les documents conformes aux exigences Qualiopi pour la formation
// professionnelle (taxi, VTC, VMDTR, capacité de transport)
// ═══════════════════════════════════════════════════════════════════════════════

const NAVY = "#1e2d5a";
const GOLD = "#f0b429";
const GRAY = "#6b7280";
const LIGHT = "#f9fafb";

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
  tvaIntracommunautaire?: string;
  iban?: string;
  bic?: string;
  signatureUrl?: string;
  tamponsUrl?: string;
  mentionsLegales?: string;
}

export interface StagiaireData {
  id: number;
  nom: string;
  prenom: string | null;
  phone: string;
  email: string | null;
  ville: string | null;
  formation: string | null;
  financement: string | null;
  montantTotal: string | null;
  dateInscription?: string;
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

function today(): string {
  return new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
}

function drawHeader(doc: PDFKit.PDFDocument, org: OrganismeData, docTitle: string) {
  doc.rect(0, 0, 595, 110).fill(NAVY);
  doc.fillColor("white").fontSize(18).font("Helvetica-Bold")
    .text(org.nom || "INSTITUT TAXI", 50, 20, { width: 300 });
  doc.fillColor(GOLD).fontSize(8).font("Helvetica")
    .text("Centre de Formation Agréé", 50, 44);
  doc.fillColor("white").fontSize(7).font("Helvetica");
  const siretNda = [`SIRET : ${org.siret || "—"}`, `NDA : ${org.nda || "—"}`].join("  |  ");
  doc.text(siretNda, 50, 58);
  const adresse = [org.adresse, org.codePostal, org.ville].filter(Boolean).join(" - ");
  if (adresse) doc.text(adresse, 50, 70);
  const contact = [org.telephone, org.email].filter(Boolean).join("  |  ");
  if (contact) doc.text(contact, 50, 82);
  doc.fillColor("white").fontSize(14).font("Helvetica-Bold")
    .text(docTitle, 360, 25, { width: 185, align: "right" });
  doc.fillColor(GOLD).fontSize(7).font("Helvetica")
    .text('Cet enregistrement ne vaut pas agrément de l\'État', 360, 50, { width: 185, align: "right" });
}

function drawFooter(doc: PDFKit.PDFDocument, org: OrganismeData, mention?: string) {
  doc.rect(0, 780, 595, 62).fill(NAVY);
  doc.fillColor("white").fontSize(7).font("Helvetica")
    .text(`${org.nom || "Institut Taxi"} — ${mention || "Document conforme aux exigences Qualiopi"}`, 50, 792, { align: "center", width: 495 });
  doc.fillColor(GOLD).fontSize(7)
    .text(`Généré le ${today()}`, 50, 806, { align: "center", width: 495 });
}

function drawSectionTitle(doc: PDFKit.PDFDocument, y: number, title: string): number {
  doc.rect(50, y, 495, 22).fill(NAVY);
  doc.fillColor("white").fontSize(10).font("Helvetica-Bold")
    .text(title, 60, y + 5, { width: 475 });
  return y + 28;
}

function drawInfoBox(doc: PDFKit.PDFDocument, y: number, lines: { label: string; value: string }[]): number {
  const boxH = Math.max(lines.length * 16 + 16, 50);
  doc.rect(50, y, 495, boxH).fill(LIGHT).stroke("#e5e7eb");
  let ly = y + 8;
  for (const line of lines) {
    doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold").text(line.label + " : ", 60, ly, { continued: true, width: 160 });
    doc.fillColor("#111827").font("Helvetica").text(line.value || "—", { width: 310 });
    ly += 16;
  }
  return y + boxH + 8;
}

// ═══════════════════════════════════════════════════════════════════════════════
// BLOC INSCRIPTION
// ═══════════════════════════════════════════════════════════════════════════════

// 1. Bulletin d'inscription
export async function generateBulletinInscription(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    drawHeader(doc, org, "BULLETIN\nD'INSCRIPTION");

    let y = 125;
    y = drawSectionTitle(doc, y, "INFORMATIONS DU CANDIDAT");
    y = drawInfoBox(doc, y, [
      { label: "Nom", value: stagiaire.nom },
      { label: "Prénom", value: stagiaire.prenom || "—" },
      { label: "Téléphone", value: stagiaire.phone },
      { label: "Email", value: stagiaire.email || "—" },
      { label: "Ville", value: stagiaire.ville || "—" },
    ]);

    y = drawSectionTitle(doc, y, "FORMATION CHOISIE");
    y = drawInfoBox(doc, y, [
      { label: "Intitulé", value: session.titre },
      { label: "Type de formation", value: session.typeFormation },
      { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Horaires", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
      { label: "Lieu", value: session.lieu || "—" },
      { label: "Formateur", value: session.formateur || "—" },
    ]);

    y = drawSectionTitle(doc, y, "MODE DE FINANCEMENT");
    y = drawInfoBox(doc, y, [
      { label: "Financement", value: stagiaire.financement || "—" },
      { label: "Montant total", value: stagiaire.montantTotal ? `${stagiaire.montantTotal} €` : "—" },
    ]);

    // Signature
    y += 10;
    doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold")
      .text("En signant ce bulletin, je déclare avoir pris connaissance des conditions générales de vente et du règlement intérieur.", 50, y, { width: 495 });
    y += 30;
    doc.fillColor(GRAY).fontSize(9).font("Helvetica");
    doc.text("Fait à : ________________________________", 50, y);
    doc.text("Le : ________________________________", 300, y);
    y += 30;
    doc.text("Signature du candidat :", 50, y);
    doc.text("Signature de l'organisme :", 300, y);
    y += 14;
    doc.text("(précédée de la mention « Lu et approuvé »)", 50, y);

    drawFooter(doc, org, "Bulletin d'inscription — Conforme Qualiopi");
    doc.end();
  });
}

// 2. Convention de formation
export async function generateConventionFormation(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    drawHeader(doc, org, "CONVENTION\nDE FORMATION");

    let y = 125;
    doc.fillColor(NAVY).fontSize(9).font("Helvetica")
      .text(`Convention n° : CONV-${session.id}-${stagiaire.id}`, 50, y);
    y += 20;

    // Article 1 - Objet
    y = drawSectionTitle(doc, y, "ARTICLE 1 — OBJET");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text(`La présente convention a pour objet la réalisation de l'action de formation suivante, conformément aux dispositions de l'article L.6353-1 du Code du travail :`, 50, y, { width: 495 });
    y += 30;
    y = drawInfoBox(doc, y, [
      { label: "Intitulé", value: session.titre },
      { label: "Type", value: session.typeFormation },
      { label: "Objectifs", value: "Acquisition des compétences nécessaires à l'exercice de la profession" },
      { label: "Contenu", value: "Programme conforme à la réglementation en vigueur" },
    ]);

    // Article 2 - Durée
    y = drawSectionTitle(doc, y, "ARTICLE 2 — DURÉE ET DATES");
    y = drawInfoBox(doc, y, [
      { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Horaires", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
      { label: "Lieu", value: session.lieu || "—" },
      { label: "Modalités", value: "Formation en présentiel" },
    ]);

    // Article 3 - Moyens
    y = drawSectionTitle(doc, y, "ARTICLE 3 — MOYENS PÉDAGOGIQUES ET TECHNIQUES");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Supports de cours remis aux stagiaires\n• Exercices pratiques et mises en situation\n• Salle de formation équipée\n• Véhicule(s) de formation pour la pratique", 60, y, { width: 485 });
    y += 55;

    // Article 4 - Évaluation
    y = drawSectionTitle(doc, y, "ARTICLE 4 — MODALITÉS D'ÉVALUATION");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Évaluation de positionnement en début de formation\n• Évaluations intermédiaires en cours de formation\n• Évaluation finale des acquis\n• Attestation de fin de formation remise au stagiaire", 60, y, { width: 485 });
    y += 55;

    // Article 5 - Prix
    doc.addPage();
    y = 50;
    y = drawSectionTitle(doc, y, "ARTICLE 5 — PRIX ET MODALITÉS DE RÈGLEMENT");
    y = drawInfoBox(doc, y, [
      { label: "Montant total", value: stagiaire.montantTotal ? `${stagiaire.montantTotal} € TTC` : "Selon devis" },
      { label: "Financement", value: stagiaire.financement || "—" },
      { label: "Modalités", value: "Selon conditions générales de vente" },
    ]);

    // Article 6 - Rétractation
    y = drawSectionTitle(doc, y, "ARTICLE 6 — CONDITIONS DE RÉTRACTATION");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("Le stagiaire dispose d'un délai de rétractation de 14 jours à compter de la signature de la présente convention, conformément à l'article L.6353-5 du Code du travail.", 50, y, { width: 495 });
    y += 30;

    // Article 7 - Sanction
    y = drawSectionTitle(doc, y, "ARTICLE 7 — SANCTION DE LA FORMATION");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("À l'issue de la formation, une attestation de fin de formation sera remise au stagiaire, mentionnant les objectifs, la nature et la durée de l'action ainsi que les résultats de l'évaluation des acquis.", 50, y, { width: 495 });
    y += 40;

    // Signatures
    y += 20;
    doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold")
      .text("Fait en deux exemplaires originaux,", 50, y);
    y += 20;
    doc.fillColor(GRAY).fontSize(9).font("Helvetica");
    doc.text(`À : ________________________________     Le : ${today()}`, 50, y);
    y += 30;
    doc.text("Pour l'organisme de formation :", 50, y);
    doc.text("Le stagiaire :", 300, y);
    y += 14;
    doc.text(`${org.nom}`, 50, y);
    doc.text(`${fullName(stagiaire)}`, 300, y);
    y += 30;
    doc.text("Signature et cachet :", 50, y);
    doc.text("Signature (précédée de « Lu et approuvé ») :", 300, y);

    drawFooter(doc, org, "Convention de formation — Art. L.6353-1 Code du travail — Conforme Qualiopi");
    doc.end();
  });
}

// 3. Contrat de formation professionnelle (autofinancement)
export async function generateContratFormation(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    drawHeader(doc, org, "CONTRAT DE\nFORMATION");

    let y = 125;
    doc.fillColor(NAVY).fontSize(8).font("Helvetica")
      .text("(Article L.6353-3 à L.6353-7 du Code du travail — Financement personnel)", 50, y);
    y += 20;

    // Entre les soussignés
    y = drawSectionTitle(doc, y, "ENTRE LES SOUSSIGNÉS");
    y = drawInfoBox(doc, y, [
      { label: "L'organisme", value: `${org.nom}, SIRET ${org.siret}, NDA ${org.nda}` },
      { label: "Adresse", value: [org.adresse, org.codePostal, org.ville].filter(Boolean).join(", ") },
      { label: "Et le stagiaire", value: fullName(stagiaire) },
      { label: "Téléphone", value: stagiaire.phone },
      { label: "Email", value: stagiaire.email || "—" },
    ]);

    // Objet
    y = drawSectionTitle(doc, y, "OBJET DU CONTRAT");
    y = drawInfoBox(doc, y, [
      { label: "Formation", value: session.titre },
      { label: "Type", value: session.typeFormation },
      { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Lieu", value: session.lieu || "—" },
    ]);

    // Prix
    y = drawSectionTitle(doc, y, "CONDITIONS FINANCIÈRES");
    y = drawInfoBox(doc, y, [
      { label: "Montant total TTC", value: stagiaire.montantTotal ? `${stagiaire.montantTotal} €` : "Selon devis" },
      { label: "Modalités de paiement", value: "Selon échéancier convenu" },
    ]);

    // Rétractation
    y = drawSectionTitle(doc, y, "DROIT DE RÉTRACTATION");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("Le stagiaire dispose d'un délai de rétractation de 10 jours à compter de la signature du présent contrat. Aucune somme ne peut être exigée avant l'expiration de ce délai.", 50, y, { width: 495 });
    y += 40;

    // Signatures
    doc.fillColor(GRAY).fontSize(9).font("Helvetica");
    doc.text(`Fait à : ________________________________     Le : ${today()}`, 50, y);
    y += 25;
    doc.text("L'organisme de formation :", 50, y);
    doc.text("Le stagiaire :", 300, y);
    y += 30;
    doc.text("Signature et cachet", 50, y);
    doc.text("Signature (« Lu et approuvé »)", 300, y);

    drawFooter(doc, org, "Contrat de formation — Art. L.6353-3 Code du travail — Conforme Qualiopi");
    doc.end();
  });
}

// 4. Convocation à la formation
export async function generateConvocation(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    drawHeader(doc, org, "CONVOCATION\nÀ LA FORMATION");

    let y = 125;
    // Destinataire
    doc.fillColor(NAVY).fontSize(10).font("Helvetica-Bold")
      .text(`${fullName(stagiaire)}`, 50, y);
    y += 14;
    doc.fillColor(GRAY).fontSize(9).font("Helvetica");
    if (stagiaire.ville) { doc.text(stagiaire.ville, 50, y); y += 14; }
    if (stagiaire.email) { doc.text(stagiaire.email, 50, y); y += 14; }
    if (stagiaire.phone) { doc.text(stagiaire.phone, 50, y); y += 14; }

    y += 15;
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text(`Objet : Convocation à la formation « ${session.titre} »`, 50, y, { width: 495 });
    y += 25;

    doc.text(`Madame, Monsieur ${fullName(stagiaire)},`, 50, y, { width: 495 });
    y += 20;
    doc.text(`Nous avons le plaisir de vous confirmer votre inscription à la formation suivante :`, 50, y, { width: 495 });
    y += 20;

    y = drawInfoBox(doc, y, [
      { label: "Formation", value: session.titre },
      { label: "Type", value: session.typeFormation },
      { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Horaires", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
      { label: "Lieu", value: session.lieu || "À confirmer" },
      { label: "Formateur", value: session.formateur || "À confirmer" },
    ]);

    y += 5;
    doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold")
      .text("Documents à apporter le jour de la formation :", 50, y);
    y += 16;
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Pièce d'identité en cours de validité\n• Permis de conduire\n• Photo d'identité\n• Justificatif de domicile de moins de 3 mois\n• Tout document relatif à votre financement", 60, y, { width: 485 });
    y += 70;

    doc.text("Nous vous prions de bien vouloir confirmer votre présence en retournant ce document signé.", 50, y, { width: 495 });
    y += 25;
    doc.text(`Cordialement,\n${org.nom}`, 50, y);
    y += 40;
    doc.fillColor(GRAY).text("Signature du stagiaire :", 300, y);

    drawFooter(doc, org, "Convocation — Conforme Qualiopi");
    doc.end();
  });
}

// 5. Règlement intérieur
export async function generateReglementInterieur(
  session: SessionData, org: OrganismeData
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    drawHeader(doc, org, "RÈGLEMENT\nINTÉRIEUR");

    let y = 125;
    doc.fillColor(NAVY).fontSize(8).font("Helvetica")
      .text("(Articles L.6352-3 et L.6352-4 du Code du travail)", 50, y);
    y += 20;

    // Article 1
    y = drawSectionTitle(doc, y, "ARTICLE 1 — OBJET ET CHAMP D'APPLICATION");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text(`Le présent règlement intérieur s'applique à l'ensemble des stagiaires inscrits aux formations dispensées par ${org.nom}. Il définit les règles relatives à l'hygiène, la sécurité, la discipline et les sanctions applicables.`, 50, y, { width: 495 });
    y += 45;

    // Article 2
    y = drawSectionTitle(doc, y, "ARTICLE 2 — HYGIÈNE ET SÉCURITÉ");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Les stagiaires doivent respecter les consignes de sécurité affichées dans les locaux.\n• Il est interdit de fumer dans les locaux de formation.\n• Les stagiaires doivent signaler immédiatement tout incident ou accident.\n• L'accès aux locaux est strictement réservé aux heures de formation.\n• Les stagiaires doivent respecter les règles d'hygiène élémentaires.", 60, y, { width: 485 });
    y += 70;

    // Article 3
    y = drawSectionTitle(doc, y, "ARTICLE 3 — DISCIPLINE GÉNÉRALE");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Les stagiaires doivent respecter les horaires de formation.\n• Toute absence doit être justifiée et signalée au plus tôt.\n• L'utilisation du téléphone portable est interdite pendant les cours.\n• Les stagiaires doivent adopter un comportement respectueux envers les formateurs et les autres stagiaires.\n• Toute forme de harcèlement ou de discrimination est strictement interdite.", 60, y, { width: 485 });
    y += 70;

    // Article 4
    y = drawSectionTitle(doc, y, "ARTICLE 4 — SANCTIONS DISCIPLINAIRES");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("En cas de manquement au présent règlement, les sanctions suivantes peuvent être appliquées :\n• Avertissement oral\n• Avertissement écrit\n• Exclusion temporaire\n• Exclusion définitive de la formation\n\nToute sanction est notifiée par écrit au stagiaire, qui dispose d'un droit de réponse.", 50, y, { width: 495 });
    y += 90;

    // Article 5
    doc.addPage();
    y = 50;
    y = drawSectionTitle(doc, y, "ARTICLE 5 — REPRÉSENTATION DES STAGIAIRES");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("Pour les formations d'une durée supérieure à 500 heures, les stagiaires élisent un délégué titulaire et un délégué suppléant. Les délégués sont les interlocuteurs des stagiaires auprès de l'organisme de formation.", 50, y, { width: 495 });
    y += 40;

    // Article 6
    y = drawSectionTitle(doc, y, "ARTICLE 6 — PUBLICITÉ DU RÈGLEMENT");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("Le présent règlement intérieur est remis à chaque stagiaire avant le début de la formation. Un exemplaire est affiché dans les locaux de formation.", 50, y, { width: 495 });
    y += 35;

    doc.fillColor(GRAY).fontSize(9).font("Helvetica")
      .text(`Fait à ${org.ville || "___________"}, le ${today()}`, 50, y);
    y += 20;
    doc.text(`${org.nom} — Le Directeur`, 50, y);

    drawFooter(doc, org, "Règlement intérieur — Art. L.6352-3 Code du travail — Conforme Qualiopi");
    doc.end();
  });
}

// 6. Programme de formation détaillé
export async function generateProgrammeFormation(
  session: SessionData, org: OrganismeData
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    drawHeader(doc, org, "PROGRAMME\nDE FORMATION");

    let y = 125;
    y = drawInfoBox(doc, y, [
      { label: "Intitulé", value: session.titre },
      { label: "Type", value: session.typeFormation },
      { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Durée", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
      { label: "Lieu", value: session.lieu || "—" },
      { label: "Formateur", value: session.formateur || "—" },
      { label: "Modalité", value: "Présentiel" },
    ]);

    y = drawSectionTitle(doc, y, "OBJECTIFS PÉDAGOGIQUES");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Acquérir les connaissances réglementaires nécessaires à l'exercice de la profession\n• Maîtriser les règles de sécurité routière et de conduite professionnelle\n• Connaître la réglementation spécifique au transport de personnes\n• Développer les compétences en gestion d'entreprise et relation client\n• Préparer l'examen professionnel", 60, y, { width: 485 });
    y += 75;

    y = drawSectionTitle(doc, y, "PUBLIC VISÉ ET PRÉREQUIS");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Public : Toute personne souhaitant exercer la profession de conducteur de taxi, VTC ou VMDTR\n• Prérequis : Permis de conduire B en cours de validité, aptitude médicale", 60, y, { width: 485 });
    y += 35;

    y = drawSectionTitle(doc, y, "MÉTHODES PÉDAGOGIQUES");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Cours magistraux et exposés interactifs\n• Études de cas et mises en situation\n• Travaux pratiques sur véhicule\n• Supports pédagogiques numériques et papier\n• QCM d'entraînement", 60, y, { width: 485 });
    y += 75;

    y = drawSectionTitle(doc, y, "MODALITÉS D'ÉVALUATION");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Évaluation de positionnement en début de formation\n• Évaluations formatives en cours de formation (QCM, exercices)\n• Évaluation sommative en fin de formation\n• Attestation de fin de formation", 60, y, { width: 485 });

    drawFooter(doc, org, "Programme de formation — Conforme Qualiopi");
    doc.end();
  });
}

// 7. Livret d'accueil
export async function generateLivretAccueil(
  session: SessionData, org: OrganismeData
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    drawHeader(doc, org, "LIVRET\nD'ACCUEIL");

    let y = 125;
    doc.fillColor(NAVY).fontSize(12).font("Helvetica-Bold")
      .text(`Bienvenue chez ${org.nom} !`, 50, y, { width: 495, align: "center" });
    y += 30;

    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text(`Nous sommes heureux de vous accueillir pour votre formation « ${session.titre} ». Ce livret contient toutes les informations pratiques pour le bon déroulement de votre parcours.`, 50, y, { width: 495 });
    y += 35;

    y = drawSectionTitle(doc, y, "VOTRE FORMATION");
    y = drawInfoBox(doc, y, [
      { label: "Formation", value: session.titre },
      { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Horaires", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
      { label: "Lieu", value: session.lieu || "—" },
    ]);

    y = drawSectionTitle(doc, y, "INFORMATIONS PRATIQUES");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("• Accueil : Présentez-vous 15 minutes avant le début de la formation\n• Pause déjeuner : 12h00 — 13h00 (restauration à proximité)\n• Stationnement : Parking gratuit disponible\n• Wi-Fi : Réseau disponible dans les locaux\n• Matériel : Un support de cours vous sera remis", 60, y, { width: 485 });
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
      .text(`${org.nom} est engagé dans une démarche qualité conforme au référentiel national Qualiopi. Votre satisfaction est notre priorité. N'hésitez pas à nous faire part de vos remarques.`, 50, y, { width: 495 });

    drawFooter(doc, org, "Livret d'accueil — Conforme Qualiopi");
    doc.end();
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// BLOC INTERMÉDIAIRE
// ═══════════════════════════════════════════════════════════════════════════════

// 8. Feuille d'émargement — déjà dans pdfService.ts, on réutilise

// 9. Évaluation intermédiaire
export async function generateEvaluationIntermediaire(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    drawHeader(doc, org, "ÉVALUATION\nINTERMÉDIAIRE");

    let y = 125;
    y = drawInfoBox(doc, y, [
      { label: "Stagiaire", value: fullName(stagiaire) },
      { label: "Formation", value: session.titre },
      { label: "Date de l'évaluation", value: today() },
    ]);

    y = drawSectionTitle(doc, y, "ÉVALUATION DES ACQUIS EN COURS DE FORMATION");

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
    doc.rect(50, y, 495, 20).fill(NAVY);
    doc.fillColor("white").fontSize(8).font("Helvetica-Bold");
    doc.text("Compétence", colX[0] + 5, y + 5, { width: colW[0] });
    niveaux.forEach((n, i) => {
      doc.text(n, colX[i + 1], y + 5, { width: colW[i + 1], align: "center" });
    });
    y += 20;

    competences.forEach((comp, idx) => {
      const bg = idx % 2 === 0 ? "white" : LIGHT;
      doc.rect(50, y, 495, 22).fill(bg).stroke("#e5e7eb");
      doc.fillColor("#111827").fontSize(9).font("Helvetica")
        .text(comp, colX[0] + 5, y + 6, { width: colW[0] });
      // Checkbox squares
      niveaux.forEach((_, i) => {
        doc.rect(colX[i + 1] + 22, y + 4, 14, 14).stroke(NAVY);
      });
      y += 22;
    });

    y += 20;
    y = drawSectionTitle(doc, y, "OBSERVATIONS DU FORMATEUR");
    doc.rect(50, y, 495, 80).stroke("#e5e7eb");
    y += 90;

    y = drawSectionTitle(doc, y, "PLAN D'ACTION / AXES D'AMÉLIORATION");
    doc.rect(50, y, 495, 60).stroke("#e5e7eb");
    y += 70;

    doc.fillColor(GRAY).fontSize(9).font("Helvetica");
    doc.text("Signature du formateur :", 50, y);
    doc.text("Signature du stagiaire :", 300, y);

    drawFooter(doc, org, "Évaluation intermédiaire — Conforme Qualiopi");
    doc.end();
  });
}

// 10. Attestation d'assiduité
export async function generateAttestationAssiduite(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    drawHeader(doc, org, "ATTESTATION\nD'ASSIDUITÉ");

    let y = 140;
    doc.fillColor(NAVY).fontSize(11).font("Helvetica-Bold")
      .text("ATTESTATION D'ASSIDUITÉ", 50, y, { width: 495, align: "center" });
    y += 30;

    doc.fillColor("#111827").fontSize(10).font("Helvetica")
      .text(`Je soussigné(e), représentant(e) de ${org.nom}, organisme de formation déclaré sous le numéro ${org.nda}, certifie que :`, 50, y, { width: 495 });
    y += 35;

    y = drawInfoBox(doc, y, [
      { label: "Stagiaire", value: fullName(stagiaire) },
      { label: "Formation", value: session.titre },
      { label: "Type", value: session.typeFormation },
      { label: "Période", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Horaires", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
      { label: "Lieu", value: session.lieu || "—" },
    ]);

    y += 10;
    doc.fillColor("#111827").fontSize(10).font("Helvetica")
      .text("a suivi la formation avec assiduité sur l'ensemble de la période indiquée.", 50, y, { width: 495 });
    y += 25;
    doc.text("Cette attestation est délivrée pour servir et valoir ce que de droit.", 50, y, { width: 495 });
    y += 40;

    doc.fillColor(GRAY).fontSize(9).font("Helvetica");
    doc.text(`Fait à ${org.ville || "___________"}, le ${today()}`, 50, y);
    y += 25;
    doc.text(`Pour ${org.nom},`, 50, y);
    y += 14;
    doc.text("Le Directeur / Responsable pédagogique", 50, y);
    y += 30;
    doc.text("Signature et cachet :", 50, y);

    drawFooter(doc, org, "Attestation d'assiduité — Conforme Qualiopi");
    doc.end();
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// BLOC FINAL
// ═══════════════════════════════════════════════════════════════════════════════

// 11. Attestation de fin de formation
export async function generateAttestationFinFormation(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    drawHeader(doc, org, "ATTESTATION DE\nFIN DE FORMATION");

    let y = 140;
    doc.fillColor(NAVY).fontSize(11).font("Helvetica-Bold")
      .text("ATTESTATION DE FIN DE FORMATION", 50, y, { width: 495, align: "center" });
    y += 30;

    doc.fillColor("#111827").fontSize(10).font("Helvetica")
      .text(`Je soussigné(e), représentant(e) de ${org.nom}, organisme de formation enregistré sous le numéro de déclaration d'activité ${org.nda}, certifie que :`, 50, y, { width: 495 });
    y += 40;

    y = drawInfoBox(doc, y, [
      { label: "Stagiaire", value: fullName(stagiaire) },
      { label: "Né(e) le", value: "_______________" },
      { label: "Formation", value: session.titre },
      { label: "Nature de l'action", value: `Action de formation (Art. L.6313-1 du Code du travail)` },
      { label: "Type", value: session.typeFormation },
      { label: "Période", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Durée", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
      { label: "Lieu", value: session.lieu || "—" },
    ]);

    y = drawSectionTitle(doc, y, "OBJECTIFS DE LA FORMATION");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("Acquisition des compétences nécessaires à l'exercice de la profession de conducteur de taxi / VTC / VMDTR, conformément à la réglementation en vigueur.", 50, y, { width: 495 });
    y += 30;

    y = drawSectionTitle(doc, y, "RÉSULTATS DE L'ÉVALUATION DES ACQUIS");
    doc.fillColor("#111827").fontSize(9).font("Helvetica")
      .text("Le stagiaire a été évalué sur l'ensemble des compétences visées par la formation.", 50, y, { width: 495 });
    y += 16;
    doc.text("Résultat global :   ☐ Acquis     ☐ Partiellement acquis     ☐ Non acquis", 50, y);
    y += 30;

    doc.text("Observations : _______________________________________________________________", 50, y, { width: 495 });
    y += 35;

    doc.fillColor(GRAY).fontSize(9).font("Helvetica");
    doc.text(`Fait à ${org.ville || "___________"}, le ${today()}`, 50, y);
    y += 25;
    doc.text(`Pour ${org.nom},`, 50, y);
    y += 14;
    doc.text("Le Directeur / Responsable pédagogique", 50, y);
    y += 30;
    doc.text("Signature et cachet :", 50, y);

    drawFooter(doc, org, "Attestation de fin de formation — Mentions obligatoires Art. L.6353-1 — Conforme Qualiopi");
    doc.end();
  });
}

// 12. Attestation de compétences acquises
export async function generateAttestationCompetences(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    drawHeader(doc, org, "ATTESTATION DE\nCOMPÉTENCES");

    let y = 140;
    doc.fillColor("#111827").fontSize(10).font("Helvetica")
      .text(`Je soussigné(e), représentant(e) de ${org.nom}, atteste que :`, 50, y, { width: 495 });
    y += 25;

    y = drawInfoBox(doc, y, [
      { label: "Stagiaire", value: fullName(stagiaire) },
      { label: "Formation", value: session.titre },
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
      const bg = idx % 2 === 0 ? "white" : LIGHT;
      doc.rect(50, y, 495, 20).fill(bg);
      doc.fillColor("#111827").fontSize(9).font("Helvetica")
        .text(`• ${comp}`, 60, y + 5, { width: 350 });
      doc.text("☐ Acquis   ☐ Non acquis", 420, y + 5, { width: 120 });
      y += 20;
    });

    y += 20;
    doc.fillColor(GRAY).fontSize(9).font("Helvetica");
    doc.text(`Fait à ${org.ville || "___________"}, le ${today()}`, 50, y);
    y += 25;
    doc.text("Signature et cachet de l'organisme :", 50, y);

    drawFooter(doc, org, "Attestation de compétences — Conforme Qualiopi");
    doc.end();
  });
}

// 13. Certificat de réalisation
export async function generateCertificatRealisation(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    drawHeader(doc, org, "CERTIFICAT DE\nRÉALISATION");

    let y = 140;
    doc.fillColor(NAVY).fontSize(11).font("Helvetica-Bold")
      .text("CERTIFICAT DE RÉALISATION", 50, y, { width: 495, align: "center" });
    y += 25;
    doc.fillColor(GRAY).fontSize(8).font("Helvetica")
      .text("(Conformément aux exigences de traçabilité des actions de formation)", 50, y, { width: 495, align: "center" });
    y += 25;

    y = drawSectionTitle(doc, y, "ORGANISME DE FORMATION");
    y = drawInfoBox(doc, y, [
      { label: "Raison sociale", value: org.nom },
      { label: "N° SIRET", value: org.siret },
      { label: "N° déclaration d'activité", value: org.nda },
    ]);

    y = drawSectionTitle(doc, y, "STAGIAIRE");
    y = drawInfoBox(doc, y, [
      { label: "Nom et prénom", value: fullName(stagiaire) },
    ]);

    y = drawSectionTitle(doc, y, "ACTION DE FORMATION");
    y = drawInfoBox(doc, y, [
      { label: "Intitulé", value: session.titre },
      { label: "Nature de l'action", value: "Action de formation (Art. L.6313-1)" },
      { label: "Type", value: session.typeFormation },
      { label: "Modalité", value: "Présentiel" },
      { label: "Date de début", value: formatDateFr(session.dateDebut) },
      { label: "Date de fin", value: formatDateFr(session.dateFin) },
      { label: "Durée effective", value: `${session.heureDebut || "08:00"} — ${session.heureFin || "17:00"}` },
    ]);

    y += 10;
    doc.fillColor("#111827").fontSize(10).font("Helvetica")
      .text("Je certifie que l'action de formation décrite ci-dessus a bien été réalisée.", 50, y, { width: 495 });
    y += 30;

    doc.fillColor(GRAY).fontSize(9).font("Helvetica");
    doc.text(`Fait à ${org.ville || "___________"}, le ${today()}`, 50, y);
    y += 25;
    doc.text("Le représentant de l'organisme de formation :", 50, y);
    y += 14;
    doc.text("Signature et cachet :", 50, y);

    drawFooter(doc, org, "Certificat de réalisation — Conforme Qualiopi");
    doc.end();
  });
}

// 14. Questionnaire de satisfaction (évaluation à chaud)
export async function generateQuestionnaireSatisfaction(
  stagiaire: StagiaireData, session: SessionData, org: OrganismeData
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    drawHeader(doc, org, "QUESTIONNAIRE\nDE SATISFACTION");

    let y = 125;
    y = drawInfoBox(doc, y, [
      { label: "Stagiaire", value: fullName(stagiaire) },
      { label: "Formation", value: session.titre },
      { label: "Dates", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
    ]);

    doc.fillColor(NAVY).fontSize(9).font("Helvetica")
      .text("Merci de répondre à ce questionnaire afin de nous aider à améliorer nos formations.", 50, y);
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
      doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold")
        .text(item.q, 50, y, { width: 495 });
      y += 16;
      if (item.type === "scale") {
        scaleLabels.forEach((label, i) => {
          const x = 60 + i * 95;
          doc.rect(x, y, 12, 12).stroke(NAVY);
          doc.fillColor(GRAY).fontSize(8).font("Helvetica")
            .text(label, x + 16, y + 1);
        });
        y += 20;
      } else {
        doc.rect(60, y, 12, 12).stroke(NAVY);
        doc.fillColor(GRAY).fontSize(8).font("Helvetica").text("Oui", 76, y + 1);
        doc.rect(130, y, 12, 12).stroke(NAVY);
        doc.text("Non", 146, y + 1);
        y += 20;
      }
      y += 5;
    });

    y += 5;
    doc.fillColor(NAVY).fontSize(9).font("Helvetica-Bold")
      .text("9. Commentaires et suggestions :", 50, y);
    y += 16;
    doc.rect(50, y, 495, 60).stroke("#e5e7eb");
    y += 70;

    doc.fillColor(GRAY).fontSize(9).font("Helvetica")
      .text(`Date : ${today()}`, 50, y);
    doc.text("Signature (facultative) :", 300, y);

    drawFooter(doc, org, "Questionnaire de satisfaction — Conforme Qualiopi");
    doc.end();
  });
}

// 15. Bilan pédagogique
export async function generateBilanPedagogique(
  session: SessionData, org: OrganismeData, nbStagiaires: number
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    drawHeader(doc, org, "BILAN\nPÉDAGOGIQUE");

    let y = 125;
    y = drawSectionTitle(doc, y, "INFORMATIONS GÉNÉRALES");
    y = drawInfoBox(doc, y, [
      { label: "Formation", value: session.titre },
      { label: "Type", value: session.typeFormation },
      { label: "Période", value: `Du ${formatDateFr(session.dateDebut)} au ${formatDateFr(session.dateFin)}` },
      { label: "Lieu", value: session.lieu || "—" },
      { label: "Formateur", value: session.formateur || "—" },
      { label: "Nombre de stagiaires", value: String(nbStagiaires) },
    ]);

    y = drawSectionTitle(doc, y, "DÉROULEMENT DE LA FORMATION");
    doc.rect(50, y, 495, 60).stroke("#e5e7eb");
    doc.fillColor(GRAY).fontSize(8).font("Helvetica")
      .text("(À compléter par le formateur)", 55, y + 5);
    y += 68;

    y = drawSectionTitle(doc, y, "TAUX DE RÉUSSITE / RÉSULTATS");
    const rows = [
      ["Nombre de stagiaires inscrits", String(nbStagiaires)],
      ["Nombre de stagiaires ayant terminé", "___"],
      ["Taux de complétion", "___  %"],
      ["Taux de réussite à l'évaluation", "___  %"],
      ["Taux de satisfaction global", "___  / 5"],
    ];
    rows.forEach((row, idx) => {
      const bg = idx % 2 === 0 ? "white" : LIGHT;
      doc.rect(50, y, 495, 20).fill(bg);
      doc.fillColor("#111827").fontSize(9).font("Helvetica")
        .text(row[0], 60, y + 5, { width: 350 });
      doc.fillColor(NAVY).font("Helvetica-Bold")
        .text(row[1], 420, y + 5, { width: 120, align: "right" });
      y += 20;
    });

    y += 15;
    y = drawSectionTitle(doc, y, "POINTS FORTS / AXES D'AMÉLIORATION");
    doc.rect(50, y, 495, 60).stroke("#e5e7eb");
    doc.fillColor(GRAY).fontSize(8).font("Helvetica")
      .text("(À compléter)", 55, y + 5);
    y += 68;

    doc.fillColor(GRAY).fontSize(9).font("Helvetica");
    doc.text(`Fait à ${org.ville || "___________"}, le ${today()}`, 50, y);
    y += 20;
    doc.text("Signature du formateur :", 50, y);
    doc.text("Signature du responsable :", 300, y);

    drawFooter(doc, org, "Bilan pédagogique — Conforme Qualiopi");
    doc.end();
  });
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
  | "bilan_pedagogique";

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
};

export async function generateQualiopiDocument(
  type: QualiopiDocType,
  stagiaire: StagiaireData | null,
  session: SessionData,
  org: OrganismeData,
  nbStagiaires?: number,
): Promise<Buffer> {
  switch (type) {
    case "bulletin_inscription":
      return generateBulletinInscription(stagiaire!, session, org);
    case "convention":
      return generateConventionFormation(stagiaire!, session, org);
    case "contrat":
      return generateContratFormation(stagiaire!, session, org);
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
    default:
      throw new Error(`Type de document inconnu : ${type}`);
  }
}
