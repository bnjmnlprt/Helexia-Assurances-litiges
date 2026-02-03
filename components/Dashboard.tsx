import React, { useState, useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { Search, Filter, Plus } from 'lucide-react';
import { View, Claim } from '../types';

interface DashboardProps {
  onNavigate: (view: View) => void;
  onCreateClaim: () => void;
  onViewClaim: (claim: Claim) => void;
  claims: Claim[];
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, onCreateClaim, onViewClaim, claims }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // KPIs
  const totalClaims = claims.length;
  
  // CHANGED: Calculate total value ONLY for claims that are "EN COURS"
  const totalValue = claims
    .filter(c => c.statut === 'EN COURS')
    .reduce((acc, c) => acc + (c.montantDevis || 0), 0);

  const pendingCount = claims.filter(c => c.statut === 'EN COURS').length;
  const closedCount = claims.filter(c => c.statut === 'CLOS').length;

  // Chart Data: Status Distribution (Donut)
  const statusData = [
    { name: 'En Cours', value: pendingCount, color: '#fbbf24' },
    { name: 'Standby', value: claims.filter(c => c.statut === 'STANDBY').length, color: '#f87171' },
    { name: 'Clos', value: closedCount, color: '#34d399' },
  ].filter(d => d.value > 0);

  // Chart Data: Amount by Category
  const categoryData = claims.reduce((acc: any[], curr) => {
    const catName = curr.categorie || 'Non défini';
    const existing = acc.find(item => item.name === catName);
    const amount = curr.montantDevis || 0;
    if (existing) {
      existing.value += amount;
    } else {
      acc.push({ name: catName, value: amount });
    }
    return acc;
  }, []);

  // Filter Logic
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
  const formatDate = (dateStr: string | null | undefined) => {
      if (!dateStr) return '-';
      try {
          const [year, month, day] = dateStr.split('-');
          if (!year || !month || !day) return dateStr;
          return `${day}/${month}/${year}`;
      } catch (e) {
          return dateStr;
      }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12 font-sans">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Tableau de Bord Sinistres</h2>
            <p className="text-sm text-slate-500">Suivi global et gestion des dossiers</p>
        </div>
        <div className="flex items-center gap-3">
            <button 
                onClick={onCreateClaim}
                className="bg-[#00A099] hover:bg-[#008c86] text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors shadow-sm flex items-center gap-2"
            >
              <Plus size={18} />
              Nouveau Dossier
            </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Claims */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-center">
            <p className="text-sm font-medium text-slate-500 mb-1">Total Sinistres</p>
            <p className="text-3xl font-bold text-slate-800">{totalClaims}</p>
        </div>

        {/* Total Value */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-center">
            <p className="text-sm font-medium text-slate-500 mb-1">Montant Total (En Cours)</p>
            <p className="text-3xl font-bold text-slate-800">{totalValue.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })}</p>
        </div>

        {/* Pending */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-center">
            <p className="text-sm font-medium text-slate-500 mb-1">En Attente</p>
            <p className="text-3xl font-bold text-amber-500">{pendingCount}</p>
        </div>

        {/* Approved/Closed */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-center">
            <p className="text-sm font-medium text-slate-500 mb-1">Clos / Approuvés</p>
            <p className="text-3xl font-bold text-emerald-500">{closedCount}</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Répartition par Statut</h3>
            <div className="flex-1 min-h-[160px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                        <Pie
                            data={statusData}
                            cx="50%"
                            cy="45%"
                            innerRadius={30}
                            outerRadius={50}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {statusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                        <Legend verticalAlign="bottom" height={24} iconSize={10} wrapperStyle={{fontSize: '11px', paddingTop: '10px'}}/>
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Amount by Category */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Montant par Catégorie</h3>
            <div className="flex-1 min-h-[160px]">
                <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={categoryData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} dy={10} interval={0} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} tickFormatter={(value) => `${value / 1000}k`} />
                        <Tooltip 
                            cursor={{fill: '#f8fafc'}}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            formatter={(value: number) => [`${value.toLocaleString('fr-FR')} €`, 'Montant']}
                        />
                        <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={30} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>

      {/* Claims List Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800">Liste des Sinistres</h3>
        
        {/* Filters */}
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
                        {['All', 'EN COURS', 'STANDBY', 'CLOS'].map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                </div>
            </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
             <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Projet / SPV</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Catégorie</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Dernier Suivi</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Prochain Suivi</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Montant</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Statut</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                    {filteredClaims.length > 0 ? (
                        filteredClaims.map(claim => (
                            <tr key={claim.id} className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => onViewClaim(claim)}>
                                <td className="px-6 py-4">
                                    <div className="font-semibold text-slate-800 text-sm">{claim.projet}</div>
                                    <div className="text-xs text-slate-500 mt-0.5">{claim.spv}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                                        {claim.categorie || 'Non défini'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                                    {formatDate(claim.dateSinistre)}
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-600">
                                    {formatDate(claim.dateDernierSuivi)}
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-600">
                                    {formatDate(claim.prochainSuivi)}
                                </td>
                                <td className="px-6 py-4 text-right text-sm font-bold text-slate-800">
                                    {claim.montantDevis ? `${claim.montantDevis.toLocaleString('fr-FR')} €` : '-'}
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide
                                    ${claim.statut === 'CLOS' ? 'bg-emerald-100 text-emerald-700' : 
                                    claim.statut === 'STANDBY' ? 'bg-amber-100 text-amber-700' : 
                                    'bg-orange-100 text-orange-700'}`}>
                                        {claim.statut}
                                    </span>
                                </td>
                            </tr>
                        ))
                    ) : (
                         <tr><td colSpan={7} className="p-8 text-center text-slate-400">Aucun dossier trouvé</td></tr>
                    )}
                </tbody>
             </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;