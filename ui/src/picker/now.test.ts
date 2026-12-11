import { expect, test } from "vitest";
import { sinceLabel } from "./now";

test("sinceLabel: coarse age for a Wall tile", () => {
  expect(sinceLabel(-5)).toBe("just now");
  expect(sinceLabel(59_000)).toBe("just now");
  expect(sinceLabel(5 * 60_000)).toBe("5m ago");
  expect(sinceLabel(3 * 3_600_000 + 10 * 60_000)).toBe("3h ago");
  expect(sinceLabel(50 * 3_600_000)).toBe("2d ago");
});
