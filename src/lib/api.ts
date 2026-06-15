const API_BASE = '/api'

interface RequestOptions extends RequestInit {
  requireAuth?: boolean
}

export async function request<T = any>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { requireAuth = false, headers, ...rest } = options

  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  }

  if (requireAuth) {
    const token = localStorage.getItem('token')
    if (token) {
      finalHeaders['Authorization'] = `Bearer ${token}`
    }
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...rest,
    headers: finalHeaders,
  })

  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(data.error || '请求失败')
  }

  return data.data as T
}

export const api = {
  auth: {
    register: (data: any) => request<any>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data: any) => request<any>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    getMe: () => request<any>('/auth/me', { requireAuth: true }),
    updateProfile: (data: any) => request<any>('/auth/profile', { method: 'PUT', requireAuth: true, body: JSON.stringify(data) }),
  },
  coaches: {
    list: (params?: any) => {
      const query = new URLSearchParams(params).toString()
      return request<any>(`/coaches?${query}`)
    },
    detail: (id: number) => request<any>(`/coaches/${id}`),
    getTimeSlots: (id: number, date?: string) => {
      const query = date ? `?date=${date}` : ''
      return request<any>(`/coaches/${id}/time-slots${query}`)
    },
    adminList: (params?: any) => {
      const query = new URLSearchParams(params).toString()
      return request<any>(`/coaches/admin/list?${query}`, { requireAuth: true })
    },
    updateStatus: (id: number, status: string) =>
      request<any>(`/coaches/status/${id}`, { method: 'PUT', requireAuth: true, body: JSON.stringify({ status }) }),
  },
  timeSlots: {
    list: () => request<any>('/time-slots', { requireAuth: true }),
    create: (data: any) => request<any>('/time-slots', { method: 'POST', requireAuth: true, body: JSON.stringify(data) }),
    update: (id: number, data: any) => request<any>(`/time-slots/${id}`, { method: 'PUT', requireAuth: true, body: JSON.stringify(data) }),
    delete: (id: number) => request<any>(`/time-slots/${id}`, { method: 'DELETE', requireAuth: true }),
    batch: (slots: any[]) => request<any>('/time-slots/batch', { method: 'POST', requireAuth: true, body: JSON.stringify({ slots }) }),
  },
  bookings: {
    create: (data: any) => request<any>('/bookings', { method: 'POST', requireAuth: true, body: JSON.stringify(data) }),
    my: (params?: any) => {
      const query = new URLSearchParams(params).toString()
      return request<any>(`/bookings/my?${query}`, { requireAuth: true })
    },
    detail: (id: number) => request<any>(`/bookings/${id}`, { requireAuth: true }),
    updateStatus: (id: number, status: string) =>
      request<any>(`/bookings/${id}/status`, { method: 'PUT', requireAuth: true, body: JSON.stringify({ status }) }),
    signIn: (id: number) => request<any>(`/bookings/${id}/sign-in`, { method: 'POST', requireAuth: true }),
    adminList: (params?: any) => {
      const query = new URLSearchParams(params).toString()
      return request<any>(`/bookings/admin/all?${query}`, { requireAuth: true })
    },
  },
  reviews: {
    create: (data: any) => request<any>('/reviews', { method: 'POST', requireAuth: true, body: JSON.stringify(data) }),
    coachReviews: (coachId: number, params?: any) => {
      const query = new URLSearchParams(params).toString()
      return request<any>(`/coaches/${coachId}/reviews?${query}`)
    },
    trainingNotes: {
      create: (data: any) => request<any>('/training-notes', { method: 'POST', requireAuth: true, body: JSON.stringify(data) }),
      get: (bookingId: number) => request<any>(`/training-notes/${bookingId}`, { requireAuth: true }),
    },
    members: {
      list: () => request<any>('/coach/members', { requireAuth: true }),
      trainingHistory: (memberId: number, params?: any) => {
        const query = new URLSearchParams(params).toString()
        return request<any>(`/members/${memberId}/training-history?${query}`, { requireAuth: true })
      },
    },
  },
  admin: {
    overview: () => request<any>('/admin/overview', { requireAuth: true }),
    coachRanking: (params?: any) => {
      const query = new URLSearchParams(params).toString()
      return request<any>(`/admin/coach-ranking?${query}`, { requireAuth: true })
    },
    monthlyRevenue: (params?: any) => {
      const query = new URLSearchParams(params).toString()
      return request<any>(`/admin/monthly-revenue?${query}`, { requireAuth: true })
    },
    bookingStats: (params?: any) => {
      const query = new URLSearchParams(params).toString()
      return request<any>(`/admin/booking-stats?${query}`, { requireAuth: true })
    },
  },
}
