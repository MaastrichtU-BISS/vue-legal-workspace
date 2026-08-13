<script setup lang="ts">
// The screens a stored annotation platform opens on.
//
// Three tabs over three kinds of thing, and that is most of the difference
// between an appliance that runs one fixed task and a platform people can
// keep using. Everything shown here is made by whoever is using the platform,
// not by whoever assembled it.
//
// Datasets and labelsets stand on their own rather than being steps inside
// making a task. That is the point of the shape: the same documents can carry
// two tasks that label them differently, and comparing those is a large part
// of what annotation work is for. Folding either into the task form would mean
// re-uploading the documents to ask a second question about them.
//
// Two things are left to the host, as slots:
//
//   #new-dataset  what documents are made with — an upload, a search, both
//   #task         what can be done with one, once it is open
//
// This component does not know what a document is or what annotating means. It
// knows that tasks join datasets to labelsets and that somebody has to be
// asked to do them.

import { computed, ref } from 'vue'
import NewTaskForm from './NewTaskForm.vue'
import NewLabelsetForm from './NewLabelsetForm.vue'
import type { Dataset, Labelset, Task, WorkspaceSource } from './types'

const props = withDefaults(
  defineProps<{
    source: WorkspaceSource
    /** Which tab opens first. */
    tab?: Tab
    /** Hidden when the host has no way to make one — see the slot. */
    canCreateDatasets?: boolean
  }>(),
  { tab: 'tasks', canCreateDatasets: true },
)

const emit = defineEmits<{
  /** A task was opened. The host renders it in the #task slot. */
  openTask: [task: Task]
  taskCreated: [id: number]
  labelsetCreated: [id: number]
}>()

type Tab = 'tasks' | 'datasets' | 'labelsets'

const current = ref<Tab>(props.tab)
const tasks = ref<Task[]>([])
const datasets = ref<Dataset[]>([])
const labelsets = ref<Labelset[]>([])
const open = ref<Task | null>(null)
const creating = ref(false)
const loading = ref(true)
const error = ref('')

async function reload() {
  loading.value = true
  error.value = ''
  try {
    const [t, d, l] = await Promise.all([
      props.source.listTasks(),
      props.source.listDatasets(),
      props.source.listLabelsets(),
    ])
    tasks.value = t
    datasets.value = d
    labelsets.value = l
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  } finally {
    loading.value = false
  }
}
void reload()

function show(tab: Tab) {
  current.value = tab
  creating.value = false
  open.value = null
  void reload()
}

function openTask(task: Task) {
  open.value = task
  emit('openTask', task)
}

async function taskCreated(id: number) {
  creating.value = false
  await reload()
  emit('taskCreated', id)
}

async function labelsetCreated(id: number) {
  creating.value = false
  await reload()
  emit('labelsetCreated', id)
}

/**
 * Handed to the #new-dataset slot so the host can say it is finished.
 *
 * The host made the dataset — this component does not know how, and has no id
 * to report. All it can do is show the new one, which means reloading.
 */
async function datasetCreated() {
  creating.value = false
  await reload()
}

/** Refreshes the lists — for a host whose slot just made a dataset. */
defineExpose({ reload })

const canMakeTask = computed(() => datasets.value.length > 0 && labelsets.value.length > 0)

function progress(t: Task): string {
  if (t.total === 0) return 'no documents'
  if (t.done === t.total) return 'complete'
  return `${t.done} of ${t.total} done`
}
</script>

