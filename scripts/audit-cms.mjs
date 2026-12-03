import fs from 'node:fs'
import path from 'node:path'
import ts from '../backend/node_modules/typescript-ast/lib/typescript.js'

if (fs.existsSync('backend/src/cms/defaults.ts')) {
  throw new Error('This is the historical Phase 1 generator (commit 1639f59). Refresh the implemented registry with scripts/cms-field-map.mjs instead; do not overwrite the baseline audit.')
}

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`])
const files = walk('frontend/src').filter(f => /\.(tsx?|css)$/.test(f))
export function blockFor(file) {
  const name = path.basename(file).replace(/\.(tsx?|css)$/, '')
  if (file.includes('/sections/')) return `home.${name.replace('Section', '').replace(/^./, c => c.toLowerCase())}`
  if (file.includes('/pages/')) return `${name.replace('Page', '').replace(/^./, c => c.toLowerCase())}.page`
  if (file.includes('/calculator/')) return `tools.${name.replace('Panel', '').replace(/^./, c => c.toLowerCase())}`
  if (file.includes('/panel-designer/')) return `designer.${name.replace(/^./, c => c.toLowerCase())}`
  if (file.includes('/account/')) return `account.${name.replace(/^./, c => c.toLowerCase())}`
  if (name === 'Header' || name === 'MegaPanel') return 'navigation.labels'
  if (name === 'Footer') return 'footer.content'
  if (name === 'SearchOverlay' || name === 'searchIndex') return 'site.search'
  if (name === 'AskSolvix' || name === 'askSolvix') return 'site.assistant'
  return `site.${name.replace(/^./, c => c.toLowerCase())}`
}
const excluded = f => /\/admin\/|\/ui\/|AdminPage|adminNavigation|app-sidebar/.test(f)
const inventory = []
for (const file of files.filter(f => !excluded(f))) {
  const source = fs.readFileSync(file, 'utf8')
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith('tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const visit = n => {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isJsxText(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) {
      const value = n.text.trim()
      if (value && !ts.isImportDeclaration(n.parent) && !ts.isLiteralTypeNode(n.parent)) {
        inventory.push({ file, line: ast.getLineAndCharacterOfPosition(n.getStart(ast)).line + 1, block: blockFor(file), kind: ts.SyntaxKind[n.kind], value })
      }
    }
    ts.forEachChild(n, visit)
  }
  visit(ast)
}
const esc = s => s.replaceAll('|', '\\|').replaceAll('\n', ' ↵ ').replaceAll('\r', '')
const rows = a => a.map(r => `| ${r.map(v => esc(String(v))).join(' | ')} |`).join('\n')
const blocks = [...new Set(inventory.filter(i => !i.file.includes('/lib/') && !i.file.includes('/hooks/')).map(i => i.block))].sort()
const assets = walk('frontend/public').filter(f => !f.endsWith('.txt'))
const references = [...files, 'frontend/index.html', ...walk('admin'), ...walk('panel-designer')].filter(f => /\.(tsx?|css|html|js)$/.test(f)).map(file => ({ file, source: fs.readFileSync(file, 'utf8') }))
const assetRows = assets.map(file => {
  const base = path.basename(file).replace(/\.(avif|webp|jpe?g|png|mp4|webm|svg|ico|pdf)$/i, '').replace(/-poster$/, '')
  const refs = references.filter(r => r.source.includes(path.basename(file)) || (base.length > 3 && r.source.includes(base))).map(r => r.file)
  return [file.replace('frontend/public', ''), refs.join(', ') || 'No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset']
})
const doc = `# CMS audit — Solvix Group\n\n## Scope and method\n\nSource-level crawl of every public route and all source modules, including lazy pages, shared layouts, calculators, account flows, form messages, search and the rule-based assistant. The line-level inventory below deliberately includes technical strings as well as editorial content so omissions can be reviewed. Technical CSS classes, element IDs, API paths, validation contracts, formula units, storage keys and enum values are not editorial fields. Reusable UI primitives and the admin's own interface copy are outside the public-content migration. This is a source audit, not a claim that a production browser or remote database was accessed.\n\n## Routes and layouts\n\n| Route | Source / scope |\n| --- | --- |\n| / | HomePage; Header, Footer, AskSolvix; Hero, About, Film, Businesses, Impact, Future, Services, ServiceRequest, Pricing, Projects, Research, Updates, Clients, Careers, Investors |\n| /contact | ContactPage; ContactSection form and contact details; shared layout |\n| /login | LoginPage; registration, sign-in, error/help messages |\n| /account | AccountPage; profile, trial and payment-status copy |\n| /subscription | SubscriptionPage; pricing plans and upgrade dialog |\n| /tools | ToolsPage; Solar/Wind/Battery calculators and PanelDesignerSection |\n| /panel-designer | PanelDesignerPage; access/upgrade flow |\n| * | NotFoundPage |\n| /admin/* | AdminPage / Workspace, separate authenticated surface |\n\nThe homepage's About, Businesses, Sustainability, Research and Careers are anchor sections, not independent routes. No standalone legal, FAQ or testimonial pages/components were found; the footer contains copyright/legal copy. User account data, form submissions and calculated results remain dynamic/private data, never public CMS content.\n\n## Existing systems and decision\n\nPostgres currently holds keyed JSON in cms_blocks and append-only cms_revisions; saveContent snapshots the previous value, with optimistic locking and transactional audit events. There is no separate published snapshot, soft delete or public content API. Six seed keys exist: hero.slides, businesses.verticals, contact.details, navigation.links, navigation.megaMenus, navigation.mobileLinks (the latter is present in seed code even if not yet in the database). Retain these keys and their data/history; use their existing shapes rather than overwrite them with renamed duplicates.\n\nRetire the Firebase editor as a writing surface. admin/index.html uses Firebase Auth/Firestore loaded from Google's CDN, plus local/browser fallback and admin/defaults.js. It is not imported by the React application. Postgres is the source of truth because it already provides sessions, roles, revisions, audit events and deployment integration. Preserve the legacy files as read-only reference; do not delete Firestore data. Remote Firebase content was not available in this workspace: no automatic claim of importing it. Any unique legacy edits must be exported, reviewed and saved as Postgres drafts before publishing. Disable the old hosted editor/Firestore write rules operationally when switching deployments.\n\n## Proposed blocks\n\nKeep the six existing keys above. Add page.section blocks below for inline copy, lists, captions, labels and destinations. Rich presentation remains React markup, not executable CMS HTML. Repeated data (slides, cards, links, publications) uses nested list/object fields; headings retain their styled text segments. Add seo.home/contact/login/account/subscription/tools/panelDesigner/notFound and site.settings for identity, favicon, canonical origin and structured data.\n\n| Proposed block | Source scope |\n| --- | --- |\n${rows(blocks.map(b => [b, [...new Set(inventory.filter(i => i.block === b).map(i => i.file))].join(', ')]))}\n\n## Media inventory (${assets.length} files)\n\nIncludes originals and optimized variants, logos, favicons, video posters, videos, client composite, documents and OG images. Picture resolves /assets/web/{name}.{avif,webp,jpg}; business clips resolve /assets/optimized/{clip}.{webm,mp4} and {clip}-poster.jpg; project stills resolve /assets/{src}.jpg. References include dormant/legacy source to distinguish unused shipping files from current content. Vector interface icons supplied by lucide-react are code/UI controls rather than uploaded images. Brand logo images, composite customer logos and the footer SVG wordmark text are content.\n\n| Asset | Referenced by / resolution |\n| --- | --- |\n${rows(assetRows)}\n\n## Full literal content inventory (${inventory.length} occurrences)\n\nEach occurrence has its source line, proposed owner and exact source value. Template fragments indicate dynamic content around an account value, reference, calculator result or repeated item; only the surrounding editorial wording should be editable, not the underlying computation/data. CSS and implementation literals are listed for audit completeness, not as a promise to expose unsafe code controls to editors. SEO and JSON-LD currently live in frontend/index.html (title, description, OG site name/title/description/url/image, canonical, favicon, LocalBusiness identity/address/contact).\n\n| Source | Line | Proposed block | Kind | Current value |\n| --- | --- | --- | --- | --- |\n${rows(inventory.map(i => [i.file, i.line, i.block, i.kind, i.value]))}\n\n## Migration and acceptance gates\n\n1. Keep all current defaults and DOM/layout/classes; publish defaults only for absent keys. Never overwrite existing drafts, published content or revisions.\n2. Add an independent live snapshot: saving a draft must not unpublish or alter the live version. Public reads validate and omit invalid/unknown/deleted blocks; client uses typed defaults.\n3. Validate and bound every input; plain text is escaped by React. Only safe relative/HTTP(S)/mailto/tel URLs; no arbitrary HTML, JavaScript URLs, SVG uploads or executable content.\n4. Use administrator-only writes consistent with existing Team & access. Editors remain read-only; no silent privilege expansion.\n5. Soft-delete blocks, snapshot previous values, restore as draft, warn about core-block fallback. Track actor/time/actions. Media deletion must check draft, live and historical references to avoid breaking restores.\n6. Tests use disposable PostgreSQL, not configured production data. Real production migration/seed, storage persistence and deployment routing need an operator-controlled rollout.\n`
fs.mkdirSync('docs', { recursive: true })
fs.writeFileSync('docs/cms-audit.md', doc)
console.log(`Audited ${files.length} source files, ${inventory.length} literal occurrences, ${assets.length} media files, ${blocks.length} proposed inline blocks.`)
