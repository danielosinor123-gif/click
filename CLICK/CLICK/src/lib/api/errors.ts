import type { PostgrestError } from '@supabase/supabase-js';

type SupabaseLikeError = {
  code?: string;
  message?: string;
  details?: string;
  hint?: string;
};

export function isPostgrestError(error: unknown): error is PostgrestError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error
  );
}

export function mapSupabaseError(error: unknown, context: string): Error {
  if (!(error instanceof Error) && !isPostgrestError(error)) {
    return new Error(`${context}: ${String(error)}`);
  }

  const pgError = error as SupabaseLikeError;
  const code = pgError.code ?? '';
  const message = pgError.message ?? String(error);

  if (code === '42501' || message.toLowerCase().includes('permission denied')) {
    return new Error(
      `${context}: database permission denied. Run supabase/migrations/apply_pending_migrations.sql in the Supabase SQL editor, then restart the app.`
    );
  }

  if (code === 'PGRST301' || message.toLowerCase().includes('jwt')) {
    return new Error(`${context}: session expired. Please log in again.`);
  }

  if (code === '23505') {
    return new Error(`${context}: that value is already taken (for example, username).`);
  }

  if (code === '23503') {
    return new Error(`${context}: your profile must exist before performing this action. Try logging out and back in.`);
  }

  if (
    message.toLowerCase().includes('bucket not found') ||
    message.toLowerCase().includes('storage')
  ) {
    return new Error(
      `${context}: avatar storage is not set up. Run supabase/migrations/apply_pending_migrations.sql in the Supabase SQL editor.`
    );
  }

  if (message.toLowerCase().includes('paused') || message.toLowerCase().includes('inactive')) {
    return new Error(`${context}: your Supabase project is paused. Reactivate it in the Supabase dashboard.`);
  }

  return new Error(`${context}: ${message}`);
}

export function isDuplicateKeyError(error: unknown): boolean {
  if (!(error instanceof Error) && !isPostgrestError(error)) return false;
  const code = (error as SupabaseLikeError).code ?? '';
  return code === '23505';
}
