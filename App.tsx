
import React, { useState, useCallback } from 'react';
import { 
  FileText, 
  Sparkles, 
  Layout, 
  Download, 
  Plus, 
  ChevronRight,
  Loader2,
  Trash2,
  RefreshCw,
  Image as ImageIcon,
  CheckCircle2
} from 'lucide-react';
import JSZip from 'jszip';
import { analyzeArticle, generateImage, editImageWithPrompt } from './geminiService';
import { ArticleData, ImageSlot, ImageType } from './types';
import { ArticleViewer } from './components/ArticleViewer';
import { ImageSlotCard } from './components/ImageSlotCard';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [article, setArticle] = useState<ArticleData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeArticle(inputText);
      const paragraphs = inputText.split('\n').filter(p => p.trim().length > 0);
      
      const slots: ImageSlot[] = result.slots.map((s: any, idx: number) => ({
        ...s,
        id: Math.random().toString(36).substr(2, 9),
        isGenerating: false
      }));

      setArticle({
        title: paragraphs[0] || 'Untitled Article',
        paragraphs,
        slots
      });
    } catch (err) {
      setError('Failed to analyze article. Please check your connection.');
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const addManualSlot = (paragraphIndex: number) => {
    if (!article) return;
    const newSlot: ImageSlot = {
      id: Math.random().toString(36).substr(2, 9),
      paragraphIndex,
      type: ImageType.ATMOSPHERE,
      prompt: 'A professional minimalist visual for this section',
      reason: 'User added manual visual enhancement',
      isGenerating: false
    };
    setArticle({
      ...article,
      slots: [...article.slots, newSlot]
    });
  };

  const updateSlot = (id: string, updates: Partial<ImageSlot>) => {
    if (!article) return;
    setArticle({
      ...article,
      slots: article.slots.map(s => s.id === id ? { ...s, ...updates } : s)
    });
  };

  const removeSlot = (id: string) => {
    if (!article) return;
    setArticle({
      ...article,
      slots: article.slots.filter(s => s.id !== id)
    });
  };

  const generateSingleImage = async (id: string) => {
    if (!article) return;
    const slot = article.slots.find(s => s.id === id);
    if (!slot) return;

    updateSlot(id, { isGenerating: true });
    try {
      const url = await generateImage(slot.prompt);
      updateSlot(id, { generatedUrl: url, isGenerating: false });
    } catch (err) {
      console.error(err);
      updateSlot(id, { isGenerating: false });
      alert('Failed to generate image');
    }
  };

  const handleBatchGenerate = async () => {
    if (!article) return;
    const ungeneratedSlots = article.slots.filter(s => !s.generatedUrl);
    for (const slot of ungeneratedSlots) {
      await generateSingleImage(slot.id);
    }
  };

  const handleEditImage = async (id: string, editPrompt: string) => {
    if (!article) return;
    const slot = article.slots.find(s => s.id === id);
    if (!slot || !slot.generatedUrl) return;

    updateSlot(id, { isGenerating: true });
    try {
      const newUrl = await editImageWithPrompt(slot.generatedUrl, editPrompt);
      updateSlot(id, { generatedUrl: newUrl, isGenerating: false });
    } catch (err) {
      console.error(err);
      updateSlot(id, { isGenerating: false });
      alert('Failed to edit image');
    }
  };

  const exportZip = async () => {
    if (!article) return;
    const zip = new JSZip();
    const slug = article.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30);
    const imgFolder = zip.folder("images");

    article.slots.forEach((slot, index) => {
      if (slot.generatedUrl) {
        const base64Data = slot.generatedUrl.split(',')[1];
        imgFolder?.file(`${slug}-img-${index + 1}.png`, base64Data, { base64: true });
      }
    });

    const manifest = {
      articleTitle: article.title,
      imagePlacements: article.slots.map((s, i) => ({
        fileName: `${slug}-img-${i + 1}.png`,
        paragraphAfter: s.paragraphIndex,
        altText: s.prompt
      }))
    };
    zip.file("manifest.json", JSON.stringify(manifest, null, 2));

    const content = await zip.generateAsync({ type: "blob" });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = `${slug}-assets.zip`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <Sparkles size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">BlogVisualAI</h1>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Intelligent Image Enhancer</p>
            </div>
          </div>
          
          {article && (
            <div className="flex items-center gap-3">
              <button 
                onClick={handleBatchGenerate}
                disabled={article.slots.every(s => s.generatedUrl)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors text-sm font-semibold disabled:opacity-50"
              >
                <RefreshCw size={18} className={article.slots.some(s => s.isGenerating) ? "animate-spin" : ""} />
                Generate All
              </button>
              <button 
                onClick={exportZip}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-semibold shadow-sm"
              >
                <Download size={18} />
                Export Assets
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-6">
        {!article ? (
          <div className="max-w-2xl mx-auto mt-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">Elevate your content with AI visuals</h2>
              <p className="text-slate-600 text-lg">Paste your article text below. We'll analyze the structure and automatically generate professional images tailored to your content.</p>
            </div>
            
            <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-200 space-y-4">
              <div className="flex items-center gap-2 text-indigo-600 font-bold mb-1">
                <FileText size={20} />
                <span>Article Content</span>
              </div>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste your blog article or draft here..."
                className="w-full h-80 p-4 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all resize-none text-slate-700 leading-relaxed"
              />
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !inputText.trim()}
                className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-lg shadow-indigo-200"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Analyzing Content...
                  </>
                ) : (
                  <>
                    <Sparkles size={22} />
                    Analyze & Suggest Visuals
                  </>
                )}
              </button>
              {error && <p className="text-red-500 text-center text-sm font-medium">{error}</p>}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
            {/* Left: Article View */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden max-h-[85vh]">
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <span className="font-bold text-slate-700 flex items-center gap-2">
                  <Layout size={18} />
                  Article Preview
                </span>
                <span className="text-xs text-slate-400 font-medium">Click + to add visuals manually</span>
              </div>
              <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-thin">
                <ArticleViewer 
                  paragraphs={article.paragraphs} 
                  slots={article.slots} 
                  onAddSlot={addManualSlot} 
                />
              </div>
            </div>

            {/* Right: Visual Planner */}
            <div className="flex flex-col gap-6 max-h-[85vh] overflow-y-auto pr-2 scrollbar-thin">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <ImageIcon className="text-indigo-600" size={24} />
                  Visual Plan
                  <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full">{article.slots.length} Slots</span>
                </h3>
              </div>
              
              <div className="space-y-4 pb-12">
                {article.slots.map((slot) => (
                  <ImageSlotCard
                    key={slot.id}
                    slot={slot}
                    onUpdate={(updates) => updateSlot(slot.id, updates)}
                    onRemove={() => removeSlot(slot.id)}
                    onGenerate={() => generateSingleImage(slot.id)}
                    onEdit={(prompt) => handleEditImage(slot.id, prompt)}
                  />
                ))}
                
                {article.slots.length === 0 && (
                  <div className="bg-slate-100 border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-400">
                    No image slots identified. Click + in the preview to add one.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
