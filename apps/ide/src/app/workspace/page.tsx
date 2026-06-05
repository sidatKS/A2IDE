import { IDELayout } from '@/components/editor/IDELayout'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/options'

export default async function WorkspacePage() {
  const session = await getServerSession(authOptions)
  return <IDELayout session={session} />
}
