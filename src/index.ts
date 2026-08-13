import type { App, Plugin } from 'vue'

import LegalWorkspace from './components/LegalWorkspace.vue'
export { LegalWorkspace }

export type { Column, Row, WorkspaceTab } from './components/types'

export const VueLegalWorkspacePlugin: Plugin = {
  install(app: App) {
    app.component('LegalWorkspace', LegalWorkspace)
  },
}

export default VueLegalWorkspacePlugin
