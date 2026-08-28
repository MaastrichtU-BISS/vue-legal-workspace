<script setup lang="ts">
// A workspace: tabs, each listing its things in a table.
//
// This is the shell a platform people come back to opens on, and it is the
// half of that which is always the same. Tabs along the top, a table of what
// is in the current one, a button that opens a modal to make another, and a
// row that opens into whatever opening it means here.
//
// What it does not have is any idea what those things are. The tabs are passed
// in; the modal's contents and an opened row are slots named after the tab —
// `create-<tabId>` and `open-<tabId>`. A host with tabs for datasets, labelsets
// and tasks fills three of each. A host with one tab of contract templates
// fills one, and nothing here changes.
//
// That is a deliberate loss of knowledge. The version before this one owned
// the task and labelset forms, which meant a package called "workspace" could
// only ever be used for annotation. Now the annotation-shaped parts live with
// the host that is annotation-shaped, and this is furniture.

import { computed, ref, watch } from 'vue'
import WorkspaceModal from './WorkspaceModal.vue'
import type { Row, WorkspaceTab } from './types'

const props = defineProps<{
  tabs: WorkspaceTab[]
  /** Which tab opens first, by id. Defaults to the first one given. */
  tab?: string
}>()

const emit = defineEmits<{
  /** A row was opened. The host renders it in `open-<tabId>`. */
  open: [tabId: string, item: Row]
  /** The create modal reported success, after the list was reloaded. */
  created: [tabId: string]
}>()

const currentId = ref(props.tab ?? props.tabs[0]?.id ?? '')
const rows = ref<Row[]>([])
const opened = ref<Row | null>(null)
const creating = ref(false)
const loading = ref(false)
const error = ref('')

/**
 * Falls back to the first tab so that a host whose tabs depend on what it
 * found — no source module, so no Documents tab — cannot leave the workspace
 * pointing at a tab that no longer exists.
 */
const current = computed<WorkspaceTab | undefined>(
  () => props.tabs.find((t) => t.id === currentId.value) ?? props.tabs[0],
)

async function reload() {
  const tab = current.value
  if (!tab) return
  loading.value = true
  error.value = ''
  try {
    rows.value = await tab.list()
  } catch (e) {
    rows.value = []
    error.value = e instanceof Error ? e.message : String(e)
  } finally {
    loading.value = false
  }
}

// Only the visible tab is loaded, and it is loaded again every time it is
// shown. Somebody switching back to Tasks after making one expects to see it.
watch(
  () => current.value?.id,
  () => {
    opened.value = null
    creating.value = false
    void reload()
  },
  { immediate: true },
)

function show(id: string) {
  if (currentId.value === id) {
    // Already here: the click means "back to the list" or "refresh".
    opened.value = null
    creating.value = false
    void reload()
    return
  }
  currentId.value = id
}

function openRow(item: Row) {
  if (!current.value?.openable) return
  opened.value = item
  emit('open', currentId.value, item)
}

/**
 * Dismiss. The list is reloaded either way: the host's slot may well have
 * created something before the person changed their mind about the rest, and
 * one extra read costs less than a table that lies.
 */
function close() {
  creating.value = false
  void reload()
}

/** Made something. Same as close, and says so. */
function done() {
  const id = currentId.value
  creating.value = false
  void reload()
  emit('created', id)
}

/** For a host whose slot changed something while it was open. */
defineExpose({ reload })

/** The heading of an opened row: its first column, which the host ordered. */
const openedTitle = computed(() => {
  const key = current.value?.columns[0]?.key
  const row = opened.value
  if (!row) return ''
  return text(key ? cell(row, key) : undefined) || `#${row.id}`
})

/** A row's value for one column. Rows are the host's own shape, read by key. */
function cell(row: Row, key: string): unknown {
  return (row as unknown as Record<string, unknown>)[key]
}

/** Cells are text. A host wanting more takes the cell over with a slot. */
function text(value: unknown): string {
  if (value === null || value === undefined || value === '') return ''
  return String(value)
}
</script>

<template>
  <div class="lw">
    <nav class="lw-tabs">
      <button
        v-for="t in tabs"
        :key="t.id"
        :class="{ 'lw-on': t.id === current?.id }"
        @click="show(t.id)"
      >
        {{ t.label }}
      </button>
    </nav>

    <p v-if="error" class="lw-error">{{ error }}</p>

    <p v-if="!current" class="lw-muted">This workspace has nothing in it.</p>

    <!-- An opened row. The host decides what that means. -->
    <section v-else-if="opened" class="lw-open">
      <div class="lw-open-head">
        <button @click="opened = null">← {{ current.label }}</button>
        <strong>{{ openedTitle }}</strong>
      </div>
      <slot :name="`open-${current.id}`" :item="opened" :close="() => (opened = null)">
        <p class="lw-muted">This platform has nothing to do with a {{ current.label }} yet.</p>
      </slot>
    </section>

    <!-- The current tab's table. -->
    <section v-else class="lw-list">
      <div class="lw-bar">
        <h2>{{ current.label }}</h2>
        <span v-if="current.createBlocked" class="lw-muted">{{ current.createBlocked }}</span>
        <button
          v-else-if="current.createLabel"
          class="lw-primary"
          @click="creating = true"
        >
          {{ current.createLabel }}
        </button>
      </div>

      <p v-if="loading" class="lw-muted">Loading…</p>

      <p v-else-if="!rows.length" class="lw-muted">
        {{ current.empty || `Nothing in ${current.label.toLowerCase()} yet.` }}
      </p>

      <table v-else class="lw-table">
        <thead>
          <tr>
            <th
              v-for="col in current.columns"
              :key="col.key"
              :class="{ 'lw-end': col.align === 'end' }"
            >
              {{ col.label }}
            </th>
            <!-- Unlabelled: the buttons under it say what they do. -->
            <th v-if="current.openable" class="lw-end" />
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in rows"
            :key="row.id"
            :class="{ 'lw-click': current.openable }"
            :tabindex="current.openable ? 0 : undefined"
            @click="openRow(row)"
            @keydown.enter="openRow(row)"
          >
            <td
              v-for="col in current.columns"
              :key="col.key"
              :class="{ 'lw-end': col.align === 'end' }"
            >
              <slot
                :name="`cell-${current.id}-${col.key}`"
                :item="row"
                :value="cell(row, col.key)"
              >
                {{ text(cell(row, col.key)) }}
              </slot>
            </td>

            <!-- The row is still the click target; this is what says so.
                 .stop because the row handler would otherwise run too. -->
            <td v-if="current.openable" class="lw-end">
              <button class="lw-open-btn" @click.stop="openRow(row)">
                {{ current.openLabel || "Open" }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <!-- Making one. Whatever that is here. -->
    <WorkspaceModal
      v-if="creating && current"
      :title="current.createTitle || current.createLabel || current.label"
      @close="close"
    >
      <slot :name="`create-${current.id}`" :close="close" :done="done">
        <p class="lw-muted">This platform has no way to make one.</p>
      </slot>
    </WorkspaceModal>
  </div>
</template>

<style>
@import '../styles/workspace.css';
</style>
