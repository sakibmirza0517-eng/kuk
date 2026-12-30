
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import { useAuth } from "@/context/AuthContext";

import {
  subjectsData,
  type ResourceType,
  type SearchResource,
  type SemesterId,
} from "@/lib/resources";

import {
  BLOCK_RESOURCE_TYPE_LABELS,
  type ManagedBlock,
  type ManagedBlockResource,
} from "@/lib/resource-manager";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type SubjectOption = {
  id: string;
  name: string;
  code: string;
  semester: SemesterId;
  semesterName: string;
  branch: string;
  year: string;
};

type Resource = SearchResource & {
  status: "draft" | "published";
  createdAt: number;
  updatedAt: number;
  publishedAt: number | null;
};

type TabType = "blocks" | "legacy";

const originalSubjects: SubjectOption[] =
  Object.values(subjectsData).flat();

const TYPE_LABELS: Record<ResourceType, string> = {
  notes: "Handwritten Notes",
  syllabus: "Syllabus",
  pyqs: "Previous Year Questions",
};

const BLOCK_TYPES = [
  { value: "notes", label: "Handwritten Notes" },
  { value: "pdf", label: "PDF" },
  { value: "video", label: "Video" },
  { value: "code", label: "Code" },
  { value: "important-questions", label: "Important Questions" },
  { value: "other", label: "Other" },
];

function getSemesterId(value: string): SemesterId | null {
  const number = Number(value);

  if (!Number.isInteger(number) || number < 1) {
    return null;
  }

  return `sem${number}` as SemesterId;
}

