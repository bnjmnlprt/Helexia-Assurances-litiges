import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Paperclip, FileText, X } from 'lucide-react';
import { ChatMessage, Claim, Litigation } from '../types';
import { sendChatMessage, ChatAttachment } from '../services/geminiService';

interface AIChatProps {
    claims?: Claim[];
    litigations?: Litigation[];
}

const AIChat: React.FC<AIChatProps> = ({ claims = [], litigations = [] }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'model',
      text: "Bonjour ! Je suis SureBot. Je peux analyser vos contrats (PDF) et répondre aux questions sur vos sinistres et litiges en cours. Comment puis-je vous aider ?",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachment, setAttachment] = useState<{name: string, data: string, type: string} | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Generate System Prompt with Real Data
  const getSystemInstruction = () => {
    const claimsSummary = claims.length > 0 
        ? JSON.stringify(claims.map(c => ({
            projet: c.projet,
            statut: c.statut,
            montant: c.montantDevis,
            date: c.dateSinistre,
            description: c.sinistre
          }))) 
        : "Aucun sinistre enregistré.";

    const litSummary = litigations.length > 0
        ? JSON.stringify(litigations.map(l => ({
            projet: l.projet,
            statut: l.statut,
            enJeu: l.montantEnJeu,
            position: l.position,
            description: l.description
          })))
        : "Aucun litige enregistré.";

    return `Tu es SureBot, un assistant expert en assurance pour Helexia.
    
    CONTEXTE DONNÉES EN TEMPS RÉEL:
    Voici la liste des SINISTRES en base de données : ${claimsSummary}
    Voici la liste des LITIGES en base de données : ${litSummary}

    RÈGLES:
    1. Utilise ces données pour répondre aux questions sur l'état des dossiers.
    2. Si l'utilisateur envoie un fichier (PDF ou Image), analyse-le comme une police d'assurance ou un document juridique. Croise les informations du document avec les sinistres/litiges si pertinent.
    3. Sois concis, professionnel et empathique.
    4. Formate tes réponses en Markdown.
    5. Si on te demande de résumer la police, cherche les franchises, les plafonds et les exclusions.`;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            const base64String = event.target?.result as string;
            setAttachment({
                name: file.name,
                type: file.type,
                data: base64String // Keep full data URL for preview, will strip for API
            });
        };
        reader.readAsDataURL(file);
    }
  };

  const clearAttachment = () => {
      setAttachment(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputValue.trim() && !attachment) || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputValue || (attachment ? `[Pièce jointe: ${attachment.name}]` : ''),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      // 1. Prepare History (excluding the message we are about to send)
      // Gemini expects: { role: 'user'|'model', parts: [{ text: '...' }] }
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      // 2. Prepare Attachment if any
      let apiAttachment: ChatAttachment | undefined;
      
      if (attachment) {
          // Extract base64 part only
          const base64Data = attachment.data.split(',')[1];
          apiAttachment = {
              inlineData: {
                  mimeType: attachment.type,
                  data: base64Data
              }
          };
      }

      // 3. Send
      const systemInstruction = getSystemInstruction();
      const responseText = await sendChatMessage(history, userMsg.text, systemInstruction, apiAttachment);

      const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText || "Désolé, je n'ai pas pu analyser votre demande.",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, modelMsg]);
      clearAttachment(); // Clear attachment after sending
      
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "Problème de connexion. Vérifiez votre clé API ou réessayez.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-md">
            <Bot size={24} />
        </div>
        <div>
            <h3 className="font-bold text-slate-800">SureBot Assistant</h3>
            <p className="text-xs text-slate-500">Connecté à vos Sinistres & Litiges</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[85%] gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center
                ${msg.role === 'user' ? 'bg-slate-700 text-white' : 'bg-blue-600 text-white'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div
                className={`p-3 rounded-2xl text-sm leading-relaxed shadow-sm overflow-hidden
                  ${msg.role === 'user' 
                    ? 'bg-slate-800 text-white rounded-tr-none' 
                    : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'}`}
              >
                <div className="whitespace-pre-wrap font-sans">
                    {/* Basic Markdown-like rendering for cleaner output */}
                    {msg.text.split('\n').map((line, i) => (
                        <p key={i} className="min-h-[1.2em]">{line}</p>
                    ))}
                </div>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex w-full justify-start">
            <div className="flex max-w-[80%] gap-2 flex-row">
               <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex-shrink-0 flex items-center justify-center">
                <Bot size={16} />
              </div>
              <div className="p-3 rounded-2xl bg-white text-slate-800 border border-slate-100 rounded-tl-none shadow-sm flex items-center">
                 <Loader2 size={16} className="animate-spin text-blue-500" />
                 <span className="ml-2 text-xs text-slate-500">Analyse en cours...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Attachment Preview Area */}
      {attachment && (
          <div className="px-4 py-2 bg-slate-100 border-t border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-700">
                  <FileText size={16} className="text-blue-600"/>
                  <span className="font-medium truncate max-w-[200px]">{attachment.name}</span>
                  <span className="text-xs text-slate-400">({attachment.type})</span>
              </div>
              <button onClick={clearAttachment} className="p-1 hover:bg-slate-200 rounded-full text-slate-500">
                  <X size={16} />
              </button>
          </div>
      )}

      <div className="p-4 bg-white border-t border-slate-100">
        <form onSubmit={handleSend} className="flex gap-2 relative items-end">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-3 mb-[2px] text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
            title="Joindre une police (PDF) ou une image"
          >
            <Paperclip size={20} />
          </button>
          <input 
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
            accept=".pdf,image/*"
          />
          
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
                if(e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(e);
                }
            }}
            placeholder="Posez une question sur vos dossiers ou glissez votre PDF ici..."
            className="flex-1 p-3 max-h-32 min-h-[46px] rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-800 placeholder:text-slate-400 resize-none"
            disabled={isLoading}
            rows={1}
          />
          <button
            type="submit"
            disabled={isLoading || (!inputValue.trim() && !attachment)}
            className="p-3 mb-[2px] bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIChat;