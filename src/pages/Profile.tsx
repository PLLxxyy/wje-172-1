import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  User,
  Mail,
  Phone,
  Calendar,
  Award,
  DollarSign,
  FileText,
  Edit3,
  Save,
  X,
  Star,
  Briefcase,
} from 'lucide-react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'

export default function Profile() {
  const navigate = useNavigate()
  const { user, fetchUser, setUser } = useAuthStore()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    avatar: '',
    gender: '',
    age: '',
    expertise: '',
    experience_years: '',
    price_per_hour: '',
    bio: '',
    introduction: '',
  })

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        avatar: user.avatar || '',
        gender: user.gender || '',
        age: user.age?.toString() || '',
        expertise: user.expertise || '',
        experience_years: user.experience_years?.toString() || '',
        price_per_hour: user.price_per_hour?.toString() || '',
        bio: user.bio || '',
        introduction: user.introduction || '',
      })
    }
  }, [user])

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(''), 3000)
      return () => clearTimeout(timer)
    }
  }, [successMessage])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSave = async () => {
    if (!formData.name.trim()) {
      alert('请输入姓名')
      return
    }

    setSaving(true)
    try {
      const data: any = {
        name: formData.name.trim(),
        avatar: formData.avatar.trim() || undefined,
        gender: formData.gender || undefined,
        age: formData.age ? Number(formData.age) : undefined,
      }

      if (user?.role === 'coach') {
        data.expertise = formData.expertise.trim() || undefined
        data.experience_years = formData.experience_years
          ? Number(formData.experience_years)
          : undefined
        data.price_per_hour = formData.price_per_hour
          ? Number(formData.price_per_hour)
          : undefined
        data.bio = formData.bio.trim() || undefined
        data.introduction = formData.introduction.trim() || undefined
      }

      const updatedUser = await api.auth.updateProfile(data)
      setUser(updatedUser)
      setEditing(false)
      setSuccessMessage('个人信息更新成功！')
    } catch (err: any) {
      alert(err.message || '更新失败')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    if (user) {
      setFormData({
        name: user.name || '',
        avatar: user.avatar || '',
        gender: user.gender || '',
        age: user.age?.toString() || '',
        expertise: user.expertise || '',
        experience_years: user.experience_years?.toString() || '',
        price_per_hour: user.price_per_hour?.toString() || '',
        bio: user.bio || '',
        introduction: user.introduction || '',
      })
    }
    setEditing(false)
  }

  const renderAvatar = () => {
    const avatar = editing ? formData.avatar : user?.avatar
    const name = editing ? formData.name : user?.name

    if (avatar) {
      return (
        <img
          src={avatar}
          alt="头像"
          className="w-24 h-24 rounded-2xl object-cover"
        />
      )
    }

    return (
      <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white text-3xl font-bold">
        {name?.charAt?.(0) || '?'}
      </div>
    )
  }

  const getRoleText = () => {
    const map: Record<string, string> = {
      member: '会员',
      coach: '教练',
      admin: '管理员',
    }
    return map[user?.role || ''] || user?.role
  }

  const getRoleColor = () => {
    const map: Record<string, string> = {
      member: 'bg-blue-100 text-blue-700',
      coach: 'bg-orange-100 text-orange-700',
      admin: 'bg-purple-100 text-purple-700',
    }
    return map[user?.role || ''] || 'bg-gray-100 text-gray-700'
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">请先登录</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">个人中心</h1>
            <p className="text-gray-500">查看和管理您的个人信息</p>
          </div>
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white font-medium rounded-xl hover:bg-orange-600 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              编辑资料
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={handleCancel}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 font-medium rounded-xl hover:bg-gray-100 transition-colors"
              >
                <X className="w-4 h-4" />
                取消
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 font-medium rounded-xl transition-colors',
                  saving
                    ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                    : 'bg-orange-500 text-white hover:bg-orange-600'
                )}
              >
                <Save className="w-4 h-4" />
                {saving ? '保存中...' : '保存'}
              </button>
            </div>
          )}
        </div>

        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl flex items-center gap-2">
            <Save className="w-5 h-5" />
            {successMessage}
          </div>
        )}

        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <div className="flex items-center gap-6">
            {renderAvatar()}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-xl font-bold text-gray-900">
                  {editing ? formData.name : user.name}
                </h2>
                <span
                  className={cn(
                    'px-2 py-0.5 text-xs font-medium rounded-full',
                    getRoleColor()
                  )}
                >
                  {getRoleText()}
                </span>
              </div>
              {user.role === 'coach' && (
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <div className="flex items-center gap-1 text-amber-500">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="font-semibold">
                      {user.rating?.toFixed?.(1) || '5.0'}
                    </span>
                  </div>
                  <span className="text-gray-300">|</span>
                  <span>{user.review_count || 0}条评价</span>
                  <span className="text-gray-300">|</span>
                  <span>从业{user.experience_years || 0}年</span>
                </div>
              )}
              <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                {user.email && (
                  <div className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    {user.email}
                  </div>
                )}
                {user.phone && (
                  <div className="flex items-center gap-1">
                    <Phone className="w-4 h-4" />
                    {user.phone}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">基本信息</h3>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4 text-gray-400" />
                  姓名
                </label>
                {editing ? (
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="请输入姓名"
                  />
                ) : (
                  <div className="px-4 py-2 bg-gray-50 rounded-xl text-gray-700">
                    {user.name || '-'}
                  </div>
                )}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  年龄
                </label>
                {editing ? (
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => handleInputChange('age', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="请输入年龄"
                    min="1"
                    max="120"
                  />
                ) : (
                  <div className="px-4 py-2 bg-gray-50 rounded-xl text-gray-700">
                    {user.age ? `${user.age} 岁` : '-'}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4 text-gray-400" />
                  性别
                </label>
                {editing ? (
                  <div className="flex gap-3">
                    {['男', '女', '保密'].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => handleInputChange('gender', g)}
                        className={cn(
                          'px-4 py-2 rounded-xl font-medium transition-colors',
                          formData.gender === g
                            ? 'bg-orange-500 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        )}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="px-4 py-2 bg-gray-50 rounded-xl text-gray-700">
                    {user.gender || '-'}
                  </div>
                )}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4 text-gray-400" />
                  头像URL
                </label>
                {editing ? (
                  <input
                    type="text"
                    value={formData.avatar}
                    onChange={(e) => handleInputChange('avatar', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="请输入头像图片URL（可选）"
                  />
                ) : (
                  <div className="px-4 py-2 bg-gray-50 rounded-xl text-gray-700 truncate">
                    {user.avatar || '-'}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {user.role === 'coach' && (
          <div className="bg-white rounded-2xl shadow-sm mt-6">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">教练信息</h3>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <Award className="w-4 h-4 text-gray-400" />
                    擅长领域
                  </label>
                  {editing ? (
                    <input
                      type="text"
                      value={formData.expertise}
                      onChange={(e) =>
                        handleInputChange('expertise', e.target.value)
                      }
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="如：综合健身、瑜伽、力量训练"
                    />
                  ) : (
                    <div className="px-4 py-2 bg-gray-50 rounded-xl text-gray-700">
                      {user.expertise || '-'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <Briefcase className="w-4 h-4 text-gray-400" />
                    从业年限
                  </label>
                  {editing ? (
                    <input
                      type="number"
                      value={formData.experience_years}
                      onChange={(e) =>
                        handleInputChange('experience_years', e.target.value)
                      }
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="请输入从业年限"
                      min="0"
                    />
                  ) : (
                    <div className="px-4 py-2 bg-gray-50 rounded-xl text-gray-700">
                      {user.experience_years ? `${user.experience_years} 年` : '-'}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <DollarSign className="w-4 h-4 text-gray-400" />
                  课时价格（元/课时）
                </label>
                {editing ? (
                  <input
                    type="number"
                    value={formData.price_per_hour}
                    onChange={(e) =>
                      handleInputChange('price_per_hour', e.target.value)
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="请输入每课时价格"
                    min="0"
                  />
                ) : (
                  <div className="px-4 py-2 bg-gray-50 rounded-xl text-gray-700">
                    ¥{user.price_per_hour || '0'} / 课时
                  </div>
                )}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <FileText className="w-4 h-4 text-gray-400" />
                  个人简介
                </label>
                {editing ? (
                  <textarea
                    value={formData.bio}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                    className="w-full h-24 px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="简短介绍自己，一句话让学员了解你"
                  />
                ) : (
                  <div className="px-4 py-3 bg-gray-50 rounded-xl text-gray-700">
                    {user.bio || '-'}
                  </div>
                )}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <FileText className="w-4 h-4 text-gray-400" />
                  详细介绍
                </label>
                {editing ? (
                  <textarea
                    value={formData.introduction}
                    onChange={(e) =>
                      handleInputChange('introduction', e.target.value)
                    }
                    className="w-full h-40 px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="详细介绍您的专业背景、教学经验、擅长课程等"
                  />
                ) : (
                  <div className="px-4 py-3 bg-gray-50 rounded-xl text-gray-700 whitespace-pre-wrap">
                    {user.introduction || '-'}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm mt-6">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">账号信息</h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-gray-50">
              <span className="text-gray-500">用户ID</span>
              <span className="text-gray-700 font-medium">{user.id}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-gray-50">
              <span className="text-gray-500">角色</span>
              <span
                className={cn(
                  'px-2 py-0.5 text-xs font-medium rounded-full',
                  getRoleColor()
                )}
              >
                {getRoleText()}
              </span>
            </div>
            {user.email && (
              <div className="flex items-center justify-between py-3 border-b border-gray-50">
                <span className="text-gray-500">邮箱</span>
                <span className="text-gray-700">{user.email}</span>
              </div>
            )}
            {user.phone && (
              <div className="flex items-center justify-between py-3">
                <span className="text-gray-500">手机号</span>
                <span className="text-gray-700">{user.phone}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
