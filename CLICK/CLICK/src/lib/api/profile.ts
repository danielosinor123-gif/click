import { getSupabase } from '@/lib/supabase';
import type { Profile } from '@/lib/types';

import { mapSupabaseError } from './errors';

const AVATAR_BUCKET = 'avatars';

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function getAvatarPath(userId: string, extension: string): string {
  return `${userId}/avatar.${extension}`;
}

function getExtensionFromUri(uri: string): string {
  const match = uri.match(/\.([a-zA-Z0-9]+)(?:\?|$)/);
  const ext = match?.[1]?.toLowerCase();
  if (ext === 'png' || ext === 'webp' || ext === 'gif') return ext;
  return 'jpg';
}

function getContentType(extension: string): string {
  if (extension === 'png') return 'image/png';
  if (extension === 'webp') return 'image/webp';
  if (extension === 'gif') return 'image/gif';
  return 'image/jpeg';
}

function buildUsername(user: {
  id: string;
  email?: string | null;
  user_metadata?: { username?: string };
}): string {
  const base =
    user.user_metadata?.username?.trim() ||
    (user.email ? user.email.split('@')[0] : 'user');
  const slug = base.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 20) || 'user';
  return `${slug}_${user.id.slice(0, 8)}`;
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await getSupabase()
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw mapSupabaseError(error, 'Could not load profile');
  return data as Profile | null;
}

export async function ensureProfile(user: {
  id: string;
  email?: string | null;
  user_metadata?: { username?: string };
}): Promise<Profile> {
  const existing = await fetchProfile(user.id);
  if (existing) return existing;

  for (const delayMs of [300, 600]) {
    await sleep(delayMs);
    const retry = await fetchProfile(user.id);
    if (retry) return retry;
  }

  const username = buildUsername(user);

  const { error: rpcError } = await getSupabase().rpc('create_profile', {
    user_id: user.id,
    user_username: username,
    user_email: user.email ?? '',
  });

  if (!rpcError) {
    const created = await fetchProfile(user.id);
    if (created) return created;
  }

  const { data, error } = await getSupabase()
    .from('profiles')
    .insert({
      id: user.id,
      username,
      email: user.email ?? '',
    })
    .select()
    .single();

  if (error) {
    const retry = await fetchProfile(user.id);
    if (retry) return retry;
    throw mapSupabaseError(error, 'Could not create profile');
  }

  return data as Profile;
}

export async function updateProfile(
  userId: string,
  updates: { username?: string; avatar_url?: string | null }
): Promise<void> {
  const { error } = await getSupabase()
    .from('profiles')
    .update(updates)
    .eq('id', userId);

  if (error) throw mapSupabaseError(error, 'Could not update profile');
}

export async function uploadAvatar(userId: string, localUri: string): Promise<string> {
  const extension = getExtensionFromUri(localUri);
  const path = getAvatarPath(userId, extension);
  const response = await fetch(localUri);

  if (!response.ok) {
    throw new Error('Could not read the selected image.');
  }

  const arrayBuffer = await response.arrayBuffer();
  const { error: uploadError } = await getSupabase()
    .storage
    .from(AVATAR_BUCKET)
    .upload(path, arrayBuffer, {
      upsert: true,
      contentType: getContentType(extension),
      cacheControl: '3600',
    });

  if (uploadError) {
    throw mapSupabaseError(uploadError, 'Could not upload profile picture');
  }

  const { data } = getSupabase().storage.from(AVATAR_BUCKET).getPublicUrl(path);
  const publicUrl = data.publicUrl;

  try {
    await updateProfile(userId, { avatar_url: publicUrl });
  } catch (error) {
    await getSupabase().storage.from(AVATAR_BUCKET).remove([path]);
    throw error;
  }

  return publicUrl;
}

export async function removeAvatar(userId: string): Promise<void> {
  const { data: files, error: listError } = await getSupabase()
    .storage
    .from(AVATAR_BUCKET)
    .list(userId);

  if (listError) {
    throw mapSupabaseError(listError, 'Could not remove profile picture');
  }

  if (files && files.length > 0) {
    const paths = files.map((file) => `${userId}/${file.name}`);
    const { error: removeError } = await getSupabase()
      .storage
      .from(AVATAR_BUCKET)
      .remove(paths);

    if (removeError) {
      throw mapSupabaseError(removeError, 'Could not remove profile picture');
    }
  }

  await updateProfile(userId, { avatar_url: null });
}
