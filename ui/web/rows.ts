import type { MrEvent } from "../src/state/types";

// The rows this phone holds, and which of them the screen still has to be told about.
// The screen reads what's here once (`events_list`, a page at a time), then only applies `mr-event`.
// So every row that comes in after its last page must be emitted, whether or not the link is
// live: rows a reconnect catches up on (the phone was asleep) and rows that come after a slow
// first read gave up waiting. Before that last page, rows are left for the read.
export function rowStore(emit: (e: MrEvent) => void) {
  const list: MrEvent[] = [];
  const ids = new Set<string>();
  let read = false;
  return {
    list,
    add(rows: MrEvent[], live: boolean) {
      for (const e of rows) {
        if (ids.has(e.id)) continue;
        ids.add(e.id);
        list.push(e);
        if (live || read) emit(e);
      }
    },
    page(after: string, limit: number): MrEvent[] {
      const out = list.filter((e) => e.id > after).sort((x, y) => (x.id < y.id ? -1 : 1)).slice(0, limit);
      if (out.length < limit) read = true;
      return out;
    },
    // A new pairing starts a new screen, which reads from scratch.
    clear() {
      list.length = 0;
      ids.clear();
      read = false;
    },
  };
}
