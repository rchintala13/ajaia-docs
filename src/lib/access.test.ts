import { describe, it, expect } from "vitest";
import { resolveAccess } from "./access";

describe("resolveAccess", () => {
  const OWNER = 1, SHARED_USER = 2, STRANGER = 3;

  it("grants owner access to the document owner", () => {
    expect(resolveAccess(OWNER, OWNER, [SHARED_USER])).toBe("owner");
  });

  it("grants shared access to a user the doc was shared with", () => {
    expect(resolveAccess(SHARED_USER, OWNER, [SHARED_USER])).toBe("shared");
  });

  it("denies access to a user with no relationship to the doc", () => {
    expect(resolveAccess(STRANGER, OWNER, [SHARED_USER])).toBeNull();
  });

  it("treats the owner as owner even if also present in the share list", () => {
    expect(resolveAccess(OWNER, OWNER, [OWNER])).toBe("owner");
  });
});