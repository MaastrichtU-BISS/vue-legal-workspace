# vue-legal-workspace

The screens a stored annotation platform opens on: tasks, datasets and
labelsets.

```bash
npm install vue-legal-workspace
```

```vue
<script setup lang="ts">
import { LegalWorkspace } from 'vue-legal-workspace'
import type { WorkspaceSource, Task } from 'vue-legal-workspace'
import 'vue-legal-workspace/style.css'

const source: WorkspaceSource = {
  listTasks: () => api.get('/tasks'),
  createTask: (spec) => api.post('/tasks', spec),
  listDatasets: () => api.get('/datasets'),
  listLabelsets: () => api.get('/labelsets'),
  createLabelset: (name, desc, labels) => api.post('/labelsets', { name, desc, labels }),
}
</script>

<template>
  <LegalWorkspace :source="source">
    <template #new-dataset="{ done }">
      <MyUploadComponent @saved="done" />
    </template>
    <template #task="{ task }">
      <MyAnnotationScreen :task-id="task.id" />
    </template>
  </LegalWorkspace>
</template>
```

## What it is for

Most annotation tools are one fixed task. This is the difference between that
and a platform people keep using: the work is made by whoever is using it, not
by whoever set it up.

Three tabs over three kinds of thing. **Datasets and labelsets stand on their
own** rather than being steps inside making a task — the same documents can
carry two tasks that label them differently, and comparing those is a large
part of what annotation work is for. Folding either into the task form would
mean re-uploading the documents to ask a second question about them.

## It stores nothing

Every read and write goes through the `WorkspaceSource` you pass in. Nothing
here is HTTP: a host talks to its own server, its own database or a fixture in
a test, and this component never learns which.

That is also why `createDataset` is not part of the source. A labelset is a
name and some labels, so this owns that form. A dataset is made by whatever
your platform brings documents in with — an upload, a search, a folder — so
that is the `#new-dataset` slot instead.

## Annotators are email addresses

`TaskSpec.annotators` is a list of addresses, not ids. Whoever sets up a task
knows who should do it, and those people have usually never opened the platform.
Resolving an address to a person — creating one if they are new — is the host's
job, and so is telling them the task exists. This component says so on the form
rather than implying an invitation was sent.

## Slots

| Slot | Receives | For |
|---|---|---|
| `#new-dataset` | `done` | Whatever makes a dataset. Call `done` when finished. |
| `#task` | `task` | What can be done with a task once it is open. |

## Props and events

| | |
|---|---|
| `source` | Required. See `WorkspaceSource`. |
| `tab` | Which tab opens first. Defaults to `"tasks"`. |
| `canCreateDatasets` | Set false when there is no way to make one. |
| `@openTask` | A task was opened. |
| `@taskCreated`, `@labelsetCreated` | With the new id. |

`reload()` is exposed, for a host whose slot changed something behind the
component's back.
