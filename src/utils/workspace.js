export function getMemberUser(member) {
  if (!member || !member.memberId) return null;
  if (typeof member.memberId === "object") {
    const id = member.memberId._id ?? member.memberId.id;
    if (!id) return null;
    return {
      id,
      username: member.memberId.username,
      email: member.memberId.email,
      avatar: member.memberId.avatar,
      role: member.role || "member",
    };
  }
  return {
    id: member.memberId,
    username: null,
    email: null,
    avatar: null,
    role: member.role || "member",
  };
}

export function getValidMembers(workspace) {
  if (!Array.isArray(workspace?.members)) return [];
  return workspace.members.map(getMemberUser).filter(Boolean);
}

export function getMemberId(member) {
  if (!member) return null;
  return String(member.memberId?._id ?? member.memberId?.id ?? member.memberId ?? "");
}

export function getUserRoleInWorkspace(workspace, userId) {
  if (!workspace?.members || !userId) return null;
  const target = String(userId);
  const found = workspace.members.find((member) => getMemberId(member) === target);
  return found?.role || null;
}

export function isWorkspaceAdmin(workspace, userId) {
  return getUserRoleInWorkspace(workspace, userId) === "admin";
}

export function buildMemberMap(workspace) {
  const map = new Map();
  if (!workspace?.members) return map;
  for (const member of workspace.members) {
    const user = getMemberUser(member);
    if (user?.id) {
      map.set(String(user.id), user);
    }
  }
  return map;
}

/**
 * Resolves message sender metadata across populated HTTP history messages
 * and unpopulated Socket.IO broadcast messages (where senderId is a raw ID string).
 */
export function resolveMessageSender(message, memberMap, currentUser) {
  if (!message) {
    return { id: "", username: "Unknown user", email: "", avatar: "" };
  }

  const rawSender = message.senderId;

  if (rawSender && typeof rawSender === "object") {
    const id = String(rawSender._id ?? rawSender.id ?? "");
    return {
      id,
      username: rawSender.username || rawSender.email || "Unknown user",
      email: rawSender.email || "",
      avatar: rawSender.avatar || "",
    };
  }

  const senderId = rawSender ? String(rawSender) : "";

  if (senderId && memberMap?.has(senderId)) {
    const member = memberMap.get(senderId);
    return {
      id: senderId,
      username: member.username || member.email || "Unknown user",
      email: member.email || "",
      avatar: member.avatar || "",
    };
  }

  if (senderId && currentUser?.id && String(currentUser.id) === senderId) {
    return {
      id: senderId,
      username: currentUser.username || currentUser.email || "You",
      email: currentUser.email || "",
      avatar: currentUser.avatar || "",
    };
  }

  return {
    id: senderId,
    username: senderId ? `Member ${senderId.slice(-4)}` : "Unknown user",
    email: "",
    avatar: "",
  };
}
