'use client';

import React, { useState, useRef } from 'react';
import { ShowcaseCue, CreateShowcasePayload } from '@/types/showcase';
import {
  X,
  UploadCloud,
  Camera,
  Image as ImageIcon,
  Star,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
} from 'lucide-react';

interface ShowcaseUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCueCreated: (cue: ShowcaseCue) => void;
}

export const ShowcaseUploadModal: React.FC<ShowcaseUploadModalProps> = ({
  isOpen,
  onClose,
  onCueCreated,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [dateCrafted, setDateCrafted] = useState(
    new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
  );
  const [selectedTag, setSelectedTag] = useState<string>('Snooker');
  const [isFeatured, setIsFeatured] = useState(false);

  // Specifications state
  const [shaftWood, setShaftWood] = useState('Professional Ash');
  const [shaftGrade, setShaftGrade] = useState('Professional');
  const [length, setLength] = useState('58" (147cm)');
  const [weight, setWeight] = useState('18.0 oz (510g)');
  const [tipSize, setTipSize] = useState('9.5mm Century Pro');
  const [ferrule, setFerrule] = useState('Aviation Grade Titanium');
  const [buttWood, setButtWood] = useState('Solid African Gaboon Ebony');
  const [joint, setJoint] = useState('3/4 Quick-Release Brass Joint');
  const [splices, setSplices] = useState('4-Way Mexican Snakewood');
  const [veneers, setVeneers] = useState('Double Sycamore & Jet Black');
  const [engraving, setEngraving] = useState('');
  const [caseName, setCaseName] = useState('');

  // UI state
  const [isUploading, setIsUploading] = useState(false);
  const [processingImage, setProcessingImage] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [useUrlInput, setUseUrlInput] = useState(false);

  if (!isOpen) return null;

  // Process & compress file upload client-side into WebP/JPEG data URL
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select a valid image file (JPEG, PNG, or WebP).');
      return;
    }

    setProcessingImage(true);
    setErrorMessage('');

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1200;
          const MAX_HEIGHT = 900;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height = Math.round((height * MAX_WIDTH) / width);
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width = Math.round((width * MAX_HEIGHT) / height);
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
            setImageUrl(dataUrl);
          } else {
            setImageUrl(event.target?.result as string);
          }
        } catch {
          setImageUrl(event.target?.result as string);
        } finally {
          setProcessingImage(false);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.onerror = () => {
      setErrorMessage('Failed to read image file. Please try another.');
      setProcessingImage(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!title.trim()) {
      setErrorMessage('Please provide a cue title / build name.');
      return;
    }

    if (!imageUrl.trim()) {
      setErrorMessage('Please upload a photo of the completed custom cue.');
      return;
    }

    const payload: CreateShowcasePayload = {
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      description: description.trim() || `${title} hand-crafted by Master Cue artisans.`,
      imageUrl: imageUrl.trim(),
      playerName: playerName.trim() || undefined,
      dateCrafted: dateCrafted.trim() || undefined,
      tags: [selectedTag],
      isFeatured,
      specs: {
        shaftWood,
        shaftGrade,
        length,
        weight,
        tipSize,
        ferrule,
        buttWood,
        joint,
        splices,
        veneers: veneers || undefined,
        engraving: engraving.trim() || undefined,
        caseName: caseName.trim() || undefined,
      },
      cueConfig: {
        largeSplices: splices.includes('4-Way') ? 4 : splices.includes('1-Way') ? 1 : 0,
        endButtJoin: joint.includes('End Butt') || joint.includes('Threaded'),
        engraving: engraving.trim() || undefined,
      },
    };

    try {
      setIsUploading(true);
      const res = await fetch('/api/admin/showcase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to upload custom cue build.');
      }

      onCueCreated(data.cue);
      onClose();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Error uploading showcase cue');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div
      id="showcase-upload-modal-backdrop"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl text-slate-100 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-white flex items-center gap-2">
                <span>Upload Recent Custom Cue</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 uppercase tracking-wider">
                  Showcase Gallery
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Publish a newly finished bespoke build to the customer inspiration showcase.
              </p>
            </div>
          </div>
          <button
            type="button"
            id="close-upload-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[80vh] space-y-6">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-2.5 text-xs text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* SECTION 1: PHOTO UPLOAD ZONE */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              1. Custom Cue Photograph <span className="text-amber-400">*</span>
            </label>

            {imageUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 aspect-[16/9] max-h-64 flex items-center justify-center group">
                <img
                  src={imageUrl}
                  alt="Uploaded custom cue preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1.5 shadow"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Change Photo</span>
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => !useUrlInput && fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center transition cursor-pointer ${
                  processingImage
                    ? 'border-amber-500 bg-amber-500/5'
                    : 'border-slate-700 hover:border-amber-500/60 bg-slate-950/50 hover:bg-slate-950'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {processingImage ? (
                  <div className="space-y-2 py-4">
                    <Loader2 className="w-8 h-8 animate-spin text-amber-400 mx-auto" />
                    <p className="text-xs font-bold text-slate-300">Optimizing and preparing image...</p>
                  </div>
                ) : (
                  <div className="space-y-2 py-2">
                    <div className="w-12 h-12 rounded-2xl bg-slate-800 text-amber-400 flex items-center justify-center mx-auto border border-slate-700">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">
                        Click to upload photograph or drag &amp; drop
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Supports high-resolution JPEG, PNG, or WebP workshop photos
                      </span>
                    </div>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setUseUrlInput(!useUrlInput);
                        }}
                        className="text-[11px] text-amber-400 hover:underline"
                      >
                        {useUrlInput ? '← Use file upload instead' : 'Or paste an image web URL →'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {useUrlInput && !imageUrl && (
              <div className="pt-1 flex gap-2">
                <input
                  type="url"
                  placeholder="https://example.com/cue-photo.jpg"
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      setImageUrl((e.target as HTMLInputElement).value);
                    }
                  }}
                  onBlur={(e) => {
                    if (e.target.value) setImageUrl(e.target.value);
                  }}
                />
              </div>
            )}
          </div>

          {/* SECTION 2: CUE BUILD DETAILS */}
          <div className="space-y-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              2. Build Information
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Cue Title / Build Name <span className="text-amber-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. The Crucible Master Reserve"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Subtitle / Highlight Tagline
                </label>
                <input
                  type="text"
                  placeholder="e.g. 4-Splice Mexican Snakewood on 100-Year Ebony"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Customer / Player Reference
                </label>
                <input
                  type="text"
                  placeholder="e.g. Crafted for Liam H., Sheffield"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Date Completed
                </label>
                <input
                  type="text"
                  placeholder="e.g. November 2026"
                  value={dateCrafted}
                  onChange={(e) => setDateCrafted(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Category Tag
                </label>
                <select
                  value={selectedTag}
                  onChange={(e) => setSelectedTag(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="Snooker">Snooker</option>
                  <option value="English Pool">English 8-Ball Pool</option>
                  <option value="American 9-Ball">American 9-Ball Pool</option>
                  <option value="Tournament Reserve">Tournament Reserve</option>
                  <option value="Exotic Woods">Exotic Woods</option>
                </select>
              </div>

              <div className="flex items-center gap-3 pt-5">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-200">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-500 focus:ring-amber-500 bg-slate-950 border-slate-700"
                  />
                  <span>Mark as Featured Build (Pinned to Showcase Top)</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Crafting Story &amp; Details
              </label>
              <textarea
                rows={2}
                placeholder="Share any details about the grain arrows, timber seasoning, balance point, or workshop finish..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-500 resize-none"
              />
            </div>
          </div>

          {/* SECTION 3: TECHNICAL SPECIFICATIONS */}
          <div className="space-y-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              3. Cue Specifications
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">Shaft Wood</label>
                <input
                  type="text"
                  value={shaftWood}
                  onChange={(e) => setShaftWood(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">Joint Style</label>
                <input
                  type="text"
                  value={joint}
                  onChange={(e) => setJoint(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">Length</label>
                <input
                  type="text"
                  value={length}
                  onChange={(e) => setLength(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">Weight</label>
                <input
                  type="text"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">Tip &amp; Ferrule</label>
                <input
                  type="text"
                  value={tipSize}
                  onChange={(e) => setTipSize(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">Splice Wood</label>
                <input
                  type="text"
                  value={splices}
                  onChange={(e) => setSplices(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">Butt Timber</label>
                <input
                  type="text"
                  value={buttWood}
                  onChange={(e) => setButtWood(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">Veneers</label>
                <input
                  type="text"
                  value={veneers}
                  onChange={(e) => setVeneers(e.target.value)}
                  placeholder="e.g. Double Sycamore"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">Plate Engraving</label>
                <input
                  type="text"
                  value={engraving}
                  onChange={(e) => setEngraving(e.target.value)}
                  placeholder="e.g. CUSTOM MADE"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-showcase-cue-btn"
              disabled={isUploading || processingImage}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold uppercase tracking-wider shadow-md shadow-amber-500/20 transition disabled:opacity-50 flex items-center gap-2 cursor-pointer"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4" />
                  <span>Publish to Showcase</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
