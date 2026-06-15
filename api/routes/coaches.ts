import { Router, type Request, type Response } from 'express'
import { db } from '../db.js'
import { authMiddleware, requireRole, successResponse, errorResponse } from '../utils.js'

const router = Router()

router.get('/', (req: Request, res: Response): void => {
  try {
    const { expertise, minPrice, maxPrice, minRating, page = 1, pageSize = 10 } = req.query

    let whereClause = `WHERE role = 'coach' AND coach_status = 'approved'`
    const params: any[] = []

    if (expertise) {
      whereClause += ` AND expertise LIKE ?`
      params.push(`%${expertise}%`)
    }
    if (minPrice) {
      whereClause += ` AND price_per_hour >= ?`
      params.push(Number(minPrice))
    }
    if (maxPrice) {
      whereClause += ` AND price_per_hour <= ?`
      params.push(Number(maxPrice))
    }
    if (minRating) {
      whereClause += ` AND rating >= ?`
      params.push(Number(minRating))
    }

    const countResult = db.prepare(`SELECT COUNT(*) as total FROM users ${whereClause}`).get(...params) as any
    const total = countResult.total

    const offset = (Number(page) - 1) * Number(pageSize)
    const coaches = db.prepare(`
      SELECT id, name, avatar, expertise, experience_years, rating, review_count, price_per_hour, bio
      FROM users
      ${whereClause}
      ORDER BY rating DESC, review_count DESC
      LIMIT ? OFFSET ?
    `).all(...params, Number(pageSize), offset)

    res.json(successResponse({
      list: coaches,
      total,
      page: Number(page),
      pageSize: Number(pageSize)
    }))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取教练列表失败'))
  }
})

router.get('/:id', (req: Request, res: Response): void => {
  try {
    const coachId = Number(req.params.id)

    const coach = db.prepare(`
      SELECT id, name, avatar, gender, age, expertise, experience_years,
             rating, review_count, price_per_hour, bio, introduction, coach_status
      FROM users
      WHERE id = ? AND role = 'coach'
    `).get(coachId) as any

    if (!coach) {
      res.status(404).json(errorResponse('教练不存在'))
      return
    }

    const timeSlots = db.prepare(`
      SELECT id, day_of_week, start_time, end_time
      FROM time_slots
      WHERE coach_id = ?
      ORDER BY day_of_week, start_time
    `).all(coachId)

    const reviews = db.prepare(`
      SELECT r.id, r.rating, r.content, r.created_at,
             m.name as member_name, m.avatar as member_avatar
      FROM reviews r
      JOIN users m ON r.member_id = m.id
      WHERE r.coach_id = ?
      ORDER BY r.created_at DESC
      LIMIT 20
    `).all(coachId)

    res.json(successResponse({
      coach,
      timeSlots,
      reviews
    }))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取教练详情失败'))
  }
})

router.get('/:id/time-slots', (req: Request, res: Response): void => {
  try {
    const coachId = Number(req.params.id)
    const { date } = req.query

    const coach = db.prepare('SELECT id FROM users WHERE id = ? AND role = ?').get(coachId, 'coach')
    if (!coach) {
      res.status(404).json(errorResponse('教练不存在'))
      return
    }

    const timeSlots = db.prepare(`
      SELECT id, day_of_week, start_time, end_time
      FROM time_slots
      WHERE coach_id = ?
      ORDER BY day_of_week, start_time
    `).all(coachId)

    let bookedSlots: any[] = []
    if (date) {
      bookedSlots = db.prepare(`
        SELECT id, start_time, end_time, status
        FROM bookings
        WHERE coach_id = ? AND date = ? AND status IN ('pending', 'confirmed')
      `).all(coachId, date)
    }

    res.json(successResponse({ timeSlots, bookedSlots }))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取可约时段失败'))
  }
})

router.put('/status/:id', authMiddleware, requireRole('admin'), (req: Request, res: Response): void => {
  try {
    const coachId = Number(req.params.id)
    const { status } = req.body

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      res.status(400).json(errorResponse('状态无效'))
      return
    }

    const coach = db.prepare('SELECT id FROM users WHERE id = ? AND role = ?').get(coachId, 'coach')
    if (!coach) {
      res.status(404).json(errorResponse('教练不存在'))
      return
    }

    db.prepare('UPDATE users SET coach_status = ? WHERE id = ?').run(status, coachId)

    res.json(successResponse(null, '状态更新成功'))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('更新失败'))
  }
})

router.get('/admin/list', authMiddleware, requireRole('admin'), (req: Request, res: Response): void => {
  try {
    const { status, page = 1, pageSize = 10 } = req.query

    let whereClause = `WHERE role = 'coach'`
    const params: any[] = []

    if (status && status !== 'all') {
      whereClause += ` AND coach_status = ?`
      params.push(status)
    }

    const countResult = db.prepare(`SELECT COUNT(*) as total FROM users ${whereClause}`).get(...params) as any
    const total = countResult.total

    const offset = (Number(page) - 1) * Number(pageSize)
    const coaches = db.prepare(`
      SELECT id, name, avatar, phone, email, expertise, experience_years,
             rating, review_count, price_per_hour, coach_status, created_at
      FROM users
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, Number(pageSize), offset)

    res.json(successResponse({
      list: coaches,
      total,
      page: Number(page),
      pageSize: Number(pageSize)
    }))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取教练列表失败'))
  }
})

export default router
