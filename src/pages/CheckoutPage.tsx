import React, { useState } from 'react';
import { formatINR } from '../data/catalog';
import { AddressInfo, PaymentMethod, useStore } from '../store/StoreContext';
import { ProductImage } from '../components/ProductImage';

const INDIAN_STATES = [
  'KARNATAKA',
  'MAHARASHTRA',
  'DELHI',
  'TAMIL NADU',
  'TELANGANA',
  'WEST BENGAL',
  'GUJARAT',
  'UTTAR PRADESH',
  'RAJASTHAN',
  'KERALA',
  'HARYANA',
  'PUNJAB',
];

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function CheckoutPage() {
  const {
    address,
    userEmail,
    userPhone,
    selectedCartItems,
    selectedSubtotal,
    selectedItemCount,
    updateCartQty,
    removeFromCart,
    placeOrder,
    goBack,
    navigate,
    showToast,
  } = useStore();

  // Step 1: Shipping & Contact Form State
  const [fullName, setFullName] = useState(address.name || '');
  const [phone, setPhone] = useState(address.phone || userPhone || '');
  const [email, setEmail] = useState(address.email || userEmail || '');
  const [line1, setLine1] = useState(address.line1 || '');
  const [landmark, setLandmark] = useState(address.landmark || '');
  const [city, setCity] = useState(address.city || 'Bengaluru');
  const [stateName, setStateName] = useState(address.state || 'KARNATAKA');
  const [pincode, setPincode] = useState(address.pincode || '');
  const [instructions, setInstructions] = useState(address.instructions || '');

  // Step 2: Payment Form State
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('hdfc-card');
  const [cardMode, setCardMode] = useState<'saved' | 'new'>('saved');
  const [savedCvv, setSavedCvv] = useState('123');
  const [cardHolder, setCardHolder] = useState(address.name || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [upiVerified, setUpiVerified] = useState(true);
  const [bankName, setBankName] = useState('SBI');

  // Step 3: Delivery, Promo & GST State
  const [deliverySpeed, setDeliverySpeed] = useState<'prime' | 'express'>('prime');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [wantGst, setWantGst] = useState(false);
  const [gstNumber, setGstNumber] = useState('');

  // Validation error state
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const deliveryFee = deliverySpeed === 'express' ? 99 : 0;
  const deliveryLabel = deliverySpeed === 'express' ? 'Today by 9 PM' : 'Tomorrow, 15 Dec';
  const bankDiscount = paymentMethod === 'hdfc-card' && selectedSubtotal >= 5000 ? 2000 : 0;
  const promoDiscount =
    appliedPromo === 'SAVE500'
      ? Math.min(500, selectedSubtotal)
      : appliedPromo === 'AMAZON10'
        ? Math.min(1500, Math.round(selectedSubtotal * 0.1))
        : 0;

  const orderTotal = Math.max(0, selectedSubtotal - bankDiscount - promoDiscount + deliveryFee);

  const clearFieldError = (key: string) => {
    setFormErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleApplyPromo = (codeOverride?: string) => {
    const code = (codeOverride ?? promoInput).trim().toUpperCase();
    if (!code) {
      showToast('Enter a promo code such as SAVE500 or AMAZON10');
      return;
    }
    if (code === 'SAVE500' || code === 'AMAZON10') {
      setAppliedPromo(code);
      setPromoInput(code);
      showToast(`Promo code ${code} applied!`);
    } else {
      showToast('Invalid code. Try SAVE500 or AMAZON10');
    }
  };

  const handleVerifyUpi = () => {
    const clean = upiId.trim();
    if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(clean)) {
      setUpiVerified(false);
      setFormErrors((prev) => ({ ...prev, upiId: 'Enter a valid UPI ID (e.g. name@okicici)' }));
      return;
    }
    clearFieldError('upiId');
    setUpiVerified(true);
    showToast(`Verified UPI ID ${clean}`);
  };

  const validatePurchaseForm = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Enter the recipient full name.';
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address for order confirmation.';
    }
    if (!line1.trim() || line1.trim().length < 6) {
      nextErrors.line1 = 'Enter your house/flat number and street address.';
    }
    if (!city.trim()) {
      nextErrors.city = 'Enter your city.';
    }
    if (!/^\d{6}$/.test(pincode.trim())) {
      nextErrors.pincode = 'Enter a valid 6-digit PIN code.';
    }

    if (paymentMethod === 'hdfc-card') {
      if (cardMode === 'saved') {
        if (!/^\d{3}$/.test(savedCvv.trim())) {
          nextErrors.savedCvv = 'Enter the 3-digit CVV for your saved card.';
        }
      } else {
        if (!cardHolder.trim()) {
          nextErrors.cardHolder = 'Enter the name printed on the card.';
        }
        const rawDigits = cardNumber.replace(/\D/g, '');
        if (rawDigits.length !== 16) {
          nextErrors.cardNumber = 'Enter a valid 16-digit card number.';
        }
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry.trim())) {
          nextErrors.cardExpiry = 'Enter expiry as MM/YY.';
        }
        if (!/^\d{3,4}$/.test(cardCvv.trim())) {
          nextErrors.cardCvv = 'Enter a 3-digit CVV.';
        }
      }
    } else if (paymentMethod === 'upi') {
      if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) {
        nextErrors.upiId = 'Enter a valid UPI ID (e.g. yourname@bank).';
      }
    }

    if (wantGst && gstNumber.trim().length > 0 && gstNumber.trim().length < 15) {
      nextErrors.gstNumber = 'Enter a valid 15-character GSTIN or uncheck GST invoice.';
    }

    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handlePlaceOrder = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (selectedCartItems.length === 0) {
      showToast('Your cart has no items selected');
      navigate('cart');
      return;
    }

    if (!validatePurchaseForm()) {
      showToast('Please fix the highlighted fields in the purchase form');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const updatedAddress: AddressInfo = {
      name: fullName.trim(),
      phone: phone.replace(/\D/g, '').slice(-10),
      email: email.trim(),
      line1: line1.trim(),
      landmark: landmark.trim(),
      city: city.trim(),
      state: stateName,
      pincode: pincode.trim(),
      instructions: instructions.trim(),
    };

    const cardLast4 = cardMode === 'new' ? cardNumber.replace(/\D/g, '').slice(-4) : '4821';
    const paymentDetail =
      paymentMethod === 'hdfc-card'
        ? cardMode === 'new'
          ? `Card ending in ${cardLast4}`
          : 'HDFC Credit Card ending in 4821'
        : paymentMethod === 'upi'
          ? `UPI (${upiId.trim()})`
          : undefined;

    placeOrder(paymentMethod, {
      address: updatedAddress,
      bankName,
      paymentDetail,
      promoCode: appliedPromo ?? undefined,
      promoDiscount,
      deliveryFee,
      deliveryLabel,
      gstNumber: wantGst ? gstNumber.trim().toUpperCase() : undefined,
    });
  };

  const errorCount = Object.keys(formErrors).length;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface-canvas md:bg-light-surface-subtle text-light-on-surface">
      {/* Focused Checkout Header */}
      <header className="bg-light-surface border-b border-light-outline sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1 rounded-md border border-light-outline-strong bg-light-surface-tint hover:bg-light-surface-subtle text-light-on-surface font-label text-label-sm px-2.5 py-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                arrow_back
              </span>
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-baseline gap-0.5 shrink-0 cursor-pointer"
            >
              <span className="font-headline text-headline-md md:text-headline-lg text-light-on-surface tracking-tight">
                amazon
              </span>
              <span className="font-body text-body-sm text-link-hover font-semibold">.in</span>
            </button>
          </div>
          <h1 className="font-title md:font-headline text-title-sm md:text-headline-lg text-light-on-surface tabular-nums truncate">
            Checkout (<span className="md:text-link-teal">{selectedItemCount} items</span>)
          </h1>
          <span
            className="material-symbols-outlined text-title-md md:text-headline-md text-light-on-surface-muted shrink-0"
            aria-label="Secure checkout"
          >
            lock
          </span>
        </div>
      </header>

      {selectedCartItems.length === 0 ? (
        <main className="flex-1 max-w-2xl w-full mx-auto px-page-margin py-section">
          <div className="bg-light-surface border border-light-outline rounded-md p-8 text-center flex flex-col items-center gap-4">
            <span className="material-symbols-outlined text-display-lg text-light-on-surface-muted" aria-hidden="true">
              shopping_bag
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">No items selected for purchase</h2>
            <p className="text-body-md text-light-on-surface-muted">
              Add a product to your cart or click Buy Now on any item to complete your purchase.
            </p>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg px-6 py-2.5 cursor-pointer"
            >
              Continue shopping
            </button>
          </div>
        </main>
      ) : (
        <form onSubmit={handlePlaceOrder} noValidate className="flex-1 flex flex-col">
          {/* Mobile Top Order Summary & CTA */}
          <section className="md:hidden bg-light-surface p-gutter-lg flex flex-col gap-gutter-md border-b border-light-outline mb-gutter-sm">
            <button
              type="submit"
              className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg py-2.5 shadow-sm cursor-pointer"
            >
              Place your order · {formatINR(orderTotal, true)}
            </button>

            <div className="flex flex-col gap-1 text-body-sm tabular-nums">
              <div className="flex justify-between text-light-on-surface-muted">
                <span>Items ({selectedItemCount}):</span>
                <span>{formatINR(selectedSubtotal, true)}</span>
              </div>
              <div className="flex justify-between text-light-on-surface-muted">
                <span>Delivery:</span>
                <span className={deliveryFee === 0 ? 'text-success' : 'text-light-on-surface'}>
                  {deliveryFee === 0 ? '₹0.00' : formatINR(deliveryFee, true)}
                </span>
              </div>
              {bankDiscount > 0 && (
                <div className="flex justify-between text-light-on-surface-muted">
                  <span>Bank Instant Discount:</span>
                  <span className="text-success">-{formatINR(bankDiscount, true)}</span>
                </div>
              )}
              {promoDiscount > 0 && (
                <div className="flex justify-between text-light-on-surface-muted">
                  <span>Promo ({appliedPromo}):</span>
                  <span className="text-success">-{formatINR(promoDiscount, true)}</span>
                </div>
              )}
              <div className="border-t border-light-outline pt-1.5 flex justify-between font-headline text-headline-md text-deal-red">
                <span>Order Total:</span>
                <span>{formatINR(orderTotal, true)}</span>
              </div>
            </div>
          </section>

          {/* Main 2-Column Purchase Form */}
          <main className="flex-1 max-w-6xl w-full mx-auto md:px-page-margin md:py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-sm md:gap-gutter-xl items-start pb-section">
            {/* Left Column: Steps 1-3 */}
            <div className="lg:col-span-8 flex flex-col gap-gutter-sm md:gap-gutter-lg">
              {/* Validation Error Summary Banner */}
              {errorCount > 0 && (
                <div
                  role="alert"
                  className="bg-light-surface border-2 border-deal-red rounded-md p-gutter-md flex items-start gap-3"
                >
                  <span className="material-symbols-outlined text-deal-red text-headline-sm shrink-0" aria-hidden="true">
                    error
                  </span>
                  <div className="flex flex-col gap-0.5 text-body-sm">
                    <p className="font-title text-deal-red">
                      Please review {errorCount} {errorCount === 1 ? 'field' : 'fields'} before placing your order
                    </p>
                    <p className="text-light-on-surface-muted">
                      Check the highlighted shipping or payment details below.
                    </p>
                  </div>
                </div>
              )}

              {/* Step 1: Shipping & Contact Information Form */}
              <section className="bg-light-surface md:border md:border-light-outline md:rounded-md p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2 border-b border-light-outline pb-3">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-squid-ink text-on-squid-ink font-title text-label-md inline-flex items-center justify-center shrink-0">
                      1
                    </span>
                    <h2 className="font-headline text-title-md md:text-headline-md text-light-on-surface">
                      Shipping &amp; Contact Details
                    </h2>
                  </div>
                  <div className="hidden sm:flex items-center gap-1.5 text-label-sm">
                    {[
                      { city: 'Bengaluru', state: 'KARNATAKA', pin: '560001' },
                      { city: 'Mumbai', state: 'MAHARASHTRA', pin: '400001' },
                      { city: 'New Delhi', state: 'DELHI', pin: '110001' },
                    ].map((preset) => (
                      <button
                        key={preset.pin}
                        type="button"
                        onClick={() => {
                          setCity(preset.city);
                          setStateName(preset.state);
                          setPincode(preset.pin);
                          clearFieldError('city');
                          clearFieldError('pincode');
                        }}
                        className={`px-2 py-0.5 rounded-xs border cursor-pointer transition-colors ${
                          pincode === preset.pin
                            ? 'border-amazon-orange bg-light-surface-tint text-light-on-surface font-semibold'
                            : 'border-light-outline text-link-teal hover:bg-light-surface-subtle'
                        }`}
                      >
                        {preset.city}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div className="flex flex-col gap-1 md:col-span-2">
                    <label htmlFor="pf-fullname" className="font-label text-label-md text-light-on-surface">
                      Full name (First and Last name) <span className="text-deal-red">*</span>
                    </label>
                    <input
                      id="pf-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        clearFieldError('fullName');
                      }}
                      placeholder="e.g. Aarav Sharma"
                      className={`rounded-sm border px-3 py-2 text-body-md bg-light-surface focus:outline-none focus:ring-2 focus:ring-search-amber ${
                        formErrors.fullName ? 'border-deal-red' : 'border-light-outline-strong'
                      }`}
                    />
                    {formErrors.fullName && <span className="text-body-sm text-deal-red">{formErrors.fullName}</span>}
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="pf-phone" className="font-label text-label-md text-light-on-surface">
                      Mobile number <span className="text-deal-red">*</span>
                    </label>
                    <div className="flex">
                      <span className="inline-flex items-center px-2.5 rounded-l-sm border border-r-0 border-light-outline-strong bg-light-surface-tint text-body-sm text-light-on-surface-muted tabular-nums">
                        +91
                      </span>
                      <input
                        id="pf-phone"
                        type="tel"
                        maxLength={10}
                        required
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                          clearFieldError('phone');
                        }}
                        placeholder="10-digit mobile number"
                        className={`flex-1 min-w-0 rounded-r-sm border px-3 py-2 text-body-md tabular-nums bg-light-surface focus:outline-none focus:ring-2 focus:ring-search-amber ${
                          formErrors.phone ? 'border-deal-red' : 'border-light-outline-strong'
                        }`}
                      />
                    </div>
                    {formErrors.phone && <span className="text-body-sm text-deal-red">{formErrors.phone}</span>}
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="pf-email" className="font-label text-label-md text-light-on-surface">
                      Email address (for invoice &amp; updates) <span className="text-deal-red">*</span>
                    </label>
                    <input
                      id="pf-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError('email');
                      }}
                      placeholder="you@example.com"
                      className={`rounded-sm border px-3 py-2 text-body-md bg-light-surface focus:outline-none focus:ring-2 focus:ring-search-amber ${
                        formErrors.email ? 'border-deal-red' : 'border-light-outline-strong'
                      }`}
                    />
                    {formErrors.email && <span className="text-body-sm text-deal-red">{formErrors.email}</span>}
                  </div>

                  <div className="flex flex-col gap-1 md:col-span-2">
                    <label htmlFor="pf-line1" className="font-label text-label-md text-light-on-surface">
                      Flat, House no., Building, Street, Area <span className="text-deal-red">*</span>
                    </label>
                    <input
                      id="pf-line1"
                      type="text"
                      required
                      value={line1}
                      onChange={(e) => {
                        setLine1(e.target.value);
                        clearFieldError('line1');
                      }}
                      placeholder="42, 12th Main Road, HAL 2nd Stage, Indiranagar"
                      className={`rounded-sm border px-3 py-2 text-body-md bg-light-surface focus:outline-none focus:ring-2 focus:ring-search-amber ${
                        formErrors.line1 ? 'border-deal-red' : 'border-light-outline-strong'
                      }`}
                    />
                    {formErrors.line1 && <span className="text-body-sm text-deal-red">{formErrors.line1}</span>}
                  </div>

                  <div className="flex flex-col gap-1 md:col-span-2">
                    <label htmlFor="pf-landmark" className="font-label text-label-md text-light-on-surface">
                      Landmark <span className="text-light-on-surface-muted font-body">(optional)</span>
                    </label>
                    <input
                      id="pf-landmark"
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="e.g. Near Indiranagar Metro Station"
                      className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-md bg-light-surface focus:outline-none focus:ring-2 focus:ring-search-amber"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="pf-city" className="font-label text-label-md text-light-on-surface">
                      Town / City <span className="text-deal-red">*</span>
                    </label>
                    <input
                      id="pf-city"
                      type="text"
                      required
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        clearFieldError('city');
                      }}
                      className={`rounded-sm border px-3 py-2 text-body-md bg-light-surface focus:outline-none focus:ring-2 focus:ring-search-amber ${
                        formErrors.city ? 'border-deal-red' : 'border-light-outline-strong'
                      }`}
                    />
                    {formErrors.city && <span className="text-body-sm text-deal-red">{formErrors.city}</span>}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label htmlFor="pf-state" className="font-label text-label-md text-light-on-surface">
                        State
                      </label>
                      <select
                        id="pf-state"
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className="rounded-sm border border-light-outline-strong px-2.5 py-2 text-body-md bg-light-surface focus:outline-none focus:ring-2 focus:ring-search-amber"
                      >
                        {INDIAN_STATES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="pf-pin" className="font-label text-label-md text-light-on-surface">
                        PIN Code <span className="text-deal-red">*</span>
                      </label>
                      <input
                        id="pf-pin"
                        type="text"
                        maxLength={6}
                        required
                        value={pincode}
                        onChange={(e) => {
                          setPincode(e.target.value.replace(/\D/g, '').slice(0, 6));
                          clearFieldError('pincode');
                        }}
                        placeholder="560001"
                        className={`rounded-sm border px-3 py-2 text-body-md tabular-nums bg-light-surface focus:outline-none focus:ring-2 focus:ring-search-amber ${
                          formErrors.pincode ? 'border-deal-red' : 'border-light-outline-strong'
                        }`}
                      />
                      {formErrors.pincode && <span className="text-body-sm text-deal-red">{formErrors.pincode}</span>}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1 md:col-span-2">
                    <label htmlFor="pf-instructions" className="font-label text-label-md text-light-on-surface">
                      Delivery instructions <span className="text-light-on-surface-muted font-body">(optional)</span>
                    </label>
                    <input
                      id="pf-instructions"
                      type="text"
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      placeholder="e.g. Call on arrival or leave with building security"
                      className="rounded-sm border border-light-outline-strong px-3 py-2 text-body-md bg-light-surface focus:outline-none focus:ring-2 focus:ring-search-amber"
                    />
                  </div>
                </div>
              </section>

              {/* Step 2: Payment Method & Billing Details */}
              <section className="bg-light-surface md:border md:border-light-outline md:rounded-md p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-md">
                <div className="flex items-center gap-3 border-b border-light-outline pb-3">
                  <span className="w-6 h-6 rounded-full bg-link-hover text-on-squid-ink font-title text-label-md inline-flex items-center justify-center shrink-0">
                    2
                  </span>
                  <h2 className="font-headline text-title-md md:text-headline-md text-link-hover">
                    Payment Method
                  </h2>
                </div>

                <div className="flex flex-col gap-gutter-sm md:gap-gutter-md">
                  {/* Credit / Debit Card */}
                  <div
                    className={`p-gutter-md rounded-sm ${
                      paymentMethod === 'hdfc-card'
                        ? 'bg-light-surface-tint border border-amazon-orange'
                        : 'border border-light-outline hover:bg-light-surface-subtle'
                    }`}
                  >
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'hdfc-card'}
                        onChange={() => setPaymentMethod('hdfc-card')}
                        className="mt-1 text-link-teal focus:ring-link-teal"
                      />
                      <div className="flex-1 flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-title text-title-sm text-light-on-surface">
                            Credit or Debit Card (HDFC / Visa / Mastercard / RuPay)
                          </span>
                          <span className="hidden sm:inline font-mono text-mono-sm text-light-on-surface-muted">
                            VISA · MC
                          </span>
                        </div>
                        <p className="text-body-sm text-success">
                          {selectedSubtotal >= 5000
                            ? 'Eligible for ₹2,000 Instant Bank Discount'
                            : 'Instant bank discount applies on orders ₹5,000+'}
                        </p>
                      </div>
                    </label>

                    {paymentMethod === 'hdfc-card' && (
                      <div className="mt-3 pt-3 border-t border-light-outline/70 pl-6 flex flex-col gap-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setCardMode('saved')}
                            className={`px-3 py-1 rounded-sm border text-label-sm cursor-pointer ${
                              cardMode === 'saved'
                                ? 'border-link-teal bg-light-surface text-light-on-surface font-semibold'
                                : 'border-light-outline bg-light-surface-subtle text-light-on-surface-muted'
                            }`}
                          >
                            Saved HDFC Card •••• 4821
                          </button>
                          <button
                            type="button"
                            onClick={() => setCardMode('new')}
                            className={`px-3 py-1 rounded-sm border text-label-sm cursor-pointer ${
                              cardMode === 'new'
                                ? 'border-link-teal bg-light-surface text-light-on-surface font-semibold'
                                : 'border-light-outline bg-light-surface-subtle text-light-on-surface-muted'
                            }`}
                          >
                            + Enter a new card
                          </button>
                        </div>

                        {cardMode === 'saved' ? (
                          <div className="flex flex-wrap items-center gap-3">
                            <label htmlFor="pf-saved-cvv" className="text-body-sm text-light-on-surface">
                              CVV for HDFC Card ending in 4821:
                            </label>
                            <input
                              id="pf-saved-cvv"
                              type="password"
                              maxLength={3}
                              value={savedCvv}
                              onChange={(e) => {
                                setSavedCvv(e.target.value.replace(/\D/g, '').slice(0, 3));
                                clearFieldError('savedCvv');
                              }}
                              className={`w-20 rounded-xs border px-2.5 py-1 text-center font-mono text-body-sm bg-light-surface ${
                                formErrors.savedCvv ? 'border-deal-red' : 'border-light-outline-strong'
                              }`}
                            />
                            {formErrors.savedCvv && (
                              <span className="text-body-sm text-deal-red">{formErrors.savedCvv}</span>
                            )}
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="flex flex-col gap-1 sm:col-span-2">
                              <label htmlFor="pf-cardholder" className="text-label-sm text-light-on-surface">
                                Name on card
                              </label>
                              <input
                                id="pf-cardholder"
                                type="text"
                                value={cardHolder}
                                onChange={(e) => {
                                  setCardHolder(e.target.value);
                                  clearFieldError('cardHolder');
                                }}
                                placeholder="Name as printed on card"
                                className={`rounded-sm border px-3 py-1.5 text-body-sm bg-light-surface ${
                                  formErrors.cardHolder ? 'border-deal-red' : 'border-light-outline-strong'
                                }`}
                              />
                              {formErrors.cardHolder && (
                                <span className="text-body-sm text-deal-red">{formErrors.cardHolder}</span>
                              )}
                            </div>

                            <div className="flex flex-col gap-1 sm:col-span-2">
                              <label htmlFor="pf-cardnum" className="text-label-sm text-light-on-surface">
                                Card number
                              </label>
                              <input
                                id="pf-cardnum"
                                type="text"
                                inputMode="numeric"
                                maxLength={19}
                                value={cardNumber}
                                onChange={(e) => {
                                  setCardNumber(formatCardNumber(e.target.value));
                                  clearFieldError('cardNumber');
                                }}
                                placeholder="4532 1900 8821 4821"
                                className={`rounded-sm border px-3 py-1.5 text-body-sm font-mono bg-light-surface ${
                                  formErrors.cardNumber ? 'border-deal-red' : 'border-light-outline-strong'
                                }`}
                              />
                              {formErrors.cardNumber && (
                                <span className="text-body-sm text-deal-red">{formErrors.cardNumber}</span>
                              )}
                            </div>

                            <div className="flex flex-col gap-1">
                              <label htmlFor="pf-exp" className="text-label-sm text-light-on-surface">
                                Expiry date (MM/YY)
                              </label>
                              <input
                                id="pf-exp"
                                type="text"
                                inputMode="numeric"
                                maxLength={5}
                                value={cardExpiry}
                                onChange={(e) => {
                                  setCardExpiry(formatExpiry(e.target.value));
                                  clearFieldError('cardExpiry');
                                }}
                                placeholder="08/29"
                                className={`rounded-sm border px-3 py-1.5 text-body-sm font-mono bg-light-surface ${
                                  formErrors.cardExpiry ? 'border-deal-red' : 'border-light-outline-strong'
                                }`}
                              />
                              {formErrors.cardExpiry && (
                                <span className="text-body-sm text-deal-red">{formErrors.cardExpiry}</span>
                              )}
                            </div>

                            <div className="flex flex-col gap-1">
                              <label htmlFor="pf-cvv" className="text-label-sm text-light-on-surface">
                                CVV
                              </label>
                              <input
                                id="pf-cvv"
                                type="password"
                                inputMode="numeric"
                                maxLength={4}
                                value={cardCvv}
                                onChange={(e) => {
                                  setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4));
                                  clearFieldError('cardCvv');
                                }}
                                placeholder="123"
                                className={`rounded-sm border px-3 py-1.5 text-body-sm font-mono bg-light-surface ${
                                  formErrors.cardCvv ? 'border-deal-red' : 'border-light-outline-strong'
                                }`}
                              />
                              {formErrors.cardCvv && (
                                <span className="text-body-sm text-deal-red">{formErrors.cardCvv}</span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* UPI */}
                  <div
                    className={`p-gutter-md rounded-sm ${
                      paymentMethod === 'upi'
                        ? 'bg-light-surface-tint border border-amazon-orange'
                        : 'border border-light-outline hover:bg-light-surface-subtle'
                    }`}
                  >
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'upi'}
                        onChange={() => setPaymentMethod('upi')}
                        className="mt-1 text-link-teal focus:ring-link-teal"
                      />
                      <div className="flex flex-col gap-0.5">
                        <span className="font-title text-title-sm text-light-on-surface">
                          UPI (Google Pay, PhonePe, Paytm, Amazon Pay UPI)
                        </span>
                        <span className="text-body-sm text-light-on-surface-muted">
                          Instant payment request to your UPI app
                        </span>
                      </div>
                    </label>
                    {paymentMethod === 'upi' && (
                      <div className="mt-3 pl-6 flex flex-col gap-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={upiId}
                            onChange={(e) => {
                              setUpiId(e.target.value);
                              setUpiVerified(false);
                              clearFieldError('upiId');
                            }}
                            placeholder="yourname@okicici"
                            className={`flex-1 min-w-[200px] rounded-sm border px-3 py-1.5 text-body-sm bg-light-surface ${
                              formErrors.upiId ? 'border-deal-red' : 'border-light-outline-strong'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={handleVerifyUpi}
                            className="rounded-md border border-light-outline-strong bg-light-surface hover:bg-light-surface-subtle px-3 py-1.5 font-label text-label-sm cursor-pointer"
                          >
                            Verify UPI
                          </button>
                        </div>
                        {upiVerified && !formErrors.upiId && (
                          <span className="text-body-sm text-success flex items-center gap-1">
                            <span
                              className="material-symbols-outlined text-title-sm"
                              style={{ fontVariationSettings: "'FILL' 1" }}
                              aria-hidden="true"
                            >
                              check_circle
                            </span>
                            Verified UPI handle
                          </span>
                        )}
                        {formErrors.upiId && <span className="text-body-sm text-deal-red">{formErrors.upiId}</span>}
                      </div>
                    )}
                  </div>

                  {/* Net Banking */}
                  <div
                    className={`p-gutter-md rounded-sm ${
                      paymentMethod === 'netbanking'
                        ? 'bg-light-surface-tint border border-amazon-orange'
                        : 'border border-light-outline hover:bg-light-surface-subtle'
                    }`}
                  >
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'netbanking'}
                        onChange={() => setPaymentMethod('netbanking')}
                        className="mt-1 text-link-teal focus:ring-link-teal"
                      />
                      <div className="flex flex-col gap-1">
                        <span className="font-title text-title-sm text-light-on-surface">Net Banking</span>
                        <span className="text-body-sm text-light-on-surface-muted">
                          SBI, HDFC, ICICI, Axis, Kotak, and 40+ Indian banks
                        </span>
                      </div>
                    </label>
                    {paymentMethod === 'netbanking' && (
                      <div className="mt-2.5 pl-6">
                        <select
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          className="w-full sm:w-64 rounded-sm border border-light-outline-strong bg-light-surface text-body-sm py-1.5 px-2.5"
                        >
                          <option value="SBI">State Bank of India</option>
                          <option value="HDFC">HDFC Bank</option>
                          <option value="ICICI">ICICI Bank</option>
                          <option value="Axis">Axis Bank</option>
                          <option value="Kotak">Kotak Mahindra Bank</option>
                        </select>
                      </div>
                    )}
                  </div>

                  {/* Cash on Delivery */}
                  <label
                    className={`flex items-start gap-3 p-gutter-md rounded-sm cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'bg-light-surface-tint border border-amazon-orange'
                        : 'border border-light-outline hover:bg-light-surface-subtle'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="mt-1 text-link-teal focus:ring-link-teal"
                    />
                    <div className="flex flex-col gap-0.5">
                      <span className="font-title text-title-sm text-light-on-surface">
                        Cash on Delivery / Pay on Delivery
                      </span>
                      <span className="text-body-sm text-light-on-surface-muted">
                        Cash, UPI Scan &amp; Pay available at your doorstep
                      </span>
                    </div>
                  </label>
                </div>
              </section>

              {/* Step 3: Delivery Speed, Promo Code & Review Items */}
              <section className="bg-light-surface md:border md:border-light-outline md:rounded-md p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-md">
                <div className="flex items-center gap-3 border-b border-light-outline pb-3">
                  <span className="w-6 h-6 rounded-full bg-squid-ink text-on-squid-ink font-title text-label-md inline-flex items-center justify-center shrink-0">
                    3
                  </span>
                  <h2 className="font-headline text-title-md md:text-headline-md text-light-on-surface">
                    Delivery Speed, Offers &amp; Order Items
                  </h2>
                </div>

                {/* Delivery Speed Choice */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label
                    className={`flex items-start gap-2.5 p-3 rounded-sm border cursor-pointer ${
                      deliverySpeed === 'prime'
                        ? 'border-amazon-orange bg-light-surface-tint'
                        : 'border-light-outline hover:bg-light-surface-subtle'
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliverySpeed"
                      checked={deliverySpeed === 'prime'}
                      onChange={() => setDeliverySpeed('prime')}
                      className="mt-1 text-link-teal"
                    />
                    <div className="text-body-sm">
                      <p className="font-title text-success">Tomorrow, 15 Dec — FREE</p>
                      <p className="text-light-on-surface-muted">
                        <span className="text-prime-blue font-title">prime</span> 1-Day Delivery
                      </p>
                    </div>
                  </label>
                  <label
                    className={`flex items-start gap-2.5 p-3 rounded-sm border cursor-pointer ${
                      deliverySpeed === 'express'
                        ? 'border-amazon-orange bg-light-surface-tint'
                        : 'border-light-outline hover:bg-light-surface-subtle'
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliverySpeed"
                      checked={deliverySpeed === 'express'}
                      onChange={() => setDeliverySpeed('express')}
                      className="mt-1 text-link-teal"
                    />
                    <div className="text-body-sm">
                      <p className="font-title text-light-on-surface">Today by 9 PM — ₹99</p>
                      <p className="text-light-on-surface-muted">Same-Day Priority Courier</p>
                    </div>
                  </label>
                </div>

                {/* Promo Code & GST Invoice */}
                <div className="border-t border-light-outline pt-4 flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="pf-promo" className="font-label text-label-md text-light-on-surface">
                      Gift card or Promotional code
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        id="pf-promo"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                        placeholder="Enter SAVE500 or AMAZON10"
                        className="flex-1 min-w-[180px] rounded-sm border border-light-outline-strong px-3 py-1.5 text-body-sm bg-light-surface uppercase"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyPromo()}
                        className="rounded-md border border-light-outline-strong bg-light-surface-tint hover:bg-light-surface-subtle px-4 py-1.5 font-label text-label-sm cursor-pointer"
                      >
                        Apply
                      </button>
                      {appliedPromo && (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedPromo(null);
                            setPromoInput('');
                          }}
                          className="text-body-sm text-deal-red hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-body-sm text-light-on-surface-muted">
                      <span>Quick apply:</span>
                      <button
                        type="button"
                        onClick={() => handleApplyPromo('SAVE500')}
                        className="text-link-teal hover:underline cursor-pointer font-mono text-mono-sm"
                      >
                        SAVE500
                      </button>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => handleApplyPromo('AMAZON10')}
                        className="text-link-teal hover:underline cursor-pointer font-mono text-mono-sm"
                      >
                        AMAZON10
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 pt-1">
                    <label className="flex items-center gap-2 text-body-sm text-light-on-surface cursor-pointer">
                      <input
                        type="checkbox"
                        checked={wantGst}
                        onChange={(e) => {
                          setWantGst(e.target.checked);
                          clearFieldError('gstNumber');
                        }}
                        className="rounded-xs border-light-outline-strong text-link-teal"
                      />
                      <span>Use GST Invoice for business purchase (save up to 28%)</span>
                    </label>
                    {wantGst && (
                      <div className="pl-6 flex flex-col gap-1">
                        <input
                          type="text"
                          maxLength={15}
                          value={gstNumber}
                          onChange={(e) => {
                            setGstNumber(e.target.value.toUpperCase());
                            clearFieldError('gstNumber');
                          }}
                          placeholder="15-digit GSTIN (e.g. 29ABCDE1234F1Z5)"
                          className={`w-full sm:w-72 rounded-sm border px-3 py-1.5 text-body-sm font-mono bg-light-surface ${
                            formErrors.gstNumber ? 'border-deal-red' : 'border-light-outline-strong'
                          }`}
                        />
                        {formErrors.gstNumber && (
                          <span className="text-body-sm text-deal-red">{formErrors.gstNumber}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Items in Purchase */}
                <div className="border-t border-light-outline pt-4 flex flex-col gap-3">
                  <p className="text-body-md text-success font-title">
                    Guaranteed delivery: {deliveryLabel}
                  </p>
                  {selectedCartItems.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex items-center justify-between gap-3 border border-light-outline/70 rounded-sm p-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-14 bg-light-surface-subtle p-1 shrink-0">
                          <ProductImage src={item.product.image} alt={item.product.shortTitle} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-title text-body-sm text-light-on-surface line-clamp-1">
                            {item.product.shortTitle}
                          </p>
                          {item.variant && (
                            <p className="text-body-sm text-light-on-surface-muted">{item.variant}</p>
                          )}
                          <p className="text-body-sm text-deal-red font-medium tabular-nums">
                            {formatINR(item.product.price * item.quantity, true)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="inline-flex items-center border border-light-outline-strong rounded-full bg-light-surface-tint text-label-sm">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => updateCartQty(item.product.id, -1)}
                            className="px-2.5 py-1 hover:bg-light-surface-subtle rounded-l-full cursor-pointer"
                          >
                            −
                          </button>
                          <span className="px-2 tabular-nums font-title">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => updateCartQty(item.product.id, 1)}
                            className="px-2.5 py-1 hover:bg-light-surface-subtle rounded-r-full cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          aria-label={`Remove ${item.product.shortTitle}`}
                          className="text-light-on-surface-muted hover:text-deal-red p-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom Mobile/Tablet Submit CTA */}
                <div className="lg:hidden pt-2">
                  <button
                    type="submit"
                    className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg py-3 shadow-sm cursor-pointer"
                  >
                    Place your order · {formatINR(orderTotal, true)}
                  </button>
                </div>
              </section>
            </div>

            {/* Right Column: Sticky Order Summary (Desktop) */}
            <aside className="hidden lg:flex lg:col-span-4 bg-light-surface border border-light-outline rounded-md p-gutter-xl flex-col gap-gutter-md sticky top-20">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg px-6 py-2.5 shadow-sm transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                Place your order
              </button>
              <p className="text-body-sm text-light-on-surface-muted text-center">
                By placing your order, you agree to Amazon&apos;s privacy notice and conditions of use.
              </p>

              <div className="border-t border-light-outline pt-gutter-md flex flex-col gap-2 text-body-sm tabular-nums">
                <h2 className="font-title text-title-md text-light-on-surface">Order Summary</h2>
                <div className="flex justify-between">
                  <span>Items ({selectedItemCount}):</span>
                  <span>{formatINR(selectedSubtotal, true)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery:</span>
                  <span className={deliveryFee === 0 ? 'text-success' : 'text-light-on-surface'}>
                    {deliveryFee === 0 ? '₹0.00' : formatINR(deliveryFee, true)}
                  </span>
                </div>
                {bankDiscount > 0 && (
                  <div className="flex justify-between">
                    <span>Bank Instant Discount:</span>
                    <span className="text-success">-{formatINR(bankDiscount, true)}</span>
                  </div>
                )}
                {promoDiscount > 0 && (
                  <div className="flex justify-between">
                    <span>Promo ({appliedPromo}):</span>
                    <span className="text-success">-{formatINR(promoDiscount, true)}</span>
                  </div>
                )}
                <div className="border-t border-light-outline pt-2 flex justify-between font-headline text-headline-md text-deal-red">
                  <span>Order Total:</span>
                  <span>{formatINR(orderTotal, true)}</span>
                </div>
              </div>

              {(bankDiscount > 0 || promoDiscount > 0) && (
                <div className="bg-light-surface-tint border border-light-outline rounded-sm px-3 py-2 text-body-sm text-success font-medium tabular-nums">
                  Your Total Savings: {formatINR(bankDiscount + promoDiscount, true)}
                </div>
              )}

              <button
                type="button"
                onClick={() => navigate('cart')}
                className="text-body-sm text-link-teal hover:underline text-center cursor-pointer"
              >
                Return to Shopping Cart
              </button>
            </aside>
          </main>
        </form>
      )}
    </div>
  );
}
