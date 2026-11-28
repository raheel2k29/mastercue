'use client';

import React, { useState } from 'react';
import { CueConfiguration } from '@/types/cue';
import { ContactMethod, PreferredTime, ConsultationRecord } from '@/types/consultation';
import { formatCueWeight } from '@/lib/cueEngine';
import {
  X,
  Phone,
  MessageSquare,
  Video,
  Mail,
  Clock,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Headphones,
  Loader2,
  Calendar,
  AlertCircle,
} from 'lucide-react';

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  cue: CueConfiguration;
  estimatedPrice: number;
  customer?: { fullName?: string; email?: string; phone?: string } | null;
}

const CONTACT_METHODS: { id: ContactMethod; label: string; icon: any; hint: string }[] = [
  { id: 'phone', label: 'Phone Call', icon: Phone, hint: 'Direct telephone call' },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquare, hint: 'Chat or voice call' },
  { id: 'video', label: 'Video Call', icon: Video, hint: 'Google Meet / Zoom' },
  { id: 'email', label: 'Email Advice', icon: Mail, hint: 'Detailed written reply' },
];

const PREFERRED_TIMES: { id: PreferredTime; label: string; sub: string }[] = [
  { id: 'morning', label: 'Morning', sub: '9am – 12pm GMT' },
  { id: 'afternoon', label: 'Afternoon', sub: '12pm – 5pm GMT' },
  { id: 'evening', label: 'Evening', sub: '5pm – 8pm GMT' },
  { id: 'anytime', label: 'Anytime', sub: 'First available slot' },
];

const TOPICS = [
  'Shaft Taper & Tip Diameter',
  'Wood Species & Arrow Grain',
  'Cue Balance Point & Weight',
  'Joint Styles & Extensions',
  'Tournament Cases & Bundles',
  'General Build Advice',
];

