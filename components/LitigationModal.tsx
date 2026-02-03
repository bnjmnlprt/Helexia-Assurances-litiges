import React, { useState, useEffect, useRef } from 'react';
import { X, Edit2, Calendar } from 'lucide-react';
import { Litigation, LitigationStatus, LitigationPosition } from '../types';

interface LitigationModalProps {
  isOpen: boolean;
  litigation: Litigation | null;
  onClose: () => void;
  onSave: (lit: Litigation) => Promise<void>;
  isNew?: boolean;
}

// Helper input component for consistency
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

const LitigationModal: React.FC<LitigationModalProps> = ({ isOpen, litigation, onClose, onSave, isNew = false }) => {
  const [formData, setFormData] = useState<Litigation | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (litigation) {
      setFormData({ ...litigation });
      setIsEditing(isNew);
    }
  }, [litigation, isNew]);

  if (!isOpen || !formData) return null;

  const handleChange = (field: keyof Litigation, value: any) => {
    setFormData(prev => prev ? { ...prev, [field]: value } : null);
  };

  const handleNumberChange = (field: keyof Litigation, value: string) => {
      const parsed = parseFloat(value);
      handleChange(field, isNaN(parsed) ? 0 : parsed);
  };

  const handleSubmit = async () => {
    if (!formData) return;
    setIsSaving(true);
    try {
        await onSave(formData);
        setIsEditing(false);
    } catch (error) {
        console.error("Error saving litigation:", error);
    } finally {
        setIsSaving(false);
    }
  };

  const formatDate = (dateStr: string | null) => {
     if (!dateStr) return 'N/A';
     try {
         const [year, month, day] = dateStr.split('-');
         if (!year || !month || !day) return dateStr;
         return `${day}/${month}/${year}`;
     } catch { return dateStr; }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in font-sans">
      <style>{`
        input[type="date"]::-webkit-calendar-picker-indicator {
            display: none;
        }
      `}</style>
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 bg-white">
          <h2 className="text-xl font-bold text-slate-800">
             {isNew ? 'Nouveau Litige' : `Détails: ${formData.projet || 'Sans titre'}`}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-8 bg-white">
            
            {/* Description Box */}
            <div className="bg-slate-50 p-6 rounded-md">
                <label className="block text-sm font-bold text-slate-800 mb-2">Description du Litige</label>
                {isEditing ? (
                    <textarea 
                        value={formData.description}
                        onChange={e => handleChange('description', e.target.value)}
                        className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        rows={3}
                    />
                ) : (
                    <p className="text-slate-600 text-sm leading-relaxed">{formData.description || 'Aucune description'}</p>
                )}
            </div>

            {/* Main Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-6">
                {/* Left Column */}
                <div className="space-y-6">
                    <InputField label="Projet" value={formData.projet} onChange={v => handleChange('projet', v)} isEditing={isEditing} />
                    <InputField label="SPV" value={formData.spv} onChange={v => handleChange('spv', v)} isEditing={isEditing} />
                    <InputField label="Date de la cause" value={formData.dateCause} onChange={v => handleChange('dateCause', v)} type="date" isEditing={isEditing} />
                    
                    <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex-1 min-w-[140px]">
                            <label className="block text-sm font-bold text-slate-600 mb-1">Statut:</label>
                            {isEditing ? (
                                <select 
                                    value={formData.statut}
                                    onChange={e => handleChange('statut', e.target.value)}
                                    className="w-full px-3 py-1.5 bg-white text-slate-900 border border-slate-300 rounded-md"
                                >
                                    <option value="Ouvert">Ouvert</option>
                                    <option value="Fermé">Fermé</option>
                                </select>
                            ) : (
                                <span className={`inline-flex items-center px-3 py-0.5 rounded-md text-sm font-medium ${formData.statut === 'Ouvert' ? 'bg-[#fef3c7] text-[#b45309]' : 'bg-emerald-100 text-emerald-700'}`}>
                                    {formData.statut}
                                </span>
                            )}
                        </div>
                        <div className="flex-1 min-w-[140px]">
                            <label className="block text-sm font-bold text-slate-600 mb-1">Position:</label>
                            {isEditing ? (
                                <select 
                                    value={formData.position}
                                    onChange={e => handleChange('position', e.target.value)}
                                    className="w-full px-3 py-1.5 bg-white text-slate-900 border border-slate-300 rounded-md"
                                >
                                    <option value="Demande">Demande</option>
                                    <option value="Défense">Défense</option>
                                </select>
                            ) : (
                                <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-[#dbeafe] text-[#1e40af]">
                                    {formData.position}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                    <InputField label="Contrat" value={formData.contrat} onChange={v => handleChange('contrat', v)} isEditing={isEditing} />
                    <InputField label="Adresse" value={formData.adresse} onChange={v => handleChange('adresse', v)} isEditing={isEditing} />
                    <InputField label="Responsable" value={formData.responsable} onChange={v => handleChange('responsable', v)} isEditing={isEditing} />
                </div>
            </div>

            <hr className="border-slate-100" />

            {/* Finances */}
            <div>
                <h3 className="text-base font-bold text-slate-700 mb-6">Finances</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-6">
                     <div className="flex flex-col gap-1">
                        <label className="text-sm font-bold text-slate-600">Montant Dommage:</label>
                        {isEditing ? (
                            <input 
                                type="number"
                                value={formData.montantEnJeu}
                                onChange={e => handleNumberChange('montantEnJeu', e.target.value)}
                                className="w-full px-3 py-1.5 bg-white text-slate-900 border border-slate-300 rounded-md"
                            />
                        ) : (
                            <span className="text-sm text-slate-800 font-medium">{formData.montantEnJeu.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €</span>
                        )}
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-bold text-slate-600">Remboursement:</label>
                        {isEditing ? (
                            <input 
                                type="number"
                                value={formData.remboursement}
                                onChange={e => handleNumberChange('remboursement', e.target.value)}
                                className="w-full px-3 py-1.5 bg-white text-slate-900 border border-slate-300 rounded-md"
                            />
                        ) : (
                            <span className="text-sm text-slate-800 font-medium">{formData.remboursement.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €</span>
                        )}
                    </div>
                </div>
            </div>

            <hr className="border-slate-100" />

            {/* Expertise & Suivi */}
            <div>
                <h3 className="text-base font-bold text-slate-700 mb-6">Expertise & Suivi</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-6">
                    <InputField label="Conseil" value={formData.conseil} onChange={v => handleChange('conseil', v)} isEditing={isEditing} />
                    <InputField label="No. dossier Conseil" value={formData.noDossierConseil} onChange={v => handleChange('noDossierConseil', v)} isEditing={isEditing} />
                    <InputField label="Action Prochaine Étape" value={formData.actionProchaine} onChange={v => handleChange('actionProchaine', v)} isEditing={isEditing} />
                    <InputField label="Date Prochaine Étape" value={formData.dateProchaineEtape} onChange={v => handleChange('dateProchaineEtape', v)} type="date" isEditing={isEditing} />
                    <InputField label="Date Dernier Suivi" value={formData.dateDernierSuivi} onChange={v => handleChange('dateDernierSuivi', v)} type="date" isEditing={isEditing} />
                    <InputField label="Prochain Suivi" value={formData.prochainSuivi} onChange={v => handleChange('prochainSuivi', v)} type="date" isEditing={isEditing} />
                    <InputField label="Lien SharePoint" value={formData.lienSharepoint} onChange={v => handleChange('lienSharepoint', v)} isEditing={isEditing} />
                </div>
            </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-5 border-t border-slate-200 bg-slate-50 flex justify-end gap-3">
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
                    className="px-4 py-2 rounded bg-[#4f46e5] text-white font-medium hover:bg-[#4338ca] shadow-sm flex items-center gap-2 text-sm"
                   >
                     {isSaving ? 'Enregistrement...' : 'Sauvegarder'}
                   </button>
                </>
             ) : (
                <>
                    <button 
                        onClick={() => setIsEditing(true)}
                        className="px-5 py-2.5 rounded bg-[#4f46e5] text-white font-medium hover:bg-[#4338ca] shadow-sm text-sm flex items-center gap-2"
                    >
                        <Edit2 size={14} />
                        Éditer le dossier
                    </button>
                    <button 
                        onClick={onClose}
                        className="px-5 py-2.5 rounded bg-slate-200 text-slate-700 font-medium hover:bg-slate-300 transition-colors text-sm"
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

export default LitigationModal;