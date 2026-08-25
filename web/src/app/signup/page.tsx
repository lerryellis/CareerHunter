'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Briefcase, Loader2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { colors } from '@/lib/constants';
import { createClient } from '@/lib/supabase/client';

function inputStyles() {
  return {
    backgroundColor: colors.surface0,
    color: colors.text,
    border: `1px solid ${colors.surface1}`,
  };
}

export default function SignupPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        setError(error.message);
        return;
      }

      if (data.session) {
        // Email confirmation is disabled on this Supabase project — we're
        // already logged in. Seed their profile with the name they gave us
        // so "previous work"/CV setup starts from something personal.
        if (fullName.trim()) {
          await fetch('/api/profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: fullName, email }),
          }).catch(() => {});
        }
        router.push('/dashboard');
        router.refresh();
      } else {
        setNeedsEmailConfirmation(true);
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (needsEmailConfirmation) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4" style={{ backgroundColor: colors.base }}>
        <Card className="w-full max-w-sm" style={{ backgroundColor: colors.mantle, border: `1px solid ${colors.surface0}` }}>
          <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
            <CheckCircle className="h-8 w-8" style={{ color: colors.green }} />
            <p className="font-medium" style={{ color: colors.text }}>
              Check your email
            </p>
            <p className="text-sm" style={{ color: colors.overlay1 }}>
              We sent a confirmation link to <strong>{email}</strong>. Click it to activate your account, then log in.
            </p>
            <Link href="/login" className="text-sm text-primary hover:underline">
              Back to login
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4" style={{ backgroundColor: colors.base }}>
      <Card className="w-full max-w-sm" style={{ backgroundColor: colors.mantle, border: `1px solid ${colors.surface0}` }}>
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Briefcase className="h-5 w-5 text-primary" />
          </div>
          <CardTitle style={{ color: colors.text }}>Create your account</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium" style={{ color: colors.subtext1 }}>
                Full name
              </label>
              <input
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                style={inputStyles()}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium" style={{ color: colors.subtext1 }}>
                Email
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                style={inputStyles()}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium" style={{ color: colors.subtext1 }}>
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                style={inputStyles()}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium" style={{ color: colors.subtext1 }}>
                Confirm password
              </label>
              <input
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                style={inputStyles()}
              />
            </div>

            {error && (
              <p className="text-sm" style={{ color: colors.red }}>
                {error}
              </p>
            )}

            <Button type="submit" className="w-full justify-center" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign up'}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm" style={{ color: colors.overlay1 }}>
            Already have an account?{' '}
            <Link href="/login" className="text-primary hover:underline">
              Log in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
