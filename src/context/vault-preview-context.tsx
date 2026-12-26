"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  MOCK_AUDIT_LOGS,
  MOCK_SPACES,
  MOCK_TEMPLATES,
  MOCK_USERS,
  MOCK_VAULT_ITEMS,
} from "@/lib/mock-data";
import type {
  AuditLogEntry,
  FieldTemplate,
  FieldType,
  UserProfile,
  UserRole,
  VaultField,
  VaultItem,
  VaultSpace,
} from "@/types/vault";

export const SENSITIVE_FIELD_TYPES: ReadonlySet<FieldType> = new Set([
  "SECRET",
  "CARD_NUMBER",
  "CVV",
  "BANK_ACCOUNT",
]);

export function canAdd(role: UserRole): boolean {
  return role === "ADMIN" || role === "SUPERVISOR" || role === "OPERATOR";
}

export function canEditOrDelete(user: UserProfile, item: VaultItem): boolean {
  if (user.role === "ADMIN" || user.role === "SUPERVISOR") {
    return true;
  }
  if (user.role === "OPERATOR") {
    return item.createdById === user.id;
  }
  return false;
}

export function canAccessAdmin(role: UserRole): boolean {
  return role === "ADMIN";
}

export function buildMaskedPreview(
  value: string,
  fieldType: FieldType
): string {
  const trimmed = value.trim();
  if (!trimmed) return "••••••••••••";

  if (fieldType === "CARD_NUMBER") {
    const digits = trimmed.replace(/\s+/g, "");
    if (digits.length >= 4) {
      return `•••• •••• •••• ${digits.slice(-4)}`;
    }
    return "•••• •••• •••• ••••";
  }

  if (fieldType === "BANK_ACCOUNT") {
    if (trimmed.length >= 4) {
      return `${"•".repeat(Math.min(Math.max(trimmed.length - 4, 6), 10))}${trimmed.slice(-4)}`;
    }
    return "••••••••••";
  }

  if (fieldType === "CVV") {
    return "•".repeat(Math.min(Math.max(trimmed.length, 3), 4));
  }

  return "•".repeat(Math.min(Math.max(trimmed.length, 8), 12));
}

export type VaultItemInput = Omit<
  VaultItem,
  "id" | "createdById" | "createdByName" | "updatedAt"
>;

export type FieldTemplateInput = Omit<FieldTemplate, "id">;

export type AddUserInput = Omit<
  UserProfile,
  "id" | "isActive" | "lastLoginAt"
> & {
  assignedSpaceIds?: string[];
};

export type VaultFieldEventAction = "FIELD_REVEALED" | "FIELD_COPIED";

interface VaultPreviewContextValue {
  currentUser: UserProfile;
  users: UserProfile[];
  assignedSpaceIdsByUser: Record<string, string[]>;
  spaces: VaultSpace[];
  activeSpaceId: string;
  setActiveSpaceId: (spaceId: string) => void;
  items: VaultItem[];
  templates: FieldTemplate[];
  auditLogs: AuditLogEntry[];
  switchRole: (role: UserRole) => void;
  addUser: (input: AddUserInput) => UserProfile;
  updateUserRole: (userId: string, newRole: UserRole) => void;
  toggleUserActive: (userId: string) => void;
  addItem: (input: VaultItemInput) => VaultItem;
  updateItem: (id: string, input: VaultItemInput) => void;
  deleteItem: (id: string) => void;
  addTemplate: (input: FieldTemplateInput) => FieldTemplate;
  updateTemplate: (template: FieldTemplate) => void;
  deleteTemplate: (templateId: string) => void;
  logFieldEvent: (
    action: VaultFieldEventAction,
    itemTitle: string,
    fieldLabel: string
  ) => void;
  updateCurrentUserProfile: (
    patch: Partial<
      Pick<UserProfile, "fullName" | "designation" | "department" | "avatarUrl">
    >
  ) => void;
}

const VaultPreviewContext = createContext<VaultPreviewContextValue | null>(
  null
);

function normalizeFields(fields: VaultField[]): VaultField[] {
  return fields.map((field) => {
    const isSensitive =
      field.isSensitive || SENSITIVE_FIELD_TYPES.has(field.fieldType);
    return {
      ...field,
      isSensitive,
      maskedPreview: isSensitive
        ? buildMaskedPreview(field.value, field.fieldType)
        : undefined,
    };
  });
}

function getPreviewClientDevice(): string {
  if (typeof navigator === "undefined") {
    return "Web Session • UI Preview";
  }
  const ua = navigator.userAgent;
  const browser = ua.includes("Edg")
    ? "Edge"
    : ua.includes("Chrome")
      ? "Chrome"
      : ua.includes("Safari")
        ? "Safari"
        : ua.includes("Firefox")
          ? "Firefox"
          : "Browser";
  const os = ua.includes("Windows")
    ? "Windows"
    : ua.includes("iPad")
      ? "iPadOS"
      : ua.includes("iPhone")
        ? "iOS"
        : ua.includes("Android")
          ? "Android"
          : ua.includes("Mac")
            ? "macOS"
            : "Linux";
  return `${browser} • ${os} (Preview)`;
}

