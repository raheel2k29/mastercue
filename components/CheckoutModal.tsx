'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Lock,
  ArrowRight,
  Printer,
  Copy,
  Check,
  PackageCheck,
  AlertCircle,
  Sparkles,
  User,
  UserCheck,
  Eye,
  EyeOff,
  Zap,
  Clock,
  Briefcase,
  Shield,
  Info,
} from 'lucide-react';
import { CueConfiguration, CueCase } from '@/types/cue';
import { OrderRecord } from '@/types/order';
import { formatCueWeight } from '@/lib/cueEngine';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cue: CueConfiguration;
  customer?: { id: string; email: string; fullName: string; phone?: string; shippingAddress?: any } | null;
  onOpenConsultation?: () => void;
  price: {
    total: number;
    shaftPrice: number;
    lengthPrice: number;
    buttTimberPrice: number;
    largeSplicePrice: number;
    smallSplicePrice: number;
    largeVeneersPrice: number;
    smallVeneersPrice: number;
    endButtJoinPrice: number;
    domeJointPrice: number;
    ferrulePrice: number;
    tipPrice: number;
    platePrice: number;
    engravingPrice: number;
    miniButtPrice: number;
    extensionsPrice: number;
    priorityServicePrice?: number;
    casePrice?: number;
  };
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cue,
  price,
  customer,
  onOpenConsultation,
}) => {
  // Form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [postcode, setPostcode] = useState('');
  const [country, setCountry] = useState('United Kingdom');
  const [notes, setNotes] = useState('');
  const [accountPassword, setAccountPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [accountCreated, setAccountCreated] = useState(false);
  const [priorityService, setPriorityService] = useState<boolean>(Boolean(cue.priorityService));
  const [selectedCase, setSelectedCase] = useState<CueCase | null>(cue.case || null);
  const [paymentMethod, setPaymentMethod] = useState<'stripe_checkout' | 'invoice_bank_transfer' | 'card_link' | 'paypal'>(
    'stripe_checkout'
  );

  // Synchronize options whenever modal opens or cue prop changes
  useEffect(() => {
    if (isOpen) {
      setPriorityService(Boolean(cue.priorityService));
      setSelectedCase(cue.case || null);
    }
  }, [isOpen, cue.priorityService, cue.case]);

  // Dynamic payable calculation (ensures live update if user toggles turnaround or case in checkout)
  const baseWithoutExtras =
    price.total -
    (price.priorityServicePrice || (cue.priorityService ? 40 : 0)) -
    (price.casePrice || (cue.case?.bundlePrice || 0));
  const currentPriorityPrice = priorityService ? 40 : 0;
  const currentCasePrice = selectedCase && selectedCase.id !== 'case_none' ? (selectedCase.bundlePrice || 0) : 0;
  const payableTotal = baseWithoutExtras + currentPriorityPrice + currentCasePrice;

  // Customer session & account lookup
  const [activeCustomer, setActiveCustomer] = useState<{
    id: string;
    email: string;
    fullName: string;
    phone?: string;
    shippingAddress?: any;
  } | null>(customer || null);
  const [emailAccountExists, setEmailAccountExists] = useState(false);

  // Sync / check customer on open
  useEffect(() => {
    if (isOpen) {
      if (customer) {
        setActiveCustomer(customer);
        setFullName((prev) => prev || customer.fullName || '');
        setEmail((prev) => prev || customer.email || '');
        setPhone((prev) => prev || customer.phone || '');
        if (customer.shippingAddress) {
          setAddressLine1((prev) => prev || customer.shippingAddress.addressLine1 || '');
          setAddressLine2((prev) => prev || customer.shippingAddress.addressLine2 || '');
          setCity((prev) => prev || customer.shippingAddress.city || '');
          setPostcode((prev) => prev || customer.shippingAddress.postcode || '');
          setCountry((prev) => prev || customer.shippingAddress.country || 'United Kingdom');
        }
      } else {
        fetch('/api/customer/me', { cache: 'no-store' })
          .then((r) => r.json())
          .then((data) => {
            if (data.authenticated && data.customer) {
              setActiveCustomer(data.customer);
              setFullName((prev) => prev || data.customer.fullName || '');
              setEmail((prev) => prev || data.customer.email || '');
              setPhone((prev) => prev || data.customer.phone || '');
              if (data.customer.shippingAddress) {
                setAddressLine1((prev) => prev || data.customer.shippingAddress.addressLine1 || '');
                setAddressLine2((prev) => prev || data.customer.shippingAddress.addressLine2 || '');
                setCity((prev) => prev || data.customer.shippingAddress.city || '');
                setPostcode((prev) => prev || data.customer.shippingAddress.postcode || '');
                setCountry((prev) => prev || data.customer.shippingAddress.country || 'United Kingdom');
              }
            }
          })
          .catch(() => {});
      }
    }
  }, [isOpen, customer]);

  // Debounced email lookup for guest checkout
  useEffect(() => {
    if (!activeCustomer && email.includes('@') && email.length > 5) {
      const timer = setTimeout(() => {
        fetch(`/api/customer/check-email?email=${encodeURIComponent(email.trim().toLowerCase())}`)
          .then((r) => r.json())
          .then((d) => {
            setEmailAccountExists(Boolean(d.exists));
          })
          .catch(() => {});
      }, 350);
      return () => clearTimeout(timer);
    } else {
      setEmailAccountExists(false);
    }
  }, [email, activeCustomer]);

  // Status & Feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);
  const [copied, setCopied] = useState(false);

  // Clear completed order state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setCompletedOrder(null);
      setErrorMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleModalClose = () => {
    setCompletedOrder(null);
    setErrorMessage(null);
    onClose();
  };

  const handleCopyOrderNumber = () => {
    if (!completedOrder) return;
    navigator.clipboard.writeText(completedOrder.orderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validation
    if (!fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!phone.trim()) {
      setErrorMessage('Please enter a phone number for courier delivery.');
      return;
    }
    if (!addressLine1.trim()) {
      setErrorMessage('Please enter your delivery street address.');
      return;
    }
    if (!city.trim()) {
      setErrorMessage('Please enter your delivery city.');
      return;
    }
    if (!postcode.trim()) {
      setErrorMessage('Please enter your postal / ZIP code.');
      return;
    }
    // Password is only validated if a new unauthenticated customer chooses to create an account
    if (!activeCustomer && !emailAccountExists && accountPassword && accountPassword.trim().length < 6) {
      setErrorMessage('Account password must be at least 6 characters long.');
      return;
    }

    try {
      setIsSubmitting(true);

      const updatedCue: CueConfiguration = {
        ...cue,
        priorityService,
        case: selectedCase,
      };

      const payload = {
        customer: {
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          addressLine1: addressLine1.trim(),
          addressLine2: addressLine2.trim(),
          city: city.trim(),
          postcode: postcode.trim().toUpperCase(),
          country: country.trim(),
        },
        cue: updatedCue,
        pricing: {
          ...price,
          priorityServicePrice: currentPriorityPrice,
          casePrice: currentCasePrice,
          total: payableTotal,
          currency: '£',
        },
        serviceLevel: priorityService ? 'priority' : 'standard',
        targetCompletionWeeks: priorityService ? 6 : 12,
        paymentMethod,
        notes: notes.trim(),
        accountPassword: (!activeCustomer && !emailAccountExists && accountPassword) ? accountPassword.trim() : undefined,
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit order. Please try again.');
      }

      if (data.stripeCheckoutUrl) {
        window.location.href = data.stripeCheckoutUrl;
        return;
      }

      setCompletedOrder(data.order);
      setAccountCreated(Boolean(data.accountCreated));
    } catch (err: any) {
      setErrorMessage(err.message || 'Something went wrong while submitting your order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="relative w-8 h-8 rounded-xl flex items-center justify-center shrink-0">
              <img
                src="/images/mastercue-emblem.png"
                alt="Master Cue"
                className="w-full h-full object-contain filter drop-shadow-xs"
              />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                {completedOrder ? 'Order Confirmed' : 'Master Cue Bespoke Checkout'}
              </h2>
              <p className="text-[11px] text-slate-500">
                {completedOrder
                  ? 'Your handcrafted cue order has been queued in our master workshop'
                  : 'Fast, secure order placement directly to our workshop'}
              </p>
            </div>
          </div>
          <button
            onClick={handleModalClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        {completedOrder ? (
          /* ================= ORDER CONFIRMATION SCREEN ================= */
          <div className="p-6 sm:p-10 space-y-8 print:p-0">
            {/* Header Banner */}
            <div className="text-center space-y-3">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border-4 border-emerald-100 shadow-sm animate-in zoom-in-50 duration-300">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-2xl font-black text-slate-950">Thank You For Your Order!</h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Your bespoke cue order has been permanently registered in our workshop queue. We have prepared your build sheet.
              </p>
            </div>

            {/* Order Reference Card */}
            <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  Unique Order Reference
                </span>
                <div className="text-2xl font-black font-mono text-slate-950 tracking-wider">
                  {completedOrder.orderNumber}
                </div>
                <span className="text-xs text-amber-900/80">
                  Save this reference for crafting tracking & inquiries.
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyOrderNumber}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-amber-300 hover:bg-amber-100/50 text-xs font-bold text-slate-900 shadow-sm transition active:scale-95"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied Reference' : 'Copy Number'}</span>
              </button>
            </div>

            {/* Priority Fast-Track Banner */}
            {(completedOrder.serviceLevel === 'priority' || completedOrder.cue.priorityService) && (
              <div className="bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-amber-500/5 border border-amber-500/40 rounded-2xl p-4 flex items-center gap-3.5 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-lg flex-shrink-0 shadow-sm">
                  <Zap className="w-5 h-5 fill-slate-950" />
                </div>
                <div>
                  <div className="text-xs font-black text-slate-950 flex items-center gap-2">
                    <span>Priority Workshop Service Activated</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-black uppercase">
                      6 Weeks Guaranteed
                    </span>
                  </div>
                  <div className="text-[11px] text-amber-950 mt-0.5">
                    Your bespoke cue has received top-tier workshop scheduling and will be crafted, hand-spliced, and balanced within 6 weeks.
                  </div>
                </div>
              </div>
            )}

            {/* Account Attached Card */}
            <div className="bg-slate-900 text-white border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-2">
                    <span>Customer Account Activated</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Active
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Your customer account has been created for <span className="text-amber-400 font-semibold">{completedOrder.customer.email}</span>. You can sign in anytime to monitor crafting progress.
                  </div>
                </div>
              </div>
              <a
                href="/account"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold shadow-sm transition whitespace-nowrap active:scale-95 flex-shrink-0"
              >
                <span>Track in Customer Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Specifications Summary Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 border border-slate-200 rounded-2xl p-6">
              {/* Build Specs */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-2 flex items-center gap-2">
                  <PackageCheck className="w-4 h-4 text-amber-600" />
                  Bespoke Cue Specifications
                </h4>
                <div className="text-xs space-y-1.5 text-slate-700">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-slate-500 shrink-0">Shaft Wood:</span>
                    <span className="font-bold text-slate-950 text-right break-words">{completedOrder.cue.shaft?.name}</span>
                  </div>
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-slate-500 shrink-0">Overall Length:</span>
                    <span className="font-bold text-slate-950 text-right break-words">{completedOrder.cue.length?.name}</span>
                  </div>
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-slate-500 shrink-0">Ferrule & Tip:</span>
                    <span className="font-bold text-slate-950 text-right break-words">
                      {completedOrder.cue.ferruleType?.name} ({completedOrder.cue.tipSize?.name}){completedOrder.cue.tip?.name ? ` • ${completedOrder.cue.tip.name}` : ''}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Weight:</span>
                    <span className="font-bold text-slate-950 font-mono">{formatCueWeight(completedOrder.cue.weight)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Butt & Joint:</span>
                    <span className="font-bold text-slate-950">{completedOrder.cue.buttTimber?.name} • {completedOrder.cue.buttJoint?.name}</span>
                  </div>
                  {completedOrder.cue.endButtJoin && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>End Butt Joint:</span>
                      <span>Fitted Brass Thread (+£12)</span>
                    </div>
                  )}
                  {completedOrder.cue.dome && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Dome Joint:</span>
                      <span>Traditional Dome (+£31)</span>
                    </div>
                  )}
                  {completedOrder.cue.largeSpliceMaterial && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Front Splices:</span>
                      <span className="font-bold text-slate-950">
                        {completedOrder.cue.largeSplices}-Splice {completedOrder.cue.largeSpliceMaterial.name}
                      </span>
                    </div>
                  )}
                  {completedOrder.cue.largeVeneers && completedOrder.cue.largeVeneers.filter((v) => v.name && v.name !== 'None').length > 0 && (
                    <div className="pt-1.5 pb-1 border-t border-slate-100">
                      <span className="text-slate-500 block mb-1 text-[11px] font-semibold">🎨 Color Veneer Inlays:</span>
                      <div className="grid grid-cols-2 gap-1.5 pl-1">
                        {completedOrder.cue.largeVeneers.map((v, idx) => {
                          const layerTitles = ['1. Outer', '2. Inlay', '3. Middle', '4. Inner'];
                          if (!v.name || v.name === 'None') return null;
                          return (
                            <div key={idx} className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-0.5 text-[10px] flex justify-between">
                              <span className="text-slate-500">{layerTitles[idx] || `L${idx + 1}`}:</span>
                              <span className="font-bold text-slate-900">{v.name}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {completedOrder.cue.engraving && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Engraved Disc:</span>
                      <span className="font-bold text-amber-700 uppercase tracking-wider">
                        &quot;{completedOrder.cue.engraving}&quot; ({completedOrder.cue.font || 'Roboto'})
                      </span>
                    </div>
                  )}
                  {completedOrder.cue.miniButt && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Mini Butt:</span>
                      <span className="font-bold text-slate-950">{completedOrder.cue.miniButt.name}</span>
                    </div>
                  )}
                  {completedOrder.cue.extensions && completedOrder.cue.extensions.length > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Extensions:</span>
                      <span className="font-bold text-slate-950">{completedOrder.cue.extensions.map(e => e.name).join(', ')}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-500">Workshop Turnaround:</span>
                    <span className={`font-bold ${(completedOrder.serviceLevel === 'priority' || completedOrder.cue.priorityService) ? 'text-amber-700 font-semibold' : 'text-slate-950'}`}>
                      {(completedOrder.serviceLevel === 'priority' || completedOrder.cue.priorityService) ? '⚡ Priority Service (Within 6 Weeks)' : 'Standard (10–12 Weeks)'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Express Courier:</span>
                    <span className="font-bold text-emerald-700">Tracked Express (1–2d UK / 3–5d World)</span>
                  </div>
                  {completedOrder.cue.case && completedOrder.cue.case.id !== 'case_none' && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Bundled Cue Case:</span>
                      <span className="font-bold text-emerald-700">
                        {completedOrder.cue.case.name} (+£{completedOrder.cue.case.bundlePrice})
                      </span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-slate-200 text-[10.5px] text-slate-500 italic">
                    * Natural timber grain, colours, and patterns may vary from the digital representation.
                  </div>
                </div>
              </div>

              {/* Delivery & Payment Details */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-2 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-sky-600" />
                  Delivery & Contact
                </h4>
                <div className="text-xs space-y-1 text-slate-700">
                  <div className="font-bold text-slate-950">{completedOrder.customer.fullName}</div>
                  <div>{completedOrder.customer.email}</div>
                  <div>{completedOrder.customer.phone}</div>
                  <div className="text-slate-500 pt-1">
                    {completedOrder.customer.addressLine1}
                    {completedOrder.customer.addressLine2 ? `, ${completedOrder.customer.addressLine2}` : ''}
                  </div>
                  <div className="text-slate-500">
                    {completedOrder.customer.city}, {completedOrder.customer.postcode}
                  </div>
                  <div className="font-medium text-slate-800">{completedOrder.customer.country}</div>
                  <div className="pt-2 text-slate-500 border-t border-slate-200 flex justify-between">
                    <span>Total Amount:</span>
                    <span className="font-mono text-base font-black text-slate-950">
                      £{completedOrder.pricing.total}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition shadow-sm w-full sm:w-auto justify-center"
              >
                <Printer className="w-4 h-4" />
                <span>Print Build Summary</span>
              </button>
              <button
                type="button"
                onClick={handleModalClose}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-white text-xs font-extrabold shadow-md transition active:scale-95 w-full sm:w-auto justify-center"
              >
                <span>Customize Another Cue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          /* ================= CHECKOUT FORM ================= */
          <form onSubmit={handleSubmitOrder} className="p-6 sm:p-8 space-y-6">
            {errorMessage && (
              <div className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold animate-in shake">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* LEFT COLUMN: Specification & Price Review (5 Cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                      Bespoke Selection
                    </span>
                    <span className="text-xl font-mono font-black text-white">£{payableTotal}</span>
                  </div>

                  <div className="space-y-2 text-xs divide-y divide-slate-800/80">
                    <div className="flex justify-between items-center pt-1.5 gap-2">
                      <span className="text-slate-400 shrink-0">Shaft Wood:</span>
                      <span className="font-semibold text-white text-right break-words">{cue.shaft?.name}</span>
                    </div>
                    <div className="flex justify-between items-center pt-1.5 gap-2">
                      <span className="text-slate-400 shrink-0">Length:</span>
                      <span className="font-semibold text-white text-right break-words">{cue.length?.name}</span>
                    </div>
                    <div className="flex justify-between items-center pt-1.5 gap-2">
                      <span className="text-slate-400 shrink-0">Ferrule & Tip:</span>
                      <span className="font-semibold text-white text-right break-words">
                        {cue.ferruleType?.name} ({cue.tipSize?.name}){cue.tip?.name ? ` • ${cue.tip.name}` : ''}
                      </span>
                    </div>
                    <div className="flex justify-between pt-1.5">
                      <span className="text-slate-400">Weight:</span>
                      <span className="font-semibold text-amber-400 font-mono">{formatCueWeight(cue.weight)}</span>
                    </div>
                    <div className="flex justify-between pt-1.5">
                      <span className="text-slate-400">Butt & Joint:</span>
                      <span className="font-semibold text-white">{cue.buttTimber?.name} • {cue.buttJoint?.name}</span>
                    </div>
                    {cue.endButtJoin && (
                      <div className="flex justify-between pt-1.5 text-emerald-400 font-medium">
                        <span>End Butt Joint Fitting:</span>
                        <span className="font-mono font-bold">+£12</span>
                      </div>
                    )}
                    {cue.dome && (
                      <div className="flex justify-between pt-1.5 text-emerald-400 font-medium">
                        <span>Dome Joint Surcharge:</span>
                        <span className="font-mono font-bold">+£31</span>
                      </div>
                    )}
                    {cue.largeSpliceMaterial && (
                      <div className="flex justify-between pt-1.5">
                        <span className="text-slate-400">Front Splices:</span>
                        <span className="font-semibold text-white">
                          {cue.largeSplices}-Splice {cue.largeSpliceMaterial.name}
                        </span>
                      </div>
                    )}
                    {cue.largeVeneers && cue.largeVeneers.filter((v) => v.name && v.name !== 'None').length > 0 && (
                      <div className="pt-2 border-t border-slate-800/80">
                        <div className="flex justify-between text-[11px] text-amber-400 font-bold mb-1.5">
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                            <span>🎨 Color Veneer Inlays:</span>
                          </span>
                          {price.largeVeneersPrice > 0 ? (
                            <span className="font-mono text-amber-300 font-bold">+£{price.largeVeneersPrice}</span>
                          ) : (
                            <span className="text-slate-400 font-normal">Included</span>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 pl-1">
                          {cue.largeVeneers.map((v, idx) => {
                            const layerTitles = ['1. Outer', '2. Inlay', '3. Middle', '4. Inner'];
                            if (!v.name || v.name === 'None') return null;
                            return (
                              <div key={idx} className="flex items-center justify-between text-[10px] bg-slate-800 rounded-md px-2 py-1 border border-slate-700/80">
                                <span className="text-slate-400">{layerTitles[idx] || `L${idx + 1}`}:</span>
                                <span className="font-bold text-white flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                                  {v.name}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    {(cue.smallSpliceMaterial || cue.smallSplices > 0) && (
                      <div className="flex justify-between pt-1.5">
                        <span className="text-slate-400">Secondary Splices:</span>
                        <span className="font-semibold text-white">
                          {cue.smallSplices}-Splice {cue.smallSpliceMaterial?.name || 'Secondary'}
                        </span>
                      </div>
                    )}
                    {cue.engraving && (
                      <div className="flex justify-between pt-1.5">
                        <span className="text-slate-400">Engraved Disc:</span>
                        <span className="font-semibold text-amber-400 uppercase tracking-wider truncate max-w-[150px]">
                          &quot;{cue.engraving}&quot; ({cue.font || 'Roboto'})
                        </span>
                      </div>
                    )}
                    {cue.miniButt && (
                      <div className="flex justify-between pt-1.5">
                        <span className="text-slate-400">Mini Butt:</span>
                        <span className="font-semibold text-white">{cue.miniButt.name}</span>
                      </div>
                    )}
                    {cue.extensions && cue.extensions.length > 0 && (
                      <div className="flex justify-between pt-1.5">
                        <span className="text-slate-400">Extensions:</span>
                        <span className="font-semibold text-white">{cue.extensions.map(e => e.name).join(', ')}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-1.5">
                      <span className="text-slate-400">Workshop Crafting:</span>
                      <span className={priorityService ? 'font-bold text-amber-400 flex items-center gap-1' : 'font-semibold text-white'}>
                        {priorityService ? '⚡ Priority Slot (6 Weeks)' : 'Standard Queue (10–12 Weeks)'}
                      </span>
                    </div>
                    <div className="flex justify-between pt-1.5 text-emerald-400 font-medium">
                      <span>Insured Express Courier:</span>
                      <span className="font-bold">FREE (1–2d UK / 3–5d World)</span>
                    </div>
                    {priorityService && (
                      <div className="flex justify-between pt-1.5 text-amber-400 font-medium">
                        <span>Priority Crafting Slot:</span>
                        <span className="font-mono font-bold">+£40</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-1.5">
                      <span className="text-slate-400">Selected Case:</span>
                      <span className={selectedCase && selectedCase.id !== 'case_none' ? 'font-semibold text-emerald-400 truncate max-w-[160px]' : 'font-semibold text-slate-300'}>
                        {selectedCase && selectedCase.id !== 'case_none' ? selectedCase.name : 'Standard Transit Tube'}
                      </span>
                    </div>
                    {selectedCase && selectedCase.id !== 'case_none' && (
                      <div className="flex justify-between pt-1 text-emerald-400 font-medium">
                        <span>Case Bundle Price:</span>
                        <span className="font-mono font-bold">+£{selectedCase.bundlePrice}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-300">Total payable:</span>
                    <span className="font-mono text-2xl font-black text-amber-400">£{payableTotal}</span>
                  </div>
                </div>

                <div className="space-y-2 text-[11px] text-slate-500">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>Master Cue 100% Genuine Handcrafted Guarantee</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-sky-600 flex-shrink-0" />
                    <span>Insured tracked express courier (1–2d UK / 3–5d Int) once handcrafted</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>Custom crafted by Master Craftsman to exact specs</span>
                  </div>
                  <div className="flex items-start gap-2 pt-2 border-t border-slate-800 text-[10.5px] text-slate-400 leading-snug">
                    <Info className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-300">Preview Disclaimer:</strong> Natural timber grain, colours, and splice patterns may vary from this digital studio representation.
                    </span>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Customer Details & Shipping Form (7 Cols) */}
              <div className="lg:col-span-7 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-2">
                  Customer & Shipping Details
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ronnie O'Sullivan"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-bold text-slate-700">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      {activeCustomer && (
                        <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Account Email
                        </span>
                      )}
                    </div>
                    <input
                      type="email"
                      required
                      readOnly={Boolean(activeCustomer)}
                      value={email}
                      onChange={(e) => !activeCustomer && setEmail(e.target.value)}
                      placeholder="e.g. ronnie@example.com"
                      className={`w-full px-3 py-2 text-xs rounded-xl border ${
                        activeCustomer
                          ? 'bg-slate-100 text-slate-700 border-slate-200 cursor-not-allowed font-medium'
                          : 'border-slate-300'
                      } focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Phone Number (for Courier & Tracking SMS) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+44 7700 900077"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Street Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={addressLine1}
                    onChange={(e) => setAddressLine1(e.target.value)}
                    placeholder="House number and street name"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      City <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="London"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Postcode / ZIP <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={postcode}
                      onChange={(e) => setPostcode(e.target.value)}
                      placeholder="SW1A 1AA"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Country <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition bg-white"
                    >
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Ireland">Ireland</option>
                      <option value="United States">United States</option>
                      <option value="Canada">Canada</option>
                      <option value="Australia">Australia</option>
                      <option value="United Arab Emirates">United Arab Emirates</option>
                      <option value="Pakistan">Pakistan</option>
                      <option value="China">China</option>
                      <option value="Hong Kong">Hong Kong</option>
                      <option value="Thailand">Thailand</option>
                      <option value="Germany">Germany</option>
                      <option value="France">France</option>
                      <option value="Other">Other (Global Express)</option>
                    </select>
                  </div>
                </div>

                {/* Customer Account Status / Creation */}
                {activeCustomer ? (
                  <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-2.5">
                      <UserCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                      <div>
                        <span className="font-bold text-slate-900 block">
                          Signed In as {activeCustomer.fullName}
                        </span>
                        <span className="text-emerald-700 text-[11px] block">
                          {activeCustomer.email} • This bespoke order will automatically link to your customer account
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex-shrink-0">
                      Account Active
                    </span>
                  </div>
                ) : emailAccountExists ? (
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-5 h-5 text-amber-600 flex-shrink-0" />
                      <div>
                        <span className="font-bold text-slate-900 block">
                          Master Cue Account Found
                        </span>
                        <span className="text-amber-700 text-[11px] block">
                          An account for {email} exists. This order will automatically link to your account dashboard without needing a new password.
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full bg-amber-200/80 text-amber-900 border border-amber-300 flex-shrink-0">
                      Auto-Linked
                    </span>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <User className="w-4 h-4 text-slate-700" />
                        <span className="text-xs font-bold text-slate-900">
                          Create Account to Track Order <span className="text-slate-400 font-normal">(Optional)</span>
                        </span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-bold">
                        Optional
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Set a password if you want to track handcrafting progress and download build sheets in the customer portal. Leave blank to checkout as guest.
                    </p>
                    <div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={accountPassword}
                          onChange={(e) => setAccountPassword(e.target.value)}
                          placeholder="Choose password (min 6 characters) or leave blank"
                          className="w-full pl-9 pr-10 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Turnaround & Service Level Selection */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[11px] font-bold text-slate-700">
                      Workshop Crafting Turnaround
                    </label>
                    <span className="text-[10px] text-slate-500">
                      {priorityService ? '⚡ Priority Slot Allocated' : 'Standard Queue'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setPriorityService(false)}
                      className={`p-3 rounded-xl border text-left transition ${
                        !priorityService
                          ? 'border-amber-500 bg-amber-50/70 ring-1 ring-amber-500'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">Standard Handcrafting</span>
                        {!priorityService && <Check className="w-4 h-4 text-amber-600" />}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">10–12 weeks handcrafting</div>
                      <div className="text-[11px] font-bold text-slate-900 mt-1">Included (Free)</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPriorityService(true)}
                      className={`p-3 rounded-xl border text-left transition relative ${
                        priorityService
                          ? 'border-amber-500 bg-gradient-to-br from-amber-500/10 via-amber-100/40 to-amber-50 ring-2 ring-amber-500 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-950 flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                          <span>Priority Service</span>
                        </span>
                        {priorityService && <Check className="w-4 h-4 text-amber-600" />}
                      </div>
                      <div className="text-[11px] text-amber-950 font-medium mt-0.5">Ready within 6 weeks</div>
                      <div className="text-[11px] font-bold text-amber-800 font-mono mt-1">+£40 Expedited</div>
                    </button>
                  </div>
                  <p className="text-[10.5px] text-slate-500 mt-1.5 flex items-center gap-1">
                    <Truck className="w-3 h-3 text-sky-600 shrink-0" />
                    <span>Express courier dispatch (1–2 days UK / 3–5 days International) begins once handcrafting and quality oil-curing are complete.</span>
                  </p>
                </div>


                {/* Special Crafting Notes */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-bold text-slate-700">
                      Special Crafting / Balance Preferences (Optional)
                    </label>
                    {onOpenConsultation && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenConsultation();
                        }}
                        className="text-[10.5px] font-semibold text-amber-700 hover:text-amber-900 underline cursor-pointer"
                      >
                        Talk with our craftsman →
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Preferred balance point, slight taper adjustment, or delivery notes"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition resize-none"
                  />
                </div>

                {/* Payment Option */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                    Select Payment Method
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <label
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
                        paymentMethod === 'stripe_checkout'
                          ? 'border-amber-500 bg-amber-50/60 ring-2 ring-amber-500/20'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'stripe_checkout'}
                        onChange={() => setPaymentMethod('stripe_checkout')}
                        className="mt-0.5 text-amber-600 focus:ring-amber-500"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-slate-900">Card / Apple & Google Pay</span>
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Instant
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 leading-snug">
                          Live automated checkout via Stripe. Supports Apple Pay, Google Pay, Visa, Mastercard, Amex.
                        </div>
                      </div>
                    </label>

                    <label
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
                        paymentMethod === 'invoice_bank_transfer'
                          ? 'border-amber-500 bg-amber-50/60 ring-2 ring-amber-500/20'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'invoice_bank_transfer'}
                        onChange={() => setPaymentMethod('invoice_bank_transfer')}
                        className="mt-0.5 text-amber-600 focus:ring-amber-500"
                      />
                      <div className="space-y-1">
                        <div className="font-bold text-slate-900">Direct Bank Transfer (BACS)</div>
                        <div className="text-[11px] text-slate-500 leading-snug">
                          Official workshop invoice & UK bank account details (Sort Code & Account Number).
                        </div>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Submit Action */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-slate-950 hover:bg-slate-900 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Connecting to Workshop Checkout...</span>
                      </>
                    ) : paymentMethod === 'stripe_checkout' ? (
                      <>
                        <Lock className="w-3.5 h-3.5 text-amber-400" />
                        <span>Pay with Card / Apple & Google Pay • £{payableTotal}</span>
                        <ArrowRight className="w-4 h-4 text-amber-400" />
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-amber-400" />
                        <span>Place Bespoke Order • £{payableTotal}</span>
                        <ArrowRight className="w-4 h-4 text-amber-400" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
