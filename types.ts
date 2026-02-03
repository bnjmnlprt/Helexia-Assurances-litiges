
export type ClaimStatus = 'EN COURS' | 'STANDBY' | 'CLOS';

export interface Claim {
  id: string;
  projet: string;
  spv: string;
  adresse: string;
  dateSinistre: string; // ISO string YYYY-MM-DD
  categorie: string;
  sinistre: string;
  contrat: string;
  montantDevis: number | null;
  montantFranchise: number | null;
  remboursement: number | null;
  expert: string;
  dateExpertise: string | null; // ISO string YYYY-MM-DD
  refExpert: string;
  refAssureur: string;
  statut: ClaimStatus;
  suivi: string;
  dateDernierSuivi: string | null; // ISO string YYYY-MM-DD
  prochainSuivi: string | null; // ISO string YYYY-MM-DD
  sharepointLink: string | null;
}

export type LitigationStatus = 'Ouvert' | 'Fermé';
export type LitigationPosition = 'Demande' | 'Défense';

export interface Litigation {
  id: string;
  projet: string; // "Titre du litige"
  contrat: string;
  spv: string;
  adresse: string;
  dateCause: string;
  responsable: string;
  description: string;
  statut: LitigationStatus;
  position: LitigationPosition;
  montantEnJeu: number;
  remboursement: number;
  conseil: string;
  noDossierConseil: string;
  actionProchaine: string;
  dateProchaineEtape: string;
  dateDernierSuivi: string;
  prochainSuivi: string;
  lienSharepoint: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export type View = 'sinistres' | 'litiges' | 'chat' | 'scanner';