export const ConsultationModal: React.FC<ConsultationModalProps> = ({
  isOpen,
  onClose,
  cue,
  estimatedPrice,
  customer,
}) => {
  const [fullName, setFullName] = useState(customer?.fullName || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [email, setEmail] = useState(customer?.email || '');
  const [method, setMethod] = useState<ContactMethod>('phone');
  const [preferredTime, setPreferredTime] = useState<PreferredTime>('anytime');
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['Shaft Taper & Tip Diameter']);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedConsultation, setSubmittedConsultation] = useState<ConsultationRecord | null>(null);

  if (!isOpen) return null;

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!phone.trim()) {
      setErrorMessage('Please enter your phone or WhatsApp number.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          preferredMethod: method,
          preferredTime,
          topics: selectedTopics,
          notes,
          cue,
          estimatedPrice,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit consultation request');
      }

      setSubmittedConsultation(data.consultation);
    } catch (err: any) {
      setErrorMessage(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setSubmittedConsultation(null);
    setErrorMessage('');
    onClose();
  };

  return (
    <div
      id="consultation-modal-backdrop"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={handleResetAndClose}
    >
      <div
        id="consultation-modal-card"
        className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-700 shrink-0">
              <Headphones className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>Talk Through Your Custom Build</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Free
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                1-on-1 consultation with our British master cue maker before building.
              </p>
            </div>
          </div>
          <button
            type="button"
            id="close-consultation-modal-btn"
            onClick={handleResetAndClose}
            className="p-1.5 rounded-xl hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-6 space-y-5">
          {submittedConsultation ? (
            /* --- SUCCESS STATE --- */
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-600 mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-mono font-bold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full inline-block">
                  Reference: #{submittedConsultation.consultationNumber}
                </span>
                <h4 className="text-xl font-extrabold text-slate-950 pt-1">
                  Consultation Request Received!
                </h4>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Thank you, <strong className="text-slate-900">{submittedConsultation.fullName}</strong>. Our Master Craftsman will contact you via{' '}
                  <strong className="text-slate-900 capitalize">{submittedConsultation.preferredMethod}</strong> ({submittedConsultation.phone}) within 24 business hours to discuss your custom cue.
                </p>
              </div>

              {/* Attached Cue Summary Card */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-2 max-w-md mx-auto">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>Attached Custom Cue Design</span>
                  </span>
                  <span className="font-mono font-bold text-amber-800">
                    Est. £{submittedConsultation.estimatedPrice}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                  <div>
                    <span className="text-slate-400 block">Shaft:</span>
                    <span className="font-semibold text-slate-900">{submittedConsultation.cue.shaft?.name || 'Unselected'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Joint &amp; Length:</span>
                    <span className="font-semibold text-slate-900">{submittedConsultation.cue.buttJoint?.name} • {submittedConsultation.cue.length?.name || '58"'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Weight:</span>
                    <span className="font-semibold text-slate-900">{formatCueWeight(submittedConsultation.cue.weight)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Splices:</span>
                    <span className="font-semibold text-slate-900">{submittedConsultation.cue.largeSplices ? `${submittedConsultation.cue.largeSplices}-Way Splice` : 'Plain Ebony'}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  id="consultation-success-return-btn"
                  onClick={handleResetAndClose}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition cursor-pointer"
                >
                  Return to Studio
                </button>
              </div>
            </div>
          ) : (
            /* --- REQUEST FORM --- */
            <form onSubmit={handleSubmit} className="space-y-5">
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Automatically Attached Cue Specs Banner */}
              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-bold text-slate-900">
                      Your Current Studio Design Is Automatically Attached
                    </span>
                    <span className="font-mono font-extrabold text-amber-900 bg-white/90 border border-amber-200 px-2 py-0.5 rounded-md">
                      {cue.shaft ? `Est. £${estimatedPrice}` : 'Shaft pending'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    {cue.shaft?.name || 'Unselected Shaft'} • {cue.buttJoint?.name || '1-Piece'} • {formatCueWeight(cue.weight)} • {cue.largeSplices ? `${cue.largeSplices}-Way Splice` : 'Plain Ebony'}. Our craftsman will review these exact specs with you on the call.
                  </p>
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  1. Your Contact Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="consultation-name-input"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ronnie O'Sullivan"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Phone / WhatsApp Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      id="consultation-phone-input"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+44 7700 900077"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 transition"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      id="consultation-email-input"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ronnie@example.com"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 transition"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Method Preference */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider">
                  2. How Would You Prefer to Speak?
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CONTACT_METHODS.map((m) => {
                    const Icon = m.icon;
                    const isSelected = method === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMethod(m.id)}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'border-amber-500 bg-amber-50/80 ring-2 ring-amber-500/30'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <Icon className={`w-4 h-4 ${isSelected ? 'text-amber-600' : 'text-slate-500'}`} />
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>}
                        </div>
                        <div className="mt-2">
                          <span className="font-bold text-xs text-slate-900 block">{m.label}</span>
                          <span className="text-[10px] text-slate-500 block">{m.hint}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preferred Time Window */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider">
                  3. Preferred Time of Day
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PREFERRED_TIMES.map((t) => {
                    const isSelected = preferredTime === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setPreferredTime(t.id)}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                          isSelected
                            ? 'border-amber-500 bg-amber-50/80 ring-2 ring-amber-500/30'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <span className="font-bold text-xs text-slate-900 block">{t.label}</span>
                        <span className="text-[10px] text-slate-500 block">{t.sub}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Discussion Topics */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider">
                  4. What Would You Like Advice On? (Optional)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {TOPICS.map((topic) => {
                    const isSelected = selectedTopics.includes(topic);
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => toggleTopic(topic)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition cursor-pointer ${
                          isSelected
                            ? 'border-amber-500 bg-amber-500 text-slate-950 font-bold shadow-2xs'
                            : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isSelected ? `✓ ${topic}` : `+ ${topic}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Specific Questions or Playing Style Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. I play English 8-ball and want advice on forward weight vs balance point..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 transition resize-none"
                />
              </div>

              {/* Trust Callout & Submit Button */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>100% Free • No Purchase Obligation</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-sky-600 shrink-0" />
                    <span>Call within 24h</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    className="flex-1 py-3 rounded-2xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="submit-consultation-btn"
                    disabled={isSubmitting}
                    className="flex-2 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-lg transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                        <span>Sending Request...</span>
                      </>
                    ) : (
                      <>
                        <Phone className="w-4 h-4" />
                        <span>Request Craftsman Call</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
