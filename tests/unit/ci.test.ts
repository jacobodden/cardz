import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import playwrightPackage from '@playwright/test/package.json' with { type: 'json' }

describe('CI visual job', () => {
  // Local `npm run test:visual` picks the image from the installed version,
  // so CI must use the same tag or baselines will differ. GitHub and Forgejo
  // each have their own copy of the workflow.
  it.each(['.github/workflows/test.yml', '.forgejo/workflows/test.yml'])(
    '%s runs in the Playwright image matching the installed version',
    (path) => {
      const workflow = readFileSync(path, 'utf8')
      const tag = workflow.match(/mcr\.microsoft\.com\/playwright:v([\d.]+)-noble/)?.[1]
      expect(tag).toBe(playwrightPackage.version)
    },
  )
})