function getTypeLabel(type: string) {
  return (
    BLOCK_RESOURCE_TYPE_LABELS[type] ||
    type
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (character) => character.toUpperCase())
  );
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function AdminResourcesPage() {
  const { user, loading } = useAuth();

  // Existing resources
  const [resources, setResources] = useState<Resource[]>([]);
  const [managedSubjects, setManagedSubjects] = useState<SubjectOption[]>([]);

  // New block system
  const [blocks, setBlocks] = useState<ManagedBlock[]>([]);
  const [blockResources, setBlockResources] = useState<
    ManagedBlockResource[]
  >([]);

  // General states
  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingSubject, setSavingSubject] = useState(false);
  const [savingBlock, setSavingBlock] = useState(false);
  const [savingBlockResource, setSavingBlockResource] = useState(false);

  const [updatingResource, setUpdatingResource] = useState("");
  const [updatingBlock, setUpdatingBlock] = useState("");
  const [deletingSubject, setDeletingSubject] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [activeTab, setActiveTab] = useState<TabType>("blocks");

  // Subject selection
  const [subjectId, setSubjectId] = useState(
    originalSubjects[0]?.id || ""
  );

  // Legacy resource form
  const [type, setType] = useState<ResourceType>("notes");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

  // New subject form
  const [newSubjectName, setNewSubjectName] = useState("");
  const [newSubjectCode, setNewSubjectCode] = useState("");
  const [newSubjectSemester, setNewSubjectSemester] = useState("1");
  const [newSubjectBranch, setNewSubjectBranch] = useState("CSE");
  const [newSubjectYear, setNewSubjectYear] = useState("First Year");

  // Block form
  const [blockTitle, setBlockTitle] = useState("");
  const [blockDescription, setBlockDescription] = useState("");

  // Block resource form
  const [selectedBlockId, setSelectedBlockId] = useState("");
  const [blockResourceTitle, setBlockResourceTitle] = useState("");
  const [blockResourceType, setBlockResourceType] = useState("notes");
  const [customType, setCustomType] = useState("");
  const [blockResourceUrl, setBlockResourceUrl] = useState("");
  const [blockResourceContent, setBlockResourceContent] = useState("");

  // --------------------------------------------------
  // SUBJECTS
  // --------------------------------------------------

  const subjects = useMemo(() => {
    const subjectMap = new Map<string, SubjectOption>();

    originalSubjects.forEach((subject) => {
      subjectMap.set(subject.id, subject);
    });

    managedSubjects.forEach((subject) => {
      subjectMap.set(subject.id, subject);
    });

    return Array.from(subjectMap.values()).sort((a, b) => {
      const semesterA = Number(a.semester.replace("sem", ""));
      const semesterB = Number(b.semester.replace("sem", ""));

      return semesterA - semesterB || a.name.localeCompare(b.name);
    });
  }, [managedSubjects]);

  const selectedSubject = useMemo(
    () => subjects.find((subject) => subject.id === subjectId),
    [subjects, subjectId]
  );

  const subjectBlocks = useMemo(
    () => blocks.filter((block) => block.subjectId === subjectId),
    [blocks, subjectId]
  );

  const selectedBlock = useMemo(
    () => subjectBlocks.find((block) => block.id === selectedBlockId),
    [subjectBlocks, selectedBlockId]
  );

  const totalBlockDrafts = blocks.filter(
    (block) => block.status === "draft"
  ).length;

  const totalBlockPublished = blocks.filter(
    (block) => block.status === "published"
  ).length;

  // --------------------------------------------------
  // AUTHENTICATED API HELPER
  // --------------------------------------------------

  const apiRequest = useCallback(
    async (
      endpoint: string,
      method = "GET",
      body?: Record<string, unknown>
    ) => {
      if (!user) {
        throw new Error("Please log in again.");
      }

      const token = await user.getIdToken();

      const response = await fetch(endpoint, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Request failed.");
      }

      return data;
    },
    [user]
  );

  // --------------------------------------------------
  // LOAD DATA
  // --------------------------------------------------

  const loadResources = useCallback(async () => {
    const data = await apiRequest("/api/admin/resources");

    setResources(data.resources || []);
  }, [apiRequest]);

  const loadSubjects = useCallback(async () => {
    const data = await apiRequest("/api/admin/subjects");

    setManagedSubjects(data.subjects || []);
  }, [apiRequest]);

  const loadBlocks = useCallback(async () => {
    const data = await apiRequest("/api/admin/blocks");

    setBlocks(data.blocks || []);
    setBlockResources(data.resources || []);
  }, [apiRequest]);

  const refreshData = useCallback(async () => {
    if (!user) return;

    setFetching(true);
    setError("");

    try {
      await Promise.all([
        loadResources(),
        loadSubjects(),
        loadBlocks(),
      ]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setFetching(false);
    }
  }, [user, loadResources, loadSubjects, loadBlocks]);

  useEffect(() => {
    if (!loading && user) {
      refreshData();
    } else if (!loading && !user) {
      setFetching(false);
    }
  }, [loading, user, refreshData]);

  useEffect(() => {
    if (selectedSubject) {
      setTitle(`${selectedSubject.name} ${TYPE_LABELS[type]}`);
    }
  }, [selectedSubject, type]);

  useEffect(() => {
    if (subjectBlocks.length === 0) {
      setSelectedBlockId("");
      return;
    }

    if (!subjectBlocks.some((block) => block.id === selectedBlockId)) {
      setSelectedBlockId(subjectBlocks[0].id);
    }
  }, [subjectBlocks, selectedBlockId]);

  // --------------------------------------------------
  // SUBJECT MANAGEMENT
  // --------------------------------------------------

  async function addSubject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const semester = getSemesterId(newSubjectSemester);

    if (!semester) {
      setError("Enter a valid semester number.");
      return;
    }

    setSavingSubject(true);

    try {
      const data = await apiRequest("/api/admin/subjects", "POST", {
        name: newSubjectName.trim(),
        code: newSubjectCode.trim(),
        semester,
        branch: newSubjectBranch.trim(),
        year: newSubjectYear.trim(),
      });

      await loadSubjects();

      setSubjectId(data.subject.id);
      setNewSubjectName("");
      setNewSubjectCode("");

      setSuccess("New subject created successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingSubject(false);
    }
  }

  async function deleteSubject(subject: SubjectOption) {
    const confirmed = window.confirm(
      `Delete "${subject.name}" (${subject.code})?\n\nAll associated blocks and resources will also be deleted.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setDeletingSubject(subject.id);

    try {
      // Delete associated blocks first, including their resources.
      const associatedBlocks = blocks.filter(
        (block) => block.subjectId === subject.id
      );

      for (const block of associatedBlocks) {
        await apiRequest("/api/admin/blocks", "PATCH", {
          kind: "block",
          id: block.id,
          action: "delete",
        });
      }

      const data = await apiRequest("/api/admin/subjects", "DELETE", {
        id: subject.id,
      });

      if (subjectId === subject.id) {
        setSubjectId(originalSubjects[0]?.id || "");
      }

      await Promise.all([
        loadSubjects(),
        loadResources(),
        loadBlocks(),
      ]);

      setSuccess(
        `Subject deleted successfully. ${
          data.deletedResourceCount || 0
        } legacy resource(s) were also deleted.`
      );
    } catch (err) {
      setError(getErrorMessage(err));
      await refreshData();
    } finally {
      setDeletingSubject("");
    }
  }

  // --------------------------------------------------
  // BLOCK MANAGEMENT
  // --------------------------------------------------

  async function addBlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedSubject) {
      setError("Please select a subject.");
      return;
    }

    if (!blockTitle.trim()) {
      setError("Enter a block or unit title.");
      return;
    }

    setSavingBlock(true);
    setError("");
    setSuccess("");

    try {
      const data = await apiRequest("/api/admin/blocks", "POST", {
        kind: "block",
        block: {
          subjectId: selectedSubject.id,
          title: blockTitle.trim(),
          description: blockDescription.trim(),
          order: Date.now(),
        },
      });

      setBlockTitle("");
      setBlockDescription("");

      await loadBlocks();

      if (data.block?.id) {
        setSelectedBlockId(data.block.id);
      }

      setSuccess("Block created successfully as a draft.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingBlock(false);
    }
  }

  async function updateBlock(block: ManagedBlock) {
    const newTitle = window.prompt(
      "Enter block or unit title:",
      block.title
    );

    if (newTitle === null) return;

    if (!newTitle.trim()) {
      setError("Block title cannot be empty.");
      return;
    }

    const newDescription = window.prompt(
      "Enter block description:",
      block.description || ""
    );

    if (newDescription === null) return;

    setUpdatingBlock(block.id);
    setError("");
    setSuccess("");

    try {
      await apiRequest("/api/admin/blocks", "PATCH", {
        kind: "block",
        id: block.id,
        action: "update",
        updates: {
          title: newTitle.trim(),
          description: newDescription.trim(),
        },
      });

      await loadBlocks();

      setSuccess("Block updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingBlock("");
    }
  }

  async function updateBlockStatus(
    block: ManagedBlock,
    action: "publish" | "unpublish" | "delete"
  ) {
    if (
      action === "delete" &&
      !window.confirm(
        `Delete "${block.title}" and all resources inside it?`
      )
    ) {
      return;
    }

    setUpdatingBlock(block.id);
    setError("");
    setSuccess("");

    try {
      const data = await apiRequest("/api/admin/blocks", "PATCH", {
        kind: "block",
        id: block.id,
        action,
      });

      await loadBlocks();

      if (action === "delete" && selectedBlockId === block.id) {
        setSelectedBlockId("");
      }

      setSuccess(data.message || "Block updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingBlock("");
    }
  }

  // --------------------------------------------------
  // BLOCK RESOURCE MANAGEMENT
  // --------------------------------------------------

  async function addBlockResource(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!selectedSubject || !selectedBlock) {
      setError("Please select a subject and block.");
      return;
    }

    const finalType =
      blockResourceType === "custom"
        ? customType.trim().toLowerCase().replace(/\s+/g, "-")
        : blockResourceType;

    const finalTypeLabel =
      blockResourceType === "custom"
        ? customType.trim()
        : getTypeLabel(blockResourceType);

    if (!finalType || !finalTypeLabel) {
      setError("Enter a valid custom resource type.");
      return;
    }

    if (!blockResourceTitle.trim()) {
      setError("Enter a resource title.");
      return;
    }

    const cleanUrl = blockResourceUrl.trim();
    const cleanContent = blockResourceContent.trim();

    if (!cleanUrl && !cleanContent) {
      setError("Add a resource link or text/code content.");
      return;
    }

    if (cleanUrl) {
      try {
        const parsed = new URL(cleanUrl);

        if (parsed.protocol !== "https:") {
          throw new Error();
        }
      } catch {
        setError("Enter a valid HTTPS resource link.");
        return;
      }
    }

    setSavingBlockResource(true);
    setError("");
    setSuccess("");

    try {
      await apiRequest("/api/admin/blocks", "POST", {
        kind: "resource",
        resource: {
          subjectId: selectedSubject.id,
          blockId: selectedBlock.id,
          title: blockResourceTitle.trim(),
          type: finalType,
          typeLabel: finalTypeLabel,
          url: cleanUrl,
          content: cleanContent,
          order: Date.now(),
        },
      });

      setBlockResourceTitle("");
      setBlockResourceUrl("");
      setBlockResourceContent("");
      setCustomType("");
      setBlockResourceType("notes");

      await loadBlocks();

      setSuccess("Resource saved successfully as a draft.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingBlockResource(false);
    }
  }

  async function editBlockResource(resource: ManagedBlockResource) {
    const newTitle = window.prompt(
      "Resource title:",
      resource.title
    );

    if (newTitle === null) return;

    if (!newTitle.trim()) {
      setError("Resource title cannot be empty.");
      return;
    }

    const newUrl = window.prompt(
      "HTTPS resource URL (leave empty if not required):",
      resource.url || ""
    );

    if (newUrl === null) return;

    const newContent = window.prompt(
      "Text or code content (leave empty if not required):",
      resource.content || ""
    );

    if (newContent === null) return;

    const cleanUrl = newUrl.trim();
    const cleanContent = newContent.trim();

    if (!cleanUrl && !cleanContent) {
      setError("A resource must have a URL or text content.");
      return;
    }

    if (cleanUrl) {
      try {
        if (new URL(cleanUrl).protocol !== "https:") {
          throw new Error();
        }
      } catch {
        setError("Enter a valid HTTPS URL.");
        return;
      }
    }

    setUpdatingResource(resource.id);
    setError("");
    setSuccess("");

    try {
      await apiRequest("/api/admin/blocks", "PATCH", {
        kind: "resource",
        id: resource.id,
        action: "update",
        updates: {
          title: newTitle.trim(),
          url: cleanUrl,
          content: cleanContent,
        },
      });

      await loadBlocks();

      setSuccess("Block resource updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingResource("");
    }
  }

  async function updateBlockResourceStatus(
    resource: ManagedBlockResource,
    action: "publish" | "unpublish" | "delete"
  ) {
    if (
      action === "delete" &&
      !window.confirm(`Delete "${resource.title}" permanently?`)
    ) {
      return;
    }

    setUpdatingResource(resource.id);
    setError("");
    setSuccess("");

    try {
      const data = await apiRequest("/api/admin/blocks", "PATCH", {
        kind: "resource",
        id: resource.id,
        action,
      });

      await loadBlocks();

      setSuccess(data.message || "Resource updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingResource("");
    }
  }

  // --------------------------------------------------
  // LEGACY RESOURCE MANAGEMENT
  // --------------------------------------------------

  async function addResource(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedSubject) {
      setError("Please select a subject.");
      return;
    }

    setError("");
    setSuccess("");

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(url.trim());

      if (
        parsedUrl.protocol !== "https:" ||
        !["drive.google.com", "docs.google.com"].includes(
          parsedUrl.hostname
        )
      ) {
        throw new Error();
      }
    } catch {
      setError("Enter a valid Google Drive or Google Docs HTTPS link.");
      return;
    }

    if (!title.trim()) {
      setError("Please enter a resource title.");
      return;
    }

    setSaving(true);

    try {
      const resource: SearchResource = {
        id: "new",
        title: title.trim(),
        type,
        typeLabel: TYPE_LABELS[type],
        subjectId: selectedSubject.id,
        subjectName: selectedSubject.name,
        subjectCode: selectedSubject.code,
        semester: selectedSubject.semester,
        semesterName: selectedSubject.semesterName,
        branch: selectedSubject.branch,
        year: selectedSubject.year,
        url: parsedUrl.toString(),
      };

      await apiRequest("/api/admin/resources", "POST", {
        resource,
      });

      setSuccess("Legacy resource saved successfully as a draft.");
      setUrl("");

      await loadResources();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function updateResource(
    id: string,
    action: "publish" | "unpublish" | "delete"
  ) {
    if (
      action === "delete" &&
      !window.confirm("Are you sure you want to delete this resource?")
    ) {
      return;
    }

    setError("");
    setSuccess("");
    setUpdatingResource(id);

    try {
      const data = await apiRequest("/api/admin/resources", "PATCH", {
        id,
        action,
      });

      setSuccess(data.message || "Resource updated successfully.");

      await loadResources();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingResource("");
    }
  }

  // --------------------------------------------------
  // LOADING AND AUTH
  // --------------------------------------------------

  if (loading || fetching) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 text-slate-700">
        Loading Resource Manager...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 p-6 text-slate-700">
        Please log in with your administrator account.
      </main>
    );
  }

  const legacyDrafts = resources.filter(
    (resource) => resource.status === "draft"
  ).length;

  const legacyPublished = resources.filter(
    (resource) => resource.status === "published"
  ).length;

  const selectedBlockResources = blockResources.filter(
    (resource) => resource.blockId === selectedBlockId
  );

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold tracking-wide text-blue-600">
              KUK TECH NOTES
            </p>

            <h1 className="mt-1 text-3xl font-bold">
              Resource Manager
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage subjects, units and academic resources.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshData}
            disabled={fetching}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold hover:bg-slate-100 disabled:opacity-50"
          >
            Refresh Data
          </button>
        </div>

        {/* ALERTS */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* SUBJECT SELECTOR */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
          <label className="mb-2 block text-sm font-bold">
            Select Subject
          </label>

          <select
            value={subjectId}
            onChange={(event) => setSubjectId(event.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white p-3 sm:max-w-xl"
          >
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name} ({subject.code}) · {subject.semesterName}
              </option>
            ))}
          </select>

          {selectedSubject && (
            <p className="mt-3 text-sm text-slate-500">
              {selectedSubject.branch} · {selectedSubject.year} ·{" "}
              {selectedSubject.semesterName}
            </p>
          )}
        </section>

        {/* STATISTICS */}
        <div className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-slate-500">Subjects</p>
            <p className="mt-2 text-3xl font-bold">{subjects.length}</p>
          </div>

          <div className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-slate-500">Blocks / Units</p>
            <p className="mt-2 text-3xl font-bold">{blocks.length}</p>
          </div>

          <div className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-slate-500">Block Resources</p>
            <p className="mt-2 text-3xl font-bold">
              {blockResources.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {totalBlockDrafts} block drafts · {totalBlockPublished} published blocks
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-slate-500">Legacy Resources</p>
            <p className="mt-2 text-3xl font-bold">{resources.length}</p>
            <p className="mt-1 text-xs text-slate-500">
              {legacyDrafts} drafts · {legacyPublished} published
            </p>
          </div>
        </div>

        {/* TABS */}
        <div className="mb-7 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("blocks")}
            className={`rounded-xl px-5 py-3 text-sm font-bold ${
              activeTab === "blocks"
                ? "bg-blue-700 text-white"
                : "border bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            Blocks & Units
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("legacy")}
            className={`rounded-xl px-5 py-3 text-sm font-bold ${
              activeTab === "legacy"
                ? "bg-blue-700 text-white"
                : "border bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            Legacy Resources
          </button>
        </div>

        {/* ==========================================
            BLOCK MANAGEMENT TAB
        ========================================== */}
        {activeTab === "blocks" && (
          <div className="space-y-7">

            {/* CREATE BLOCK */}
            <section className="rounded-2xl border bg-white p-6">
              <h2 className="text-xl font-bold">
                Create Block / Unit
              </h2>

              <p className="mb-5 mt-1 text-sm text-slate-500">
                Add a unit inside the selected subject.
              </p>

              <form onSubmit={addBlock} className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold">
                    Block / Unit Title
                  </span>

                  <input
                    required
                    maxLength={150}
                    value={blockTitle}
                    onChange={(event) =>
                      setBlockTitle(event.target.value)
                    }
                    placeholder="e.g. Unit 1 - Introduction to Data Structures"
                    className="w-full rounded-xl border border-slate-300 p-3"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold">
                    Description (Optional)
                  </span>

                  <textarea
                    rows={3}
                    maxLength={500}
                    value={blockDescription}
                    onChange={(event) =>
                      setBlockDescription(event.target.value)
                    }
                    placeholder="Brief description of this unit..."
                    className="w-full rounded-xl border border-slate-300 p-3"
                  />
                </label>

                <button
                  type="submit"
                  disabled={savingBlock || !selectedSubject}
                  className="rounded-xl bg-blue-700 px-6 py-3 font-bold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {savingBlock ? "Creating..." : "Create Block as Draft"}
                </button>
              </form>
            </section>

            {/* BLOCK LIST */}
            <section className="overflow-hidden rounded-2xl border bg-white">
              <div className="border-b p-5">
                <h2 className="text-xl font-bold">
                  Blocks in {selectedSubject?.name || "Selected Subject"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Edit, publish or delete your units.
                </p>
              </div>

              {subjectBlocks.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="font-semibold text-slate-700">
                    No blocks created yet.
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Create your first block using the form above.
                  </p>
                </div>
              ) : (
                <div className="divide-y">
                  {subjectBlocks.map((block) => {
                    const count = blockResources.filter(
                      (resource) => resource.blockId === block.id
                    ).length;

                    return (
                      <div
                        key={block.id}
                        className={`p-5 ${
                          selectedBlockId === block.id
                            ? "bg-blue-50/60"
                            : "bg-white"
                        }`}
                      >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                          <button
                            type="button"
                            onClick={() => setSelectedBlockId(block.id)}
                            className="min-w-0 text-left"
                          >
                            <h3 className="font-bold">
                              {block.title}
                            </h3>

                            {block.description && (
                              <p className="mt-1 text-sm text-slate-500">
                                {block.description}
                              </p>
                            )}

                            <p className="mt-2 text-xs text-slate-500">
                              {count} resource(s)
                            </p>

                            <span
                              className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                                block.status === "published"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {block.status}
                            </span>
                          </button>

                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedBlockId(block.id)}
                              className="rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-slate-100"
                            >
                              Manage Resources
                            </button>

                            <button
                              type="button"
                              onClick={() => updateBlock(block)}
                              disabled={updatingBlock === block.id}
                              className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                            >
                              Edit
                            </button>

                            {block.status === "draft" ? (
                              <button
                                type="button"
                                onClick={() =>
                                  updateBlockStatus(block, "publish")
                                }
                                disabled={updatingBlock === block.id}
                                className="rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                              >
                                Publish
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  updateBlockStatus(block, "unpublish")
                                }
                                disabled={updatingBlock === block.id}
                                className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                              >
                                Unpublish
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                updateBlockStatus(block, "delete")
                              }
                              disabled={updatingBlock === block.id}
                              className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* ADD RESOURCE TO SELECTED BLOCK */}
            {selectedBlock && (
              <section className="rounded-2xl border bg-white p-6">
                <div className="mb-6">
                  <p className="text-sm font-semibold text-blue-600">
                    SELECTED BLOCK
                  </p>

                  <h2 className="mt-1 text-xl font-bold">
                    {selectedBlock.title}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Add multiple resources to this unit.
                  </p>
                </div>

                <form
                  onSubmit={addBlockResource}
                  className="space-y-5"
                >
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold">
                      Resource Title
                    </span>

                    <input
                      required
                      maxLength={200}
                      value={blockResourceTitle}
                      onChange={(event) =>
                        setBlockResourceTitle(event.target.value)
                      }
                      placeholder="e.g. Introduction Notes"
                      className="w-full rounded-xl border border-slate-300 p-3"
                    />
                  </label>

                  <div className="grid gap-5 md:grid-cols-2">
                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold">
                        Resource Type
                      </span>

                      <select
                        value={blockResourceType}
                        onChange={(event) =>
                          setBlockResourceType(event.target.value)
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white p-3"
                      >
                        {BLOCK_TYPES.map((item) => (
                          <option key={item.value} value={item.value}>
                            {item.label}
                          </option>
                        ))}

                        <option value="custom">
                          + Custom Resource Type
                        </option>
                      </select>
                    </label>

                    {blockResourceType === "custom" && (
                      <label className="block">
                        <span className="mb-2 block text-sm font-semibold">
                          Custom Type Name
                        </span>

                        <input
                          required
                          maxLength={80}
                          value={customType}
                          onChange={(event) =>
                            setCustomType(event.target.value)
                          }
                          placeholder="e.g. Assignment"
                          className="w-full rounded-xl border border-slate-300 p-3"
                        />
                      </label>
                    )}
                  </div>

                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold">
                      Resource Link (Optional)
                    </span>

                    <input
                      type="url"
                      value={blockResourceUrl}
                      onChange={(event) =>
                        setBlockResourceUrl(event.target.value)
                      }
                      placeholder="https://drive.google.com/..."
                      className="w-full rounded-xl border border-slate-300 p-3"
                    />

                    <span className="mt-1 block text-xs text-slate-500">
                      Google Drive, Google Docs or another HTTPS link.
                    </span>
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold">
                      Text / Code Content (Optional)
                    </span>

                    <textarea
                      rows={6}
                      maxLength={20000}
                      value={blockResourceContent}
                      onChange={(event) =>
                        setBlockResourceContent(event.target.value)
                      }
                      placeholder="Paste notes, explanations, code or important questions here..."
                      className="w-full rounded-xl border border-slate-300 p-3 font-mono text-sm"
                    />

                    <span className="mt-1 block text-xs text-slate-500">
                      You can add text content, a code snippet, or use a link.
                      At least one is required.
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={savingBlockResource}
                    className="rounded-xl bg-blue-700 px-6 py-3 font-bold text-white hover:bg-blue-800 disabled:opacity-50"
                  >
                    {savingBlockResource
                      ? "Saving..."
                      : "Save Resource as Draft"}
                  </button>
                </form>
              </section>
            )}

            {/* RESOURCES INSIDE BLOCK */}
            {selectedBlock && (
              <section className="overflow-hidden rounded-2xl border bg-white">
                <div className="border-b p-5">
                  <h2 className="text-xl font-bold">
                    Resources in {selectedBlock.title}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Manage individual resources in this unit.
                  </p>
                </div>

                {selectedBlockResources.length === 0 ? (
                  <div className="p-10 text-center text-slate-500">
                    No resources have been added to this block yet.
                  </div>
                ) : (
                  <div className="divide-y">
                    {selectedBlockResources.map((resource) => (
                      <div
                        key={resource.id}
                        className="flex flex-col gap-4 p-5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold">
                              {resource.title}
                            </h3>

                            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                              {resource.typeLabel}
                            </span>

                            <span
                              className={`rounded-full px-2 py-1 text-xs font-semibold ${
                                resource.status === "published"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {resource.status}
                            </span>
                          </div>

                          {resource.url && (
                            <a
                              href={resource.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-block break-all text-sm text-blue-600 underline"
                            >
                              Open resource link
                            </a>
                          )}

                          {resource.content && (
                            <details className="mt-3">
                              <summary className="cursor-pointer text-sm font-semibold text-slate-600">
                                View text / code content
                              </summary>

                              <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-900 p-4 text-sm text-slate-100">
                                {resource.content}
                              </pre>
                            </details>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => editBlockResource(resource)}
                            disabled={updatingResource === resource.id}
                            className="rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
                          >
                            Edit
                          </button>

                          {resource.status === "draft" ? (
                            <button
                              type="button"
                              onClick={() =>
                                updateBlockResourceStatus(
                                  resource,
                                  "publish"
                                )
                              }
                              disabled={updatingResource === resource.id}
                              className="rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                            >
                              Publish
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                updateBlockResourceStatus(
                                  resource,
                                  "unpublish"
                                )
                              }
                              disabled={updatingResource === resource.id}
                              className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                            >
                              Unpublish
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              updateBlockResourceStatus(
                                resource,
                                "delete"
                              )
                            }
                            disabled={updatingResource === resource.id}
                            className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {!selectedBlock && subjectBlocks.length > 0 && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-5 text-sm text-blue-800">
                Select a block above to manage its resources.
              </div>
            )}
          </div>
        )}

        {/* ==========================================
            LEGACY RESOURCE TAB
        ========================================== */}
        {activeTab === "legacy" && (
          <div className="space-y-7">

            {/* ADD LEGACY RESOURCE */}
            <section className="rounded-2xl border bg-white p-6">
              <h2 className="text-xl font-bold">
                Add Legacy Resource
              </h2>

              <p className="mb-6 mt-1 text-sm text-slate-500">
                Existing Notes, Syllabus and Previous Year Questions system.
              </p>

              <form onSubmit={addResource} className="space-y-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold">
                      Subject
                    </span>

                    <select
                      required
                      value={subjectId}
                      onChange={(event) =>
                        setSubjectId(event.target.value)
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white p-3"
                    >
                      {subjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                          {subject.name} ({subject.code}) -{" "}
                          {subject.semesterName}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold">
                      Resource Type
                    </span>

                    <select
                      value={type}
                      onChange={(event) =>
                        setType(event.target.value as ResourceType)
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white p-3"
                    >
                      <option value="notes">Handwritten Notes</option>
                      <option value="syllabus">Syllabus</option>
                      <option value="pyqs">
                        Previous Year Questions
                      </option>
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold">
                    Resource Title
                  </span>

                  <input
                    required
                    maxLength={200}
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-3"
                    placeholder="Enter resource title"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold">
                    Google Drive Link
                  </span>

                  <input
                    required
                    type="url"
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-3"
                    placeholder="https://drive.google.com/..."
                  />
                </label>

                <button
                  type="submit"
                  disabled={saving || subjects.length === 0}
                  className="rounded-xl bg-blue-700 px-6 py-3 font-bold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save as Draft"}
                </button>
              </form>
            </section>

            {/* LEGACY RESOURCE LIST */}
            <section className="overflow-hidden rounded-2xl border bg-white">
              <div className="border-b p-5">
                <h2 className="text-xl font-bold">
                  All Legacy Resources
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Manage your existing resource records.
                </p>
              </div>

              {resources.length === 0 ? (
                <div className="p-10 text-center text-slate-500">
                  No managed legacy resources found.
                </div>
              ) : (
                <div className="divide-y">
                  {resources.map((resource) => (
                    <div
                      key={resource.id}
                      className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <h3 className="font-bold">{resource.title}</h3>

                        <p className="mt-1 text-sm text-slate-500">
                          {resource.subjectName} ({resource.subjectCode})
                          {" · "}
                          {resource.semesterName}
                          {" · "}
                          {resource.type.toUpperCase()}
                        </p>

                        <span
                          className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                            resource.status === "published"
                              ? "bg-green-100 text-green-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {resource.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50"
                        >
                          Preview
                        </a>

                        {resource.status === "draft" ? (
                          <button
                            type="button"
                            onClick={() =>
                              updateResource(resource.id, "publish")
                            }
                            disabled={updatingResource === resource.id}
                            className="rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
                          >
                            Publish
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              updateResource(resource.id, "unpublish")
                            }
                            disabled={updatingResource === resource.id}
                            className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
                          >
                            Unpublish
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            updateResource(resource.id, "delete")
                          }
                          disabled={updatingResource === resource.id}
                          className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ==========================================
            SUBJECT MANAGEMENT
        ========================================== */}

        <section className="mt-10 rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-bold">Create New Subject</h2>

          <p className="mb-6 mt-1 text-sm text-slate-500">
            Add subjects without editing your source code.
          </p>

          <form onSubmit={addSubject} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">
                  Subject Name
                </span>

                <input
                  required
                  maxLength={100}
                  value={newSubjectName}
                  onChange={(event) =>
                    setNewSubjectName(event.target.value)
                  }
                  placeholder="e.g. Data Structures"
                  className="w-full rounded-xl border border-slate-300 p-3"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold">
                  Subject Code
                </span>

                <input
                  required
                  maxLength={30}
                  value={newSubjectCode}
                  onChange={(event) =>
                    setNewSubjectCode(event.target.value)
                  }
                  placeholder="e.g. CSE201"
                  className="w-full rounded-xl border border-slate-300 p-3"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold">
                  Semester Number
                </span>

                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  value={newSubjectSemester}
                  onChange={(event) =>
                    setNewSubjectSemester(event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-300 p-3"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold">
                  Branch
                </span>

                <input
                  required
                  maxLength={30}
                  value={newSubjectBranch}
                  onChange={(event) =>
                    setNewSubjectBranch(event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-300 p-3"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold">
                  Academic Year
                </span>

                <input
                  required
                  maxLength={50}
                  value={newSubjectYear}
                  onChange={(event) =>
                    setNewSubjectYear(event.target.value)
                  }
                  placeholder="e.g. Second Year"
                  className="w-full rounded-xl border border-slate-300 p-3"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={savingSubject}
              className="rounded-xl bg-slate-800 px-6 py-3 font-semibold text-white hover:bg-slate-900 disabled:opacity-50"
            >
              {savingSubject ? "Creating..." : "Create Subject"}
            </button>
          </form>
        </section>

        {/* MANAGE SUBJECTS */}
        <section className="mt-7 overflow-hidden rounded-2xl border bg-white">
          <div className="border-b p-6">
            <h2 className="text-xl font-bold">
              Manage Created Subjects
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Remove subjects created through the admin panel.
              Their blocks and associated resources are also deleted.
            </p>
          </div>

          {managedSubjects.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              No admin-created subjects available.
            </div>
          ) : (
            <div className="divide-y">
              {managedSubjects.map((subject) => (
                <div
                  key={subject.id}
                  className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <h3 className="font-semibold">{subject.name}</h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {subject.code} · {subject.semesterName} ·{" "}
                      {subject.branch} · {subject.year}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteSubject(subject)}
                    disabled={
                      deletingSubject === subject.id ||
                      updatingResource !== "" ||
                      savingSubject
                    }
                    className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                  >
                    {deletingSubject === subject.id
                      ? "Deleting..."
                      : "Delete Subject"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="mt-8 text-center text-xs text-slate-400">
          KUK Tech Notes · Admin Resource Management
        </p>
      </div>
    </main>
  );
}
