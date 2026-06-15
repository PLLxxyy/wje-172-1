import { useEffect, useState } from 'react'
import {
  Users,
  Calendar,
  Clock,
  DollarSign,
  TrendingUp,
  Star,
  UserCheck,
  AlertCircle,
  BarChart3,
  Trophy,
  Medal
} from 'lucide-react'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  icon: React.ReactNode
  trend?: string
  trendUp?: boolean
  color: string
}

function StatCard({ title, value, icon, trend, trendUp, color }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-sm mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {trend && (
            <p className={cn(
              'text-sm mt-2 flex items-center gap-1',
              trendUp ? 'text-green-500' : 'text-red-500'
            )}>
              <TrendingUp className={cn('w-4 h-4', !trendUp && 'rotate-180')} />
              {trend}
            </p>
          )}
        </div>
        <div className={cn(
          'w-14 h-14 rounded-2xl flex items-center justify-center',
          color
        )}>
          {icon}
        </div>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [overview, setOverview] = useState<any>(null)
  const [ranking, setRanking] = useState<any[]>([])
  const [monthlyRevenue, setMonthlyRevenue] = useState<any[]>([])
  const [rankingType, setRankingType] = useState<'bookings' | 'rating'>('bookings')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [rankingType])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [overviewData, rankingData, revenueData] = await Promise.all([
        api.admin.overview(),
        api.admin.coachRanking({ type: rankingType, limit: 5 }),
        api.admin.monthlyRevenue({ months: 6 }),
      ])
      setOverview(overviewData)
      setRanking(rankingData)
      setMonthlyRevenue(revenueData)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const maxRevenue = Math.max(...monthlyRevenue.map(m => m.revenue), 1)

  const statCards = overview ? [
    {
      title: '教练总数',
      value: overview.totalCoaches,
      icon: <Users className="w-7 h-7 text-orange-500" />,
      color: 'bg-orange-50',
    },
    {
      title: '会员总数',
      value: overview.totalMembers,
      icon: <UserCheck className="w-7 h-7 text-blue-500" />,
      color: 'bg-blue-50',
    },
    {
      title: '预约总数',
      value: overview.totalBookings,
      icon: <Calendar className="w-7 h-7 text-green-500" />,
      color: 'bg-green-50',
    },
    {
      title: '完成课时',
      value: overview.completedBookings,
      icon: <Clock className="w-7 h-7 text-purple-500" />,
      color: 'bg-purple-50',
    },
    {
      title: '今日预约',
      value: overview.todayBookings,
      icon: <Calendar className="w-7 h-7 text-pink-500" />,
      color: 'bg-pink-50',
    },
    {
      title: '总营收',
      value: `¥${overview.totalRevenue?.toLocaleString() || 0}`,
      icon: <DollarSign className="w-7 h-7 text-amber-500" />,
      color: 'bg-amber-50',
    },
    {
      title: '本月营收',
      value: `¥${overview.monthlyRevenue?.toLocaleString() || 0}`,
      icon: <TrendingUp className="w-7 h-7 text-emerald-500" />,
      color: 'bg-emerald-50',
    },
    {
      title: '待审核教练',
      value: overview.pendingCoaches,
      icon: <AlertCircle className="w-7 h-7 text-red-500" />,
      color: 'bg-red-50',
    },
  ] : []

  const getRankBadge = (index: number) => {
    if (index === 0) return <Trophy className="w-5 h-5 text-yellow-500" />
    if (index === 1) return <Medal className="w-5 h-5 text-gray-400" />
    if (index === 2) return <Medal className="w-5 h-5 text-amber-600" />
    return <span className="w-5 h-5 flex items-center justify-center text-gray-400 font-medium text-sm">{index + 1}</span>
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">数据概览</h1>
          <p className="text-gray-500">欢迎回来，查看平台运营数据</p>
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-500">加载中...</div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {statCards.map((card, index) => (
                <StatCard
                  key={index}
                  title={card.title}
                  value={card.value}
                  icon={card.icon}
                  color={card.color}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-orange-500" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900">月度营收</h2>
                  </div>
                  <span className="text-sm text-gray-500">近6个月</span>
                </div>

                <div className="h-64 flex items-end justify-around gap-2 px-2">
                  {monthlyRevenue.map((month, index) => {
                    const height = (month.revenue / maxRevenue) * 100
                    return (
                      <div key={index} className="flex flex-col items-center flex-1">
                        <span className="text-xs text-gray-500 mb-2">
                          ¥{month.revenue?.toLocaleString() || 0}
                        </span>
                        <div
                          className="w-full max-w-12 bg-gradient-to-t from-orange-500 to-orange-300 rounded-t-lg transition-all duration-500"
                          style={{ height: `${Math.max(height, 5)}%` }}
                        />
                        <span className="text-xs text-gray-600 mt-2">
                          {month.month?.split('-')[1]}月
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                      <Trophy className="w-5 h-5 text-amber-500" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900">教练排行榜</h2>
                  </div>
                  <div className="flex bg-gray-100 rounded-lg p-1">
                    <button
                      onClick={() => setRankingType('bookings')}
                      className={cn(
                        'px-3 py-1 text-sm rounded-md transition-colors',
                        rankingType === 'bookings'
                          ? 'bg-white text-orange-500 font-medium shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'
                      )}
                    >
                      接课量
                    </button>
                    <button
                      onClick={() => setRankingType('rating')}
                      className={cn(
                        'px-3 py-1 text-sm rounded-md transition-colors',
                        rankingType === 'rating'
                          ? 'bg-white text-orange-500 font-medium shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'
                      )}
                    >
                      评分
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {ranking.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">暂无数据</div>
                  ) : (
                    ranking.map((coach, index) => (
                      <div
                        key={coach.id}
                        className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors"
                      >
                        <div className="w-8 flex justify-center">
                          {getRankBadge(index)}
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white font-bold">
                          {coach.name?.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate">{coach.name}</p>
                          <p className="text-sm text-gray-500">{coach.expertise || '综合健身'}</p>
                        </div>
                        <div className="text-right">
                          {rankingType === 'bookings' ? (
                            <p className="font-bold text-orange-500">
                              {coach.completed_count || 0}
                              <span className="text-sm font-normal text-gray-500 ml-1">课时</span>
                            </p>
                          ) : (
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-amber-500 fill-current" />
                              <span className="font-bold text-gray-900">
                                {coach.rating?.toFixed?.(1) || '5.0'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
