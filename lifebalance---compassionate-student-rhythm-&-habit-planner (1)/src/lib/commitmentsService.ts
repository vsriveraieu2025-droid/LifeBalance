import { User } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { CommitmentItem } from '../types';

/**
 * Ensures that the signed-in user has an existing record in public.users.
 * If not, inserts the record to satisfy foreign-key constraints on public.commitments.
 */
export async function ensurePublicUserExists(user: User): Promise<{ error: Error | null }> {
  if (!supabase) {
    return { error: new Error('Supabase client is not configured.') };
  }

  try {
    // Attempt upsert: insert if not existing, or update email if existing
    const { error } = await supabase
      .from('users')
      .upsert(
        {
          id: user.id,
          email: user.email || '',
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );

    if (error) {
      console.error('Error ensuring public.users record:', error);
      return { error: new Error(`Database user profile error: ${error.message} (${error.code || ''})`) };
    }

    return { error: null };
  } catch (err: any) {
    console.error('Unexpected error ensuring public.users record:', err);
    return { error: new Error(err.message || 'Failed to verify public.users entry.') };
  }
}

/**
 * Converts Day + Time (e.g. Wed, 14:00) into real ISO starts_at & ends_at timestamps
 * for the current academic term week (October 2024 / current reference cycle).
 */
export function calculateTimestamps(
  dayNumber: number,
  timeStr: string,
  durationMinutes: number
): { startsAt: string; endsAt: string } {
  // Use October 2024 week matching the app's current calendar matrix (Oct 21 - Oct 27, 2024)
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = parseInt(hoursStr, 10) || 9;
  const minutes = parseInt(minutesStr, 10) || 0;

  // Use current year or 2024 reference
  const year = 2024;
  const month = 9; // 0-indexed: 9 = October

  const startDate = new Date(Date.UTC(year, month, dayNumber, hours, minutes, 0));
  const endDate = new Date(startDate.getTime() + (durationMinutes || 60) * 60 * 1000);

  return {
    startsAt: startDate.toISOString(),
    endsAt: endDate.toISOString(),
  };
}

/**
 * Inserts a commitment into Supabase public.commitments table.
 */
export async function insertCommitmentToSupabase(
  item: CommitmentItem,
  user: User
): Promise<{ data: any; error: Error | null }> {
  if (!supabase) {
    return { data: null, error: new Error('Supabase client is not initialized.') };
  }

  // 1. Ensure public.users row exists for this user to satisfy foreign key
  const userCheck = await ensurePublicUserExists(user);
  if (userCheck.error) {
    return { data: null, error: userCheck.error };
  }

  // 2. Compute valid ISO timestamps
  const { startsAt, endsAt } = calculateTimestamps(item.dayNumber, item.time, item.durationMinutes);

  // 3. Insert commitment matching public.commitments schema:
  // (user_id, title, category, is_fixed, starts_at, ends_at, recurrence, location, notes)
  const payload = {
    user_id: user.id,
    title: item.title,
    category: item.category,
    is_fixed: Boolean(item.isFixed),
    starts_at: startsAt,
    ends_at: endsAt,
    recurrence: 'none',
    location: item.location || null,
    notes: item.subtitle || null,
  };

  const { data, error } = await supabase
    .from('commitments')
    .insert([payload])
    .select()
    .single();

  if (error) {
    console.error('Supabase error inserting commitment:', error);
    return {
      data: null,
      error: new Error(
        `Supabase Insert Failed: ${error.message} (Code: ${error.code || 'UNKNOWN'}). Hint: ${error.hint || 'Check table RLS policies'}`
      ),
    };
  }

  return { data, error: null };
}

/**
 * Loads user commitments from Supabase public.commitments table.
 */
export async function fetchUserCommitments(
  user: User
): Promise<{ data: CommitmentItem[] | null; error: Error | null }> {
  if (!supabase) {
    return { data: null, error: new Error('Supabase client is not initialized.') };
  }

  const { data, error } = await supabase
    .from('commitments')
    .select('*')
    .eq('user_id', user.id)
    .order('starts_at', { ascending: true });

  if (error) {
    console.error('Supabase error fetching commitments:', error);
    return { data: null, error: new Error(error.message) };
  }

  if (!data) return { data: [], error: null };

  const dayMap: ('Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat')[] = [
    'Sun',
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
  ];

  const items: CommitmentItem[] = data.map((row: any) => {
    const startDate = new Date(row.starts_at);
    const day = dayMap[startDate.getUTCDay()] || 'Wed';
    const dayNumber = startDate.getUTCDate() || 23;
    const hours = String(startDate.getUTCHours()).padStart(2, '0');
    const minutes = String(startDate.getUTCMinutes()).padStart(2, '0');
    const time = `${hours}:${minutes}`;

    const endDate = new Date(row.ends_at);
    const durationMinutes = Math.max(
      15,
      Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60))
    ) || 60;

    return {
      id: row.id,
      day,
      dayNumber,
      time,
      title: row.title,
      subtitle: `${row.location ? row.location + ' • ' : ''}${durationMinutes}m`,
      location: row.location || undefined,
      durationMinutes,
      category: row.category,
      isFixed: Boolean(row.is_fixed),
    };
  });

  return { data: items, error: null };
}
