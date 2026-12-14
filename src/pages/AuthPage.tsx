import React, { useState } from 'react';
import { useStore } from '../store/StoreContext';
import { supabaseRecoverPassword, supabaseSignIn, supabaseSignUp } from '../lib/supabaseAuth';

type AuthSubMode = 'default' | 'forgot';

export function AuthPage() {
  const {
    view,
    goBack,
    navigate,
    signInWithCredentials,
    registerAccount,
    resetAccountPassword,
    signIn,
    showToast,
  } = useStore();

  const isSignUp = view === 'signup';
  const [subMode, setSubMode] = useState<AuthSubMode>('default');

  // Sign In state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  // Sign Up state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // Forgot password state
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const switchToMode = (nextView: 'signin' | 'signup') => {
    setErrorMessage(null);
    setSubMode('default');
    navigate(nextView);
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!identifier.trim()) {
      setErrorMessage('Enter your email or mobile phone number.');
      return;
    }
    if (!password) {
      setErrorMessage('Enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const sbRes = await supabaseSignIn(identifier, password);
      if (sbRes.handled) {
        if (sbRes.ok && sbRes.user) {
          signIn(sbRes.user.name);
        } else {
          setErrorMessage(sbRes.error || 'Unable to sign in.');
        }
        return;
      }

      const localRes = signInWithCredentials(identifier, password);
      if (!localRes.ok) {
        setErrorMessage(localRes.error || 'Unable to sign in.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (fullName.trim().length < 2) {
      setErrorMessage('Enter your first and last name.');
      return;
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setErrorMessage('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMessage('Enter a valid email address.');
      return;
    }

    if (signupPassword.length < 6) {
      setErrorMessage('Passwords must be at least 6 characters.');
      return;
    }

    if (signupPassword !== confirmPassword) {
      setErrorMessage('Passwords must match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const sbRes = await supabaseSignUp({
        name: fullName,
        phone: cleanPhone,
        email,
        password: signupPassword,
      });

      if (sbRes.handled) {
        if (sbRes.ok && sbRes.user) {
          signIn(sbRes.user.name);
        } else {
          setErrorMessage(sbRes.error || 'Unable to create account.');
        }
        return;
      }

      const localRes = registerAccount({
        name: fullName,
        phone: cleanPhone,
        email,
        password: signupPassword,
      });
      if (!localRes.ok) {
        setErrorMessage(localRes.error || 'Unable to create account.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!resetIdentifier.trim()) {
      setErrorMessage('Enter the email or mobile number associated with your account.');
      return;
    }

    setIsSubmitting(true);
    try {
      const sbRes = await supabaseRecoverPassword(resetIdentifier);
      if (sbRes.handled) {
        if (sbRes.ok) {
          showToast('Password recovery link sent to your email.');
          setSubMode('default');
        } else {
          setErrorMessage(sbRes.error || 'Unable to send recovery email.');
        }
        return;
      }

      if (newPassword.length < 6) {
        setErrorMessage('New password must be at least 6 characters.');
        return;
      }

      const localRes = resetAccountPassword(resetIdentifier, newPassword);
      if (!localRes.ok) {
        setErrorMessage(localRes.error || 'Could not reset password.');
        return;
      }
      setIdentifier(resetIdentifier);
      setPassword('');
      setNewPassword('');
      setSubMode('default');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      {/* Top Brand Bar with Back Button */}
      <header className="pt-5 pb-4 px-gutter-lg max-w-4xl w-full mx-auto flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1 rounded-md border border-light-outline-strong bg-light-surface-tint hover:bg-light-surface-subtle text-light-on-surface font-label text-label-sm px-3 py-1.5 cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
            arrow_back
          </span>
          <span>Back</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('home')}
          className="flex items-baseline gap-0.5 px-2 py-1 rounded-xs focus-visible:outline-2 focus-visible:outline-amazon-orange cursor-pointer"
        >
          <span className="font-headline text-[32px] leading-none text-squid-ink tracking-tight">amazon</span>
          <span className="font-body text-title-sm text-link-hover font-semibold">.in</span>
        </button>
        <div className="w-16" aria-hidden="true" />
      </header>

      {/* Main Centered Auth Card */}
      <main className="flex-1 w-full max-w-[380px] mx-auto px-gutter-lg pb-10 flex flex-col gap-gutter-lg">
        {/* Error Alert Box */}
        {errorMessage && (
          <div
            role="alert"
            className="border border-deal-red rounded-md p-gutter-md bg-light-surface flex items-start gap-2.5"
          >
            <span className="material-symbols-outlined text-headline-sm text-deal-red shrink-0" aria-hidden="true">
              warning
            </span>
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-title-sm text-deal-red">There was a problem</span>
              <span className="text-body-sm text-light-on-surface">{errorMessage}</span>
            </div>
          </div>
        )}

        {/* Mode Switcher Tabs (Sign In / Create Account) */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 p-1 rounded-md bg-light-surface-tint border border-light-outline"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isSignUp}
            onClick={() => switchToMode('signin')}
            className={`py-2 text-label-md rounded-sm transition-colors duration-state-change cursor-pointer ${
              !isSignUp
                ? 'bg-light-surface text-light-on-surface font-semibold shadow-xs'
                : 'text-light-on-surface-muted hover:text-light-on-surface'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSignUp}
            onClick={() => switchToMode('signup')}
            className={`py-2 text-label-md rounded-sm transition-colors duration-state-change cursor-pointer ${
              isSignUp
                ? 'bg-light-surface text-light-on-surface font-semibold shadow-xs'
                : 'text-light-on-surface-muted hover:text-light-on-surface'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Forgot Password View */}
        {!isSignUp && subMode === 'forgot' ? (
          <section className="bg-light-surface border border-light-outline rounded-md p-6 flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg text-light-on-surface">Password assistance</h1>
              <p className="text-body-sm text-light-on-surface-muted">
                Enter the email address or mobile phone number associated with your Amazon.in account.
              </p>
            </div>

            <form onSubmit={handlePasswordReset} className="flex flex-col gap-gutter-md" noValidate>
              <div className="flex flex-col gap-1">
                <label htmlFor="reset-identifier" className="font-title text-label-sm text-light-on-surface">
                  Email or mobile phone number
                </label>
                <input
                  id="reset-identifier"
                  type="text"
                  value={resetIdentifier}
                  onChange={(e) => setResetIdentifier(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-sm border border-light-outline-strong px-3 py-2 text-body-md text-light-on-surface focus:border-link-teal focus:ring-2 focus:ring-link-teal/20 focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="reset-new-password" className="font-title text-label-sm text-light-on-surface">
                  New password
                </label>
                <input
                  id="reset-new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-sm border border-light-outline-strong px-3 py-2 text-body-md text-light-on-surface focus:border-link-teal focus:ring-2 focus:ring-link-teal/20 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg py-2.5 shadow-sm transition-colors duration-state-change disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? 'Updating...' : 'Reset password'}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setErrorMessage(null);
                setSubMode('default');
              }}
              className="text-body-sm text-link-teal hover:text-link-hover hover:underline text-left cursor-pointer"
            >
              ‹ Back to Sign in
            </button>
          </section>
        ) : !isSignUp ? (
          /* SIGN IN CARD */
          <>
            <section className="bg-light-surface border border-light-outline rounded-md p-6 flex flex-col gap-gutter-md">
              <h1 className="font-headline text-headline-lg text-light-on-surface">Sign in</h1>

              <form onSubmit={handleSignInSubmit} className="flex flex-col gap-gutter-md" noValidate>
                <div className="flex flex-col gap-1">
                  <label htmlFor="signin-identifier" className="font-title text-label-sm text-light-on-surface">
                    Email or mobile phone number
                  </label>
                  <input
                    id="signin-identifier"
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="name@example.com or 9876543210"
                    className="w-full rounded-sm border border-light-outline-strong px-3 py-2 text-body-md text-light-on-surface focus:border-link-teal focus:ring-2 focus:ring-link-teal/20 focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label htmlFor="signin-password" className="font-title text-label-sm text-light-on-surface">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMessage(null);
                        setResetIdentifier(identifier);
                        setSubMode('forgot');
                      }}
                      className="text-body-sm text-link-teal hover:text-link-hover hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="signin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-sm border border-light-outline-strong px-3 py-2 pr-10 text-body-md text-light-on-surface focus:border-link-teal focus:ring-2 focus:ring-link-teal/20 focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-muted hover:text-light-on-surface cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg py-2.5 shadow-sm transition-colors duration-state-change disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? 'Signing in...' : 'Sign in'}
                </button>

                <label className="flex items-center gap-2 text-body-sm text-light-on-surface cursor-pointer">
                  <input
                    type="checkbox"
                    checked={keepSignedIn}
                    onChange={(e) => setKeepSignedIn(e.target.checked)}
                    className="rounded-xs border-light-outline-strong text-link-teal focus:ring-link-teal"
                  />
                  <span>Keep me signed in.</span>
                </label>
              </form>

              <p className="text-body-sm text-light-on-surface-muted leading-relaxed">
                By continuing, you agree to Amazon&apos;s{' '}
                <button
                  type="button"
                  onClick={() => showToast('Amazon.in Conditions of Use apply to all orders.')}
                  className="text-link-teal hover:text-link-hover hover:underline cursor-pointer"
                >
                  Conditions of Use
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={() => showToast('Your personal information is protected under Amazon Privacy Notice.')}
                  className="text-link-teal hover:text-link-hover hover:underline cursor-pointer"
                >
                  Privacy Notice
                </button>
                .
              </p>
            </section>

            {/* Divider & Create Account CTA */}
            <div className="flex flex-col gap-gutter-md">
              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-light-outline" />
                <span className="bg-light-surface px-2.5 text-body-sm text-light-on-surface-muted whitespace-nowrap">
                  New to Amazon?
                </span>
                <div className="w-full border-t border-light-outline" />
              </div>

              <button
                type="button"
                onClick={() => switchToMode('signup')}
                className="w-full rounded-md border border-light-outline-strong bg-light-surface hover:bg-light-surface-subtle text-light-on-surface font-label text-label-md py-2 shadow-xs transition-colors duration-state-change cursor-pointer"
              >
                Create your Amazon account
              </button>
            </div>
          </>
        ) : (
          /* SIGN UP / CREATE ACCOUNT CARD */
          <section className="bg-light-surface border border-light-outline rounded-md p-6 flex flex-col gap-gutter-md">
            <h1 className="font-headline text-headline-lg text-light-on-surface">Create Account</h1>

            <form onSubmit={handleSignUpSubmit} className="flex flex-col gap-gutter-md" noValidate>
              <div className="flex flex-col gap-1">
                <label htmlFor="signup-name" className="font-title text-label-sm text-light-on-surface">
                  Your name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="First and last name"
                  className="w-full rounded-sm border border-light-outline-strong px-3 py-2 text-body-md text-light-on-surface focus:border-link-teal focus:ring-2 focus:ring-link-teal/20 focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="signup-phone" className="font-title text-label-sm text-light-on-surface">
                  Mobile number
                </label>
                <div className="flex gap-2">
                  <div className="px-2.5 py-2 rounded-sm border border-light-outline-strong bg-light-surface-tint text-body-sm font-medium text-light-on-surface shrink-0 flex items-center">
                    IN +91
                  </div>
                  <input
                    id="signup-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    autoComplete="tel-national"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="Mobile number"
                    className="flex-1 min-w-0 rounded-sm border border-light-outline-strong px-3 py-2 text-body-md text-light-on-surface tabular-nums focus:border-link-teal focus:ring-2 focus:ring-link-teal/20 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="signup-email" className="font-title text-label-sm text-light-on-surface">
                  Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-sm border border-light-outline-strong px-3 py-2 text-body-md text-light-on-surface focus:border-link-teal focus:ring-2 focus:ring-link-teal/20 focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="signup-password" className="font-title text-label-sm text-light-on-surface">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showSignupPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-sm border border-light-outline-strong px-3 py-2 pr-10 text-body-md text-light-on-surface focus:border-link-teal focus:ring-2 focus:ring-link-teal/20 focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showSignupPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowSignupPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-muted hover:text-light-on-surface cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                      {showSignupPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                <p className="text-body-sm text-light-on-surface-muted flex items-center gap-1 pt-0.5">
                  <span className="material-symbols-outlined text-title-sm text-link-teal" aria-hidden="true">
                    info
                  </span>
                  <span>Passwords must be at least 6 characters.</span>
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="signup-confirm-password" className="font-title text-label-sm text-light-on-surface">
                  Re-enter password
                </label>
                <input
                  id="signup-confirm-password"
                  type={showSignupPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-sm border border-light-outline-strong px-3 py-2 text-body-md text-light-on-surface focus:border-link-teal focus:ring-2 focus:ring-link-teal/20 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-full bg-cta-yellow hover:bg-cta-yellow-hover text-on-cta-yellow font-label text-label-lg py-2.5 shadow-sm transition-colors duration-state-change disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? 'Creating account...' : 'Create your Amazon account'}
              </button>
            </form>

            <p className="text-body-sm text-light-on-surface-muted leading-relaxed">
              By creating an account or logging in, you agree to Amazon&apos;s{' '}
              <button
                type="button"
                onClick={() => showToast('Amazon.in Conditions of Use apply to all accounts.')}
                className="text-link-teal hover:text-link-hover hover:underline cursor-pointer"
              >
                Conditions of Use
              </button>{' '}
              and{' '}
              <button
                type="button"
                onClick={() => showToast('Your data is handled under Amazon.in Privacy Notice.')}
                className="text-link-teal hover:text-link-hover hover:underline cursor-pointer"
              >
                Privacy Notice
              </button>
              .
            </p>

            <div className="border-t border-light-outline pt-4 text-body-sm text-light-on-surface">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => switchToMode('signin')}
                className="text-link-teal hover:text-link-hover hover:underline font-medium cursor-pointer"
              >
                Sign in ›
              </button>
            </div>
          </section>
        )}

        {/* Guest Browse & Store Admin Links */}
        <div className="flex flex-col items-center gap-2 text-center">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="text-body-sm text-link-teal hover:text-link-hover hover:underline cursor-pointer"
          >
            Continue shopping on Amazon.in without signing in ›
          </button>
          <button
            type="button"
            onClick={() => navigate('admin')}
            className="inline-flex items-center gap-1 text-body-sm text-light-on-surface-muted hover:text-link-teal hover:underline cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              admin_panel_settings
            </span>
            <span>Store Admin Portal (Admin Only)</span>
          </button>
        </div>
      </main>

      {/* Focused Auth Footer */}
      <footer className="mt-auto border-t border-light-outline bg-light-surface-subtle py-6 px-gutter-lg text-center flex flex-col items-center gap-2 text-body-sm">
        <div className="flex items-center justify-center gap-6 text-link-teal">
          <button
            type="button"
            onClick={() => showToast('Amazon.in Conditions of Use')}
            className="hover:text-link-hover hover:underline cursor-pointer"
          >
            Conditions of Use
          </button>
          <button
            type="button"
            onClick={() => showToast('Amazon.in Privacy Notice')}
            className="hover:text-link-hover hover:underline cursor-pointer"
          >
            Privacy Notice
          </button>
          <button
            type="button"
            onClick={() => showToast('24/7 Account & Login Help Centre')}
            className="hover:text-link-hover hover:underline cursor-pointer"
          >
            Help
          </button>
        </div>
        <p className="text-light-on-surface-muted">© 1996-2026, Amazon.com, Inc. or its affiliates · Amazon.in</p>
      </footer>
    </div>
  );
}
