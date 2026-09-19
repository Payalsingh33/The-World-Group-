import { notFound } from 'next/navigation'
import { getDb, stripIds } from '@/lib/server/db'
import { COMPANIES } from '@/lib/site-data'
import { allDefaults, DEFAULT_SETTINGS } from '@/lib/content-schema'
import CompanyView from '@/components/site/company-view'

export const dynamic = 'force-dynamic'

async function loadCompany(slug) {
  let list = []
  let content = allDefaults()
  let settings = DEFAULT_SETTINGS
  let links = []

  try {
    const db = await getDb()
    const docs = await db.collection('companies').find({ published: { $ne: false } }).sort({ order: 1 }).toArray()
    list = stripIds(docs)

    const overrides = await db.collection('content').find({}).toArray()
    for (const o of overrides) if (content[o.key]) content[o.key] = { ...content[o.key], ...(o.data || {}) }

    const s = await db.collection('settings').findOne({ key: 'site' })
    settings = {
      ...DEFAULT_SETTINGS,
      ...(s?.data || {}),
      socials: { ...DEFAULT_SETTINGS.socials, ...(s?.data?.socials || {}) },
    }

    const linkDocs = await db.collection('links').find({ published: { $ne: false } }).sort({ order: 1 }).toArray()
    links = stripIds(linkDocs)
  } catch (e) {
    list = []
  }

  if (!list.length) list = COMPANIES

  const idx = list.findIndex((c) => c.slug === slug || c.id === slug)
  if (idx === -1) return null
  const n = list.length

  return {
    company: list[idx],
    prev: n > 1 ? list[(idx - 1 + n) % n] : null,
    next: n > 1 ? list[(idx + 1) % n] : null,
    index: idx,
    total: n,
    all: list.map((c) => ({ id: c.id, slug: c.slug, name: c.name, sector: c.sector, logo: c.logo })),
    content,
    settings,
    links,
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const data = await loadCompany(slug)
  if (!data) return { title: 'Company not found | The World Group' }
  const { company } = data
  return {
    title: `${company.name} — ${company.sector} | The World Group`,
    description: company.tagline || company.description || '',
    openGraph: {
      title: `${company.name} | The World Group`,
      description: company.tagline || company.description || '',
      images: company.image ? [company.image] : [],
    },
  }
}

const CompanyPage = async ({ params }) => {
  const { slug } = await params
  const data = await loadCompany(slug)
  if (!data) notFound()
  return <CompanyView {...data} />
}

export default CompanyPage
