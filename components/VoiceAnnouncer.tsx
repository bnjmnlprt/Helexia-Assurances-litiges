import React, { useState } from 'react';
import { Volume2, Play, AlertCircle, Loader2 } from 'lucide-react';
import { generateSpeech } from '../services/geminiService';
import { Claim } from '../types';

interface VoiceAnnouncerProps {
    claims: Claim[];
}

const VoiceAnnouncer: React.FC<VoiceAnnouncerProps> = ({ claims }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState<'idle' | 'generating' | 'playing' | 'error'>('idle');

  const handlePlaySummary = async () => {
    if (status === 'generating' || status === 'playing') return;

    setStatus('generating');
    try {
      // Create a summary based on real Helexia data
      const recent = claims.slice(0, 3);
      const claimSummary = recent.map(c => 
        `Sinistre pour le projet ${c.projet}, nature ${c.sinistre}, statut ${c.statut}.`
      ).join(' ');
      
      const total = claims.length;
      const textToRead = `Voici votre résumé Helexia. Vous avez ${total} dossiers au total. Activité récente: ${claimSummary} Bonne journée.`;

      await generateSpeech(textToRead);
      setStatus('idle');
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  const handlePlayCustom = async (text: string) => {
    if (!text) return;
    setStatus('generating');
    try {
        await generateSpeech(text);
        setStatus('idle');
    } catch (error) {
        console.error(error);
        setStatus('error');
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
       <div className="text-center space-y-2 mb-8">
            <h2 className="text-2xl font-bold text-slate-800">Notifications Vocales</h2>
            <p className="text-slate-500">Écoutez le résumé de vos dossiers généré par Gemini.</p>
       </div>

       <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100 text-center">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-600 relative">
                <Volume2 size={40} />
                {status === 'generating' && (
                    <div className="absolute inset-0 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                )}
            </div>

            <h3 className="text-xl font-semibold text-slate-900 mb-2">Briefing Quotidien</h3>
            <p className="text-slate-500 mb-8 max-w-md mx-auto">
                Obtenez un résumé audio rapide des derniers mouvements sur vos dossiers Helexia.
            </p>

            <button
                onClick={handlePlaySummary}
                disabled={status === 'generating'}
                className="inline-flex items-center gap-3 px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-bold text-lg shadow-blue-200 shadow-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-70 disabled:scale-100"
            >
                {status === 'generating' ? (
                    <>
                        <Loader2 className="animate-spin" />
                        Génération...
                    </>
                ) : (
                    <>
                        <Play fill="currentColor" />
                        Écouter le Résumé
                    </>
                )}
            </button>

            {status === 'error' && (
                <div className="mt-6 text-red-600 flex items-center justify-center gap-2 bg-red-50 py-2 px-4 rounded-lg inline-flex">
                    <AlertCircle size={16} />
                    <span>Erreur lors de la génération. Réessayez.</span>
                </div>
            )}
       </div>

        {/* Custom Text Demo */}
       <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-800 mb-4">Test Message Personnalisé</h3>
          <div className="flex gap-2">
            <input 
                id="custom-tts-input"
                type="text" 
                placeholder="Tapez un texte à écouter..." 
                className="flex-1 border border-slate-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button 
                onClick={() => {
                    const input = document.getElementById('custom-tts-input') as HTMLInputElement;
                    handlePlayCustom(input.value);
                }}
                className="bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700 font-medium"
            >
                Parler
            </button>
          </div>
       </div>
    </div>
  );
};

export default VoiceAnnouncer;
