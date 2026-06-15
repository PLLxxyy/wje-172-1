import { NavLink, useNavigate } from 'react-router-dom'
import { Dumbbell, User, Calendar, Clock, LogOut, LayoutDashboard, Users, ClipboardList } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const memberLinks = [
    { to: '/coaches', label: '教练列表', icon: Users },
    { to: '/my-courses', label: '我的课程', icon: Calendar },
    { to: '/profile', label: '个人中心', icon: User },
  ]

  const coachLinks = [
    { to: '/coach/bookings', label: '预约管理', icon: Calendar },
    { to: '/coach/time-slots', label: '时段设置', icon: Clock },
    { to: '/coach/members', label: '我的学员', icon: Users },
    { to: '/profile', label: '个人中心', icon: User },
  ]

  const adminLinks = [
    { to: '/admin/dashboard', label: '数据概览', icon: LayoutDashboard },
    { to: '/admin/coaches', label: '教练管理', icon: Users },
    { to: '/admin/bookings', label: '预约管理', icon: ClipboardList },
    { to: '/profile', label: '个人中心', icon: User },
  ]

  const getLinks = () => {
    if (!user) return []
    if (user.role === 'admin') return adminLinks
    if (user.role === 'coach') return coachLinks
    return memberLinks
  }

  const links = getLinks()

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <NavLink to="/" className="flex items-center gap-2">
            <Dumbbell className="w-8 h-8 text-orange-500" />
            <span className="text-xl font-bold text-gray-900">FitPro</span>
          </NavLink>

          {user && (
            <div className="hidden md:flex items-center gap-1">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-orange-50 text-orange-600'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    )
                  }
                >
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </NavLink>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                    <span className="text-orange-600 font-medium text-sm">
                      {user.name?.charAt(0)}
                    </span>
                  </div>
                  <span className="text-sm text-gray-700 hidden sm:block">{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-500 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:block">退出</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <NavLink
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                >
                  登录
                </NavLink>
                <NavLink
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-orange-500 rounded-lg hover:bg-orange-600 transition-colors"
                >
                  注册
                </NavLink>
              </div>
            )}
          </div>
        </div>
      </div>

      {user && (
        <div className="md:hidden border-t border-gray-100">
          <div className="container mx-auto px-2 py-2 flex overflow-x-auto gap-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap',
                    isActive
                      ? 'bg-orange-50 text-orange-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  )
                }
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </nav>
  )
}
