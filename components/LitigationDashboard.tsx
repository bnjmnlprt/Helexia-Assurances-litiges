import React, { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { Litigation } from '../types';

interface LitigationDashboardProps {
  litigations: Litigation[];
  onCreateLitigation: () => void;
  onViewLitigation: (litigation: Litigation) => void;
}

const LitigationDashboard: React.FC<LitigationDashboardProps> = ({ litigations, onCreateLitigation, onViewLitigation }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // KPIs
  const totalLitiges = litigations.length;
  const totalEnJeu = litigations.reduce((acc, l) => acc + (l.montantEnJeu || 0), 0);
  const closedCount = litigations.filter(l => l.statut === 'Fermé').length;
  const resolutionRate = totalLitiges > 0 ? Math.round((closedCount / totalLitiges) * 100) : 0;

  // Filter
  const filteredLitigations = litigations.filter(l => 
    l.projet.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.contrat.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Helper date formatter
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    try {
        const [year, month, day] = dateStr.split('-');
        return `${day}/${month}/${year}`;
    } catch { return dateStr; }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12 font-sans">
      
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Tableau de bord Litiges</h2>
            <p className="text-sm text-slate-500">Suivi et gestion des contentieux</p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto items-center">
            <button 
                onClick={onCreateLitigation}
                className="bg-[#4f46e5] hover:bg-[#4338ca] text-white px-5 py-2.5 rounded-md text-sm font-semibold transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap order-2 md:order-1"
            >
              <Plus size={18} />
              Déclarer un nouveau litige
            </button>
            <div className="relative w-full md:w-80 order-1 md:order-2">
                <input 
                    type="text" 
                    placeholder="Rechercher..." 
                    className="w-full pl-10 pr-4 py-2.5 rounded-md border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition-shadow"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
            </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <p className="text-sm text-slate-500 mb-2">Total des litiges</p>
            <p className="text-3xl font-medium text-slate-900">{totalLitiges}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <p className="text-sm text-slate-500 mb-2">Montant total en jeu</p>
            <p className="text-3xl font-medium text-slate-900">{totalEnJeu.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <p className="text-sm text-slate-500 mb-2">Taux de résolution</p>
            <p className="text-3xl font-medium text-slate-900">{resolutionRate}%</p>
        </div>
      </div>

      {/* Litiges Ouverts Table */}
      <div>
        <h3 className="text-lg font-medium text-slate-800 mb-4">Litiges Ouverts</h3>
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
             <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">CONTRAT CONCERNÉ</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">TITRE DU LITIGE (PROJET)</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">STATUT</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">POSITION</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">MONTANT EN JEU</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">PROCHAINE ACTION</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">ÉCHÉANCE</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {filteredLitigations.map(lit => (
                        <tr key={lit.id} className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => onViewLitigation(lit)}>
                            <td className="px-6 py-4 text-sm font-medium text-slate-900">
                                {lit.contrat}
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600">
                                {lit.projet}
                            </td>
                            <td className="px-6 py-4 text-center">
                                <span className="inline-flex items-center px-3 py-1 rounded-md text-xs font-medium bg-[#fef3c7] text-[#b45309]">
                                    {lit.statut}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-center">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#dbeafe] text-[#1e40af]">
                                    {lit.position}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                                {lit.montantEnJeu.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600">
                                {lit.actionProchaine}
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600 text-right">
                                {formatDate(lit.dateProchaineEtape)}
                            </td>
                        </tr>
                    ))}
                    {filteredLitigations.length === 0 && (
                        <tr>
                            <td colSpan={7} className="p-8 text-center text-slate-400">Aucun litige trouvé</td>
                        </tr>
                    )}
                </tbody>
             </table>
        </div>
      </div>
    </div>
  );
};

export default LitigationDashboard;