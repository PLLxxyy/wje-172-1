import { Router, type Request, type Response } from 'express'
import { db } from '../db.js'
import { authMiddleware, requireRole, successResponse, errorResponse } from '../utils.js'

const router = Router()

router.get('/overview', authMiddleware, requireRole('admin'), (req: Request, res: Response): void => {
  try {
    const totalCoaches = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'coach' AND coach_status = 'approved'").get() as any
    const totalMembers = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'member'").get() as any
    const totalBookings = db.prepare("SELECT COUNT(*) as count FROM bookings").get() as any
    const completedBookings = db.prepare("SELECT COUNT(*) as count FROM bookings WHERE status = 'completed'").get() as any
    const pendingCoaches = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'coach' AND coach_status = 'pending'").get() as any

    const today = new Date().toISOString().split('T')[0]
    const todayBookings = db.prepare('SELECT COUNT(*) as count FROM bookings WHERE date = ?').get(today) as any

    const totalRevenue = db.prepare(`
      SELECT COALESCE(SUM(c.price_per_hour), 0) as revenue
      FROM bookings b
      JOIN users c ON b.coach_id = c.id
      WHERE b.status = 'completed'
    `).get() as any

    const monthStart = new Date()
    monthStart.setDate(1)
    const monthStartStr = monthStart.toISOString().split('T')[0]

    const monthlyRevenue = db.prepare(`
      SELECT COALESCE(SUM(c.price_per_hour), 0) as revenue
      FROM bookings b
      JOIN users c ON b.coach_id = c.id
      WHERE b.status = 'completed' AND b.date >= ?
    `).get(monthStartStr) as any

    res.json(successResponse({
      totalCoaches: totalCoaches.count,
      totalMembers: totalMembers.count,
      totalBookings: totalBookings.count,
      completedBookings: completedBookings.count,
      pendingCoaches: pendingCoaches.count,
      todayBookings: todayBookings.count,
      totalRevenue: totalRevenue.revenue,
      monthlyRevenue: monthlyRevenue.revenue
    }))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取统计数据失败'))
  }
})

router.get('/coach-ranking', authMiddleware, requireRole('admin'), (req: Request, res: Response): void => {
  try {
    const { type = 'bookings', limit = 10 } = req.query

    let coaches: any[]

    if (type === 'rating') {
      coaches = db.prepare(`
        SELECT id, name, avatar, expertise, rating, review_count,
               (SELECT COUNT(*) FROM bookings b WHERE b.coach_id = u.id AND b.status = 'completed') as completed_count
        FROM users u
        WHERE role = 'coach' AND coach_status = 'approved'
        ORDER BY rating DESC, review_count DESC
        LIMIT ?
      `).all(Number(limit))
    } else {
      coaches = db.prepare(`
        SELECT u.id, u.name, u.avatar, u.expertise, u.rating, u.review_count,
               COUNT(b.id) as completed_count
        FROM users u
        LEFT JOIN bookings b ON u.id = b.coach_id AND b.status = 'completed'
        WHERE u.role = 'coach' AND u.coach_status = 'approved'
        GROUP BY u.id
        ORDER BY completed_count DESC, rating DESC
        LIMIT ?
      `).all(Number(limit))
    }

    res.json(successResponse(coaches))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取排行榜失败'))
  }
})

router.get('/monthly-revenue', authMiddleware, requireRole('admin'), (req: Request, res: Response): void => {
  try {
    const { months = 6 } = req.query

    const revenueData: any[] = []
    const now = new Date()

    for (let i = Number(months) - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthStart = date.toISOString().split('T')[0]

      const nextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 1)
      const monthEnd = nextMonth.toISOString().split('T')[0]

      const monthData = db.prepare(`
        SELECT COALESCE(SUM(c.price_per_hour), 0) as revenue,
               COUNT(b.id) as booking_count
        FROM bookings b
        JOIN users c ON b.coach_id = c.id
        WHERE b.status = 'completed' AND b.date >= ? AND b.date < ?
      `).get(monthStart, monthEnd) as any

      revenueData.push({
        month: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        revenue: monthData.revenue,
        bookingCount: monthData.booking_count
      })
    }

    res.json(successResponse(revenueData))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取月度报表失败'))
  }
})

router.get('/booking-stats', authMiddleware, requireRole('admin'), (req: Request, res: Response): void => {
  try {
    const { startDate, endDate } = req.query

    let whereClause = ''
    const params: any[] = []

    if (startDate) {
      whereClause += ' AND b.date >= ?'
      params.push(startDate)
    }
    if (endDate) {
      whereClause += ' AND b.date <= ?'
      params.push(endDate)
    }

    const stats = db.prepare(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN b.status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN b.status = 'confirmed' THEN 1 ELSE 0 END) as confirmed,
        SUM(CASE WHEN b.status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN b.status = 'cancelled' THEN 1 ELSE 0 END) as cancelled,
        COALESCE(SUM(CASE WHEN b.status = 'completed' THEN c.price_per_hour ELSE 0 END), 0) as revenue
      FROM bookings b
      JOIN users c ON b.coach_id = c.id
      WHERE 1=1 ${whereClause}
    `).get(...params) as any

    res.json(successResponse(stats))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取预约统计失败'))
  }
})

export default router
