// What a stored annotation platform is made of, and what this component needs
// the host to be able to do with it.
//
// The shapes are here rather than in the host because they are the contract:
// three kinds of thing, and a task that joins two of them. A platform storing
// these in Postgres, in SQLite or in a spreadsheet implements the same source.

/** One label an annotator can apply. */
export interface Label {
  name: string
  /** A CSS colour. The host may assign one when the person creating did not. */
  color?: string
}

/** A named set of labels, made once and reused by any number of tasks. */
export interface Labelset {
  id: number
  name: string
  desc?: string
  labels: Label[]
  /** Tasks using it, so deleting one can say what it would take with it. */
  task_count?: number
}

/** A collection of documents, made once and reused by any number of tasks. */
export interface Dataset {
  id: number
  name: string
  desc?: string
  documents: number
  task_count?: number
}

/** Somebody who annotates. */
export interface Annotator {
  id: number
  name: string
  email: string
}

/** A dataset and a labelset, given to some people to work through. */
export interface Task {
  id: number
  name: string
  desc?: string
  annotation_level: string
  dataset_id: number
  dataset_name: string
  labelset_id: number
  labelset_name: string
  annotators: Annotator[]
  documents: number
  /** Assignments touched at all, over assignments in total. */
  done: number
  total: number
}

/** What the new-task form collects. */
export interface TaskSpec {
  name: string
  desc?: string
  dataset_id: number
  labelset_id: number
  annotation_level: string
  ann_guidelines?: string
  /**
   * Email addresses.
   *
   * Not ids: whoever sets up a task knows who should do it, and those people
   * have usually never opened the platform. Resolving an address to a person —
   * creating one if they are new — is the host's job, and so is telling them.
   */
  annotators: string[]
}

/**
 * Everything this component needs a host to be able to do.
 *
 * One object with methods rather than a dozen callback props, the same way
 * legal-annotation-kit takes a source. It keeps the wiring in one place and
 * makes "can this host run a workspace?" a question with a yes or no answer.
 *
 * Nothing here is HTTP. A host talks to its own server, its own database, or a
 * fixture in a test, and this component never learns which.
 */
export interface WorkspaceSource {
  listTasks(): Promise<Task[]>
  createTask(spec: TaskSpec): Promise<number>

  listDatasets(): Promise<Dataset[]>

  listLabelsets(): Promise<Labelset[]>
  createLabelset(name: string, desc: string, labels: Label[]): Promise<number>
}

/** The annotation granularities a task can be set to. */
export const ANNOTATION_LEVELS = [
  'word',
  'sentence',
  'paragraph',
  'character',
  'document',
] as const

export type AnnotationLevel = (typeof ANNOTATION_LEVELS)[number]
