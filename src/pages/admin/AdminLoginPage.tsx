import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Database, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isDevPreviewAllowed, isSupabaseConfigured } from '../../lib/supabase';
import { loginFormSchema } from '../../lib/validation';
import { SeoHead } from '../../components/shared/SeoHead';

export function AdminLoginPage() {
  const { isAuthenticated, authorizationError, signInWithSupabase, enterLocalPreview, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center text-sm text-muted">
        Checking session...
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = loginFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Check your credentials.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await signInWithSupabase(parsed.data.email, parsed.data.password);
      if (res.error) setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col justify-center items-center px-5 py-12">
      <SeoHead title="Admin Sign In — Naveen Portfolio" />

      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-[0.14em] text-muted hover:text-accent mb-8 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Portfolio
        </Link>

        <div className="editorial-card rounded-3xl p-7 sm:p-9 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl border border-line-strong bg-canvas flex items-center justify-center text-accent">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
                Admin Console
              </h1>
              <p className="text-xs text-muted">Authorized portfolio management only</p>
            </div>
          </div>

          {isSupabaseConfigured ? (
            <div className="rounded-xl border border-accent/30 bg-accent/10 px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-accent">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Supabase Auth &amp; Row Level Security active.</span>
            </div>
          ) : isDevPreviewAllowed ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2 text-xs text-amber-200">
              <div className="flex items-center gap-2 font-medium text-amber-300">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                Development mode: Supabase not connected
              </div>
              <p className="leading-relaxed text-amber-100/80">
                Add <code className="font-mono-tech">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono-tech">VITE_SUPABASE_ANON_KEY</code> to <code className="font-mono-tech">.env</code> to enable real
                Supabase Auth, PostgreSQL, and Storage. Until then, local development preview is available below (disabled in production builds).
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 space-y-2 text-xs text-red-200">
              <div className="flex items-center gap-2 font-medium text-red-300">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                Production configuration required
              </div>
              <p className="leading-relaxed text-red-100/80">
                Supabase environment variables (<code className="font-mono-tech">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono-tech">VITE_SUPABASE_ANON_KEY</code>) are missing. Admin access and local preview fallback are strictly disabled in production.
              </p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[11px] font-mono-tech uppercase tracking-[0.12em] text-muted mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yourdomain.com"
                disabled={!isSupabaseConfigured}
                className="w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none disabled:opacity-50"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[11px] font-mono-tech uppercase tracking-[0.12em] text-muted mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={!isSupabaseConfigured}
                className="w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none disabled:opacity-50"
              />
            </div>

            {error && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3.5 py-2.5">
                {error}
              </p>
            )}
            {!error && authorizationError && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3.5 py-2.5">
                {authorizationError}
              </p>
            )}

            <button
              type="submit"
              disabled={!isSupabaseConfigured || submitting}
              className="w-full rounded-full bg-accent text-accent-ink py-3 text-sm font-semibold hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              {submitting ? 'Signing in...' : 'Sign In with Supabase'}
            </button>
          </form>

          {isDevPreviewAllowed && (
            <div className="pt-4 border-t border-line space-y-2.5">
              <button
                type="button"
                onClick={enterLocalPreview}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-line-strong bg-surface py-2.5 text-xs font-medium text-ink hover:border-accent transition-colors"
              >
                <Database className="w-3.5 h-3.5 text-accent" />
                Open Dev-Only Local Preview
              </button>
              <p className="text-[11px] text-center text-muted">
                Strictly disabled in production builds and whenever Supabase credentials are configured.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
