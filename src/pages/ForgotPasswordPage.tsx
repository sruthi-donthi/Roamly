import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { AuthSplitLayout } from '@/layouts/AuthSplitLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { validateEmail } from '@/utils/validation';

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const { success } = useToast();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email);
    if (err) {
      setEmailError(err);
      return;
    }
    setEmailError(null);
    setIsSubmitting(true);
    try {
      await requestPasswordReset(email);
      setSentTo(email.trim());
      success('Reset link sent', `Check ${email.trim()} for recovery instructions.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title={sentTo ? 'Check your inbox' : 'Reset your password'}
      subtitle={
        sentTo
          ? 'We sent a secure password reset link to your email address.'
          : 'Enter the email associated with your Roamly account and we will send a reset link.'
      }
      imageSrc="https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1400&q=85"
      imageLocation="Lauterbrunnen, Switzerland"
      imageCaption="Take a breath—your saved destinations and itineraries are safely waiting for you."
    >
      {sentTo ? (
        <div className="rounded-3xl border border-[#DCE9DF] bg-white p-6 shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE9DF] text-[#164E41]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-[#242A27]">
            Recovery email dispatched
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5B6560]">
            If a Roamly account exists for <span className="font-semibold text-[#242A27]">{sentTo}</span>,
            you will receive instructions to reset your password shortly.
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <Link to="/login">
              <Button size="lg" className="w-full">
                Return to Login
              </Button>
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSentTo(null)}
            >
              Try a different email address
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <Input
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError(null);
            }}
            placeholder="you@example.com"
            leftIcon={<Mail className="h-4 w-4" />}
            error={emailError}
            autoComplete="email"
          />

          <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
            Send Reset Link
          </Button>

          <div className="pt-2 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#164E41] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Login
            </Link>
          </div>
        </form>
      )}
    </AuthSplitLayout>
  );
}
