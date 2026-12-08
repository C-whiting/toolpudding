import { toolMetadata } from './metadata'

// One entry per tool supplies routes, navigation, home cards, and page metadata.
const presentations = {
  'image-resizer': { summary: 'The right dimensions, format, and file size. All on your device.', symbol: '\u2194' },
  'name-generator': { summary: 'A fresh name for your next idea. Find a vibe, save your favorites.', symbol: '\u2726' },
  'spin-the-wheel': { summary: 'Let chance choose. Spin for dinner, drawings, games, and everyday decisions.', symbol: '\u25c9' },
  'date-calculator': { summary: 'Add days, count the gap, or skip the weekends. A little help with the calendar.', symbol: '\u25a6' },
}
export const tools = toolMetadata.map(metadata => ({ ...metadata, ...presentations[metadata.id] }))

export const toolLoaders = {
  'image-resizer': () => import('../tools/image-resizer/ImageResizer'),
  'name-generator': () => import('../tools/name-generator/NameGenerator'),
  'spin-the-wheel': () => import('../tools/spin-the-wheel/SpinWheel'),
  'date-calculator': () => import('../tools/date-calculator/DateCalculator'),
}

export async function loadTool(pathname) {
  const tool = tools.find(tool => tool.path === pathname)
  return tool ? (await toolLoaders[tool.id]()).default : null
}
