import { useEffect, useState } from 'react'
import {
  Calendar,
  Clock,
  User,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Filter
} from 'lucide-react'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'

type TabType = 'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled'

const tabs: { key: TabType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待确认' },
  { key: 'confirmed', label: '已确认' },
  { key: 'completed', label: '已完成' },
  { key: 'cancelled', label: '已取消' },
]

const statusMap: Record<string, { label: string; className: string }> = {
  pending: { label: '待确认', className: 'bg-yellow-100 text-yellow-700' },
  confirmed: { label: '已确认', className: 'bg-blue-100 text-blue-700' },
  completed: { label: '已完成', className: 'bg-green-100 text-green-700' },
  cancelled: { label: '已取消', className: 'bg-gray-100 text-gray-600' },
}

export default function AdminBookings() {
  const [activeTab, setActiveTab] = useState<TabType>('all')
  const [bookings, setBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
  })
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  })

  useEffect(() => {
    fetchBookings()
  }, [activeTab, pagination.page, dateRange])

  const fetchBookings = async () => {
    setLoading(true)
    try {
      const params: any = {
        page: pagination.page,
        pageSize: pagination.pageSize,
      }
      if (activeTab !== 'all') {
        params.status = activeTab
      }
      if (dateRange.startDate) {
        params.startDate = dateRange.startDate
      }
      if (dateRange.endDate) {
        params.endDate = dateRange.endDate
      }
      const data = await api.bookings.adminList(params)
      setBookings(data.list)
      setPagination((prev) => ({ ...prev, total: data.total }))
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const totalPages = Math.ceil(pagination.total / pagination.pageSize)

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short',
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">预约管理</h1>
          <p className="text-gray-500">查看和管理所有预约订单</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex bg-gray-100 rounded-xl p-1 w-fit overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => {
                      setActiveTab(tab.key)
                      setPagination((prev) => ({ ...prev, page: 1 }))
                    }}
                    className={cn(
                      'px-4 py-2 text-sm font-medium rounded-lg transition-all whitespace-nowrap',
                      activeTab === tab.key
                        ? 'bg-white text-orange-500 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-500">日期筛选:</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="date"
                      value={dateRange.startDate}
                      onChange={(e) => {
                        setDateRange((prev) => ({ ...prev, startDate: e.target.value }))
                        setPagination((prev) => ({ ...prev, page: 1 }))
                      }}
                      className="pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                    />
                  </div>
                  <span className="text-gray-400">至</span>
                  <div className="relative">
                    <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="date"
                      value={dateRange.endDate}
                      onChange={(e) => {
                        setDateRange((prev) => ({ ...prev, endDate: e.target.value }))
                        setPagination((prev) => ({ ...prev, page: 1 }))
                      }}
                      className="pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                    />
                  </div>
                  {(dateRange.startDate || dateRange.endDate) && (
                    <button
                      onClick={() => {
                        setDateRange({ startDate: '', endDate: '' })
                        setPagination((prev) => ({ ...prev, page: 1 }))
                      }}
                      className="text-sm text-gray-500 hover:text-gray-700"
                    >
                      清除
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 text-gray-500">加载中...</div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>暂无预约数据</p>
            </div>
          ) : (
            <>
              <div className="divide-y divide-gray-100">
                {bookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="p-6 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="flex flex-col items-center gap-1">
                          <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center">
                            <Calendar className="w-6 h-6 text-orange-500" />
                          </div>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-3 mb-2">
                            <span className={cn(
                              'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium',
                              statusMap[booking.status]?.className || 'bg-gray-100 text-gray-600'
                            )}>
                              {statusMap[booking.status]?.label || booking.status}
                            </span>
                            <span className="text-sm text-gray-500">
                              订单号: #{booking.id}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                {booking.member_name?.charAt(0)}
                              </div>
                              <div>
                                <p className="text-sm text-gray-500">学员</p>
                                <p className="font-medium text-gray-900">{booking.member_name}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                {booking.coach_name?.charAt(0)}
                              </div>
                              <div>
                                <p className="text-sm text-gray-500">教练</p>
                                <p className="font-medium text-gray-900">{booking.coach_name}</p>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 mt-3">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <CalendarIcon className="w-4 h-4 text-gray-400" />
                              <span>{formatDate(booking.date)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Clock className="w-4 h-4 text-gray-400" />
                              <span>{booking.start_time} - {booking.end_time}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 lg:flex-col lg:items-end">
                        {booking.notes && (
                          <p className="text-sm text-gray-500 max-w-xs truncate">
                            备注: {booking.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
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
