import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Star, Clock, Calendar, Award, ChevronLeft, MessageCircle, User } from 'lucide-react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/authStore'

export default function CoachDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [coach, setCoach] = useState<any>(null)
  const [timeSlots, setTimeSlots] = useState<any[]>([])
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('intro')

  useEffect(() => {
    fetchCoachDetail()
  }, [id])

  const fetchCoachDetail = async () => {
    if (!id) return
    setLoading(true)
    try {
      const data = await api.coaches.detail(Number(id))
      setCoach(data.coach)
      setTimeSlots(data.timeSlots)
      setReviews(data.reviews)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleBook = () => {
    if (!user) {
      navigate('/login')
      return
    }
    if (user.role !== 'member') {
      alert('只有会员可以预约课程')
      return
    }
    navigate(`/coaches/${id}/book`)
  }

  const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    )
  }

  if (!coach) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">教练不存在</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100">
        <div className="container mx-auto px-4 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-gray-600 hover:text-gray-900"
          >
            <ChevronLeft className="w-5 h-5" />
            返回
          </button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <div className="flex items-start gap-6">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
                  {coach.name?.charAt?.(0)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-2xl font-bold text-gray-900">{coach.name}</h1>
                    {coach.coach_status === 'approved' && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-600 text-xs font-medium rounded-full">
                        已认证
                      </span>
                    )}
                  </div>
                  <p className="text-orange-500 font-medium mb-3">{coach.expertise || '综合健身'}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="font-semibold">{coach.rating?.toFixed?.(1) || '5.0'}</span>
                    </div>
                    <span className="text-gray-300">|</span>
                    <span className="text-gray-500">{coach.review_count || 0}条评价</span>
                    <span className="text-gray-300">|</span>
                    <span className="text-gray-500">从业{coach.experience_years || 0}年</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-orange-500">
                    ¥{coach.price_per_hour || 200}
                  </div>
                  <div className="text-sm text-gray-500">/课时</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm">
              <div className="flex border-b border-gray-100">
                {[
                  { key: 'intro', label: '个人介绍' },
                  { key: 'schedule', label: '课程安排' },
                  { key: 'reviews', label: '学员评价' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-6 py-4 font-medium transition-colors ${
                      activeTab === tab.key
                        ? 'text-orange-500 border-b-2 border-orange-500'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-6">
                {activeTab === 'intro' && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Award className="w-5 h-5 text-orange-500" />
                      教练简介
                    </h3>
                    <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                      {coach.introduction || coach.bio || '暂无详细介绍'}
                    </p>

                    <div className="mt-6 grid grid-cols-2 gap-4">
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <div className="text-sm text-gray-500 mb-1">擅长领域</div>
                        <div className="font-medium text-gray-900">{coach.expertise || '综合健身'}</div>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <div className="text-sm text-gray-500 mb-1">从业年限</div>
                        <div className="font-medium text-gray-900">{coach.experience_years || 0} 年</div>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <div className="text-sm text-gray-500 mb-1">评分</div>
                        <div className="font-medium text-gray-900 flex items-center gap-1">
                          <Star className="w-4 h-4 text-amber-500 fill-current" />
                          {coach.rating?.toFixed?.(1) || '5.0'}
                        </div>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <div className="text-sm text-gray-500 mb-1">累计学员评价</div>
                        <div className="font-medium text-gray-900">{coach.review_count || 0} 条</div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'schedule' && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-orange-500" />
                      可约时段
                    </h3>
                    {timeSlots.length === 0 ? (
                      <p className="text-gray-500">该教练暂未设置可约时段</p>
                    ) : (
                      <div className="space-y-3">
                        {dayNames.map((day, index) => {
                          const daySlots = timeSlots.filter((s) => s.day_of_week === index)
                          if (daySlots.length === 0) return null
                          return (
                            <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                              <div className="w-16 text-sm font-medium text-gray-700 flex-shrink-0">
                                {day}
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {daySlots.map((slot) => (
                                  <span
                                    key={slot.id}
                                    className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-sm text-gray-700"
                                  >
                                    {slot.start_time} - {slot.end_time}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <MessageCircle className="w-5 h-5 text-orange-500" />
                      学员评价 ({coach.review_count || 0})
                    </h3>
                    {reviews.length === 0 ? (
                      <p className="text-gray-500">暂无评价</p>
                    ) : (
                      <div className="space-y-4">
                        {reviews.map((review) => (
                          <div key={review.id} className="p-4 bg-gray-50 rounded-xl">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                                <span className="text-orange-600 font-medium text-sm">
                                  {review.member_name?.charAt?.(0) || '用'}
                                </span>
                              </div>
                              <div className="flex-1">
                                <div className="font-medium text-gray-900">{review.member_name}</div>
                                <div className="flex items-center gap-1">
                                  {Array.from({ length: 5 }, (_, i) => (
                                    <Star
                                      key={i}
                                      className={`w-3 h-3 ${
                                        i < review.rating
                                          ? 'text-amber-500 fill-current'
                                          : 'text-gray-300'
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>
                              <div className="text-xs text-gray-400">
                                {new Date(review.created_at).toLocaleDateString()}
                              </div>
                            </div>
                            <p className="text-gray-600 text-sm">{review.content}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">预约课程</h3>
              <div className="text-center mb-6">
                <div className="text-4xl font-bold text-orange-500 mb-1">
                  ¥{coach.price_per_hour || 200}
                </div>
                <div className="text-gray-500 text-sm">每课时（约60分钟）</div>
              </div>

              <button
                onClick={handleBook}
                className="w-full py-3 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
              >
                <Calendar className="w-5 h-5" />
                立即预约
              </button>

              <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  灵活取消，开课前2小时可免费取消
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <User className="w-4 h-4" />
                  一对一专业指导
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Award className="w-4 h-4" />
                  专业认证教练
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