<template>
  <div class="lw">
    <nav class="lw-tabs">
      <button :class="{ 'lw-on': current === 'tasks' }" @click="show('tasks')">Tasks</button>
      <button :class="{ 'lw-on': current === 'datasets' }" @click="show('datasets')">
        Datasets
      </button>
      <button :class="{ 'lw-on': current === 'labelsets' }" @click="show('labelsets')">
        Labelsets
      </button>
    </nav>

    <p v-if="error" class="lw-error">{{ error }}</p>

    <!-- An open task. The host decides what that means. -->
    <section v-if="open" class="lw-open">
      <div class="lw-open-head">
        <button @click="show('tasks')">← Tasks</button>
        <strong>{{ open.name || `Task ${open.id}` }}</strong>
        <span class="lw-muted">
          {{ open.dataset_name }} · {{ open.labelset_name }} · {{ open.annotation_level }}
        </span>
      </div>
      <slot name="task" :task="open">
        <p class="lw-muted">This platform has nothing to do with a task yet.</p>
      </slot>
    </section>

    <!-- Tasks ------------------------------------------------------------ -->
    <section v-else-if="current === 'tasks'">
      <div class="lw-bar">
        <h2>Tasks</h2>
        <button v-if="!creating && canMakeTask" class="lw-primary" @click="creating = true">
          New task
        </button>
      </div>

      <NewTaskForm
        v-if="creating"
        :source="source"
        :datasets="datasets"
        :labelsets="labelsets"
        @created="taskCreated"
        @cancel="creating = false"
      />

      <p v-else-if="loading" class="lw-muted">Loading…</p>

      <p v-else-if="!canMakeTask" class="lw-muted">
        A task needs documents and labels.
        <template v-if="!datasets.length">Add a dataset</template>
        <template v-if="!datasets.length && !labelsets.length"> and </template>
        <template v-if="!labelsets.length">add a labelset</template>
        first.
      </p>

      <p v-else-if="!tasks.length" class="lw-muted">
        No tasks yet. Make one and give it to somebody.
      </p>

      <ul v-else class="lw-rows">
        <li v-for="t in tasks" :key="t.id">
          <button class="lw-row lw-click" @click="openTask(t)">
            <span class="lw-main">
              <strong>{{ t.name || `Task ${t.id}` }}</strong>
              <span class="lw-muted">
                {{ t.dataset_name }} · {{ t.labelset_name }} · by {{ t.annotation_level }}
              </span>
            </span>
            <span class="lw-side lw-muted">
              {{ t.annotators.length }}
              {{ t.annotators.length === 1 ? 'annotator' : 'annotators' }} · {{ progress(t) }}
            </span>
          </button>
        </li>
      </ul>
    </section>

    <!-- Datasets --------------------------------------------------------- -->
    <section v-else-if="current === 'datasets'">
      <div class="lw-bar">
        <h2>Datasets</h2>
        <button
          v-if="!creating && canCreateDatasets"
          class="lw-primary"
          @click="creating = true"
        >
          New dataset
        </button>
      </div>

      <div v-if="creating" class="lw-slot">
        <!-- Whatever this platform brings documents in with. -->
        <slot name="new-dataset" :done="datasetCreated">
          <p class="lw-muted">This platform has no way to bring documents in.</p>
        </slot>
        <button @click="datasetCreated">Done</button>
      </div>

      <p v-else-if="loading" class="lw-muted">Loading…</p>

      <p v-else-if="!datasets.length" class="lw-muted">
        No documents yet. A dataset is what tasks are made from.
      </p>

      <ul v-else class="lw-rows">
        <li v-for="d in datasets" :key="d.id">
          <div class="lw-row">
            <span class="lw-main">
              <strong>{{ d.name }}</strong>
              <span class="lw-muted">
                {{ d.documents }} {{ d.documents === 1 ? 'document' : 'documents' }}
              </span>
            </span>
            <span class="lw-side lw-muted">
              {{ d.task_count ?? 0 }} {{ (d.task_count ?? 0) === 1 ? 'task' : 'tasks' }}
            </span>
          </div>
        </li>
      </ul>
    </section>

    <!-- Labelsets -------------------------------------------------------- -->
    <section v-else>
      <div class="lw-bar">
        <h2>Labelsets</h2>
        <button v-if="!creating" class="lw-primary" @click="creating = true">New labelset</button>
      </div>

      <NewLabelsetForm
        v-if="creating"
        :source="source"
        @created="labelsetCreated"
        @cancel="creating = false"
      />

      <p v-else-if="loading" class="lw-muted">Loading…</p>

      <p v-else-if="!labelsets.length" class="lw-muted">
        No labelsets yet. A labelset is what annotators can apply.
      </p>

      <ul v-else class="lw-rows">
        <li v-for="l in labelsets" :key="l.id">
          <div class="lw-row">
            <span class="lw-main">
              <strong>{{ l.name }}</strong>
              <span class="lw-chips">
                <span
                  v-for="label in l.labels"
                  :key="label.name"
                  class="lw-chip"
                  :style="label.color ? { background: label.color } : undefined"
                >
                  {{ label.name }}
                </span>
              </span>
            </span>
            <span class="lw-side lw-muted">
              {{ l.task_count ?? 0 }} {{ (l.task_count ?? 0) === 1 ? 'task' : 'tasks' }}
            </span>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

<style>
@import '../styles/workspace.css';
</style>
