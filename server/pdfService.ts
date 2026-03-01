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


// ─── PDF Annuaire Partenaires ────────────────────────────────────────────────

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

export async function generatePartenairesPdf(
  partenaires: PartenaireInfo[],
  organisme?: OrganismeInfo | null,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 40, layout: "portrait" });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const orgNom = organisme?.nom ?? "INSTITUT TAXI";
    const orgContact = [organisme?.telephone, organisme?.email].filter(Boolean).join("  |  ");
    const orgAdresse = [organisme?.adresse, organisme?.codePostal, organisme?.ville].filter(Boolean).join(" - ");

    // ── En-tête ──────────────────────────────────────────────────────────────
    doc.rect(0, 0, 595, 105).fill(NAVY);
    doc.fillColor("white").fontSize(20).font("Helvetica-Bold")
      .text(orgNom, 40, 20, { width: 400 });
    doc.fillColor(GOLD).fontSize(9).font("Helvetica")
      .text("Centre de Formation Agréé", 40, 46);
    if (orgAdresse) {
      doc.fillColor("white").fontSize(8).text(orgAdresse, 40, 62, { width: 400 });
    }
    if (orgContact) {
      doc.fillColor("white").fontSize(8).text(orgContact, 40, 76, { width: 400 });
    }

    // Titre document
    doc.fillColor("white").fontSize(16).font("Helvetica-Bold")
      .text("ANNUAIRE", 380, 22, { width: 175, align: "right" });
    doc.fillColor(GOLD).fontSize(10).font("Helvetica")
      .text("PARTENAIRES", 380, 44, { width: 175, align: "right" });
    doc.fillColor("white").fontSize(8)
      .text(`${partenaires.length} contact${partenaires.length > 1 ? "s" : ""}`, 380, 62, { width: 175, align: "right" });

    // ── Intro ────────────────────────────────────────────────────────────────
    let y = 120;
    doc.rect(40, y, 515, 40).fill("#f0f4ff");
    doc.fillColor(NAVY).fontSize(9).font("Helvetica")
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
      const catColor = CATEGORIE_COLORS[cat] ?? GRAY;

      // Vérifier s'il reste assez de place pour le titre + au moins 1 card
      if (y > 680) {
        doc.addPage();
        y = 40;
      }

      // Titre catégorie
      doc.rect(40, y, 515, 24).fill(catColor);
      doc.fillColor("white").fontSize(11).font("Helvetica-Bold")
        .text(`${catLabel}  (${items.length})`, 50, y + 6, { width: 495 });
      y += 32;

      for (const p of items) {
        // Estimer la hauteur de la card
        let cardH = 60;
        if (p.adresse || p.ville) cardH += 14;
        if (p.horaires) cardH += 14;
        if (p.tarifs) cardH += 14;
        if (p.notes) cardH += 14;

        if (y + cardH > 760) {
          doc.addPage();
          y = 40;
        }

        // Card partenaire
        const cardTop = y;
        doc.rect(40, y, 515, cardH).fill("#fafafa").stroke("#e5e7eb");

        // Bande latérale couleur
        doc.rect(40, y, 4, cardH).fill(catColor);

        y += 8;

        // Nom + recommandé
        doc.fillColor(NAVY).fontSize(11).font("Helvetica-Bold")
          .text(p.nom, 54, y, { width: 350 });
        if (p.recommande) {
          doc.fillColor(GOLD).fontSize(8).font("Helvetica-Bold")
            .text("★ RECOMMANDÉ", 420, y + 2, { width: 130, align: "right" });
        }
        y += 16;

        // Contact + spécialité
        const infoParts: string[] = [];
        if (p.contact) infoParts.push(`Contact : ${p.contact}`);
        if (p.specialite) infoParts.push(p.specialite);
        if (infoParts.length) {
          doc.fillColor(GRAY).fontSize(8).font("Helvetica")
            .text(infoParts.join("  |  "), 54, y, { width: 495 });
          y += 14;
        }

        // Téléphone + Email
        const contactParts: string[] = [];
        if (p.telephone) contactParts.push(`Tél : ${p.telephone}`);
        if (p.email) contactParts.push(`Email : ${p.email}`);
        if (contactParts.length) {
          doc.fillColor("#111827").fontSize(9).font("Helvetica")
            .text(contactParts.join("     "), 54, y, { width: 495 });
          y += 14;
        }

        // Adresse
        if (p.adresse || p.ville) {
          const addr = [p.adresse, p.codePostal, p.ville].filter(Boolean).join(", ");
          doc.fillColor(GRAY).fontSize(8).font("Helvetica")
            .text(`Adresse : ${addr}`, 54, y, { width: 495 });
          y += 14;
        }

        // Site web
        if (p.siteWeb) {
          doc.fillColor("#2563eb").fontSize(8).font("Helvetica")
            .text(`Web : ${p.siteWeb}`, 54, y, { width: 495 });
          y += 14;
        }

        // Horaires
        if (p.horaires) {
          doc.fillColor(GRAY).fontSize(8).font("Helvetica")
            .text(`Horaires : ${p.horaires}`, 54, y, { width: 495 });
          y += 14;
        }

        // Tarifs
        if (p.tarifs) {
          doc.fillColor(GRAY).fontSize(8).font("Helvetica")
            .text(`Tarifs : ${p.tarifs}`, 54, y, { width: 495 });
          y += 14;
        }

        // Notes
        if (p.notes) {
          doc.fillColor(GRAY).fontSize(8).font("Helvetica-Oblique")
            .text(p.notes, 54, y, { width: 495 });
          y += 14;
        }

        y = cardTop + cardH + 8;
      }

      y += 8; // Espace entre catégories
    }

    // ── Pied de page ─────────────────────────────────────────────────────────
    const footerY = 802;
    doc.rect(0, footerY, 595, 40).fill(NAVY);
    doc.fillColor("white").fontSize(7).font("Helvetica")
      .text(
        `${orgNom}  —  Annuaire partenaires généré le ${new Date().toLocaleDateString("fr-FR")}  —  Document confidentiel`,
        40, footerY + 12, { align: "center", width: 515 }
      );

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
  organisme?: { nom?: string; adresse?: string; telephone?: string; email?: string } | null;
}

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

