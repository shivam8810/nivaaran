'use client'

import { useEffect, useState } from 'react'
import { useAuthStore } from '../../../store/auth'
import { IssueCard } from '../../../components/IssueCard'
import { Spinner, EmptyState, Button, Select } from '../../../components/ui'
import { Issue } from '../../../types'
import api, { issuesApi } from '../../../lib/api'
import Link from 'next/link'

export default function MyReportsPage() {
  const { user, isHydrated } = useAuthStore()
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    if (typeof window !== 'undefined' && isHydrated && !user) {
      window.location.href = '/auth/login'
    }
  }, [isHydrated, user])

  const load = async (p = 1) => {
    if (!user) return
    setLoading(true)
    try {
      const res = await issuesApi.myIssues()
      let myIssues = res.data || []
      if (filter) {
        myIssues = myIssues.filter((i: any) => i.status === filter)
      }
      setIssues(myIssues)
      setTotalPages(1)
    } catch { }
    finally { setLoading(false) }
  }

  useEffect(() => { load(1) }, [filter, user])

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-gray-900">My Reports</h1>
          <p className="text-gray-500 text-sm">Issues you've reported</p>
        </div>
        <Link href="/citizen/report">
          <Button size="sm">+ Report New</Button>
        </Link>
      </div>

      <div className="flex gap-3 mb-6">
        <Select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          options={[
            { value: '', label: 'All Statuses' },
            { value: 'OPEN', label: 'Open' },
            { value: 'IN_PROGRESS', label: 'In Progress' },
            { value: 'RESOLVED', label: 'Resolved' },
            { value: 'CLOSED', label: 'Closed' },
          ]}
          className="w-48"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16"><Spinner size="lg" /></div>
      ) : issues.length === 0 ? (
        <EmptyState
          icon="📋"
          title="No reports yet"
          description="Start making a difference by reporting civic issues in your area."
          action={<Link href="/citizen/report"><Button>Report Your First Issue</Button></Link>}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {issues.map(issue => (
              <IssueCard key={issue.id} issue={issue} href={`/citizen/issues/${issue.id}`} />
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => { setPage(p => p - 1); load(page - 1) }}>
                ← Prev
              </Button>
              <span className="flex items-center px-4 text-sm text-gray-500">Page {page} of {totalPages}</span>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => { setPage(p => p + 1); load(page + 1) }}>
                Next →
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
