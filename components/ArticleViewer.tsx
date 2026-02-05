
import React from 'react';
import { Plus, Image as ImageIcon } from 'lucide-react';
import { ImageSlot } from '../types';

interface ArticleViewerProps {
  paragraphs: string[];
  slots: ImageSlot[];
  onAddSlot: (index: number) => void;
}

export const ArticleViewer: React.FC<ArticleViewerProps> = ({ paragraphs, slots, onAddSlot }) => {
  return (
    <div className="prose prose-slate max-w-none">
      {paragraphs.map((para, index) => {
        const paragraphSlots = slots.filter(s => s.paragraphIndex === index);
        
        return (
          <React.Fragment key={index}>
            {index === 0 ? (
              <h2 className="text-3xl font-extrabold text-slate-900 mb-8 leading-tight">
                {para}
              </h2>
            ) : (
              <p className="text-slate-700 leading-relaxed text-lg mb-6">
                {para}
              </p>
            )}

            {/* Insertion Point */}
            <div className="relative group">
              <div className="absolute left-1/2 -translate-x-1/2 -top-3 hidden group-hover:flex">
                <button
                  onClick={() => onAddSlot(index)}
                  className="bg-indigo-600 text-white rounded-full p-1.5 shadow-lg hover:scale-110 transition-transform flex items-center gap-1 pr-3"
                >
                  <Plus size={16} />
                  <span className="text-[10px] font-bold uppercase">Add Visual</span>
                </button>
              </div>
              
              <div className="space-y-4 my-8">
                {paragraphSlots.map(slot => (
                  <div 
                    key={slot.id} 
                    className="w-full bg-slate-50 border-2 border-dashed border-indigo-200 rounded-xl p-4 flex flex-col items-center justify-center min-h-[120px] transition-colors"
                  >
                    {slot.generatedUrl ? (
                      <div className="w-full space-y-2">
                        <img 
                          src={slot.generatedUrl} 
                          alt={slot.prompt} 
                          className="w-full h-48 object-cover rounded-lg shadow-sm"
                        />
                        <p className="text-[10px] text-slate-400 font-mono truncate px-1">
                          IMAGE SLOT: {slot.type.toUpperCase()}
                        </p>
                      </div>
                    ) : (
                      <div className="text-center">
                        <ImageIcon size={32} className="text-indigo-300 mx-auto mb-2" />
                        <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
                          Visual Enhancement Pending
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1 max-w-[200px] mx-auto italic">
                          "{slot.reason}"
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