function formatDateFrPdf(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export async function generatePlanningTheoriquePdf(data: PlanningTheoriquePdfData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 30 });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const pageW = 842;
    const margin = 30;
    const contentW = pageW - margin * 2;

    // ── En-tête ──────────────────────────────────────────────────────────────
    doc.rect(0, 0, pageW, 80).fill(NAVY);
    doc.fillColor("white").fontSize(18).font("Helvetica-Bold")
      .text(data.titre.toUpperCase(), margin, 15, { width: contentW, align: "center" });

    const formuleLabel = data.formule === "jour" ? "JOUR" : data.formule === "soir" ? "SOIR" : "WEEKEND";
    const formuleColor = FORMULE_COLORS[data.formule] ?? FORMULE_COLORS.jour;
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
        const nextDay = new Date(nextDate).getDay();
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

      // Check if we need a new page
      const tableHeight = 25 + week.length * 22;
      if (y + tableHeight + 30 > 560) {
        doc.addPage({ size: "A4", layout: "landscape", margin: 30 });
        y = 30;
      }

      // Semaine header
      const bgColor = FORMATION_BG[mainType] ?? FORMATION_BG.taxi_vtc;
      doc.rect(margin, y, contentW, 22).fill(bgColor);
      doc.fillColor(NAVY).fontSize(10).font("Helvetica-Bold")
        .text(`${mainLabel} — Semaine ${wi + 1} (${formatDateFrPdf(week[0])} au ${formatDateFrPdf(week[week.length - 1])})`, margin + 8, y + 5);
      y += 22;

      // Table header
      const colWidths = hasSecondaire
        ? [80, 80, 200, 120, 200, 100]
        : [80, 100, 350, 150];
      doc.rect(margin, y, contentW, 20).fill("#f3f4f6");
      doc.fillColor(NAVY).fontSize(8).font("Helvetica-Bold");
      let x = margin + 5;
      const headers = hasSecondaire
        ? ["Jour", "Date", "Module", "Formateur", "Module (2)", "Formateur (2)"]
        : ["Jour", "Date", "Module", "Formateur"];
      headers.forEach((h, i) => {
        doc.text(h, x, y + 5, { width: colWidths[i] });
        x += colWidths[i];
      });
      y += 20;

      // Rows
      week.forEach((date, ri) => {
        const principal = weekCreneaux.find(c => c.date === date && c.colonne === "principale");
        const secondaire = weekCreneaux.find(c => c.date === date && c.colonne === "secondaire");
        const d = new Date(date);
        const jourName = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"][d.getDay()];

        if (ri % 2 === 0) doc.rect(margin, y, contentW, 20).fill("#fafafa");
        else doc.rect(margin, y, contentW, 20).fill("white");

        doc.fillColor("#374151").fontSize(8).font("Helvetica-Oblique");
        x = margin + 5;
        doc.text(jourName, x, y + 5, { width: colWidths[0] });
        x += colWidths[0];
        doc.font("Helvetica").text(formatDateFrPdf(date), x, y + 5, { width: colWidths[1] });
        x += colWidths[1];

        if (principal) {
          const modBg = FORMATION_BG[principal.formationType] ?? "#dbeafe";
          doc.rect(x, y + 2, colWidths[2] - 10, 16).fillAndStroke(modBg, modBg);
          doc.fillColor(NAVY).fontSize(8).font("Helvetica-Bold")
            .text(principal.module, x + 4, y + 5, { width: colWidths[2] - 15 });
          x += colWidths[2];
          doc.fillColor("#374151").font("Helvetica")
            .text(principal.formateur, x, y + 5, { width: colWidths[3] });
          x += colWidths[3];
        } else {
          doc.fillColor("#d1d5db").text("—", x, y + 5);
          x += colWidths[2] + colWidths[3];
        }

        if (hasSecondaire) {
          if (secondaire) {
            const modBg = FORMATION_BG[secondaire.formationType] ?? "#cffafe";
            doc.rect(x, y + 2, colWidths[4] - 10, 16).fillAndStroke(modBg, modBg);
            doc.fillColor(NAVY).fontSize(8).font("Helvetica-Bold")
              .text(secondaire.module, x + 4, y + 5, { width: colWidths[4] - 15 });
            x += colWidths[4];
            doc.fillColor("#374151").font("Helvetica")
              .text(secondaire.formateur, x, y + 5, { width: colWidths[5] });
          } else {
            doc.fillColor("#d1d5db").text("—", x, y + 5);
          }
        }

        y += 20;
      });

      y += 10;
    });

    // ── Pied de page ─────────────────────────────────────────────────────────
    doc.rect(0, 560, pageW, 35).fill(NAVY);
    doc.fillColor("white").fontSize(7).font("Helvetica")
      .text("Document généré automatiquement — CRM Institut Taxi", margin, 568, { width: contentW, align: "center" });
    if (data.organisme?.telephone || data.organisme?.email) {
      doc.text(
        `${data.organisme.telephone ?? ""} | ${data.organisme.email ?? ""}`,
        margin, 578, { width: contentW, align: "center" }
      );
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
  organisme?: { nom?: string; adresse?: string; telephone?: string; email?: string } | null;
}

