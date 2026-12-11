import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { AuthSplitLayout } from '@/layouts/AuthSplitLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { validateEmail, validatePassword, validateRequired } from '@/utils/validation';

export function SignupPage() {
  const { signup } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    fullName?: string | null;
    email?: string | null;
    password?: string | null;
    confirmPassword?: string | null;
    terms?: string | null;
  }>({});

  const passwordStrength =
    password.length === 0
      ? 0
      : (password.length >= 8 ? 1 : 0) +
        (/[A-Z]/.test(password) ? 1 : 0) +
        (/[0-9]/.test(password) ? 1 : 0) +
        (/[^A-Za-z0-9]/.test(password) ? 1 : 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const nameErr = validateRequired(fullName, 'Full name');
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);
    const confirmErr =
      !confirmPassword
        ? 'Please confirm your password.'
        : confirmPassword !== password
        ? 'Passwords do not match.'
        : null;
    const termsErr = !agreedTerms ? 'Please accept the Terms and Conditions.' : null;

    if (nameErr || emailErr || passErr || confirmErr || termsErr) {
      setErrors({
        fullName: nameErr,
        email: emailErr,
        password: passErr,
        confirmPassword: confirmErr,
        terms: termsErr,
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await signup(fullName, email, password);
      success('Account created!', 'Welcome to Roamly. Start exploring destinations.');
      navigate('/explore');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to create account.';
      setFormError(msg);
      toastError('Sign up failed', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Create your account"
      subtitle="Join Roamly to save favourite places, organize trips, and craft personalized itineraries."
      imageSrc="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=85"
      imageLocation="Kyoto, Japan"
      imageCaption="Collect places that inspire you, then turn them into effortless days abroad."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError && (
          <div
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            role="alert"
          >
            {formError}
          </div>
        )}

        <Input
          label="Full name"
          type="text"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            if (errors.fullName) setErrors((p) => ({ ...p, fullName: null }));
          }}
          placeholder="Clara Bennett"
          leftIcon={<User className="h-4 w-4" />}
          error={errors.fullName}
          autoComplete="name"
        />

        <Input
          label="Email address"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((p) => ({ ...p, email: null }));
          }}
          placeholder="you@example.com"
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email}
          autoComplete="email"
        />

        <div>
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((p) => ({ ...p, password: null }));
            }}
            placeholder="8+ chars, uppercase & number"
            leftIcon={<Lock className="h-4 w-4" />}
            error={errors.password}
            autoComplete="new-password"
            rightSlot={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="rounded-lg p-1.5 text-[#5B6560] hover:text-[#242A27] cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />
          {password.length > 0 && (
            <div className="mt-2 flex items-center gap-1.5">
              {[1, 2, 3, 4].map((level) => (
                <span
                  key={level}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    passwordStrength >= level
                      ? passwordStrength >= 3
                        ? 'bg-[#164E41]'
                        : 'bg-[#F49B55]'
                      : 'bg-[#E6EAE4]'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <Input
          label="Confirm password"
          type={showPassword ? 'text' : 'password'}
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (errors.confirmPassword) setErrors((p) => ({ ...p, confirmPassword: null }));
          }}
          placeholder="Re-enter your password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.confirmPassword}
          autoComplete="new-password"
        />

        <div>
          <label className="flex items-start gap-2.5 text-sm text-[#5B6560] cursor-pointer">
            <input
              type="checkbox"
              checked={agreedTerms}
              onChange={(e) => {
                setAgreedTerms(e.target.checked);
                if (errors.terms) setErrors((p) => ({ ...p, terms: null }));
              }}
              className="mt-0.5 h-4 w-4 rounded border-[#DCE1DA] accent-[#164E41]"
            />
            <span>
              I agree to Roamly’s{' '}
              <Link to="/about" className="font-medium text-[#164E41] underline">
                Terms & Conditions
              </Link>{' '}
              and Privacy Policy.
            </span>
          </label>
          {errors.terms && (
            <p className="mt-1 text-xs font-medium text-red-600" role="alert">
              {errors.terms}
            </p>
          )}
        </div>

        <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
          Create Account
        </Button>

        <p className="pt-2 text-center text-sm text-[#5B6560]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#164E41] hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </AuthSplitLayout>
  );
}
