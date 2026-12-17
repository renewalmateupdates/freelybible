import type { Metadata } from 'next'
import AccountView from '@/components/AccountView'

export const metadata: Metadata = {
  title: 'Account and Sacred Shelves Plus',
  description: 'Optional account: keep your highlights and notes on every device, and get Ask Shelby, the AI study companion, with Sacred Shelves Plus.',
  robots: { index: false },
}

export default function AccountPage() {
  return <AccountView />
}
