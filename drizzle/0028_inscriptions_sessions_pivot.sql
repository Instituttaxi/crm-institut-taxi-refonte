ALTER TABLE `inscriptions_sessions`
  ADD `typeCandidat` enum('FORMATION','PASSERELLE','REPASSAGE') NOT NULL DEFAULT 'FORMATION',
  ADD `formation` enum('TAXI','PASSERELLE_TAXI','VTC','PASSERELLE_VTC','FCO_TAXI','FCO_VTC','MOBILITE') NOT NULL DEFAULT 'TAXI',
  ADD `zoneTaxi` varchar(10),
  ADD `formuleInscription` enum('JOUR','SOIR','WEEKEND') NOT NULL DEFAULT 'JOUR',
  ADD `financement` varchar(64),
  ADD `statutInscription` enum('EN_ATTENTE','CONFIRMEE','TERMINEE','ANNULEE') NOT NULL DEFAULT 'EN_ATTENTE',
  ADD `dateInscription` timestamp NOT NULL DEFAULT (now());

