/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Adres Cars.API, np. http://localhost:5050/api (plik .env.development) */
  readonly VITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
