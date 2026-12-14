import { eq } from 'drizzle-orm'
import { db as productionDb } from './index.js'
import { cmsBlocks, cmsRevisions } from './schema.js'
import { panelDesignerConfig } from '../tools/config.js'

/**
 * Seeds only the Panel Designer formula block. Inserts the published row when
 * missing and never overwrites a block the admin has already changed. Unlike
 * seedContent, it does not add revision baselines for other blocks.
 */
export async function seedPanelFormulas(database: typeof productionDb = productionDb) {
  const key = 'calculator.panelDesigner.config'
  return database.transaction(async (tx) => {
    const inserted = await tx.insert(cmsBlocks)
      .values({ key, value: panelDesignerConfig, published: true, publishedValue: panelDesignerConfig, publishedAt: new Date(), updatedBy: 'seed' })
      .onConflictDoNothing({ target: cmsBlocks.key })
      .returning({ key: cmsBlocks.key })
    if (inserted.length) {
      const baseline = await tx.select({ key: cmsRevisions.key }).from(cmsRevisions)
        .where(eq(cmsRevisions.key, key))
      if (!baseline.length) {
        await tx.insert(cmsRevisions).values({ key, value: panelDesignerConfig, updatedBy: 'seed:baseline' })
      }
    }
    return { inserted: inserted.length }
  })
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('seed-panel-formulas.ts')) {
  seedPanelFormulas()
    .then((result) => {
      console.log(result.inserted ? 'Panel Designer formulas seeded.' : 'Panel Designer formulas already present; nothing changed.')
      process.exit(0)
    })
    .catch((error) => {
      console.error(error instanceof Error ? error.message : 'Unable to seed the Panel Designer formulas.')
      process.exit(1)
    })
}
