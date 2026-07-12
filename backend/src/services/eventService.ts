import { Event } from '../models/Event';
import { makeLikeOp } from '../repositories/eventRepository';

export function makeSearchLike(search: string | null) {
  return search ? makeLikeOp('mysql', `%${search}%`) : null;
}

export function mergeUniqueEvents(base: Event[], extra: Event[]) {
  const seen = new Set(base.map(e => e.uuid));
  for (const e of extra) {
    if (!seen.has(e.uuid)) {
      base.push(e);
      seen.add(e.uuid);
    }
  }
  return base;
}
