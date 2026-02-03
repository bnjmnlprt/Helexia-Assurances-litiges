import { Litigation } from '../types';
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

// CHANGED: Targeting 'Litiges' collection strictly as requested
const litigationsCollection = collection(db, 'Litiges');

export const getLitigations = async (): Promise<Litigation[]> => {
  try {
    console.log("Attempting to fetch litigations from Firebase collection 'Litiges'...");
    const q = query(litigationsCollection);
    const snapshot = await getDocs(q);
    console.log(`Successfully fetched ${snapshot.size} documents from 'Litiges'.`);

    const list = snapshot.docs.map(doc => {
      const data = doc.data();
      
      const parseNumber = (val: any): number => {
        if (typeof val === 'number') return val;
        if (typeof val === 'string' && val.trim() !== '') {
           let clean = val.replace(/\s/g, '').replace(',', '.').replace(/[^\d.-]/g, '');
           const parsed = parseFloat(clean);
           return isNaN(parsed) ? 0 : parsed;
        }
        return 0;
      };

      const parseDate = (val: any): string => {
          if (!val) return '';
          if (val instanceof Timestamp) {
              return val.toDate().toISOString().split('T')[0];
          }
          if (typeof val === 'string') return val;
          return '';
      };

      return {
        id: doc.id,
        projet: data.projet || 'Projet Inconnu',
        contrat: data.contrat || '',
        spv: data.spv || '',
        adresse: data.adresse || '',
        dateCause: parseDate(data.dateCause),
        responsable: data.responsable || '',
        description: data.description || '',
        statut: data.statut || 'Ouvert',
        position: data.position || 'Demande',
        montantEnJeu: parseNumber(data.montantEnJeu),
        remboursement: parseNumber(data.remboursement),
        conseil: data.conseil || '',
        noDossierConseil: data.noDossierConseil || '',
        actionProchaine: data.actionProchaine || '',
        dateProchaineEtape: parseDate(data.dateProchaineEtape),
        dateDernierSuivi: parseDate(data.dateDernierSuivi),
        prochainSuivi: parseDate(data.prochainSuivi),
        lienSharepoint: data.lienSharepoint || '',
      } as Litigation;
    });

    return list;
  } catch (error) {
    console.error("Error fetching litigations from 'Litiges':", error);
    return [];
  }
};

export const addLitigation = async (litigation: Omit<Litigation, 'id'>): Promise<Litigation> => {
  const docRef = await addDoc(litigationsCollection, litigation);
  console.log("Document written to 'Litiges' with ID: ", docRef.id);
  return { id: docRef.id, ...litigation };
};

export const updateLitigation = async (litigation: Litigation): Promise<Litigation> => {
  if (!litigation.id) throw new Error("Cannot update without ID");
  const docRef = doc(db, 'Litiges', litigation.id);
  const { id, ...data } = litigation;
  await updateDoc(docRef, data);
  console.log("Document updated in 'Litiges': ", id);
  return litigation;
};

export const deleteLitigation = async (id: string): Promise<void> => {
  const docRef = doc(db, 'Litiges', id);
  await deleteDoc(docRef);
  console.log("Document deleted from 'Litiges': ", id);
};