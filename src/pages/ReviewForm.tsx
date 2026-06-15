import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { Star, ChevronLeft, Calendar, Clock, Send } from 'lucide-react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'

export default function ReviewForm() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const bookingId = searchParams.get('bookingId')

  const [booking, setBooking] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [content, setContent] = useState('')

  useEffect(() => {
    if (!bookingId) {
      navigate('/my-courses')
      return
    }
    fetchBooking()
  }, [bookingId])

  const fetchBooking = async () => {
    if (!bookingId) return
    try {
      const data = await api.bookings.detail(Number(bookingId))
      setBooking(data)
    } catch (err: any) {
      alert(err.message || '获取预约信息失败')
      navigate('/my-courses')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!rating) {
      alert('请选择评分')
      return
    }
    if (!content.trim()) {
      alert('请填写评价内容')
      return
    }

    setSubmitting(true)
    try {
      await api.reviews.create({
        booking_id: Number(bookingId),
        rating,
        content: content.trim(),
      })
      alert('评价提交成功！')
      navigate('/my-courses')
    } catch (err: any) {
      alert(err.message || '评价提交失败')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">预约不存在</div>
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

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">课程评价</h1>

        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">课程信息</h2>
          <div className="flex items-center gap-4">
            <Link to={`/coaches/${booking.coach_id}`} className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white font-bold text-xl">
                {booking.coach_name?.charAt?.(0) || '?'}
              </div>
              <div>
                <div className="font-medium text-gray-900">{booking.coach_name}</div>
                <div className="text-sm text-gray-500">教练</div>
              </div>
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-100">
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
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">评价内容</h2>

          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              课程评分
            </label>
            <div className="flex items-center gap-2">
              {Array.from({ length: 5 }, (_, i) => {
                const starValue = i + 1
                const isActive = starValue <= (hoverRating || rating)
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setRating(starValue)}
                    onMouseEnter={() => setHoverRating(starValue)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      className={cn(
                        'w-10 h-10 transition-colors',
                        isActive
                          ? 'text-amber-400 fill-current'
                          : 'text-gray-300'
                      )}
                    />
                  </button>
                )
              })}
              <span className="ml-3 text-lg font-semibold text-gray-900">
                {rating} 分
              </span>
            </div>
            <div className="mt-2 text-sm text-gray-500">
              {rating === 1 && '非常不满意'}
              {rating === 2 && '不太满意'}
              {rating === 3 && '一般'}
              {rating === 4 && '比较满意'}
              {rating === 5 && '非常满意'}
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              评价内容
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="分享您的课程体验，帮助其他学员了解教练..."
              className="w-full h-40 px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-700 placeholder-gray-400"
            />
            <div className="mt-2 text-right text-sm text-gray-400">
              {content.length} / 500
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className={cn(
              'w-full py-3 font-semibold rounded-xl transition-colors flex items-center justify-center gap-2',
              submitting
                ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                : 'bg-orange-500 text-white hover:bg-orange-600'
            )}
          >
            <Send className="w-5 h-5" />
            {submitting ? '提交中...' : '提交评价'}
          </button>
        </div>
      </div>
    </div>
  )
}
