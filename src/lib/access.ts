export type Access = "owner" | "shared" | null;

export function resolveAccess(
  userId: number,
  ownerId: number,
  sharedWith: number[]
): Access {
  if (userId === ownerId) return "owner";
  if (sharedWith.includes(userId)) return "shared";
  return null;
}