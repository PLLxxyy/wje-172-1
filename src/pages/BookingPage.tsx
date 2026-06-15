import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Clock, User, Calendar as CalendarIcon } from 'lucide-react'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'

export default function BookingPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [coach, setCoach] = useState<any>(null)
  const [selectedDate, setSelectedDate] = useState<string>('')
  const [selectedTime, setSelectedTime] = useState<{ start: string; end: string } | null>(null)
  const [availableSlots, setAvailableSlots] = useState<any[]>([])
  const [bookedSlots, setBookedSlots] = useState<any[]>([])
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date())

  useEffect(() => {
    fetchCoach()
  }, [id])

  useEffect(() => {
    if (selectedDate && id) {
      fetchAvailableSlots()
    }
  }, [selectedDate, id])

  const fetchCoach = async () => {
    if (!id) return
    try {
      const data = await api.coaches.detail(Number(id))
      setCoach(data.coach)
      setAvailableSlots(data.timeSlots)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchAvailableSlots = async () => {
    if (!id || !selectedDate) return
    try {
      const data = await api.coaches.getTimeSlots(Number(id), selectedDate)
      setBookedSlots(data.bookedSlots)
    } catch (err) {
      console.error(err)
    }
  }

  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const days: { date: Date; isCurrentMonth: boolean }[] = []

    const startPadding = firstDay.getDay()
    for (let i = startPadding - 1; i >= 0; i--) {
      days.push({ date: new Date(year, month, -i), isCurrentMonth: false })
    }

    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push({ date: new Date(year, month, i), isCurrentMonth: true })
    }

    const endPadding = 42 - days.length
    for (let i = 1; i <= endPadding; i++) {
      days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false })
    }

    return days
  }

  const isDateDisabled = (date: Date) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (date < today) return true

    const dayOfWeek = date.getDay()
    const hasSlot = availableSlots.some((s) => s.day_of_week === dayOfWeek)
    return !hasSlot
  }

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0]
  }

  const handleDateClick = (date: Date) => {
    if (isDateDisabled(date)) return
    setSelectedDate(formatDate(date))
    setSelectedTime(null)
  }

  const getAvailableTimeSlots = () => {
    if (!selectedDate) return []
    const date = new Date(selectedDate)
    const dayOfWeek = date.getDay()
    const daySlots = availableSlots.filter((s) => s.day_of_week === dayOfWeek)

    return daySlots.map((slot) => {
      const isBooked = bookedSlots.some(
        (b) => b.start_time === slot.start_time && b.end_time === slot.end_time
      )
      return { ...slot, isBooked }
    })
  }

  const handleSubmit = async () => {
    if (!selectedTime) {
      alert('请选择预约时间')
      return
    }

    setSubmitting(true)
    try {
      await api.bookings.create({
        coach_id: Number(id),
        date: selectedDate,
        start_time: selectedTime.start,
        end_time: selectedTime.end,
        notes,
      })
      alert('预约成功！')
      navigate('/my-courses')
    } catch (err: any) {
      alert(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const dayNames = ['日', '一', '二', '三', '四', '五', '六']
  const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']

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
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ChevronLeft className="w-5 h-5" />
            返回
          </button>
          <h1 className="text-2xl font-bold text-gray-900">预约课程</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-orange-500" />
                选择日期
              </h2>

              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <h3 className="text-lg font-medium text-gray-900">
                  {currentMonth.getFullYear()}年 {monthNames[currentMonth.getMonth()]}
                </h3>
                <button
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-2">
                {dayNames.map((day) => (
                  <div key={day} className="text-center text-sm text-gray-500 py-2">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {generateCalendarDays().map(({ date, isCurrentMonth }, index) => {
                  const dateStr = formatDate(date)
                  const isSelected = selectedDate === dateStr
                  const disabled = isDateDisabled(date) || !isCurrentMonth

                  return (
                    <button
                      key={index}
                      onClick={() => handleDateClick(date)}
                      disabled={disabled}
                      className={cn(
                        'aspect-square rounded-xl text-sm font-medium transition-colors',
                        !isCurrentMonth && 'text-gray-300',
                        isCurrentMonth && !disabled && !isSelected && 'hover:bg-orange-50 text-gray-700',
                        isSelected && 'bg-orange-500 text-white',
                        disabled && 'cursor-not-allowed opacity-50'
                      )}
                    >
                      {date.getDate()}
                    </button>
                  )
                })}
              </div>
            </div>

            {selectedDate && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-orange-500" />
                  选择时间
                </h2>

                {getAvailableTimeSlots().length === 0 ? (
                  <p className="text-gray-500">该日期暂无可约时段</p>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {getAvailableTimeSlots().map((slot) => (
                      <button
                        key={slot.id}
                        onClick={() => !slot.isBooked && setSelectedTime({ start: slot.start_time, end: slot.end_time })}
                        disabled={slot.isBooked}
                        className={cn(
                          'py-3 rounded-xl text-sm font-medium transition-colors',
                          slot.isBooked && 'bg-gray-100 text-gray-400 cursor-not-allowed',
                          !slot.isBooked && selectedTime?.start === slot.start_time && 'bg-orange-500 text-white',
                          !slot.isBooked && selectedTime?.start !== slot.start_time && 'bg-gray-50 text-gray-700 hover:bg-orange-50 hover:text-orange-600'
                        )}
                      >
                        {slot.start_time}
                        <div className="text-xs opacity-70">{slot.isBooked ? '已约' : '可约'}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">预约备注</h2>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="请填写您的健身目标、身体状况等信息，方便教练提前准备..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none resize-none"
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">预约确认</h3>

              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white font-bold">
                  {coach?.name?.charAt?.(0)}
                </div>
                <div>
                  <div className="font-medium text-gray-900">{coach?.name}</div>
                  <div className="text-sm text-orange-500">{coach?.expertise || '综合健身'}</div>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">预约日期</span>
                  <span className="text-gray-900 font-medium">{selectedDate || '请选择'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">预约时间</span>
                  <span className="text-gray-900 font-medium">
                    {selectedTime ? `${selectedTime.start} - ${selectedTime.end}` : '请选择'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">课程时长</span>
                  <span className="text-gray-900 font-medium">约60分钟</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">课程费用</span>
                  <span className="text-2xl font-bold text-orange-500">¥{coach?.price_per_hour || 200}</span>
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={!selectedDate || !selectedTime || submitting}
                className={cn(
                  'w-full py-3 bg-orange-500 text-white font-semibold rounded-xl transition-colors',
                  (!selectedDate || !selectedTime || submitting) && 'opacity-50 cursor-not-allowed',
                  (selectedDate && selectedTime && !submitting) && 'hover:bg-orange-600'
                )}
              >
                {submitting ? '提交中...' : '确认预约'}
              </button>

              <p className="text-xs text-gray-400 text-center mt-3">
                提交预约后，教练确认即生效
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
