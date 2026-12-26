import { getMemberId } from "./workspace";

export function isUserMemberCheck(workspace, userId) {
  if (!workspace?.members || !userId) return false;
  const target = String(userId);
  return workspace.members.some((member) => getMemberId(member) === target);
}
