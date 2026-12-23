import type { MouseEvent } from 'react'

// Keeps a click on a row selection checkbox from reaching the row click handler.
// The library forwards unknown props to the checkbox but does not type `onClick`.
export const rowSelectionClickGuard = {
  onClick: (e: MouseEvent) => e.stopPropagation(),
} as object
