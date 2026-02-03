import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import LitigationDashboard from './components/LitigationDashboard';
import LitigationModal from './components/LitigationModal';
import AIChat from './components/AIChat';
import DocumentScanner from './components/DocumentScanner';
import ClaimModal from './components/ClaimModal';
import { View, Claim, Litigation } from './types';
import { getClaims, addClaim, updateClaim, deleteClaim } from './services/claimsService';
import { getLitigations, addLitigation, updateLitigation } from './services/litigationService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('sinistres');
  const [claims, setClaims] = useState<Claim[]>([]);
  const [litigations, setLitigations] = useState<Litigation[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Claim Modal State
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [isNewClaim, setIsNewClaim] = useState(false);

  // Litigation Modal State
  const [isLitigationModalOpen, setIsLitigationModalOpen] = useState(false);
  const [selectedLitigation, setSelectedLitigation] = useState<Litigation | null>(null);
  const [isNewLitigation, setIsNewLitigation] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch claims first
      let claimsData = await getClaims();
      
      // --- AUTOMATIC MIGRATION LOGIC ---
      // Check for Blois claims and migrate them immediately if found
      const bloisTargets = claimsData.filter(c => 
        c.projet.includes("Auchan Blois - 002963 - Claim") || 
        c.projet.includes("002963_ARFR_BLOIS-VINEUIL")
      );

      if (bloisTargets.length > 0) {
        console.log("Auto-migrating Blois claims found in Sinistres...");
        
        for (const claim of bloisTargets) {
             const lit: Litigation = {
                id: 'new',
                projet: claim.projet,
                contrat: claim.contrat || 'Contrat Inconnu',
                spv: claim.spv,
                adresse: claim.adresse,
                dateCause: claim.dateSinistre || new Date().toISOString().split('T')[0],
                responsable: 'Juridique',
                description: `[MIGRATION AUTO] Transféré depuis Sinistres. Nature: ${claim.sinistre}. Catégorie: ${claim.categorie}`,
                statut: claim.statut === 'CLOS' ? 'Fermé' : 'Ouvert',
                position: 'Demande',
                montantEnJeu: claim.montantDevis || 0,
                remboursement: claim.remboursement || 0,
                conseil: '',
                noDossierConseil: '',
                actionProchaine: claim.suivi || 'À qualifier',
                dateProchaineEtape: '',
                dateDernierSuivi: claim.dateDernierSuivi || '',
                prochainSuivi: claim.prochainSuivi || '',
                lienSharepoint: claim.sharepointLink || ''
            };
            
            // Add to Litigations
            await addLitigation(lit);
            // Delete from Claims
            if (claim.id) await deleteClaim(claim.id);
        }
        
        // Refresh claims data after migration to ensure UI is clean
        claimsData = await getClaims();
      }
      // ---------------------------------

      const litigationsData = await getLitigations();
      
      setClaims(claimsData);
      setLitigations(litigationsData);
    } catch (e) {
      console.error("Failed to load initial data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Claim Handlers ---
  const handleCreateClaim = () => {
    const newClaim: Claim = {
        id: 'new',
        projet: "Nouveau Dossier", 
        spv: "", 
        adresse: "", 
        dateSinistre: new Date().toISOString().split('T')[0],
        categorie: "Choc VTM", 
        sinistre: "", 
        contrat: "MPV", 
        montantDevis: null, 
        montantFranchise: null,
        remboursement: null, 
        expert: "", 
        dateExpertise: null, 
        refExpert: "", 
        refAssureur: "",
        statut: "EN COURS", 
        suivi: "", 
        dateDernierSuivi: null, 
        prochainSuivi: null, 
        sharepointLink: null,
    };
    setSelectedClaim(newClaim);
    setIsNewClaim(true);
    setIsClaimModalOpen(true);
  };

  const handleViewClaim = (claim: Claim) => {
    setSelectedClaim(claim);
    setIsNewClaim(false);
    setIsClaimModalOpen(true);
  };

  const handleSaveClaim = async (claimToSave: Claim) => {
    if (isNewClaim) {
        const { id, ...data } = claimToSave;
        const savedClaim = await addClaim(data);
        setClaims(prev => [savedClaim, ...prev]);
    } else {
        await updateClaim(claimToSave);
        setClaims(prev => prev.map(c => c.id === claimToSave.id ? claimToSave : c));
    }
    setIsClaimModalOpen(false);
  };

  // --- Litigation Handlers ---
  const handleCreateLitigation = () => {
     const newLit: Litigation = {
        id: 'new',
        projet: '',
        contrat: '',
        spv: '',
        adresse: '',
        dateCause: new Date().toISOString().split('T')[0],
        responsable: '',
        description: '',
        statut: 'Ouvert',
        position: 'Demande',
        montantEnJeu: 0,
        remboursement: 0,
        conseil: '',
        noDossierConseil: '',
        actionProchaine: '',
        dateProchaineEtape: '',
        dateDernierSuivi: '',
        prochainSuivi: '',
        lienSharepoint: ''
     };
     setSelectedLitigation(newLit);
     setIsNewLitigation(true);
     setIsLitigationModalOpen(true);
  };

  const handleViewLitigation = (lit: Litigation) => {
      setSelectedLitigation(lit);
      setIsNewLitigation(false);
      setIsLitigationModalOpen(true);
  };

  const handleSaveLitigation = async (lit: Litigation) => {
     if (isNewLitigation) {
        const { id, ...data } = lit;
        const saved = await addLitigation(data);
        setLitigations(prev => [saved, ...prev]);
     } else {
        await updateLitigation(lit);
        setLitigations(prev => prev.map(l => l.id === lit.id ? lit : l));
     }
     setIsLitigationModalOpen(false);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex h-full items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    switch (currentView) {
      case 'sinistres':
        return <Dashboard 
            onNavigate={setCurrentView} 
            claims={claims} 
            onCreateClaim={handleCreateClaim} 
            onViewClaim={handleViewClaim}
        />;
      case 'litiges':
        return <LitigationDashboard 
            litigations={litigations}
            onCreateLitigation={handleCreateLitigation}
            onViewLitigation={handleViewLitigation}
        />;
      case 'chat':
        // CHANGED: Passing real data to AI Chat
        return <AIChat claims={claims} litigations={litigations} />;
      case 'scanner':
        return <DocumentScanner />;
      default:
        return <Dashboard 
            onNavigate={setCurrentView} 
            claims={claims} 
            onCreateClaim={handleCreateClaim} 
            onViewClaim={handleViewClaim}
        />;
    }
  };

  return (
    <Layout currentView={currentView} setCurrentView={setCurrentView}>
      {renderContent()}
      
      {/* Modals */}
      <ClaimModal 
        isOpen={isClaimModalOpen}
        claim={selectedClaim}
        onClose={() => setIsClaimModalOpen(false)}
        onSave={handleSaveClaim}
        isNew={isNewClaim}
      />
      
      <LitigationModal
        isOpen={isLitigationModalOpen}
        litigation={selectedLitigation}
        onClose={() => setIsLitigationModalOpen(false)}
        onSave={handleSaveLitigation}
        isNew={isNewLitigation}
      />
    </Layout>
  );
};

export default App;