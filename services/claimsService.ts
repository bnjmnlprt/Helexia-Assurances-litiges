import { Claim } from '../types';
import { db } from '../firebase';
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc,
  query,
  Timestamp
} from 'firebase/firestore';

// CHANGED: Targeting 'sinistres' collection strictly as requested
const claimsCollection = collection(db, 'sinistres');

export const getClaims = async (): Promise<Claim[]> => {
  try {
    console.log("Attempting to fetch claims from Firebase collection 'sinistres'...");
    
    // Fetch all documents from the 'sinistres' collection
    const q = query(claimsCollection);
    const claimsSnapshot = await getDocs(q);
    
    console.log(`Successfully fetched ${claimsSnapshot.size} documents from 'sinistres'.`);

    const claimsList = claimsSnapshot.docs.map(doc => {
      const data = doc.data();
      
      // Helper: Safely parse numbers (handles "1 200,00", spaces, etc.)
      const parseNumber = (val: any): number | null => {
        if (typeof val === 'number') return val;
        if (typeof val === 'string' && val.trim() !== '') {
          let clean = val.replace(/\s/g, '').replace(',', '.').replace(/[^\d.-]/g, '');
          const parsed = parseFloat(clean);
          return isNaN(parsed) ? null : parsed;
        }
        return null;
      };

      // Helper: Safely parse dates (handles Strings AND Firestore Timestamps)
      const parseDate = (val: any): string | null => {
          if (!val) return null;
          if (val instanceof Timestamp) {
              return val.toDate().toISOString().split('T')[0];
          }
          if (typeof val === 'string') return val;
          return null;
      };

      // Safely map fields
      return {
        id: doc.id,
        projet: data.projet || 'Projet Inconnu',
        spv: data.spv || '',
        adresse: data.adresse || '',
        dateSinistre: parseDate(data.dateSinistre) || '',
        categorie: data.categorie || 'Autre',
        sinistre: data.sinistre || '',
        contrat: data.contrat || '',
        montantDevis: parseNumber(data.montantDevis),
        montantFranchise: parseNumber(data.montantFranchise),
        remboursement: parseNumber(data.remboursement),
        expert: data.expert || '',
        dateExpertise: parseDate(data.dateExpertise),
        refExpert: data.refExpert || '',
        refAssureur: data.refAssureur || '',
        statut: data.statut || 'EN COURS',
        suivi: data.suivi || '',
        dateDernierSuivi: parseDate(data.dateDernierSuivi),
        prochainSuivi: parseDate(data.prochainSuivi),
        sharepointLink: data.sharepointLink || null,
      } as Claim;
    });

    // Sort by date (newest first)
    return claimsList.sort((a, b) => {
      const dateA = a.dateSinistre || '';
      const dateB = b.dateSinistre || '';
      return dateB.localeCompare(dateA);
    });

  } catch (error) {
    console.error("CRITICAL ERROR fetching from 'sinistres':", error);
    return [];
  }
};

export const addClaim = async (claimData: Omit<Claim, 'id'>): Promise<Claim> => {
    // Add a new document to 'sinistres'. Firestore auto-generates the ID.
    const docRef = await addDoc(claimsCollection, claimData);
    console.log("Document written to 'sinistres' with ID: ", docRef.id);
    return { id: docRef.id, ...claimData };
};

export const updateClaim = async (updatedClaim: Claim): Promise<Claim> => {
    if (!updatedClaim.id) throw new Error("Cannot update claim without ID");
    
    // Update existing document in 'sinistres'
    const claimDoc = doc(db, 'sinistres', updatedClaim.id);
    const { id, ...claimData } = updatedClaim;
    
    await updateDoc(claimDoc, claimData);
    console.log("Document updated in 'sinistres': ", id);
    return updatedClaim;
};

export const deleteClaim = async (claimId: string): Promise<void> => {
    const claimDoc = doc(db, 'sinistres', claimId);
    await deleteDoc(claimDoc);
    console.log("Document deleted from 'sinistres': ", claimId);
};