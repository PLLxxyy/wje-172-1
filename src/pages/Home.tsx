import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Dumbbell, Star, Clock, Users, ArrowRight, TrendingUp } from 'lucide-react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/authStore'

export default function Home() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [coaches, setCoaches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCoaches()
  }, [])

  const fetchCoaches = async () => {
    try {
      const data = await api.coaches.list({ pageSize: 6 })
      setCoaches(data.list)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getHomeRoute = () => {
    if (!user) return '/coaches'
    if (user.role === 'admin') return '/admin/dashboard'
    if (user.role === 'coach') return '/coach/bookings'
    return '/coaches'
  }

  const features = [
    { icon: Users, title: '专业教练', desc: '认证教练一对一指导' },
    { icon: Clock, title: '灵活约课', desc: '随时随地预约课程' },
    { icon: Star, title: '真实评价', desc: '学员真实反馈参考' },
    { icon: TrendingUp, title: '训练追踪', desc: '记录每一次进步' },
  ]

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
              找到你的
              <span className="text-orange-500">专属私教</span>
              <br />
              开启健身之旅
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              汇聚专业健身教练，增肌、减脂、瑜伽、搏击...
              <br />
              一对一指导，科学训练，高效达成目标。
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => navigate(getHomeRoute())}
                className="px-8 py-4 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 transition-colors flex items-center gap-2 shadow-lg shadow-orange-500/30"
              >
                <Dumbbell className="w-5 h-5" />
                开始探索
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => navigate('/register')}
                className="px-8 py-4 bg-white text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors border border-gray-200"
              >
                免费注册
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="p-6 bg-gray-50 rounded-2xl hover:bg-orange-50 transition-colors group"
              >
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-orange-200 transition-colors">
                  <feature.icon className="w-6 h-6 text-orange-500" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{feature.title}</h3>
                <p className="text-gray-500 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">热门教练</h2>
              <p className="text-gray-500 mt-2">精选优质教练，专业值得信赖</p>
            </div>
            <Link
              to="/coaches"
              className="flex items-center gap-1 text-orange-500 hover:text-orange-600 font-medium"
            >
              查看全部
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-500">加载中...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {coaches.map((coach) => (
                <Link
                  key={coach.id}
                  to={`/coaches/${coach.id}`}
                  className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white text-xl font-bold">
                      {coach.name?.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{coach.name}</h3>
                      <p className="text-sm text-gray-500">{coach.expertise || '综合健身'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mb-4 text-sm">
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="font-medium">{coach.rating?.toFixed?.(1) || '5.0'}</span>
                    </div>
                    <span className="text-gray-300">|</span>
                    <span className="text-gray-500">{coach.review_count || 0}条评价</span>
                    <span className="text-gray-300">|</span>
                    <span className="text-gray-500">{coach.experience_years || 0}年经验</span>
                  </div>

                  <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                    {coach.bio || '专业健身教练，致力于帮助每一位学员达成健身目标。'}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <span className="text-2xl font-bold text-orange-500">
                      ¥{coach.price_per_hour || 200}
                      <span className="text-sm font-normal text-gray-500">/课时</span>
                    </span>
                    <span className="text-orange-500 text-sm font-medium">查看详情 →</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-gradient-to-r from-orange-500 to-amber-500">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">准备好开始了吗？</h2>
          <p className="text-orange-100 mb-8 max-w-xl mx-auto">
            立即注册，免费体验第一节私教课，找到最适合你的健身教练
          </p>
          <button
            onClick={() => navigate('/register')}
            className="px-8 py-4 bg-white text-orange-500 font-semibold rounded-xl hover:bg-orange-50 transition-colors"
          >
            立即加入
          </button>
        </div>
      </section>
    </div>
  )
}
