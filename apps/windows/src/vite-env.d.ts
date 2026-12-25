/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GLOBALNET_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
