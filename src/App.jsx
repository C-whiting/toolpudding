import { lazy, Suspense, useEffect } from 'react'
import { Link } from './app/router'
import { usePathname } from './app/usePathname'
import { tools, toolLoaders } from './app/tools'
import { homeMetadata, informationMetadata, notFoundMetadata, canonicalFor } from './app/metadata'
import './App.css'
import ToolGuide from './app/ToolGuide'
import InformationPage from './app/InformationPage'
import { structuredDataFor, serializeStructuredData } from './app/seo'
import ToolBoundary from './app/ToolBoundary'

const lazyTools = Object.fromEntries(Object.entries(toolLoaders).map(([id, load]) => [id, lazy(load)]))

function Home() {
  return <>
    <section className="intro home-intro"><h1>ToolPudding</h1><p className="tagline">The proof is in the pudding.</p><p>Resize an image, work out a date, find a project name, or let a wheel settle the next decision.</p><p>Free tools that run in your browser. No account, no uploads, less busywork.</p></section>
    <div className="tool-directory">{tools.map(tool => <Link className="tool-card panel" href={tool.path} key={tool.path}><span className="tool-symbol" aria-hidden="true">{tool.symbol}</span><h2>{tool.title}</h2><p>{tool.summary}</p><span className="tool-open">Open tool <span aria-hidden="true">&#8599;</span></span></Link>)}</div>
    <p className="home-note">Made to work right in your browser.</p>
  </>
}

export default function App({ initialPath = '/', initialTool }) {
  const pathname = usePathname(initialPath)
  const tool = tools.find(item => item.path === pathname)
  const informationPage = informationMetadata.find(page => page.path === pathname)
  useEffect(() => {
    const metadata = tool ? { title: tool.pageTitle || `${tool.title} | ToolPudding`, description: tool.description } : pathname === '/' ? homeMetadata : informationPage || notFoundMetadata
    document.title = metadata.title
    const schema = structuredDataFor(pathname)
    let schemaElement = document.getElementById('route-structured-data')
    if (schema) {
      if (!schemaElement) {
        schemaElement = document.createElement('script')
        schemaElement.id = 'route-structured-data'
        schemaElement.type = 'application/ld+json'
        document.head.appendChild(schemaElement)
      }
      schemaElement.textContent = serializeStructuredData(schema)
    } else schemaElement?.remove()
    const canonicalUrl = canonicalFor(pathname)
    let canonical = document.querySelector('link[rel="canonical"]')
    if (canonicalUrl) {
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.rel = 'canonical'
        document.head.appendChild(canonical)
      }
      canonical.href = canonicalUrl
    } else canonical?.remove()
    for (const [selector, value] of [['meta[name="description"]', metadata.description], ['meta[property="og:title"]', metadata.title], ['meta[property="og:description"]', metadata.description], ['meta[property="og:url"]', canonicalUrl || ''], ['meta[name="twitter:title"]', metadata.title], ['meta[name="twitter:description"]', metadata.description]]) document.querySelector(selector)?.setAttribute('content', value)
    window.scrollTo(0, 0)
  }, [tool, pathname, informationPage])
  const Tool = tool ? (pathname === initialPath && initialTool ? initialTool : lazyTools[tool.id]) : null
  return <div className="app-shell">
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header"><Link className="site-name" href="/">ToolPudding<span className="name-dot" /></Link><nav className="tool-nav" aria-label="Main navigation"><Link href="/" aria-current={pathname === '/' ? 'page' : undefined}>All tools</Link>{tools.map(item => <Link href={item.path} key={item.path} aria-current={pathname === item.path ? 'page' : undefined}>{item.title}</Link>)}</nav></header>
    <main id="main" tabIndex="-1">{Tool ? <><ToolBoundary key={pathname} title={tool.title} path={pathname}><Suspense fallback={<section className="intro" role="status"><h1>{tool.title}</h1><p>Loading your tool…</p></section>}><Tool /></Suspense></ToolBoundary><ToolGuide path={pathname} /></> : pathname === '/' ? <Home /> : informationPage ? <InformationPage page={informationPage} /> : <section className="intro"><h1>Well, this isn't pudding.</h1><p>We couldn't find that page.</p><Link className="primary" href="/">Back to all tools</Link></section>}</main>
    <footer><p>ToolPudding — The proof is in the pudding.</p><nav aria-label="Footer navigation"><Link href="/">Home</Link>{informationMetadata.map(page => <Link key={page.path} href={page.path} aria-current={pathname === page.path ? 'page' : undefined}>{page.label}</Link>)}<a href="/THIRD-PARTY-NOTICES.txt">Third-Party Licenses</a></nav></footer>
  </div>
}
