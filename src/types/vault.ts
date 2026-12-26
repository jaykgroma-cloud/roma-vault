export type UserRole = "ADMIN" | "SUPERVISOR" | "OBSERVER" | "OPERATOR";

export type FieldType =
  | "TEXT"
  | "SECRET"
  | "CARD_NUMBER"
  | "CVV"
  | "BANK_ACCOUNT"
  | "URL"
  | "EMAIL"
  | "PHONE"
  | "ADDRESS"
  | "MULTILINE_NOTE"
  | "DATE"
  | "CUSTOM";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  designation: string;
  department: string;
  role: UserRole;
  avatarUrl?: string;
  isActive: boolean;
  lastLoginAt: string;
}

export interface VaultSpace {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  itemCount: number;
}

export interface VaultField {
  id: string;
  label: string;
  fieldType: FieldType;
  isSensitive: boolean;
  value: string;
  maskedPreview?: string;
}

export interface VaultItem {
  id: string;
  spaceId: string;
  title: string;
  category: string;
  siteTag: string;
  summary?: string;
  websiteUrl?: string;
  tags: string[];
  createdById: string;
  createdByName: string;
  updatedAt: string;
  fields: VaultField[];
}

export interface FieldTemplateDefaultField {
  label: string;
  fieldType: FieldType;
  isSensitive: boolean;
  placeholder?: string;
}

export interface FieldTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  defaultFields: FieldTemplateDefaultField[];
}

export interface AuditLogEntry {
  id: string;
  actorName: string;
  actorRole: UserRole;
  actorAvatar?: string;
  action: string;
  targetName: string;
  ipAddress: string;
  device: string;
  timestamp: string;
}
