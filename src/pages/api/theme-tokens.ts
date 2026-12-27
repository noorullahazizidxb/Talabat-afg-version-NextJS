import type { NextApiRequest, NextApiResponse } from 'next'
import * as z from 'zod'

import { ThemeTokenFile, normalizeThemeTokenFile } from '@/theme/theme-runtime'
import { readThemeTokenFile, writeThemeTokenFile } from '@/theme/theme-token-server'

// Values are written into CSS and an inline script, so only colours get through.
const colour = z.string().regex(/^(#[0-9a-fA-F]{3,8}|(rgb|hsl|oklch)a?\([\d\s.,%/-]+\))$/)
const tokens = z.record(z.string(), colour)
const label = z.string().max(120).regex(/^[^<>]*$/)

const payloadSchema = z.object({
  version: z.number(),
  updatedAt: label,
  activePresetId: z.string().regex(/^[\w-]{1,60}$/),
  mode: z.enum(['light', 'dark', 'system']),
  presets: z
    .array(
      z.object({
        id: z.string().regex(/^[\w-]{1,60}$/),
        name: label,
        description: z.string().max(300).regex(/^[^<>]*$/),
        inspiredBy: label,
        modes: z.object({ light: tokens, dark: tokens }),
      })
    )
    .min(1)
    .max(20),
})

/** The theme studio writes a source file, which is a development-time tool only. */
const writable = () => process.env.NODE_ENV === 'development'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ThemeTokenFile | { error: string }>
): Promise<void> {
  if (req.method === 'GET') {
    res.status(200).json(await readThemeTokenFile())
    return
  }

  if (req.method === 'PUT') {
    if (!writable()) {
      res.status(403).json({ error: 'Theme files can only be changed in development.' })
      return
    }
    const parsed = payloadSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid theme token payload.' })
      return
    }
    res.status(200).json(await writeThemeTokenFile(normalizeThemeTokenFile(parsed.data)))
    return
  }

  res.setHeader('Allow', ['GET', 'PUT'])
  res.status(405).json({ error: 'Method not allowed.' })
}
