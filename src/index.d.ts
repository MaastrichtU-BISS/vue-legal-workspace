import type { DefineComponent, Plugin } from "vue";

/** One column of a tab's table. */
export interface Column {
  key: string;
  label: string;
  /** Right-aligned and quieter. For counts and dates. */
  align?: "start" | "end";
}

/**
 * One thing in a tab's table.
 *
 * Only `id` is required, and only so rows can be keyed and told apart. The
 * rest is whatever the host's columns name, read by key. There is no index
 * signature on purpose — it would stop hosts passing rows they declared as
 * interfaces, which is all of them.
 */
export interface Row {
  id: string | number;
}

/** One tab: a name, a table, and optionally a way to add to it. */
export interface WorkspaceTab {
  /** Also the suffix of this tab's slots: `create-<id>`, `open-<id>`. */
  id: string;
  label: string;
  columns: Column[];
  /** Called whenever the tab is shown, and again after its modal closes. */
  list(): Promise<Row[]>;
  /** The button that opens the create modal. Omit for a tab nothing is added to. */
  createLabel?: string;
  /** Heading inside the modal. Defaults to createLabel. */
  createTitle?: string;
  /** Why nothing can be created right now. Shown in place of the button. */
  createBlocked?: string;
  /** Whether a row opens, into the `open-<id>` slot. */
  openable?: boolean;
  /** Shown when the tab has nothing in it yet. */
  empty?: string;
}

export interface LegalWorkspaceProps {
  tabs: WorkspaceTab[];
  /** Which tab opens first, by id. Defaults to the first one given. */
  tab?: string;
}

/**
 * A workspace: tabs, each listing its things in a table.
 *
 * Knows nothing about what those things are. Slot names are built from tab
 * ids, so a host with a "labelsets" tab fills `#create-labelsets`:
 *
 *   #create-<tabId>          the modal's contents. Receives `close` (dismiss)
 *                            and `done` (made one — reloads and reports it).
 *   #open-<tabId>            an opened row. Receives `item` and `close`.
 *   #cell-<tabId>-<colKey>   takes over one cell. Receives `item` and `value`.
 *
 * Events: `open(tabId, item)`, `created(tabId)`.
 *
 * Exposes `reload()`, for a host whose slot changed something.
 */
export declare const LegalWorkspace: DefineComponent<LegalWorkspaceProps, {}, any>;

export declare const VueLegalWorkspacePlugin: Plugin;
export default VueLegalWorkspacePlugin;
