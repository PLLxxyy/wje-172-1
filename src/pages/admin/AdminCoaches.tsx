import { useEffect, useState } from 'react'
import { Star, Check, X, User, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'

type TabType = 'all' | 'pending' | 'approved' | 'rejected'

const tabs: { key: TabType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待审核' },
  { key: 'approved', label: '已通过' },
  { key: 'rejected', label: '已拒绝' },
]

const statusMap: Record<string, { label: string; className: string }> = {
  pending: { label: '待审核', className: 'bg-yellow-100 text-yellow-700' },
  approved: { label: '已通过', className: 'bg-green-100 text-green-700' },
  rejected: { label: '已拒绝', className: 'bg-red-100 text-red-700' },
}

export default function AdminCoaches() {
  const [activeTab, setActiveTab] = useState<TabType>('all')
  const [coaches, setCoaches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
  })
  const [searchKeyword, setSearchKeyword] = useState('')

  useEffect(() => {
    fetchCoaches()
  }, [activeTab, pagination.page])

  const fetchCoaches = async () => {
    setLoading(true)
    try {
      const params: any = {
        page: pagination.page,
        pageSize: pagination.pageSize,
      }
      if (activeTab !== 'all') {
        params.status = activeTab
      }
      const data = await api.coaches.adminList(params)
      setCoaches(data.list)
      setPagination((prev) => ({ ...prev, total: data.total }))
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      await api.coaches.updateStatus(id, status)
      fetchCoaches()
    } catch (err) {
      console.error(err)
    }
  }

  const totalPages = Math.ceil(pagination.total / pagination.pageSize)

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">教练管理</h1>
          <p className="text-gray-500">管理平台教练账号和审核申请</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex bg-gray-100 rounded-xl p-1 w-fit">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => {
                      setActiveTab(tab.key)
                      setPagination((prev) => ({ ...prev, page: 1 }))
                    }}
                    className={cn(
                      'px-4 py-2 text-sm font-medium rounded-lg transition-all',
                      activeTab === tab.key
                        ? 'bg-white text-orange-500 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索教练..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 text-gray-500">加载中...</div>
          ) : coaches.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <User className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>暂无教练数据</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">教练</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">擅长领域</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">评分</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">评价数</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">状态</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {coaches.map((coach) => (
                      <tr key={coach.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white font-bold">
                              {coach.name?.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{coach.name}</p>
                              <p className="text-sm text-gray-500">{coach.phone}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-orange-50 text-orange-600">
                            {coach.expertise || '综合健身'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-amber-500 fill-current" />
                            <span className="font-medium text-gray-900">
                              {coach.rating?.toFixed?.(1) || '5.0'}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-600">
                          {coach.review_count || 0}
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
                            statusMap[coach.coach_status]?.className || 'bg-gray-100 text-gray-600'
                          )}>
                            {statusMap[coach.coach_status]?.label || coach.coach_status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {coach.coach_status === 'pending' && (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleUpdateStatus(coach.id, 'approved')}
                                className="p-2 rounded-lg bg-green-100 text-green-600 hover:bg-green-200 transition-colors"
                                title="通过"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(coach.id, 'rejected')}
                                className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                                title="拒绝"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                          {coach.coach_status === 'approved' && (
                            <button
                              onClick={() => handleUpdateStatus(coach.id, 'rejected')}
                              className="text-sm text-red-500 hover:text-red-600"
                            >
                              禁用
                            </button>
                          )}
                          {coach.coach_status === 'rejected' && (
                            <button
                              onClick={() => handleUpdateStatus(coach.id, 'approved')}
                              className="text-sm text-green-500 hover:text-green-600"
                            >
                              启用
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    共 {pagination.total} 条记录
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPagination((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                      disabled={pagination.page === 1}
                      className="p-2 rounded-lg border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).slice(
                      Math.max(0, pagination.page - 3),
                      Math.min(totalPages, pagination.page + 2)
                    ).map((page) => (
                      <button
                        key={page}
                        onClick={() => setPagination((prev) => ({ ...prev, page }))}
                        className={cn(
                          'w-10 h-10 rounded-lg font-medium transition-colors',
                          page === pagination.page
                            ? 'bg-orange-500 text-white'
                            : 'border border-gray-200 hover:bg-gray-50 text-gray-600'
                        )}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() => setPagination((prev) => ({ ...prev, page: Math.min(totalPages, prev.page + 1) }))}
                      disabled={pagination.page === totalPages}
                      className="p-2 rounded-lg border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
