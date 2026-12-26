import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { targets } from './nutrition';

export function useProfile() {
  const profile = useLiveQuery(() => db.profile.get('me'), []);
  return { profile, t: profile ? targets(profile) : undefined };
}
