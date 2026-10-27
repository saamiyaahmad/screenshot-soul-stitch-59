/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Base URL of the FastAPI analysis backend, e.g. http://127.0.0.1:8000.
   * Falls back to http://127.0.0.1:8000 when unset.
   */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
