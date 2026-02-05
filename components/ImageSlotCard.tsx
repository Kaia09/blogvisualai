
import React, { useState } from 'react';
import { 
  Trash2, 
  Settings2, 
  Sparkles, 
  Loader2, 
  ChevronRight, 
  RefreshCcw,
  Edit3,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { ImageSlot, ImageType } from '../types';

interface ImageSlotCardProps {
  slot: ImageSlot;
  onUpdate: (updates: Partial<ImageSlot>) => void;
  onRemove: () => void;
  onGenerate: () => void;
  onEdit: (prompt: string) => void;
}

export const ImageSlotCard: React.FC<ImageSlotCardProps> = ({ 
  slot, 
  onUpdate, 
  onRemove, 
  onGenerate,
  onEdit 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editInput, setEditInput] = useState('');
  const [showEditForm, setShowEditForm] = useState(false);

  const handleEditSubmit = () => {
    if (editInput.trim()) {
      onEdit(editInput);
      setEditInput('');
      setShowEditForm(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all hover:shadow-md">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
        <div className="flex items-center gap-3">
          <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-widest ${
            slot.type === ImageType.TECHNICAL ? 'bg-blue-100 text-blue-700' :
            slot.type === ImageType.DATA_CHART ? 'bg-emerald-100 text-emerald-700' :
            slot.type === ImageType.PROCESS_FLOW ? 'bg-amber-100 text-amber-700' :
            'bg-purple-100 text-purple-700'
          }`}>
            {slot.type.replace('_', ' ')}
          </span>
          <span className="text-slate-400 text-xs font-medium italic truncate max-w-[150px]">
            {slot.reason}
          </span>
        </div>
        <button 
          onClick={onRemove}
          className="text-slate-300 hover:text-red-500 transition-colors p-1"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="p-4 space-y-4">
        {slot.generatedUrl ? (
          <div className="relative group rounded-xl overflow-hidden aspect-video bg-slate-100">
            <img 
              src={slot.generatedUrl} 
              alt={slot.prompt}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <button 
                onClick={() => setShowEditForm(!showEditForm)}
                className="bg-white/90 p-2 rounded-full text-slate-800 hover:bg-white transition-all transform hover:scale-110"
                title="Edit visual with prompt"
              >
                <Edit3 size={20} />
              </button>
              <button 
                onClick={onGenerate}
                className="bg-white/90 p-2 rounded-full text-slate-800 hover:bg-white transition-all transform hover:scale-110"
                title="Regenerate"
              >
                <RefreshCcw size={20} />
              </button>
            </div>
            {slot.isGenerating && (
              <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center">
                <Loader2 className="animate-spin text-indigo-600" size={32} />
              </div>
            )}
          </div>
        ) : (
          <div className="aspect-video bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center p-6 space-y-3">
            {slot.isGenerating ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="animate-spin text-indigo-600" size={32} />
                <p className="text-xs font-bold text-slate-400 animate-pulse">CRAFTING VISUAL...</p>
              </div>
            ) : (
              <>
                <Sparkles className="text-indigo-300" size={32} />
                <button
                  onClick={onGenerate}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                >
                  Generate Concept
                </button>
              </>
            )}
          </div>
        )}

        {/* Prompt Editor */}
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <Settings2 size={12} />
            Visual Blueprint
          </label>
          {isEditing ? (
            <textarea
              autoFocus
              value={slot.prompt}
              onBlur={() => setIsEditing(false)}
              onChange={(e) => onUpdate({ prompt: e.target.value })}
              className="w-full p-3 bg-slate-50 border border-indigo-100 rounded-xl text-xs text-slate-700 focus:ring-2 focus:ring-indigo-100 outline-none resize-none"
              rows={3}
            />
          ) : (
            <div 
              onClick={() => setIsEditing(true)}
              className="p-3 bg-slate-50 border border-transparent rounded-xl text-xs text-slate-600 hover:border-indigo-100 cursor-text transition-all line-clamp-2"
            >
              {slot.prompt}
            </div>
          )}
        </div>

        {/* Edit Form for existing image */}
        {showEditForm && (
          <div className="pt-2 border-t border-slate-100 animate-in slide-in-from-top-2 duration-300">
            <div className="flex gap-2">
              <input 
                type="text"
                placeholder="e.g. 'Add a retro filter' or 'Make it more blue'..."
                value={editInput}
                onChange={(e) => setEditInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleEditSubmit()}
                className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300"
              />
              <button 
                onClick={handleEditSubmit}
                disabled={!editInput.trim()}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 disabled:opacity-50"
              >
                Apply
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
