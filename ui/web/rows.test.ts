import { expect, test } from "vitest";
import { rowStore } from "./rows";
import type { MrEvent } from "../src/state/types";

const row = (id: string): MrEvent => ({ id, session_id: null, kind: "ui.workspace_created", payload: {}, anchor: null, created_at: 0 });

test("rows that come before the screen's read are left for the read", () => {
  const emitted: string[] = [];
  const rows = rowStore((e) => emitted.push(e.id));
  rows.add([row("01"), row("02")], false);
  expect(emitted).toEqual([]);
  expect(rows.page("", 10).map((e) => e.id)).toEqual(["01", "02"]);
});

test("rows a reconnect catches up on reach the screen, though the link isn't live yet", () => {
  const emitted: string[] = [];
  const rows = rowStore((e) => emitted.push(e.id));
  rows.add([row("01")], false);
  rows.page("", 10);
  rows.add([row("02"), row("01")], false);
  expect(emitted).toEqual(["02"]);
});

test("the screen is only told about rows after its last page", () => {
  const emitted: string[] = [];
  const rows = rowStore((e) => emitted.push(e.id));
  rows.add([row("01"), row("02")], false);
  expect(rows.page("", 2).map((e) => e.id)).toEqual(["01", "02"]);
  rows.add([row("03")], false);
  expect(emitted).toEqual([]);
  expect(rows.page("02", 2).map((e) => e.id)).toEqual(["03"]);
  rows.add([row("04")], false);
  expect(emitted).toEqual(["04"]);
});

test("a new pairing waits for the new screen's read", () => {
  const emitted: string[] = [];
  const rows = rowStore((e) => emitted.push(e.id));
  rows.page("", 10);
  rows.clear();
  rows.add([row("01")], false);
  expect(emitted).toEqual([]);
  expect(rows.list.map((e) => e.id)).toEqual(["01"]);
});
