'use client'

import { useEffect, useRef, useState } from 'react'
import { GOOGLE_CLIENT_ID, gisAllowedOrigin, randomNonce, sha256Hex } from '@/lib/google-id'
import { signInWithGoogle, signInWithGoogleIdToken } from '@/lib/account'
import { isNativeApp } from '@/lib/install'

type GisApi = {
  accounts: { id: { initialize(o: Record<string, unknown>): void; renderButton(el: HTMLElement, o: Record<string, unknown>): void } }
}
declare global { interface Window { google?: GisApi } }

let gisLoad: Promise<void> | null = null
function loadGis(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve()
  if (!gisLoad) {
    gisLoad = new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = 'https://accounts.google.com/gsi/client'
      s.async = true
      s.onload = () => resolve()
      s.onerror = () => { gisLoad = null; reject(new Error('Google script failed to load')) }
      document.head.appendChild(s)
    })
  }
  return gisLoad
}

/**
 * "Continue with Google". Google's own button where the client allows this origin
 * (lib/google-id.ts), so Google's window names The Sacred Shelves; the redirect
 * sign-in everywhere else, and until Google's script has loaded.
 */
export default function GoogleButton({ onError }: { onError: (message: string) => void }) {
  const holder = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const errRef = useRef(onError)
  useEffect(() => { errRef.current = onError })

  useEffect(() => {
    if (isNativeApp() || !gisAllowedOrigin(window.location.origin)) return
    let gone = false
    const raw = randomNonce()
    Promise.all([loadGis(), sha256Hex(raw)])
      .then(([, hashed]) => {
        if (gone || !holder.current || !window.google) return
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          nonce: hashed,
          ux_mode: 'popup',
          // The classic popup: Chrome's FedCM dialog misbehaved in testing on another site.
          use_fedcm_for_button: false,
          callback: async ({ credential }: { credential?: string }) => {
            if (!credential) { errRef.current('Google sign-in was cancelled.'); return }
            setBusy(true)
            try {
              await signInWithGoogleIdToken(credential, raw)
            } catch (e) {
              errRef.current(e instanceof Error ? e.message : 'Google sign-in did not go through. Try again.')
            }
            setBusy(false)
          },
        })
        const width = Math.min(400, Math.max(200, Math.round(holder.current.parentElement?.clientWidth ?? 320)))
        window.google.accounts.id.renderButton(holder.current, {
          type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'center', width,
        })
        setReady(true)
      })
      .catch((e) => console.warn('[google] using the redirect sign-in:', e))
    return () => { gone = true; setReady(false) }
  }, [])

  return (
    <div>
      <div ref={holder} className={ready && !busy ? 'flex min-h-[44px] w-full justify-center' : 'hidden'} />
      {busy && <p role="status" className="flex h-11 items-center justify-center text-sm text-ink-3">Signing in…</p>}
      {!ready && !busy && (
        <button
          onClick={() => { signInWithGoogle().catch((e) => onError(e instanceof Error ? e.message : 'Google sign-in failed.')) }}
          className="h-11 w-full rounded-full border border-line font-semibold hover:bg-surface-2"
        >
          Continue with Google
        </button>
      )}
    </div>
  )
}
