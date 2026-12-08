import { canonicalFor, normalizePathname, productionOrigin, homeMetadata, toolMetadata } from './metadata.js'
import { publisher } from './publisher.js'

function publisherIdentity() {
  return publisher.name ? {
    '@type': 'Person',
    '@id': `${productionOrigin}/about/#operator`,
    name: publisher.name,
    url: canonicalFor('/about/'),
  } : null
}

export function structuredDataFor(pathname) {
  const path = normalizePathname(pathname)
  if (path === '/') return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${productionOrigin}/#website`,
    name: publisher.websiteName,
    url: canonicalFor('/'),
    description: homeMetadata.description,
    inLanguage: 'en',
    ...(publisherIdentity() ? { publisher: publisherIdentity() } : {}),
  }
  const tool = toolMetadata.find(tool => tool.path === path)
  if (!tool) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${canonicalFor(path)}#application`,
    name: tool.title,
    url: canonicalFor(path),
    description: tool.description,
    applicationCategory: 'UtilitiesApplication',
    browserRequirements: 'Requires JavaScript.',
    isAccessibleForFree: true,
    inLanguage: 'en',
    ...(publisherIdentity() ? { publisher: publisherIdentity() } : {}),
    isPartOf: { '@id': `${productionOrigin}/#website` },
  }
}

// Safe for both an HTML script element and client textContent, even with future copy changes.
export function serializeStructuredData(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')
}
