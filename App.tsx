
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import AnalysisResult from './components/AnalysisResult';
import HistoryList from './components/HistoryList';
import { PlantDiseaseResult, ScanHistoryItem } from './types';
import { analyzePlantImage } from './services/geminiService';

const App: React.FC = () => {
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<PlantDiseaseResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('botany_insight_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem('botany_insight_history', JSON.stringify(history));
    }
  }, [history]);

  const handleImageSelect = async (base64: string) => {
    setCurrentImage(base64);
    setIsProcessing(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const result = await analyzePlantImage(base64);
      setAnalysisResult(result);
      
      const newHistoryItem: ScanHistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        image: base64,
        result
      };
      setHistory(prev => [newHistoryItem, ...prev.slice(0, 19)]);
    } catch (err: any) {
      console.error(err);
      setError(
        err.message?.includes("API_KEY") 
          ? "API Key is missing or invalid. Please set the API_KEY environment variable in Vercel."
          : "Analysis failed. Please try again with a clearer photo of the plant leaf."
      );
      setCurrentImage(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setCurrentImage(null);
    setAnalysisResult(null);
    setError(null);
  };

  const handleSelectItem = (item: ScanHistoryItem) => {
    setCurrentImage(item.image);
    setAnalysisResult(item.result);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearHistory = () => {
    if (confirm("Are you sure you want to clear your scan history?")) {
      setHistory([]);
      localStorage.removeItem('botany_insight_history');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-5xl mx-auto">
          {error && (
            <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center text-red-700 animate-in fade-in slide-in-from-top-4 duration-300">
              <i className="fas fa-exclamation-circle text-xl mr-3"></i>
              <p className="font-medium">{error}</p>
            </div>
          )}

          {!currentImage && !isProcessing && (
            <div className="space-y-16 animate-in fade-in duration-500">
              <div className="text-center">
                <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Identify Plant Disease</h1>
                <p className="text-lg text-slate-600 max-w-2xl mx-auto">Upload a photo to get an AI-powered botanical diagnosis, treatment plan, and standard disease codes.</p>
              </div>
              <ImageUploader onImageSelect={handleImageSelect} isProcessing={isProcessing} />
              <HistoryList 
                history={history} 
                onSelectItem={handleSelectItem} 
                onClear={handleClearHistory} 
              />
            </div>
          )}

          {isProcessing && (
            <div className="flex flex-col items-center justify-center py-20 space-y-6 animate-pulse">
              <div className="relative">
                <div className="w-24 h-24 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <i className="fas fa-leaf text-emerald-600 text-2xl"></i>
                </div>
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Analyzing Sample...</h3>
                <p className="text-slate-500">Scanning for pathological patterns and botanical identifiers.</p>
              </div>
            </div>
          )}

          {currentImage && analysisResult && !isProcessing && (
            <AnalysisResult 
              result={analysisResult} 
              imageUrl={currentImage} 
              onReset={handleReset} 
            />
          )}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-400 text-sm font-medium">
            &copy; {new Date().getFullYear()} BotanyInsight AI Laboratory. Professional botanical diagnostic tool.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
