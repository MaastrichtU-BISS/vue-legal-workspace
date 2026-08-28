// What a workspace is, in the smallest terms that still describe one.
//
// A workspace is tabs. Each tab lists things in a table and may have a button
// that opens a modal to make another one. That is the whole model, and it is
// deliberately empty of meaning: this package does not know what a document,
// a label or a task is, and nothing here should ever name one.
//
// Everything specific arrives from the host — the rows through `list`, the
// contents of the modal through a slot. A workspace over annotation tasks and
// a workspace over contract templates are the same component with different
// tabs passed in.

/** One column of a tab's table. */
export interface Column {
  key: string
  label: string
  /**
   * Right-aligned and quieter. For counts and dates — the things a reader
   * scans down rather than reads across.
   */
  align?: 'start' | 'end'
}

/**
 * One thing in a tab's table.
 *
 * Only `id` is required, and only so rows can be keyed and told apart. The
 * rest is whatever the host's columns name, read by key and rendered as text
 * unless the host takes over that cell with a slot.
 *
 * There is deliberately no index signature. One would make this stricter on
 * paper and useless in practice: TypeScript gives implicit index signatures to
 * type aliases but not to interfaces, so `list: getDatasets` would fail to
 * typecheck for every host that declares its rows as interfaces — which is
 * every host. Reading a key that is not there yields undefined and the cell is
 * blank, which is the same thing an index signature would have promised.
 */
export interface Row {
  id: string | number
}

/** One tab: a name, a table, and optionally a way to add to it. */
export interface WorkspaceTab {
  /** Also the suffix of this tab's slots: `create-<id>`, `open-<id>`. */
  id: string
  label: string
  columns: Column[]

  /** Called whenever the tab is shown, and again after its modal closes. */
  list(): Promise<Row[]>

  /**
   * The button that opens the create modal, worded for this tab — "New
   * labelset", "Add documents". Omit it for a tab nothing is added to, and
   * the button will not be there.
   */
  createLabel?: string

  /** Heading inside the modal. Defaults to createLabel. */
  createTitle?: string

  /**
   * Why nothing can be created at the moment — "A task needs documents and
   * labels." Shown in place of the button, because a disabled control that
   * does not say why is worse than no control.
   */
  createBlocked?: string

  /**
   * Whether a row opens. The host fills `open-<id>` with whatever opening one
   * means here.
   */
  openable?: boolean

  /**
   * What the button at the end of an openable row says. Defaults to "Open".
   *
   * The button exists because a clickable table row is invisible: it looks
   * exactly like one that does nothing until you happen to hover it. The whole
   * row stays clickable — that is the larger target and people find it — but
   * something has to say so first.
   */
  openLabel?: string

  /** Shown when the tab has nothing in it yet. */
  empty?: string
}
