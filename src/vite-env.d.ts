/// <reference types="vite/client" />

interface Window {
  /** ?capture only: starts the preloader (the recorder calls it once its clock runs) */
  __go?: () => void
}

interface CSSStyleDeclaration {
  /** the DOM stringifies the value; a few scroll effects write numbers straight in */
  setProperty(property: string, value: string | number | null, priority?: string): void
}
