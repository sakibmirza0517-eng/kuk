
import type {
  ResourceType,
  SearchResource,
  SemesterId,
} from "@/lib/resources";

// ---------------------------------------------
// COMMON TYPES
// ---------------------------------------------

export type ResourceStatus = "draft" | "published";

export type BlockResourceType =
  | "notes"
  | "pdf"
  | "video"
  | "code"
  | "important-questions"
  | "other"
  | (string & {});

export const BLOCK_RESOURCE_TYPE_LABELS: Record<string, string> = {
  notes: "Handwritten Notes",
  pdf: "PDF",
  video: "Video",
  code: "Code",
  "important-questions": "Important Questions",
  other: "Other",
};

// ---------------------------------------------
// EXISTING RESOURCE SYSTEM
// Keep backward compatibility
// ---------------------------------------------

export interface ManagedResource extends SearchResource {
  status: ResourceStatus;
  createdAt: number;
  updatedAt: number;
  publishedAt?: number | null;
}

export interface ManagedSubject {
  id: string;
  name: string;
  code: string;
  semester: SemesterId;
  semesterName: string;
  branch: string;
  year: string;
  createdAt: number;
  updatedAt: number;
}

export interface ResourceFormData {
  title: string;
  type: ResourceType;
  subjectId: string;
  url: string;
}

export interface SubjectFormData {
  name: string;
  code: string;
  semester: SemesterId;
  branch: string;
  year: string;
}

// ---------------------------------------------
// NEW BLOCK SYSTEM
// Subject -> Blocks -> Resources
// ---------------------------------------------

export interface ManagedBlock {
  id: string;
  subjectId: string;
  title: string;
  description?: string;
  order: number;
  status: ResourceStatus;
  createdAt: number;
  updatedAt: number;
}

export interface ManagedBlockResource {
  id: string;
  subjectId: string;
  blockId: string;

  title: string;

  // Built-in or admin-created custom type
  type: BlockResourceType;
  typeLabel: string;

  // Optional link or text content
  url?: string;
  content?: string;

  status: ResourceStatus;

  createdAt: number;
  updatedAt: number;
  publishedAt?: number | null;

  order: number;
}

export interface BlockFormData {
  subjectId: string;
  title: string;
  description?: string;
  order?: number;
}

export interface BlockResourceFormData {
  subjectId: string;
  blockId: string;
  title: string;
  type: BlockResourceType;
  typeLabel: string;
  url?: string;
  content?: string;
  order?: number;
}

// ---------------------------------------------
// FIREBASE DATABASE PATHS
// ---------------------------------------------

export const RESOURCE_DATABASE_PATH = "managedResources";
export const SUBJECT_DATABASE_PATH = "managedSubjects";

export const BLOCK_DATABASE_PATH = "managedBlocks";
export const BLOCK_RESOURCE_DATABASE_PATH = "managedBlockResources";

// ---------------------------------------------
// EXISTING RESOURCE LABELS
// ---------------------------------------------

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  notes: "Handwritten Notes",
  syllabus: "Syllabus",
  pyqs: "Previous Year Questions",
};

// ---------------------------------------------
// VALIDATION HELPERS
// ---------------------------------------------

export function isValidSemesterId(value: string): value is SemesterId {
  return /^sem[1-9]\d*$/.test(value.trim());
}

export function getSemesterName(semester: SemesterId): string {
  const number = semester.replace("sem", "");
  return `Semester ${number}`;
}

export function isValidDriveUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());

    return (
      url.protocol === "https:" &&
      (url.hostname === "drive.google.com" ||
        url.hostname === "docs.google.com")
    );
  } catch {
    return false;
  }
}

export function isValidResourceUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());

    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function createResourceTitle(
  subjectName: string,
  type: ResourceType
): string {
  return `${subjectName} ${RESOURCE_TYPE_LABELS[type]}`;
}

export function getBlockResourceTypeLabel(type: string): string {
  return (
    BLOCK_RESOURCE_TYPE_LABELS[type] ||
    type
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (character) => character.toUpperCase())
  );
}

// ---------------------------------------------
// CONVERSION HELPERS
// ---------------------------------------------

export function toSearchResource(
  resource: ManagedResource
): SearchResource {
  const {
    status: _status,
    createdAt: _createdAt,
    updatedAt: _updatedAt,
    publishedAt: _publishedAt,
    ...searchResource
  } = resource;

  return searchResource;
}
