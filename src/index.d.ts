import type { DefineComponent, Plugin } from "vue";

/** One label an annotator can apply. */
export interface Label {
  name: string;
  /** A CSS colour. The host may assign one when the person creating did not. */
  color?: string;
}

/** A named set of labels, made once and reused by any number of tasks. */
export interface Labelset {
  id: number;
  name: string;
  desc?: string;
  labels: Label[];
  task_count?: number;
}

/** A collection of documents, made once and reused by any number of tasks. */
export interface Dataset {
  id: number;
  name: string;
  desc?: string;
  documents: number;
  task_count?: number;
}

/** Somebody who annotates. */
export interface Annotator {
  id: number;
  name: string;
  email: string;
}

/** A dataset and a labelset, given to some people to work through. */
export interface Task {
  id: number;
  name: string;
  desc?: string;
  annotation_level: string;
  dataset_id: number;
  dataset_name: string;
  labelset_id: number;
  labelset_name: string;
  annotators: Annotator[];
  documents: number;
  done: number;
  total: number;
}

/** What the new-task form collects. */
export interface TaskSpec {
  name: string;
  desc?: string;
  dataset_id: number;
  labelset_id: number;
  annotation_level: string;
  ann_guidelines?: string;
  /**
   * Email addresses, not ids. Whoever sets up a task knows who should do it,
   * and those people have usually never opened the platform — resolving an
   * address to a person, and telling them, is the host's job.
   */
  annotators: string[];
}

/**
 * Everything this component needs a host to be able to do.
 *
 * Nothing here is HTTP. A host talks to its own server, its own database, or a
 * fixture in a test, and the workspace never learns which.
 *
 * There is no createDataset: a labelset is a name and some labels, but a
 * dataset is made by whatever this platform brings documents in with, so that
 * is the #new-dataset slot instead.
 */
export interface WorkspaceSource {
  listTasks(): Promise<Task[]>;
  createTask(spec: TaskSpec): Promise<number>;
  listDatasets(): Promise<Dataset[]>;
  listLabelsets(): Promise<Labelset[]>;
  createLabelset(name: string, desc: string, labels: Label[]): Promise<number>;
}

export declare const ANNOTATION_LEVELS: readonly [
  "word",
  "sentence",
  "paragraph",
  "character",
  "document",
];

export type AnnotationLevel = (typeof ANNOTATION_LEVELS)[number];

export interface LegalWorkspaceProps {
  source: WorkspaceSource;
  /** Which tab opens first. Defaults to "tasks". */
  tab?: "tasks" | "datasets" | "labelsets";
  /** Set false when the host has no way to make a dataset. */
  canCreateDatasets?: boolean;
}

/**
 * The screens a stored annotation platform opens on.
 *
 * Slots:
 *
 *   #new-dataset  what documents are made with. Receives `done`, to call when
 *                 the host has finished making one.
 *   #task         what can be done with a task once it is open. Receives the
 *                 `task`.
 *
 * Events: `openTask`, `taskCreated`, `labelsetCreated`.
 *
 * Exposes `reload()`, for a host whose slot changed something.
 */
export declare const LegalWorkspace: DefineComponent<LegalWorkspaceProps, {}, any>;

export declare const VueLegalWorkspacePlugin: Plugin;
export default VueLegalWorkspacePlugin;
