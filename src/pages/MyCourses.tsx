import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Calendar, Clock, User, Star, FileText, CheckCircle } from 'lucide-react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'

export default function MyCourses() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [bookings, setBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    fetchBookings()
  }, [activeTab])

  const fetchBookings = async () => {
    setLoading(true)
    try {
      const params: any = { pageSize: 50 }
      if (activeTab !== 'all') {
        params.status = activeTab
      }
      const data = await api.bookings.my(params)
      setBookings(data.list)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      pending: '待确认',
      confirmed: '已确认',
      completed: '已完成',
      cancelled: '已取消',
    }
    return map[status] || status
  }

  const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-blue-100 text-blue-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-gray-100 text-gray-500',
    }
    return map[status] || 'bg-gray-100 text-gray-500'
  }

  const handleCancel = async (bookingId: number) => {
    if (!confirm('确定要取消预约吗？')) return
    try {
      await api.bookings.updateStatus(bookingId, 'cancelled')
      fetchBookings()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleSignIn = async (bookingId: number) => {
    try {
      await api.bookings.signIn(bookingId)
      alert('签到成功！')
      fetchBookings()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const tabs = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待确认' },
    { key: 'confirmed', label: '已确认' },
    { key: 'completed', label: '已完成' },
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">我的课程</h1>
          <p className="text-gray-500">查看和管理您的预约课程</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm mb-6">
          <div className="flex border-b border-gray-100 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'px-6 py-4 font-medium whitespace-nowrap transition-colors',
                  activeTab === tab.key
                    ? 'text-orange-500 border-b-2 border-orange-500'
                    : 'text-gray-500 hover:text-gray-700'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {bookings.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
            <div className="text-6xl mb-4">📅</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">暂无课程预约</h3>
            <p className="text-gray-500 mb-6">快去选择心仪的教练预约课程吧</p>
            <button
              onClick={() => navigate('/coaches')}
              className="px-6 py-2 bg-orange-500 text-white font-medium rounded-xl hover:bg-orange-600 transition-colors"
            >
              浏览教练
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div key={booking.id} className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <Link to={`/coaches/${booking.coach_id}`} className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white font-bold">
                        {booking.coach_name?.charAt?.(0) || booking.member_name?.charAt?.(0) || '?'}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {user?.role === 'member' ? booking.coach_name : booking.member_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {user?.role === 'member' ? '教练' : '学员'}
                        </div>
                      </div>
                    </Link>
                  </div>
                  <span className={cn('px-3 py-1 rounded-full text-sm font-medium', getStatusColor(booking.status))}>
                    {getStatusText(booking.status)}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 py-4 border-y border-gray-50">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">{booking.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {booking.start_time} - {booking.end_time}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">1对1私教课</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-400" />
                    <span className="text-sm text-orange-500 font-medium">
                      ¥{booking.price_per_hour || '待确认'}
                    </span>
                  </div>
                </div>

                {booking.notes && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-xl">
                    <div className="text-xs text-gray-500 mb-1">预约备注</div>
                    <p className="text-sm text-gray-700">{booking.notes}</p>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-400">
                    预约时间：{new Date(booking.created_at).toLocaleString()}
                  </div>

                  <div className="flex gap-2">
                    {booking.status === 'pending' && user?.role === 'member' && (
                      <button
                        onClick={() => handleCancel(booking.id)}
                        className="px-4 py-2 text-sm text-gray-600 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        取消预约
                      </button>
                    )}

                    {booking.status === 'pending' && user?.role === 'coach' && (
                      <>
                        <button
                          onClick={() => handleCancel(booking.id)}
                          className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          拒绝
                        </button>
                        <button
                          onClick={() => api.bookings.updateStatus(booking.id, 'confirmed').then(() => fetchBookings())}
                          className="px-4 py-2 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                        >
                          确认预约
                        </button>
                      </>
                    )}

                    {booking.status === 'confirmed' && (
                      <button
                        onClick={() => handleSignIn(booking.id)}
                        className="px-4 py-2 text-sm bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-1"
                      >
                        <CheckCircle className="w-4 h-4" />
                        签到
                      </button>
                    )}

                    {booking.status === 'completed' && user?.role === 'member' && (
                      <button
                        onClick={() => navigate(`/reviews/create?bookingId=${booking.id}`)}
                        className="px-4 py-2 text-sm bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-1"
                      >
                        <Star className="w-4 h-4" />
                        去评价
                      </button>
                    )}

                    {booking.status === 'completed' && user?.role === 'coach' && (
                      <button
                        onClick={() => navigate(`/training-notes/${booking.id}`)}
                        className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-1"
                      >
                        <FileText className="w-4 h-4" />
                        写训练笔记
                      </button>
                    )}

                    <button
                      onClick={() => navigate(`/bookings/${booking.id}`)}
                      className="px-4 py-2 text-sm text-orange-500 hover:bg-orange-50 rounded-lg transition-colors"
                    >
                      查看详情
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
