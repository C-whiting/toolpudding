export function normalizePathname(pathname) {
  return pathname.replace(/\/index\.html\/?$/, '/').replace(/\/+$/, '') + '/'
}

export const productionOrigin = 'https://toolpudding.com'

export function canonicalFor(pathname) {
  if (typeof pathname !== 'string') return null
  pathname = normalizePathname(pathname)
  return canonicalRoutes.some(page => page.path === pathname)
    ? `${productionOrigin}${pathname}`
    : null
}

export const homeMetadata = {
  title: 'ToolPudding | Free little tools for everyday annoyances',
  description: 'Resize images, generate names, spin a random wheel, and add or count days with the Date Calculator. Free browser tools, no account required.',
}
export const privacyMetadata = {
  path: '/privacy/', label: 'Privacy',
  title: 'Privacy | ToolPudding',
  description: 'How ToolPudding processes images and tool inputs locally, saves favorites in your browser, and handles external links.',
}
export const informationMetadata = [
  { path: '/about/', label: 'About', title: 'About | ToolPudding', description: 'Small browser tools for everyday tasks. Learn how ToolPudding works and what stays on your device.' },
  { path: '/contact/', label: 'Contact', title: 'Contact | ToolPudding', description: 'How to report a ToolPudding problem or suggest an improvement, and what details help troubleshoot it.' },
  privacyMetadata,
  { path: '/terms/', label: 'Terms', title: 'Terms | ToolPudding', description: 'Practical terms for using ToolPudding, including calculation limits, saved data, and external links.' },
]

export const notFoundMetadata = {
  title: 'Page not found | ToolPudding',
  description: 'This page could not be found. Return to the ToolPudding directory to find a useful little tool.',
}
export const toolMetadata = [
  { id: 'image-resizer', path: '/image-resizer/', title: 'Image Resizer', pageTitle: 'Free Image Resizer – Resize JPG, PNG & WebP | ToolPudding', description: 'Resize images online by pixels. Change JPG, PNG, or WebP dimensions, lock the aspect ratio, and adjust JPG/WebP quality. Images stay on your device.' },
  { id: 'name-generator', path: '/name-generator/', title: 'Name Generator', pageTitle: 'Free Name Generator – Website, Business, App & Project Ideas | ToolPudding', description: 'Generate website, business, app, and project name ideas. Choose a vibe and style, add keywords, and save favorites in your browser. No account needed.' },
  { id: 'spin-the-wheel', path: '/spin-the-wheel/', title: 'Random Choice Wheel', pageTitle: 'Random Choice Wheel – Free Random Wheel & Choice Picker | ToolPudding', description: 'Spin a random wheel to pick names, giveaway winners, classroom activities, or dinner. Add your choices and remove winners for drawings without replacement.' },
  { id: 'date-calculator', path: '/date-calculator/', title: 'Date Calculator', pageTitle: 'Date Calculator – Add, Subtract & Count Days | ToolPudding', description: 'Add or subtract days from a date, calculate days between dates, or count business days with this free online date calculator.' },
]

// The indexable route registry is shared by static pages, sitemap, and verification.
export const canonicalRoutes = [
  { ...homeMetadata, path: '/' },
  ...toolMetadata.map(tool => ({ ...tool, title: tool.pageTitle })),
  ...informationMetadata,
]
