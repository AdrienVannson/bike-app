import { describe, expect, it } from "vitest";
import { formatDuration } from "./format";

describe("formatDuration", () => {
  it.each([
    [0, "0m"],
    [29, "0m"],
    [30, "1m"],
    [42 * 60, "42m"],
    [59 * 60, "59m"],
  ])("formats %ss under an hour as minutes only (%s)", (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected);
  });

  it.each([
    [3600, "1h 00m"],
    [5880, "1h 38m"],
    [3600 + 5 * 60, "1h 05m"],
    [10 * 3600, "10h 00m"],
  ])("formats %ss as hours and zero-padded minutes (%s)", (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected);
  });

  it("rounds to the nearest minute before splitting into hours", () => {
    // 59.5 minutes rounds up to a full hour, not "60m".
    expect(formatDuration(3570)).toBe("1h 00m");
    expect(formatDuration(3599)).toBe("1h 00m");
  });
});
