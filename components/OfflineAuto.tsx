'use client'

import { useEffect } from 'react'
import { isNativeApp, isStandalone } from '@/lib/install'
import { libraryFiles, markOfflineSaved, offlineSaved, saveFiles } from '@/lib/offline'
import { useHydrated, useStore } from '@/lib/store'
import { useAccount } from '@/lib/account'
import { canStudy } from '@/lib/gate'

/** Once The Sacred Shelves is installed and the reader is signed in, quietly save their library for offline use. */
export default function OfflineAuto() {
  const hydrated = useHydrated()
  const library = useStore((s) => s.settings.library)
  const user = useAccount().user
  useEffect(() => {
    if (!hydrated || library === null || isNativeApp() || !isStandalone() || offlineSaved() || !canStudy()) return
    if (!('serviceWorker' in navigator)) return
    let cancelled = false
    navigator.serviceWorker.ready.then(async () => {
      if (cancelled) return
      const failed = await saveFiles(libraryFiles())
      if (!failed) markOfflineSaved()
    })
    return () => {
      cancelled = true
    }
  }, [hydrated, library, user])
  return null
}
