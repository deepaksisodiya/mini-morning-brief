'use server';

import { revalidatePath } from 'next/cache';
import { ApiError, addToWatchlist, removeFromWatchlist } from '@/lib/api';

/** Returns an error message, or null when the change was saved. */
export async function changeWatchlist(
  symbol: string,
  change: 'add' | 'remove',
): Promise<string | null> {
  try {
    await (change === 'add' ? addToWatchlist(symbol) : removeFromWatchlist(symbol));
    return null;
  } catch (error) {
    if (error instanceof ApiError) return error.message;
    console.error(error);
    return 'The change was not saved. Try again in a moment.';
  } finally {
    // Also after an error, because another tab may have changed the list already.
    revalidatePath('/', 'layout');
  }
}