export async function generatePlanningPratiquePdf(data: PlanningPratiquePdfData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 25 });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const pageW = 842;
    const margin = 25;
    const contentW = pageW - margin * 2;

    // ── En-tête ──────────────────────────────────────────────────────────────
    doc.rect(0, 0, pageW, 85).fill(NAVY);

    doc.fillColor("white").fontSize(16).font("Helvetica-Bold")
      .text(data.titre.toUpperCase(), margin, 12, { width: contentW, align: "center" });

    // Dates des samedis
    const datesLabel = data.dates.map(d => {
      const dt = new Date(d);
      return dt.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    }).join(" / ");
    doc.fillColor(GOLD).fontSize(10).font("Helvetica-Bold")
      .text(datesLabel, margin, 35, { width: contentW, align: "center" });

    // Infos lieu et formateur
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
    const fixedW = 60 + 120 + 100 + 80; // intitulé + nom + prénom + horaires = 360
    const sigColW = Math.min(90, (contentW - fixedW) / Math.max(sigCols, 1));
    const colWidths = [60, 120, 100, 80, ...data.dates.map(() => sigColW)];

    doc.rect(margin, y, contentW, 28).fill(GOLD);
    doc.fillColor(NAVY).fontSize(8).font("Helvetica-Bold");
    let x = margin + 4;
    const headers = ["INTITULÉ", "NOM", "PRÉNOM", "HORAIRES"];
    data.dates.forEach(d => {
      headers.push(`SIGNATURE\n${formatDateFrPdf(d)}`);
    });
    headers.forEach((h, i) => {
      doc.text(h, x, y + 4, { width: colWidths[i], align: "center" });
      x += colWidths[i];
    });
    y += 28;

    // ── Rows ─────────────────────────────────────────────────────────────────
    data.creneaux.forEach((c, ri) => {
      if (y + 22 > 560) {
        doc.addPage({ size: "A4", layout: "landscape", margin: 25 });
        y = 30;
        // Repeat header
        doc.rect(margin, y, contentW, 28).fill(GOLD);
        doc.fillColor(NAVY).fontSize(8).font("Helvetica-Bold");
        x = margin + 4;
        headers.forEach((h, i) => {
          doc.text(h, x, y + 4, { width: colWidths[i], align: "center" });
          x += colWidths[i];
        });
        y += 28;
      }

      const rowBg = ri % 2 === 0 ? "#ffffff" : "#f9fafb";
      doc.rect(margin, y, contentW, 20).fill(rowBg);

      // Border bottom
      doc.moveTo(margin, y + 20).lineTo(margin + contentW, y + 20).strokeColor("#e5e7eb").lineWidth(0.5).stroke();

      x = margin + 4;
      doc.fontSize(8).font("Helvetica");

      // Intitulé avec couleur
      const intBg = c.intitule === "vtc" ? "#cffafe" : c.intitule === "taxi" ? "#fef9c3" : "#dbeafe";
      const intColor = c.intitule === "vtc" ? "#0e7490" : c.intitule === "taxi" ? "#92400e" : "#1e40af";
      doc.rect(x, y + 3, colWidths[0] - 8, 14).fillAndStroke(intBg, intBg);
      doc.fillColor(intColor).font("Helvetica-Bold")
        .text(c.intitule?.toUpperCase() ?? "", x + 2, y + 5, { width: colWidths[0] - 10, align: "center" });
      x += colWidths[0];

      // Nom
      doc.fillColor("#111827").font("Helvetica-Bold")
        .text(c.stagiaireNom ?? "—", x, y + 5, { width: colWidths[1] });
      x += colWidths[1];

      // Prénom
      doc.fillColor("#374151").font("Helvetica")
        .text(c.stagiairePrenom ?? "—", x, y + 5, { width: colWidths[2] });
      x += colWidths[2];

      // Horaires
      doc.fillColor("#6b7280").font("Helvetica")
        .text(`${c.heureDebut} à ${c.heureFin}`, x, y + 5, { width: colWidths[3], align: "center" });
      x += colWidths[3];

      // Signature boxes
      data.dates.forEach((_, si) => {
        doc.rect(x + 4, y + 3, colWidths[4 + si] - 8, 14)
          .strokeColor("#d1d5db").lineWidth(0.5).stroke();
        x += colWidths[4 + si];
      });

      y += 20;
    });

    // ── Pied de page ─────────────────────────────────────────────────────────
    const footerY = Math.max(y + 15, 560);
    doc.rect(0, footerY, pageW, 35).fill(NAVY);
    doc.fillColor("white").fontSize(7).font("Helvetica")
      .text("Document généré automatiquement — CRM Institut Taxi", margin, footerY + 8, { width: contentW, align: "center" });
    if (data.organisme?.telephone || data.organisme?.email) {
      doc.text(
        `${data.organisme.telephone ?? ""} | ${data.organisme.email ?? ""}`,
        margin, footerY + 18, { width: contentW, align: "center" }
      );
    }

    doc.end();
  });
}
