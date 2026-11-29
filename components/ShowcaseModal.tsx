'use client';

import React, { useState, useEffect } from 'react';
import { ShowcaseCue } from '@/types/showcase';
import {
  X,
  Camera,
  Star,
  Sparkles,
  Sliders,
  ChevronRight,
  ShieldCheck,
  Search,
  Loader2,
  Headphones,
  CheckCircle2,
} from 'lucide-react';

interface ShowcaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyShowcaseCue: (cue: ShowcaseCue) => void;
  onOpenConsultation?: () => void;
}

export const ShowcaseModal: React.FC<ShowcaseModalProps> = ({
  isOpen,
  onClose,
  onApplyShowcaseCue,
  onOpenConsultation,
}) => {
  const [cues, setCues] = useState<ShowcaseCue[]>([]);
  const [loading, setLoading] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCue, setSelectedCue] = useState<ShowcaseCue | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const fetchShowcase = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/showcase?_t=${Date.now()}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.cues)) {
          setCues(data.cues);
          if (data.cues.length > 0 && !selectedCue) {
            setSelectedCue(data.cues[0]);
          }
        }
      } catch (err) {
        console.error('Failed to load showcase cues:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchShowcase();
  }, [isOpen]);

  if (!isOpen) return null;

  const q = searchQuery.toLowerCase().trim();
  const filteredCues = cues.filter((c) => {
    if (categoryFilter === 'featured' && !c.isFeatured) return false;
    if (categoryFilter !== 'all' && categoryFilter !== 'featured') {
      const hasTag = c.tags?.some((t) => t.toLowerCase().includes(categoryFilter.toLowerCase()));
      if (!hasTag) return false;
    }
    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      (c.subtitle || '').toLowerCase().includes(q) ||
      (c.playerName || '').toLowerCase().includes(q) ||
      (c.specs.shaftWood || '').toLowerCase().includes(q) ||
      (c.specs.splices || '').toLowerCase().includes(q) ||
      (c.specs.buttWood || '').toLowerCase().includes(q)
    );
  });

  return (
    <div
      id="showcase-modal-backdrop"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl text-slate-900 overflow-hidden my-auto flex flex-col max-h-[92vh] border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 sm:px-8 py-4 border-b border-slate-200 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-950 flex items-center gap-2">
                <span>Recent Workshop Builds</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200 uppercase tracking-wider">
                  Showcase Gallery
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Explore authentic custom cues hand-crafted in our workshop. Load any build directly into your studio.
              </p>
            </div>
          </div>
          <button
            type="button"
            id="close-showcase-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200 text-slate-400 hover:text-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="px-5 sm:px-8 py-3 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {(
              [
                { id: 'all', label: 'All Builds' },
                { id: 'Snooker', label: 'Snooker' },
                { id: 'English Pool', label: 'English Pool' },
                { id: 'featured', label: '★ Featured' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setCategoryFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  categoryFilter === f.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search wood, player, style..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 transition"
            />
          </div>
        </div>

        {/* Modal Content */}
        <div className="overflow-y-auto p-5 sm:p-8 space-y-6">
          {loading ? (
            <div className="py-20 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-amber-500 mx-auto" />
              <p className="text-xs font-bold text-slate-500">Loading custom cue showcase...</p>
            </div>
          ) : filteredCues.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <Camera className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">No Custom Builds Found</h3>
              <p className="text-xs text-slate-500">
                {q ? `No cues matching "${q}". Try clearing search.` : 'No builds in this filter.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredCues.map((c) => (
                <div
                  key={c.id}
                  className="bg-slate-50 border border-slate-200 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between group"
                >
                  <div>
                    {/* Image Area */}
                    <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                      <img
                        src={c.imageUrl}
                        alt={c.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                        {c.isFeatured && (
                          <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-amber-500 text-slate-950 shadow flex items-center gap-1">
                            <Star className="w-3 h-3 fill-slate-950" />
                            <span>Featured Masterpiece</span>
                          </span>
                        )}
                        {c.tags?.map((t, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-950/80 backdrop-blur text-white border border-slate-700"
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      {c.dateCrafted && (
                        <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md bg-slate-950/80 backdrop-blur text-[10px] font-mono text-slate-300 border border-slate-700">
                          {c.dateCrafted}
                        </div>
                      )}
                    </div>

                    {/* Card Body */}
                    <div className="p-5 space-y-4">
                      <div>
                        <h3 className="text-base font-black text-slate-950">{c.title}</h3>
                        {c.subtitle && (
                          <p className="text-xs text-amber-700 font-semibold">{c.subtitle}</p>
                        )}
                        {c.playerName && (
                          <p className="text-[11px] text-slate-500 font-medium pt-1">
                            📍 {c.playerName}
                          </p>
                        )}
                      </div>

                      {/* Technical Specifications Matrix */}
                      <div className="grid grid-cols-2 gap-2 text-[11px] bg-white p-3 rounded-2xl border border-slate-200/80">
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">
                            Shaft Timber
                          </span>
                          <span className="font-semibold text-slate-900 truncate block">
                            {c.specs.shaftWood}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">
                            Joint Style
                          </span>
                          <span className="font-semibold text-slate-900 truncate block">
                            {c.specs.joint}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">
                            Length &amp; Weight
                          </span>
                          <span className="font-semibold text-slate-900 block">
                            {c.specs.length} • {c.specs.weight}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">
                            Tip &amp; Ferrule
                          </span>
                          <span className="font-semibold text-slate-900 truncate block">
                            {c.specs.tipSize}
                          </span>
                        </div>
                        <div className="col-span-2 pt-1 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-slate-400 text-[10px]">
                            Splices: <strong className="text-slate-800">{c.specs.splices || 'Plain Ebony'}</strong>
                          </span>
                          {c.specs.engraving && (
                            <span className="text-[10px] text-amber-800 font-mono">
                              Engraved: &quot;{c.specs.engraving}&quot;
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Crafting Story */}
                      {c.description && (
                        <p className="text-xs text-slate-600 leading-relaxed italic bg-amber-50/50 p-3 rounded-xl border border-amber-100/70">
                          &quot;{c.description}&quot;
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="p-5 pt-0 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onApplyShowcaseCue(c)}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-xs transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Customize This Design</span>
                    </button>

                    {onOpenConsultation && (
                      <button
                        type="button"
                        onClick={onOpenConsultation}
                        title="Talk to craftsman about this cue"
                        className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-200 text-slate-700 hover:text-slate-950 transition cursor-pointer"
                      >
                        <Headphones className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer Reassurance */}
        <div className="px-5 sm:px-8 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between text-xs text-slate-600 gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>All Master Cue bespoke builds are backed by our Lifetime Craftsmanship Guarantee</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="font-bold text-slate-700 hover:text-slate-950 hover:underline cursor-pointer"
          >
            Back to Customizer Studio
          </button>
        </div>
      </div>
    </div>
  );
};
