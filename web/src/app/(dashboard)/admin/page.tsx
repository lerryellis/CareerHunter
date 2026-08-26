'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { colors } from '@/lib/constants';
import { Loader2, ShieldCheck, Trash2, UserPlus } from 'lucide-react';

interface AdminUser {
  id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string | null;
  email_confirmed_at: string | null;
  is_admin: boolean;
}

function inputStyles() {
  return {
    backgroundColor: colors.surface0,
    color: colors.text,
    border: `1px solid ${colors.surface1}`,
  };
}

export default function AdminPage() {
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch('/api/admin/users');
      if (res.status === 403) {
        setForbidden(true);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load users');
        return;
      }
      setUsers(data.users);
    } catch {
      setError('Failed to load users.');
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsCreating(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to create user');
        return;
      }
      setEmail('');
      setPassword('');
      await loadUsers();
    } catch {
      setError('Failed to create user.');
    } finally {
      setIsCreating(false);
    }
  }

  async function handleRemove(id: string, email: string) {
    if (!window.confirm(`Remove ${email}? This deletes their account and all their saved data. This can't be undone.`)) {
      return;
    }
    setError(null);
    setRemovingId(id);
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Failed to remove user');
        return;
      }
      setUsers((prev) => prev?.filter((u) => u.id !== id) ?? null);
    } catch {
      setError('Failed to remove user.');
    } finally {
      setRemovingId(null);
    }
  }

  if (forbidden) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardContent className="py-10 text-center">
            <p style={{ color: colors.text }}>You don&apos;t have access to this page.</p>
            <p className="mt-1 text-sm" style={{ color: colors.overlay1 }}>
              Ask whoever manages this deployment to add your email to <code>ADMIN_EMAILS</code>.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight" style={{ color: colors.text }}>
          <ShieldCheck className="h-6 w-6" style={{ color: colors.green }} />
          Admin
        </h1>
        <p className="mt-1 text-sm" style={{ color: colors.overlay1 }}>
          Create and remove user accounts for this deployment.
        </p>
      </div>

      {error && (
        <p className="rounded-lg p-3 text-sm" style={{ backgroundColor: `${colors.red}15`, color: colors.red }}>
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Create user</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-3">
            <div className="min-w-[220px] flex-1">
              <label className="mb-1.5 block text-sm font-medium" style={{ color: colors.subtext1 }}>
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                style={inputStyles()}
              />
            </div>
            <div className="min-w-[220px] flex-1">
              <label className="mb-1.5 block text-sm font-medium" style={{ color: colors.subtext1 }}>
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                style={inputStyles()}
              />
            </div>
            <Button type="submit" disabled={isCreating}>
              {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
              Create
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Users</CardTitle>
        </CardHeader>
        <CardContent>
          {users === null ? (
            <div className="flex justify-center py-6">
              <Loader2 className="h-5 w-5 animate-spin" style={{ color: colors.overlay1 }} />
            </div>
          ) : (
            <div className="space-y-2">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between rounded-lg p-3"
                  style={{ backgroundColor: colors.surface0 }}
                >
                  <div>
                    <p className="text-sm font-medium" style={{ color: colors.text }}>
                      {u.email}
                      {u.is_admin && (
                        <span
                          className="ml-2 rounded px-1.5 py-0.5 text-xs"
                          style={{ backgroundColor: `${colors.green}20`, color: colors.green }}
                        >
                          admin
                        </span>
                      )}
                    </p>
                    <p className="text-xs" style={{ color: colors.overlay1 }}>
                      Joined {new Date(u.created_at).toLocaleDateString()}
                      {u.last_sign_in_at
                        ? ` · Last login ${new Date(u.last_sign_in_at).toLocaleDateString()}`
                        : ' · Never logged in'}
                      {!u.email_confirmed_at && ' · Unconfirmed'}
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleRemove(u.id, u.email)}
                    disabled={removingId === u.id}
                  >
                    {removingId === u.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    Remove
                  </Button>
                </div>
              ))}
              {users.length === 0 && (
                <p className="py-6 text-center text-sm" style={{ color: colors.overlay1 }}>
                  No users yet.
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
