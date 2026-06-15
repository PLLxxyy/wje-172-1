import { useEffect, useState } from 'react'
import { Calendar, Clock, Star, ChevronRight, X, FileText } from 'lucide-react'
import { api } from '@/lib/api'

export default function CoachMembers() {
  const [members, setMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMember, setSelectedMember] = useState<any>(null)
  const [trainingHistory, setTrainingHistory] = useState<any[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [showHistoryModal, setShowHistoryModal] = useState(false)

  useEffect(() => {
    fetchMembers()
  }, [])

  const fetchMembers = async () => {
    setLoading(true)
    try {
      const data = await api.reviews.members.list()
      setMembers(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchTrainingHistory = async (memberId: number) => {
    setHistoryLoading(true)
    try {
      const data = await api.reviews.members.trainingHistory(memberId, { pageSize: 20 })
      setTrainingHistory(data.list)
    } catch (err) {
      console.error(err)
    } finally {
      setHistoryLoading(false)
    }
  }

  const handleViewHistory = async (member: any) => {
    setSelectedMember(member)
    setShowHistoryModal(true)
    await fetchTrainingHistory(member.id)
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-'
    return dateStr
  }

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
          <h1 className="text-2xl font-bold text-gray-900 mb-2">学员列表</h1>
          <p className="text-gray-500">查看您的所有学员和训练记录</p>
        </div>

        {members.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
            <div className="text-6xl mb-4">👥</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">暂无学员</h3>
            <p className="text-gray-500">还没有学员完成您的课程</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {members.map((member) => (
              <div
                key={member.id}
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all cursor-pointer group"
                onClick={() => handleViewHistory(member)}
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white text-xl font-bold">
                    {member.name?.charAt?.(0) || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{member.name}</h3>
                    <p className="text-sm text-gray-500">
                      {member.gender ? (member.gender === 'male' ? '男' : '女') : ''}
                      {member.age ? ` · ${member.age}岁` : ''}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50">
                  <div>
                    <div className="text-2xl font-bold text-orange-500">{member.total_classes || 0}</div>
                    <div className="text-xs text-gray-500">累计上课</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-700 truncate">
                      {formatDate(member.last_class_date)}
                    </div>
                    <div className="text-xs text-gray-500">上次上课</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {showHistoryModal && selectedMember && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white text-lg font-bold">
                    {selectedMember.name?.charAt?.(0) || '?'}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{selectedMember.name}</h3>
                    <p className="text-sm text-gray-500">
                      累计上课 {selectedMember.total_classes || 0} 次
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowHistoryModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <h4 className="font-semibold text-gray-900 mb-4">训练历史</h4>

                {historyLoading ? (
                  <div className="text-center py-12 text-gray-500">加载中...</div>
                ) : trainingHistory.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-4xl mb-3">📋</div>
                    <p className="text-gray-500">暂无训练记录</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {trainingHistory.map((record) => (
                      <div
                        key={record.id}
                        className="bg-gray-50 rounded-xl p-4"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <Calendar className="w-4 h-4 text-orange-500" />
                            <span className="font-medium text-gray-900">{record.date}</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-gray-500">
                            <Clock className="w-4 h-4" />
                            <span>
                              {record.start_time} - {record.end_time}
                            </span>
                          </div>
                        </div>

                        {record.training_note && (
                          <div className="mb-3 p-3 bg-white rounded-lg">
                            <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                              <FileText className="w-3 h-3" />
                              <span>训练笔记</span>
                            </div>
                            <p className="text-sm text-gray-700">{record.training_note}</p>
                          </div>
                        )}

                        {record.rating && (
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1 text-amber-500">
                              <Star className="w-4 h-4 fill-current" />
                              <span className="text-sm font-medium">{record.rating}</span>
                            </div>
                            {record.review_content && (
                              <span className="text-sm text-gray-500 truncate">
                                {record.review_content}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
