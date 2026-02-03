import React, { useState } from 'react';
import { Upload, FileImage, AlertCircle, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { analyzeClaimImage } from '../services/geminiService';

const DocumentScanner: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("File size too large. Please upload an image under 5MB.");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Keep the full data URL for display, strip prefix for API if needed (Gemini helper does it generally, but our helper expects full base64 encoded data sometimes, usually just the data part. The helper implementation takes the base64 string. Let's pass the raw base64 data without prefix to the helper, but keep prefix for display)
        setSelectedImage(base64String);
        setAnalysisResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    setError(null);
    try {
      // Extract pure base64 for the API
      const base64Data = selectedImage.split(',')[1];
      const result = await analyzeClaimImage(base64Data, "Please analyze this insurance claim related image. Identify what it is (document or damage photo). If it's a document, list key dates, amounts, and policy numbers. If it's damage, estimate the severity and describe the visible damage.");
      setAnalysisResult(result || "No analysis returned.");
    } catch (err) {
      setError("Failed to analyze image. Please try again.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-8rem)]">
      {/* Left: Upload Area */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
        <h2 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
          <FileImage className="text-blue-500" />
          Document & Damage Scanner
        </h2>
        <p className="text-slate-500 text-sm mb-6">
          Upload a photo of your insurance document or vehicle/property damage for AI analysis.
        </p>

        <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors relative overflow-hidden group">
          {selectedImage ? (
            <img 
              src={selectedImage} 
              alt="Preview" 
              className="max-h-full max-w-full object-contain p-4 z-10" 
            />
          ) : (
            <div className="text-center p-8 z-10">
              <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4 group-hover:text-blue-500 transition-colors" />
              <p className="text-slate-600 font-medium">Click to upload or drag and drop</p>
              <p className="text-xs text-slate-400 mt-2">PNG, JPG up to 5MB</p>
            </div>
          )}
          
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleImageUpload}
            className="absolute inset-0 opacity-0 cursor-pointer z-20"
          />
        </div>

        {selectedImage && (
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="mt-6 w-full bg-blue-600 text-white py-3 px-4 rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Analyzing with Gemini 3 Pro...
              </>
            ) : (
              <>
                <Sparkles size={20} />
                Analyze Image
              </>
            )}
          </button>
        )}
        
        {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center gap-2">
                <AlertCircle size={16} />
                {error}
            </div>
        )}
      </div>

      {/* Right: Results Area */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col h-full overflow-hidden">
        <h3 className="text-lg font-semibold text-slate-800 mb-4 border-b border-slate-100 pb-4">
            Analysis Results
        </h3>
        
        <div className="flex-1 overflow-y-auto">
            {analysisResult ? (
                <div className="prose prose-slate prose-sm max-w-none">
                    <div className="flex items-start gap-3 mb-4">
                        <CheckCircle2 className="text-green-500 mt-1 flex-shrink-0" />
                        <div>
                            <p className="font-medium text-slate-900">Analysis Complete</p>
                            <p className="text-xs text-slate-500">Processed by Gemini 3 Pro</p>
                        </div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 whitespace-pre-wrap text-slate-700 leading-relaxed">
                        {analysisResult}
                    </div>
                </div>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center p-8">
                    <Sparkles className="w-16 h-16 mb-4 opacity-20" />
                    <p>Upload an image and click analyze to see AI insights here.</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default DocumentScanner;
