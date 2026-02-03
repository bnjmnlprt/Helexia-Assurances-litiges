import React, { useState, useEffect, useRef } from 'react';
import { X, Edit2, Calendar } from 'lucide-react';
import { Claim, ClaimStatus } from '../types';

interface ClaimModalProps {
  isOpen: boolean;
  claim: Claim | null;
  onClose: () => void;
  onSave: (updatedClaim: Claim) => Promise<void>;
  isNew?: boolean;
}

const CATEGORIES = [
    'Choc VTM',
    'Incendie',
    'Météo',
    'Construction "non-qualité"',
    'Vol / Vandalisme',
    'Autre'
];

// Defined outside of ClaimModal to prevent re-creation on every render
const InputField = ({ label, value, onChange, type = "text", isEditing }: { label: string, value: any, onChange: (val: string) => void, type?: string, isEditing: boolean }) => {
    const isDate = type === 'date';
    const inputRef = useRef<HTMLInputElement>(null);
    
    return (
      <div className="flex flex-col gap-1">
        <label className="text-sm font-semibold text-slate-500">{label}:</label>
        {isEditing ? (
          <div className="relative">
             <input
                ref={inputRef}
                type={type}
                value={value || ''}
                onChange={e => onChange(e.target.value)}
                className={`w-full px-3 py-1.5 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow ${isDate ? 'pr-10' : ''}`}
              />
              {isDate && (
                  <Calendar 
                    size={18} 
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer hover:text-blue-500 transition-colors"
                    onClick={() => {
                        try {
                           inputRef.current?.showPicker();
                        } catch (e) {
                           inputRef.current?.focus();
                        }
                    }} 
                  />
              )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
             {isDate && value && <Calendar size={16} className="text-[#00A099]" />}
             <p className="text-slate-900 font-medium">{value || 'N/A'}</p>
          </div>
        )}
      </div>
    );
};

const ClaimModal: React.FC<ClaimModalProps> = ({ isOpen, claim, onClose, onSave, isNew = false }) => {
  const [formData, setFormData] = useState<Claim | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (claim) {
      setFormData({ ...claim });
      setIsEditing(isNew);
    }
  }, [claim, isNew]);

  if (!isOpen || !formData) return null;

  const handleChange = (field: keyof Claim, value: any) => {
    setFormData(prev => prev ? { ...prev, [field]: value } : null);
  };

  const handleNumberChange = (field: keyof Claim, value: string) => {
      const parsed = parseFloat(value);
      handleChange(field, isNaN(parsed) ? null : parsed);
  };

  const handleSubmit = async () => {
    if (!formData) return;
    setIsSaving(true);
    try {
        await onSave(formData);
        setIsEditing(false);
    } catch (error) {
        console.error("Error saving claim:", error);
        // Error handling could be improved with a toast
    } finally {
        setIsSaving(false);
    }
  };

  const StatusBadge = ({ status }: { status: ClaimStatus }) => (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase
      ${status === 'CLOS' ? 'bg-emerald-100 text-emerald-700' : 
        status === 'STANDBY' ? 'bg-amber-100 text-amber-700' : 
        'bg-orange-100 text-orange-700'}`}>
      {status}
    </span>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in font-sans">
      {/* CSS to hide native calendar picker indicator so our custom icon is the only visual trigger */}
      <style>{`
        input[type="date"]::-webkit-calendar-picker-indicator {
            display: none;
        }
      `}</style>
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white">
          <h2 className="text-lg font-bold text-slate-800">
            {isNew ? 'Nouveau Sinistre' : `Détails: ${formData.projet} ${formData.id !== 'new' && !formData.id.startsWith('mock') ? `- ${formData.id.substring(0,6)}` : ''}`}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
          
          {/* Description Box */}
          <div className="bg-slate-50 p-6 rounded-md border border-slate-100">
            <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
            {isEditing ? (
              <textarea
                value={formData.sinistre}
                onChange={e => handleChange('sinistre', e.target.value)}
                className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                rows={3}
              />
            ) : (
              <p className="text-slate-700 leading-relaxed text-sm">{formData.sinistre || "Aucune description"}</p>
            )}
          </div>

          {/* General Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
            <InputField label="Projet" value={formData.projet} onChange={(v: string) => handleChange('projet', v)} isEditing={isEditing} />
            <InputField label="SPV" value={formData.spv} onChange={(v: string) => handleChange('spv', v)} isEditing={isEditing} />
            <InputField label="Adresse" value={formData.adresse} onChange={(v: string) => handleChange('adresse', v)} isEditing={isEditing} />
            <InputField label="Date sinistre" value={formData.dateSinistre} onChange={(v: string) => handleChange('dateSinistre', v)} type="date" isEditing={isEditing} />
            
            <div className="flex flex-col gap-1">
              <label className="text-sm font-semibold text-slate-500">Statut:</label>
              {isEditing ? (
                <select 
                  value={formData.statut}
                  onChange={e => handleChange('statut', e.target.value)}
                  className="w-full px-3 py-1.5 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="EN COURS">EN COURS</option>
                  <option value="STANDBY">STANDBY</option>
                  <option value="CLOS">CLOS</option>
                </select>
              ) : (
                <div><StatusBadge status={formData.statut} /></div>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-semibold text-slate-500">Catégorie:</label>
              {isEditing ? (
                <select 
                  value={formData.categorie}
                  onChange={e => handleChange('categorie', e.target.value)}
                  className="w-full px-3 py-1.5 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="">Sélectionner...</option>
                  {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              ) : (
                <p className="text-slate-900 font-medium">{formData.categorie || 'Non défini'}</p>
              )}
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Finances */}
          <div>
            <h3 className="text-base font-bold text-slate-800 mb-4">Finances</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
               <div className="flex flex-col gap-1">
                  <label className="text-sm font-semibold text-slate-500">Montant Devis:</label>
                  {isEditing ? (
                    <input
                      type="number"
                      value={formData.montantDevis ?? ''}
                      onChange={e => handleNumberChange('montantDevis', e.target.value)}
                      className="w-full px-3 py-1.5 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <p className="text-slate-900 font-medium">{formData.montantDevis ? `${formData.montantDevis.toLocaleString('fr-FR')} €` : 'N/A'}</p>
                  )}
               </div>
               <div className="flex flex-col gap-1">
                  <label className="text-sm font-semibold text-slate-500">Franchise:</label>
                  {isEditing ? (
                    <input
                      type="number"
                      value={formData.montantFranchise ?? ''}
                      onChange={e => handleNumberChange('montantFranchise', e.target.value)}
                      className="w-full px-3 py-1.5 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <p className="text-slate-900 font-medium">{formData.montantFranchise ? `${formData.montantFranchise.toLocaleString('fr-FR')} €` : '0,00 €'}</p>
                  )}
               </div>
               <div className="flex flex-col gap-1">
                  <label className="text-sm font-semibold text-slate-500">Remboursement:</label>
                  {isEditing ? (
                    <input
                      type="number"
                      value={formData.remboursement ?? ''}
                      onChange={e => handleNumberChange('remboursement', e.target.value)}
                      className="w-full px-3 py-1.5 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <p className="text-slate-900 font-medium">{formData.remboursement ? `${formData.remboursement.toLocaleString('fr-FR')} €` : 'N/A'}</p>
                  )}
               </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Expertise & Suivi */}
          <div>
            <h3 className="text-base font-bold text-slate-800 mb-4">Expertise & Suivi</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                <InputField label="Expert" value={formData.expert} onChange={(v: string) => handleChange('expert', v)} isEditing={isEditing} />
                <InputField label="Date expertise" value={formData.dateExpertise} onChange={(v: string) => handleChange('dateExpertise', v)} type="date" isEditing={isEditing} />
                <InputField label="Date dernier suivi" value={formData.dateDernierSuivi} onChange={(v: string) => handleChange('dateDernierSuivi', v)} type="date" isEditing={isEditing} />
                <InputField label="Prochain Suivi" value={formData.prochainSuivi} onChange={(v: string) => handleChange('prochainSuivi', v)} type="date" isEditing={isEditing} />
                <InputField label="Réf. Assureur" value={formData.refAssureur} onChange={(v: string) => handleChange('refAssureur', v)} isEditing={isEditing} />
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-slate-500">Lien SharePoint:</label>
                    {isEditing ? (
                        <input
                        type="text"
                        value={formData.sharepointLink || ''}
                        onChange={e => handleChange('sharepointLink', e.target.value)}
                        className="w-full px-3 py-1.5 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500"
                        />
                    ) : (
                        <a href={formData.sharepointLink || '#'} className="text-slate-900 font-medium hover:underline truncate">
                            {formData.sharepointLink || 'N/A'}
                        </a>
                    )}
                </div>
            </div>
          </div>

          {/* Détails du Suivi (Blue Box) */}
          <div className="bg-[#eff6ff] p-6 rounded-md border border-blue-100">
             <label className="block text-sm font-bold text-slate-800 mb-2">Détails du Suivi</label>
             {isEditing ? (
              <textarea
                value={formData.suivi}
                onChange={e => handleChange('suivi', e.target.value)}
                className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                rows={3}
              />
            ) : (
              <p className="text-slate-700 text-sm">{formData.suivi || "Aucun détail de suivi."}</p>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-white flex justify-end gap-3">
          {isEditing ? (
            <>
               <button 
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded bg-slate-200 text-slate-700 font-medium hover:bg-slate-300 transition-colors text-sm"
               >
                 Annuler
               </button>
               <button 
                onClick={handleSubmit}
                disabled={isSaving}
                className="px-4 py-2 rounded bg-blue-600 text-white font-medium hover:bg-blue-700 shadow-sm flex items-center gap-2 text-sm"
               >
                 {isSaving ? 'Enregistrement...' : 'Sauvegarder'}
               </button>
            </>
          ) : (
            <>
                 <button 
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 rounded bg-blue-600 text-white font-medium hover:bg-blue-700 shadow-sm flex items-center gap-2 text-sm"
                >
                    <Edit2 size={14} />
                    Éditer le dossier
                </button>
                <button 
                    onClick={onClose}
                    className="px-4 py-2 rounded bg-slate-200 text-slate-700 font-medium hover:bg-slate-300 transition-colors text-sm"
                >
                    Fermer
                </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClaimModal;