import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardV2Client } from './client'

export default async function DashboardV2Page() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  return <DashboardV2Client />
}