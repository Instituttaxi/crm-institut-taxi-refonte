ALTER TABLE `documents`
  ADD COLUMN `inscriptionSessionId` int NULL;
ALTER TABLE `factures`
  ADD COLUMN `inscriptionSessionId` int NULL;
ALTER TABLE `paiements_stagiaires`
  ADD COLUMN `inscriptionSessionId` int NULL;
ALTER TABLE `creneaux_pratiques`
  ADD COLUMN `inscriptionSessionId` int NULL;
ALTER TABLE `sous_fiches_stagiaires`
  ADD COLUMN `inscriptionSessionId` int NULL;

