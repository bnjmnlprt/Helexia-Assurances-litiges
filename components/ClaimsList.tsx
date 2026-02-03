import React, { useState, useMemo } from 'react';
import { Search, Filter } from 'lucide-react';
import { Claim } from '../types';

interface ClaimsListProps {
  claims: Claim[];
  onViewClaim: (claim: Claim) => void;
  onCreateClaim: () => void;
}

const ClaimsList: React.FC<ClaimsListProps> = ({ claims, onViewClaim, onCreateClaim }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  
  const claimStatuses = ['All', 'EN COURS', 'STANDBY', 'CLOS'];

  const filteredClaims = useMemo(() => {
    return claims.filter(claim => {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = 
        claim.projet.toLowerCase().includes(searchLower) || 
        claim.spv.toLowerCase().includes(searchLower) ||
        claim.sinistre.toLowerCase().includes(searchLower);
      
      const matchesStatus = statusFilter === 'All' || claim.statut === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, statusFilter, claims]);

  // Helper to format YYYY-MM-DD to DD/MM/YYYY
  const formatDate = (dateStr: string | null) => {
      if (!dateStr) return '';
      try {
          const [year, month, day] = dateStr.split('-');
          if (!year || !month || !day) return dateStr;
          return `${day}/${month}/${year}`;
      } catch (e) {
          return dateStr;
      }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h2 className="text-2xl font-bold text-[#003F5E]">Sinistres</h2>
            <p className="text-slate-500 text-sm mt-1">Gérer et suivre les dossiers</p>
        </div>
        <button 
            onClick={onCreateClaim}
            className="bg-[#00A099] hover:bg-[#008c86] text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors shadow-sm"
        >
          Nouveau Dossier
        </button>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
                type="text"
                placeholder="Rechercher par Projet, SPV ou Nature..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#00A099] focus:border-[#00A099] transition-all"
            />
        </div>
        
        <div className="flex gap-4">
            <div className="relative min-w-[160px]">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full pl-10 pr-8 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#00A099] focus:border-[#00A099] appearance-none cursor-pointer"
                >
                    {claimStatuses.map(status => (
                        <option key={status} value={status}>{status}</option>
                    ))}
                </select>
            </div>
        </div>
      </div>

      {/* Claims Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[1000px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">PROJET</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">SPV</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">CATÉGORIE</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">DATE SINISTRE</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">DERNIER SUIVI</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">PROCHAIN SUIVI</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">STATUT</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">MONTANT DEVIS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClaims.length > 0 ? (
                  filteredClaims.map((claim) => (
                    <tr 
                        key={claim.id} 
                        className="hover:bg-slate-50 transition-colors group cursor-pointer"
                        onClick={() => onViewClaim(claim)}
                    >
                      {/* PROJET */}
                      <td className="px-6 py-4 text-sm font-semibold text-[#003F5E]">
                        {claim.projet}
                      </td>
                      
                      {/* SPV */}
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {claim.spv}
                      </td>

                       {/* CATEGORIE */}
                       <td className="px-6 py-4 text-sm text-slate-600">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">
                            {claim.categorie || 'N/A'}
                        </span>
                      </td>

                      {/* DATE SINISTRE */}
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {formatDate(claim.dateSinistre)}
                      </td>

                      {/* DERNIER SUIVI */}
                      <td className="px-6 py-4 text-sm text-slate-600">
                         {formatDate(claim.dateDernierSuivi) || '-'}
                      </td>

                      {/* PROCHAIN SUIVI */}
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {formatDate(claim.prochainSuivi) || '-'}
                      </td>
                      
                      {/* STATUT */}
                      <td className="px-6 py-4 text-sm text-center">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide
                          ${claim.statut === 'CLOS' ? 'bg-emerald-100 text-emerald-700' : 
                            claim.statut === 'STANDBY' ? 'bg-amber-100 text-amber-700' : 
                            'bg-orange-100 text-orange-700'}`}>
                          {claim.statut}
                        </span>
                      </td>

                      {/* MONTANT DEVIS */}
                      <td className="px-6 py-4 text-sm font-bold text-slate-900 text-right">
                        {claim.montantDevis ? `${claim.montantDevis.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €` : '-'}
                      </td>
                    </tr>
                  ))
              ) : (
                  <tr>
                      <td colSpan={8} className="p-12 text-center text-slate-400">
                          <div className="flex flex-col items-center gap-2">
                            <Search size={32} className="opacity-20" />
                            <p>Aucun sinistre trouvé.</p>
                          </div>
                      </td>
                  </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="text-center text-xs text-slate-400">
        Affichage de {filteredClaims.length} sur {claims.length} dossiers
      </div>
    </div>
  );
};

export default ClaimsList;