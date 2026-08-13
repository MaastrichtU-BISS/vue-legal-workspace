import type { App, Plugin } from 'vue'

import LegalWorkspace from './components/LegalWorkspace.vue'
export { LegalWorkspace }

export type {
  Label,
  Labelset,
  Dataset,
  Annotator,
  Task,
  TaskSpec,
  WorkspaceSource,
  AnnotationLevel,
} from './components/types'
export { ANNOTATION_LEVELS } from './components/types'

export const VueLegalWorkspacePlugin: Plugin = {
  install(app: App) {
    app.component('LegalWorkspace', LegalWorkspace)
  },
}

export default VueLegalWorkspacePlugin
