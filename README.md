# vue-legal-workspace

The shell a platform people come back to opens on: tabs, each listing its
things in a table, with a button that opens a modal to make another one.

It knows nothing about what those things are. You pass in the tabs; you fill
the modal and the opened row with slots named after them. A workspace over
annotation tasks and a workspace over contract templates are this same
component with different tabs.

```bash
npm install vue-legal-workspace
```

```vue
<script setup lang="ts">
import { LegalWorkspace } from 'vue-legal-workspace'
import type { WorkspaceTab } from 'vue-legal-workspace'
import 'vue-legal-workspace/style.css'

const tabs: WorkspaceTab[] = [
  {
    id: 'labelsets',
    label: 'Labels',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'labels', label: 'Labels' },
      { key: 'task_count', label: 'Tasks', align: 'end' },
    ],
    list: () => api.get('/labelsets'),
    createLabel: 'New labelset',
    empty: 'No labelsets yet. A labelset is what annotators can apply.',
  },
  {
    id: 'tasks',
    label: 'Tasks',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'dataset_name', label: 'Documents' },
    ],
    list: () => api.get('/tasks'),
    createLabel: 'New task',
    openable: true,
  },
]
</script>

<template>
  <LegalWorkspace :tabs="tabs">
    <!-- What making one means, in a modal. -->
    <template #create-labelsets="{ done, close }">
      <MyLabelsetForm @created="done" @cancel="close" />
    </template>

    <!-- What opening one means. -->
    <template #open-tasks="{ item }">
      <MyAnnotator :task-id="item.id" />
    </template>

    <!-- Cells are text unless you take one over. -->
    <template #cell-labelsets-labels="{ value }">
      <span class="lw-chips">
        <span v-for="l in value" :key="l.name" class="lw-chip">{{ l.name }}</span>
      </span>
    </template>
  </LegalWorkspace>
</template>
```

## The tab

```ts
interface WorkspaceTab {
  id: string                  // also the suffix of this tab's slot names
  label: string
  columns: { key: string; label: string; align?: 'start' | 'end' }[]
  list(): Promise<Row[]>      // called on show, and after the modal closes
  createLabel?: string        // omit and there is no button
  createTitle?: string        // modal heading; defaults to createLabel
  createBlocked?: string      // why not, shown instead of the button
  openable?: boolean          // whether rows open
  empty?: string
}
```

A `Row` needs only an `id`. Everything else is whatever your columns name.

Leaving `createLabel` off is how a tab becomes read-only, and leaving a tab out
of the array is how it stops existing — so a host that computes its tabs can
offer exactly what it can actually do.

## Slots

| Slot | Props | For |
| --- | --- | --- |
| `create-<tabId>` | `close`, `done` | The modal's contents |
| `open-<tabId>` | `item`, `close` | An opened row |
| `cell-<tabId>-<colKey>` | `item`, `value` | One cell, your way |

`close` dismisses the modal; `done` means something was made — it also reloads
the list and emits `created`. The list is reloaded on `close` too, because a
slot may well have saved something before the person changed their mind about
the rest.

## Events

- `open(tabId, item)` — a row was opened
- `created(tabId)` — a modal reported success

## Exposes

- `reload()` — for a host whose slot changed something while it was open

## Storage

None. This package draws tabs and tables; where the rows come from is entirely
`list()`, and where a new one goes is entirely your slot. Nothing here is HTTP.
