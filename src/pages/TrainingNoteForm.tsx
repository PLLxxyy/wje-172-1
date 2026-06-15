import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, FileText, User, Calendar, Clock } from 'lucide-react'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'

export default function TrainingNoteForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState<any>(null)
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchBooking()
  }, [id])

  const fetchBooking = async () => {
    if (!id) return
    setLoading(true)
    try {
      const data = await api.bookings.detail(Number(id))
      setBooking(data.booking)
      if (data.trainingNote) {
        setContent(data.trainingNote.content)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!content.trim()) {
      alert('请输入训练笔记内容')
      return
    }

    setSubmitting(true)
    try {
      await api.reviews.trainingNotes.create({
        booking_id: Number(id),
        content,
      })
      alert('训练笔记保存成功！')
      navigate('/coach/bookings')
    } catch (err: any) {
      alert(err.message)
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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ChevronLeft className="w-5 h-5" />
          返回
        </button>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
            <FileText className="w-7 h-7 text-orange-500" />
            训练笔记
          </h1>
          <p className="text-gray-500">记录本次训练内容，帮助学员持续进步</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">课程信息</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-600">学员：{booking.member_name}</span>
            </div>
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
          <h3 className="font-semibold text-gray-900 mb-4">训练内容</h3>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="请记录本次训练的内容：
• 训练目标
• 完成的动作和组数
• 学员表现
• 下次训练建议
• 注意事项..."
            rows={12}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none resize-none"
          />
          <div className="flex justify-between items-center mt-4">
            <span className="text-sm text-gray-400">{content.length} 字</span>
            <div className="flex gap-3">
              <button
                onClick={() => navigate(-1)}
                className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className={cn(
                  'px-6 py-2 bg-orange-500 text-white font-medium rounded-xl transition-colors',
                  submitting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-orange-600'
                )}
              >
                {submitting ? '保存中...' : '保存笔记'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