const ALL_SPACE_IDS = MOCK_SPACES.map((space) => space.id);

const INITIAL_ASSIGNED_SPACES: Record<string, string[]> = {
  "usr-admin-01": ALL_SPACE_IDS,
  "usr-sup-01": ALL_SPACE_IDS,
  "usr-op-01": ["space-it", "space-finance"],
  "usr-obs-01": ALL_SPACE_IDS,
};

const DEFAULT_ADMIN =
  MOCK_USERS.find((user) => user.role === "ADMIN") ?? MOCK_USERS[0];

export function VaultPreviewProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<UserProfile[]>(MOCK_USERS);
  const [assignedSpaceIdsByUser, setAssignedSpaceIdsByUser] = useState<
    Record<string, string[]>
  >(INITIAL_ASSIGNED_SPACES);
  const [currentUserId, setCurrentUserId] = useState<string>(DEFAULT_ADMIN.id);
  const [activeSpaceId, setActiveSpaceId] = useState<string>("all");
  const [items, setItems] = useState<VaultItem[]>(MOCK_VAULT_ITEMS);
  const [templates, setTemplates] = useState<FieldTemplate[]>(MOCK_TEMPLATES);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(MOCK_AUDIT_LOGS);
  const idCounterRef = useRef(1);

  const nextId = useCallback((prefix: string) => {
    const current = idCounterRef.current++;
    return `${prefix}-${Date.now()}-${current}`;
  }, []);

  const currentUser = useMemo(
    () => users.find((user) => user.id === currentUserId) ?? users[0],
    [users, currentUserId]
  );

  const spaces = useMemo<VaultSpace[]>(() => {
    return MOCK_SPACES.map((space) => ({
      ...space,
      itemCount: items.filter((item) => item.spaceId === space.id).length,
    }));
  }, [items]);

  const appendAudit = useCallback(
    (actor: UserProfile, action: string, targetName: string) => {
      const entry: AuditLogEntry = {
        id: nextId("log"),
        actorName: actor.fullName,
        actorRole: actor.role,
        actorAvatar: actor.avatarUrl,
        action,
        targetName,
        ipAddress: "192.168.10.24",
        device: getPreviewClientDevice(),
        timestamp: new Date().toISOString(),
      };
      setAuditLogs((prev) => [entry, ...prev]);
    },
    [nextId]
  );

  const switchRole = useCallback(
    (role: UserRole) => {
      const targetUser = users.find((user) => user.role === role);
      if (!targetUser || targetUser.id === currentUser.id) return;
      setCurrentUserId(targetUser.id);
      appendAudit(
        targetUser,
        "ROLE_PREVIEW_SWITCHED",
        `Preview session switched to ${targetUser.fullName} (${role})`
      );
    },
    [users, currentUser.id, appendAudit]
  );

  const addUser = useCallback(
    (input: AddUserInput): UserProfile => {
      const { assignedSpaceIds, ...profileFields } = input;
      const newUser: UserProfile = {
        ...profileFields,
        id: nextId("usr"),
        isActive: true,
        lastLoginAt: new Date().toISOString(),
      };
      setUsers((prev) => [...prev, newUser]);
      setAssignedSpaceIdsByUser((prev) => ({
        ...prev,
        [newUser.id]:
          assignedSpaceIds && assignedSpaceIds.length > 0
            ? assignedSpaceIds
            : ALL_SPACE_IDS,
      }));
      appendAudit(
        currentUser,
        "USER_CREATED",
        `${newUser.fullName} (${newUser.role})`
      );
      return newUser;
    },
    [currentUser, nextId, appendAudit]
  );

  const updateUserRole = useCallback(
    (userId: string, newRole: UserRole) => {
      const target = users.find((user) => user.id === userId);
      if (!target || target.role === newRole) return;
      setUsers((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, role: newRole } : user
        )
      );
      appendAudit(
        currentUser,
        "ROLE_CHANGED",
        `${target.fullName}: ${target.role} → ${newRole}`
      );
    },
    [users, currentUser, appendAudit]
  );

  const toggleUserActive = useCallback(
    (userId: string) => {
      const target = users.find((user) => user.id === userId);
      if (!target) return;
      const nextActive = !target.isActive;
      setUsers((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, isActive: nextActive } : user
        )
      );
      appendAudit(
        currentUser,
        "USER_STATUS_CHANGED",
        `${target.fullName} → ${nextActive ? "Active" : "Suspended"}`
      );
    },
    [users, currentUser, appendAudit]
  );

  const addItem = useCallback(
    (input: VaultItemInput): VaultItem => {
      const newItem: VaultItem = {
        ...input,
        id: nextId("item"),
        fields: normalizeFields(input.fields),
        createdById: currentUser.id,
        createdByName: currentUser.fullName,
        updatedAt: new Date().toISOString(),
      };
      setItems((prev) => [newItem, ...prev]);
      appendAudit(currentUser, "RECORD_CREATED", newItem.title);
      return newItem;
    },
    [currentUser, nextId, appendAudit]
  );

  const updateItem = useCallback(
    (id: string, input: VaultItemInput) => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          return {
            ...item,
            ...input,
            fields: normalizeFields(input.fields),
            updatedAt: new Date().toISOString(),
          };
        })
      );
      appendAudit(currentUser, "RECORD_UPDATED", input.title);
    },
    [currentUser, appendAudit]
  );

  const deleteItem = useCallback(
    (id: string) => {
      const target = items.find((item) => item.id === id);
      if (!target) return;
      setItems((prev) => prev.filter((item) => item.id !== id));
      appendAudit(currentUser, "RECORD_DELETED", target.title);
    },
    [items, currentUser, appendAudit]
  );

  const addTemplate = useCallback(
    (input: FieldTemplateInput): FieldTemplate => {
      const newTemplate: FieldTemplate = {
        ...input,
        id: nextId("tpl"),
      };
      setTemplates((prev) => [...prev, newTemplate]);
      appendAudit(currentUser, "TEMPLATE_CREATED", newTemplate.name);
      return newTemplate;
    },
    [currentUser, nextId, appendAudit]
  );

  const updateTemplate = useCallback(
    (template: FieldTemplate) => {
      setTemplates((prev) =>
        prev.map((existing) =>
          existing.id === template.id ? template : existing
        )
      );
      appendAudit(currentUser, "TEMPLATE_UPDATED", template.name);
    },
    [currentUser, appendAudit]
  );

  const deleteTemplate = useCallback(
    (templateId: string) => {
      const target = templates.find((tpl) => tpl.id === templateId);
      if (!target) return;
      setTemplates((prev) => prev.filter((tpl) => tpl.id !== templateId));
      appendAudit(currentUser, "TEMPLATE_DELETED", target.name);
    },
    [templates, currentUser, appendAudit]
  );

  const logFieldEvent = useCallback(
    (
      action: VaultFieldEventAction,
      itemTitle: string,
      fieldLabel: string
    ) => {
      appendAudit(currentUser, action, `${itemTitle} — ${fieldLabel}`);
    },
    [currentUser, appendAudit]
  );

  const updateCurrentUserProfile = useCallback(
    (
      patch: Partial<
        Pick<
          UserProfile,
          "fullName" | "designation" | "department" | "avatarUrl"
        >
      >
    ) => {
      const updatedUser: UserProfile = { ...currentUser, ...patch };
      setUsers((prev) =>
        prev.map((user) => (user.id === currentUser.id ? updatedUser : user))
      );
      if (patch.fullName && patch.fullName !== currentUser.fullName) {
        setItems((prev) =>
          prev.map((item) =>
            item.createdById === currentUser.id
              ? { ...item, createdByName: patch.fullName as string }
              : item
          )
        );
      }

      const isAvatarOnly =
        "avatarUrl" in patch &&
        patch.fullName === undefined &&
        patch.designation === undefined &&
        patch.department === undefined;

      appendAudit(
        updatedUser,
        isAvatarOnly ? "AVATAR_UPDATED" : "PROFILE_UPDATED",
        isAvatarOnly
          ? `${updatedUser.fullName} — Profile Photo`
          : updatedUser.fullName
      );
    },
    [currentUser, appendAudit]
  );

  const value = useMemo<VaultPreviewContextValue>(
    () => ({
      currentUser,
      users,
      assignedSpaceIdsByUser,
      spaces,
      activeSpaceId,
      setActiveSpaceId,
      items,
      templates,
      auditLogs,
      switchRole,
      addUser,
      updateUserRole,
      toggleUserActive,
      addItem,
      updateItem,
      deleteItem,
      addTemplate,
      updateTemplate,
      deleteTemplate,
      logFieldEvent,
      updateCurrentUserProfile,
    }),
    [
      currentUser,
      users,
      assignedSpaceIdsByUser,
      spaces,
      activeSpaceId,
      items,
      templates,
      auditLogs,
      switchRole,
      addUser,
      updateUserRole,
      toggleUserActive,
      addItem,
      updateItem,
      deleteItem,
      addTemplate,
      updateTemplate,
      deleteTemplate,
      logFieldEvent,
      updateCurrentUserProfile,
    ]
  );

  return (
    <VaultPreviewContext.Provider value={value}>
      {children}
    </VaultPreviewContext.Provider>
  );
}

export function useVaultPreview(): VaultPreviewContextValue {
  const ctx = useContext(VaultPreviewContext);
  if (!ctx) {
    throw new Error(
      "useVaultPreview must be used within a VaultPreviewProvider."
    );
  }
  return ctx;
}
