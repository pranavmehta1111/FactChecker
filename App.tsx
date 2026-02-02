
import React, { useState } from 'react';
import Layout from './components/Layout';
import AnalysisDisplay from './components/AnalysisDisplay';
import { analyzeIngredients } from './services/geminiService';
import { AnalysisResult, InputMode } from './types';

const App: React.FC = () => {
  const [inputMode, setInputMode] = useState<InputMode>('image');
  const [manualText, setManualText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startAnalysis = async () => {
    setIsAnalyzing(true);
    setError(null);
    try {
      let analysisInput: any;
      if (inputMode === 'text') {
        if (!manualText.trim()) throw new Error("Please enter ingredient text");
        analysisInput = manualText;
      } else {
        if (!previewUrl) throw new Error("Please upload or capture a photo of the label");
        const base64Data = previewUrl.split(',')[1];
        const mimeType = previewUrl.split(';')[0].split(':')[1];
        analysisInput = { data: base64Data, mimeType };
      }

      const data = await analyzeIngredients(analysisInput);
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong during analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setResult(null);
    setManualText('');
    setPreviewUrl(null);
    setError(null);
  };

  return (
    <Layout>
      {!result ? (
        <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-700">
          <div className="text-center space-y-3">
            <h2 className="text-4xl font-extrabold text-slate-800 tracking-tight">
              Is your snack <span className="text-emerald-600">healthy?</span>
            </h2>
            <p className="text-slate-500 text-lg">
              Upload a photo of the ingredients label or paste the text. We'll decode the INS numbers and hidden fats.
            </p>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
            {/* Tab Switcher */}
            <div className="flex border-b border-slate-100">
              <button 
                onClick={() => setInputMode('image')}
                className={`flex-1 py-4 font-bold flex items-center justify-center gap-2 transition-all ${inputMode === 'image' ? 'text-emerald-600 border-b-2 border-emerald-600 bg-emerald-50/30' : 'text-slate-400 hover:bg-slate-50'}`}
              >
                <i className="fa-solid fa-camera"></i> Scan Label
              </button>
              <button 
                onClick={() => setInputMode('text')}
                className={`flex-1 py-4 font-bold flex items-center justify-center gap-2 transition-all ${inputMode === 'text' ? 'text-emerald-600 border-b-2 border-emerald-600 bg-emerald-50/30' : 'text-slate-400 hover:bg-slate-50'}`}
              >
                <i className="fa-solid fa-keyboard"></i> Paste Text
              </button>
            </div>

            <div className="p-8 space-y-6">
              {inputMode === 'image' ? (
                <div className="space-y-4">
                  <div 
                    className={`border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-8 transition-all relative overflow-hidden group ${previewUrl ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 hover:border-emerald-300'}`}
                  >
                    {previewUrl ? (
                      <>
                        <img src={previewUrl} alt="Preview" className="max-h-64 rounded-lg shadow-md mb-4" />
                        <button 
                          onClick={() => setPreviewUrl(null)}
                          className="absolute top-2 right-2 bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center hover:bg-red-600 shadow-lg"
                        >
                          <i className="fa-solid fa-xmark"></i>
                        </button>
                        <p className="text-sm font-medium text-emerald-600">Label captured!</p>
                      </>
                    ) : (
                      <>
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-emerald-100 group-hover:text-emerald-600 transition-colors mb-4">
                          <i className="fa-solid fa-cloud-arrow-up text-2xl"></i>
                        </div>
                        <p className="text-slate-600 font-medium text-center">Click to upload or take a photo</p>
                        <p className="text-slate-400 text-xs text-center mt-1">Make sure the ingredients are clearly visible</p>
                        <input 
                          type="file" 
                          accept="image/*" 
                          capture="environment"
                          onChange={handleFileUpload}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600">Ingredient List</label>
                  <textarea 
                    placeholder="e.g. Refined Wheat Flour, Palm Oil, Sugar, Iodized Salt, INS 211..."
                    className="w-full h-40 p-4 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all resize-none text-slate-700"
                    value={manualText}
                    onChange={(e) => setManualText(e.target.value)}
                  />
                </div>
              )}

              {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm flex items-start gap-3 border border-red-100">
                  <i className="fa-solid fa-circle-exclamation mt-0.5"></i>
                  <p>{error}</p>
                </div>
              )}

              <button 
                disabled={isAnalyzing || (inputMode === 'image' && !previewUrl) || (inputMode === 'text' && !manualText)}
                onClick={startAnalysis}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 group"
              >
                {isAnalyzing ? (
                  <>
                    <i className="fa-solid fa-spinner animate-spin"></i> Analyzing Ingredients...
                  </>
                ) : (
                  <>
                    Check Health Score <i className="fa-solid fa-chevron-right group-hover:translate-x-1 transition-transform"></i>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="bg-emerald-100 text-emerald-600 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
                <i className="fa-solid fa-check"></i>
              </div>
              <div>
                <h4 className="font-bold text-slate-700 text-sm">FSSAI Aware</h4>
                <p className="text-slate-400 text-[10px]">References Indian standards</p>
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="bg-amber-100 text-amber-600 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
                <i className="fa-solid fa-droplet"></i>
              </div>
              <div>
                <h4 className="font-bold text-slate-700 text-sm">Palm Oil Filter</h4>
                <p className="text-slate-400 text-[10px]">Identifies unhealthy fats</p>
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="bg-blue-100 text-blue-600 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
                <i className="fa-solid fa-microchip"></i>
              </div>
              <div>
                <h4 className="font-bold text-slate-700 text-sm">AI Powered</h4>
                <p className="text-slate-400 text-[10px]">Smart ingredient decoding</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <AnalysisDisplay result={result} onReset={reset} />
      )}
    </Layout>
  );
};

export default App;
