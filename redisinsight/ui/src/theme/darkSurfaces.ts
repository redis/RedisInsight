import { APP_SEMANTIC_COLORS } from './semanticColors'

const { background } = APP_SEMANTIC_COLORS.dark

// The library dark theme paints its component surfaces in a blue-tinted scale.
// The app dark theme uses its own neutral scale, so each blue step is replaced
// by the neutral step that plays the same role.
const BLUE_TO_NEUTRAL: Record<string, string> = {
  // page, input, table and section background
  '#091a23': background.neutral100,
  // card, popover, menu, tooltip and drawer background
  '#0d212c': background.neutral200,
  // separators and hover backgrounds
  '#163341': background.neutral400,
  // borders
  '#2d4754': background.neutral500,
}

const BLUE_COLOR_PATTERN = new RegExp(
  Object.keys(BLUE_TO_NEUTRAL).join('|'),
  'gi',
)

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

/** Returns a copy of `tree` with every blue surface color replaced, including colors inside borders and shadows. */
export const replaceBlueSurfaces = <T>(tree: T): T => {
  if (typeof tree === 'string') {
    return tree.replace(
      BLUE_COLOR_PATTERN,
      (color) => BLUE_TO_NEUTRAL[color.toLowerCase()],
    ) as T
  }
  if (!isRecord(tree)) return tree

  return Object.fromEntries(
    Object.entries(tree).map(([key, value]) => [
      key,
      replaceBlueSurfaces(value),
    ]),
  ) as T
}
