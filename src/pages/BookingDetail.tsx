import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ChevronLeft, Calendar, Clock, User, Star, FileText,
  CheckCircle, XCircle, MessageSquare
} from 'lucide-react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'

export default function BookingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [booking, setBooking] = useState<any>(null)
  const [review, setReview] = useState<any>(null)
  const [trainingNote, setTrainingNote] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBooking()
  }, [id])

  const fetchBooking = async () => {
    if (!id) return
    setLoading(true)
    try {
      const data = await api.bookings.detail(Number(id))
      setBooking(data.booking)
      setReview(data.review)
      setTrainingNote(data.trainingNote)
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

  const handleCancel = async () => {
    if (!confirm('确定要取消预约吗？')) return
    try {
      await api.bookings.updateStatus(Number(id), 'cancelled')
      fetchBooking()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleConfirm = async () => {
    try {
      await api.bookings.updateStatus(Number(id), 'confirmed')
      fetchBooking()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleSignIn = async () => {
    try {
      await api.bookings.signIn(Number(id))
      alert('签到成功！')
      fetchBooking()
    } catch (err: any) {
      alert(err.message)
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

  const isMember = user?.role === 'member'
  const isCoach = user?.role === 'coach'
  const isAdmin = user?.role === 'admin'
  const otherParty = isMember
    ? { name: booking.coach_name, id: booking.coach_id, isCoach: true }
    : { name: booking.member_name, id: booking.member_id, isCoach: false }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ChevronLeft className="w-5 h-5" />
          返回
        </button>

        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white text-xl font-bold">
                {otherParty.name?.charAt?.(0)}
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{otherParty.name}</h1>
                <p className="text-gray-500 text-sm">
                  {otherParty.isCoach ? '私教课程' : '学员预约'}
                </p>
              </div>
            </div>
            <span className={cn('px-4 py-1.5 rounded-full text-sm font-medium', getStatusColor(booking.status))}>
              {getStatusText(booking.status)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <div className="text-xs text-gray-500">预约日期</div>
                <div className="font-medium text-gray-900">{booking.date}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <div className="text-xs text-gray-500">课程时间</div>
                <div className="font-medium text-gray-900">
                  {booking.start_time} - {booking.end_time}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-gray-500">课程费用</span>
            <span className="text-2xl font-bold text-orange-500">
              ¥{booking.price_per_hour || '待确认'}
            </span>
          </div>
        </div>

        {booking.notes && (
          <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-orange-500" />
              预约备注
            </h3>
            <p className="text-gray-600 bg-gray-50 rounded-xl p-4">{booking.notes}</p>
          </div>
        )}

        {booking.status === 'completed' && (
          <div className="space-y-6">
            {review && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-500" />
                  课程评价
                </h3>
                <div className="flex items-center gap-1 mb-2">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < review.rating
                          ? 'text-amber-500 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-gray-600">{review.content}</p>
                <p className="text-xs text-gray-400 mt-2">
                  {new Date(review.created_at).toLocaleString()}
                </p>
              </div>
            )}

            {trainingNote && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-500" />
                  训练笔记
                </h3>
                <p className="text-gray-600 whitespace-pre-wrap">{trainingNote.content}</p>
                <p className="text-xs text-gray-400 mt-2">
                  {new Date(trainingNote.created_at).toLocaleString()}
                </p>
              </div>
            )}

            {isMember && !review && (
              <div className="bg-white rounded-2xl p-6 shadow-sm text-center">
                <Star className="w-12 h-12 text-amber-400 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">评价本次课程</h3>
                <p className="text-gray-500 text-sm mb-4">您的评价对其他学员很重要</p>
                <button
                  onClick={() => navigate(`/reviews/create?bookingId=${booking.id}`)}
                  className="px-6 py-2 bg-orange-500 text-white font-medium rounded-xl hover:bg-orange-600 transition-colors"
                >
                  去评价
                </button>
              </div>
            )}

            {isCoach && !trainingNote && (
              <div className="bg-white rounded-2xl p-6 shadow-sm text-center">
                <FileText className="w-12 h-12 text-blue-400 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">写训练笔记</h3>
                <p className="text-gray-500 text-sm mb-4">记录训练内容，帮助学员进步</p>
                <button
                  onClick={() => navigate(`/training-notes/${booking.id}`)}
                  className="px-6 py-2 bg-blue-500 text-white font-medium rounded-xl hover:bg-blue-600 transition-colors"
                >
                  写笔记
                </button>
              </div>
            )}
          </div>
        )}

        <div className="bg-white rounded-2xl p-6 shadow-sm mt-6">
          <h3 className="font-semibold text-gray-900 mb-3">签到状态</h3>
          <div className="flex gap-4">
            <div className={cn(
              'flex-1 p-4 rounded-xl text-center',
              booking.member_signed_in ? 'bg-green-50' : 'bg-gray-50'
            )}>
              <User className={cn(
                'w-6 h-6 mx-auto mb-2',
                booking.member_signed_in ? 'text-green-500' : 'text-gray-400'
              )} />
              <div className="text-sm font-medium">
                {isMember ? '我' : '学员'}
              </div>
              <div className={cn(
                'text-xs mt-1',
                booking.member_signed_in ? 'text-green-600' : 'text-gray-400'
              )}>
                {booking.member_signed_in ? '已签到' : '未签到'}
              </div>
            </div>
            <div className={cn(
              'flex-1 p-4 rounded-xl text-center',
              booking.coach_signed_in ? 'bg-green-50' : 'bg-gray-50'
            )}>
              <User className={cn(
                'w-6 h-6 mx-auto mb-2',
                booking.coach_signed_in ? 'text-green-500' : 'text-gray-400'
              )} />
              <div className="text-sm font-medium">
                {isCoach ? '我' : '教练'}
              </div>
              <div className={cn(
                'text-xs mt-1',
                booking.coach_signed_in ? 'text-green-600' : 'text-gray-400'
              )}>
                {booking.coach_signed_in ? '已签到' : '未签到'}
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          {booking.status === 'pending' && isMember && (
            <button
              onClick={handleCancel}
              className="flex-1 py-3 border border-gray-200 text-gray-600 font-medium rounded-xl hover:bg-gray-50 transition-colors"
            >
              取消预约
            </button>
          )}

          {booking.status === 'pending' && isCoach && (
            <>
              <button
                onClick={handleCancel}
                className="flex-1 py-3 border border-gray-200 text-gray-600 font-medium rounded-xl hover:bg-gray-50 transition-colors"
              >
                拒绝
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 py-3 bg-green-500 text-white font-medium rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                确认预约
              </button>
            </>
          )}

          {booking.status === 'confirmed' && (
            <button
              onClick={handleSignIn}
              className="flex-1 py-3 bg-orange-500 text-white font-medium rounded-xl hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-5 h-5" />
              签到
            </button>
          )}

          {otherParty.isCoach && (
            <Link
              to={`/coaches/${otherParty.id}`}
              className="flex-1 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors text-center"
            >
              查看{isMember ? '教练' : '学员'}主页
            </Link>
          )}
        </div>

        <div className="text-center text-sm text-gray-400 mt-6">
          预约编号：{booking.id} | 创建时间：{new Date(booking.created_at).toLocaleString()}
        </div>
      </div>
    </div>
  )
}
