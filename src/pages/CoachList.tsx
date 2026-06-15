import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Star, Search, Filter } from 'lucide-react'
import { api } from '@/lib/api'

export default function CoachList() {
  const [coaches, setCoaches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    expertise: '',
    minPrice: '',
    maxPrice: '',
    minRating: '',
  })
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 12,
    total: 0,
  })

  const expertiseOptions = ['增肌', '减脂', '瑜伽', '搏击', '普拉提', '康复训练']

  useEffect(() => {
    fetchCoaches()
  }, [pagination.page])

  const fetchCoaches = async () => {
    setLoading(true)
    try {
      const params: any = {
        page: pagination.page,
        pageSize: pagination.pageSize,
      }
      if (filters.expertise) params.expertise = filters.expertise
      if (filters.minPrice) params.minPrice = filters.minPrice
      if (filters.maxPrice) params.maxPrice = filters.maxPrice
      if (filters.minRating) params.minRating = filters.minRating

      const data = await api.coaches.list(params)
      setCoaches(data.list)
      setPagination((prev) => ({ ...prev, total: data.total }))
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    setPagination((prev) => ({ ...prev, page: 1 }))
    fetchCoaches()
  }

  const totalPages = Math.ceil(pagination.total / pagination.pageSize)

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">教练列表</h1>
          <p className="text-gray-500">找到最适合你的私教教练</p>
        </div>

        <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <Filter className="w-5 h-5 text-gray-400" />
            <span className="font-medium text-gray-700">筛选条件</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm text-gray-500 mb-1">擅长领域</label>
              <select
                value={filters.expertise}
                onChange={(e) => setFilters((prev) => ({ ...prev, expertise: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
              >
                <option value="">全部</option>
                {expertiseOptions.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-500 mb-1">最低价格</label>
              <input
                type="number"
                value={filters.minPrice}
                onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))}
                placeholder="元/小时"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-500 mb-1">最高价格</label>
              <input
                type="number"
                value={filters.maxPrice}
                onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
                placeholder="元/小时"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={handleSearch}
                className="w-full py-2 bg-orange-500 text-white font-medium rounded-lg hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4" />
                搜索
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-500">加载中...</div>
        ) : coaches.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <div className="text-6xl mb-4">🏋️</div>
            <p>暂无符合条件的教练</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {coaches.map((coach) => (
                <Link
                  key={coach.id}
                  to={`/coaches/${coach.id}`}
                  className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all hover:-translate-y-1"
                >
                  <div className="flex flex-col items-center text-center mb-4">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white text-2xl font-bold mb-3">
                      {coach.name?.charAt(0)}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">{coach.name}</h3>
                    <p className="text-sm text-orange-500 mt-1">{coach.expertise || '综合健身'}</p>
                  </div>

                  <div className="flex items-center justify-center gap-3 mb-4 text-sm">
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="font-medium">{coach.rating?.toFixed?.(1) || '5.0'}</span>
                    </div>
                    <span className="text-gray-300">|</span>
                    <span className="text-gray-500">{coach.review_count || 0}评价</span>
                  </div>

                  <div className="text-center text-gray-500 text-sm mb-4">
                    从业 {coach.experience_years || 0} 年
                  </div>

                  <div className="text-center pt-4 border-t border-gray-100">
                    <span className="text-2xl font-bold text-orange-500">
                      ¥{coach.price_per_hour || 200}
                    </span>
                    <span className="text-sm text-gray-500">/课时</span>
                  </div>
                </Link>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => setPagination((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                  disabled={pagination.page === 1}
                  className="px-4 py-2 border border-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  上一页
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setPagination((prev) => ({ ...prev, page }))}
                    className={`w-10 h-10 rounded-lg font-medium ${
                      page === pagination.page
                        ? 'bg-orange-500 text-white'
                        : 'border border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setPagination((prev) => ({ ...prev, page: Math.min(totalPages, prev.page + 1) }))}
                  disabled={pagination.page === totalPages}
                  className="px-4 py-2 border border-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  下一页
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
