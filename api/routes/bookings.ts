import { Router, type Request, type Response } from 'express'
import { db } from '../db.js'
import { authMiddleware, requireRole, successResponse, errorResponse } from '../utils.js'

const router = Router()

router.post('/', authMiddleware, requireRole('member'), (req: Request, res: Response): void => {
  try {
    const memberId = req.user!.id
    const { coach_id, date, start_time, end_time, notes } = req.body

    if (!coach_id || !date || !start_time || !end_time) {
      res.status(400).json(errorResponse('缺少必要参数'))
      return
    }

    const coach = db.prepare("SELECT id, coach_status FROM users WHERE id = ? AND role = 'coach'").get(coach_id) as any
    if (!coach) {
      res.status(404).json(errorResponse('教练不存在'))
      return
    }
    if (coach.coach_status !== 'approved') {
      res.status(400).json(errorResponse('该教练暂不可预约'))
      return
    }

    const dayOfWeek = new Date(date).getDay()
    const availableSlot = db.prepare(`
      SELECT id FROM time_slots
      WHERE coach_id = ? AND day_of_week = ?
      AND start_time <= ? AND end_time >= ?
    `).get(coach_id, dayOfWeek, start_time, end_time)

    if (!availableSlot) {
      res.status(400).json(errorResponse('该时段不在教练可约时间范围内'))
      return
    }

    const existingBooking = db.prepare(`
      SELECT id FROM bookings
      WHERE coach_id = ? AND date = ? AND status IN ('pending', 'confirmed')
      AND (
        (start_time < ? AND end_time > ?) OR
        (start_time < ? AND end_time > ?) OR
        (start_time >= ? AND end_time <= ?)
      )
    `).get(coach_id, date, end_time, start_time, end_time, start_time, start_time, end_time)

    if (existingBooking) {
      res.status(400).json(errorResponse('该时段已被预约'))
      return
    }

    const result = db.prepare(`
      INSERT INTO bookings (member_id, coach_id, date, start_time, end_time, notes)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(memberId, coach_id, date, start_time, end_time, notes || null)

    res.json(successResponse({ id: result.lastInsertRowid }, '预约成功'))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('预约失败'))
  }
})

router.get('/my', authMiddleware, (req: Request, res: Response): void => {
  try {
    const userId = req.user!.id
    const role = req.user!.role
    const { status, page = 1, pageSize = 10 } = req.query

    let whereClause = ''
    const params: any[] = []

    if (role === 'member') {
      whereClause = 'WHERE b.member_id = ?'
      params.push(userId)
    } else if (role === 'coach') {
      whereClause = 'WHERE b.coach_id = ?'
      params.push(userId)
    } else {
      whereClause = 'WHERE 1=1'
    }

    if (status && status !== 'all') {
      whereClause += ' AND b.status = ?'
      params.push(status)
    }

    const countResult = db.prepare(`SELECT COUNT(*) as total FROM bookings b ${whereClause}`).get(...params) as any
    const total = countResult.total

    const offset = (Number(page) - 1) * Number(pageSize)

    const selectClause = role === 'member'
      ? `SELECT b.*, c.name as coach_name, c.avatar as coach_avatar, c.expertise`
      : `SELECT b.*, m.name as member_name, m.avatar as member_avatar, m.phone, m.email`

    const joinClause = role === 'member'
      ? 'JOIN users c ON b.coach_id = c.id'
      : 'JOIN users m ON b.member_id = m.id'

    const bookings = db.prepare(`
      ${selectClause}
      FROM bookings b
      ${joinClause}
      ${whereClause}
      ORDER BY b.date DESC, b.start_time DESC
      LIMIT ? OFFSET ?
    `).all(...params, Number(pageSize), offset)

    res.json(successResponse({
      list: bookings,
      total,
      page: Number(page),
      pageSize: Number(pageSize)
    }))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取预约列表失败'))
  }
})

router.get('/:id', authMiddleware, (req: Request, res: Response): void => {
  try {
    const bookingId = Number(req.params.id)
    const userId = req.user!.id
    const role = req.user!.role

    let booking: any

    if (role === 'admin') {
      booking = db.prepare(`
        SELECT b.*,
               m.name as member_name, m.avatar as member_avatar, m.phone as member_phone,
               c.name as coach_name, c.avatar as coach_avatar
        FROM bookings b
        JOIN users m ON b.member_id = m.id
        JOIN users c ON b.coach_id = c.id
        WHERE b.id = ?
      `).get(bookingId)
    } else if (role === 'coach') {
      booking = db.prepare(`
        SELECT b.*,
               m.name as member_name, m.avatar as member_avatar, m.phone as member_phone
        FROM bookings b
        JOIN users m ON b.member_id = m.id
        WHERE b.id = ? AND b.coach_id = ?
      `).get(bookingId, userId)
    } else {
      booking = db.prepare(`
        SELECT b.*,
               c.name as coach_name, c.avatar as coach_avatar
        FROM bookings b
        JOIN users c ON b.coach_id = c.id
        WHERE b.id = ? AND b.member_id = ?
      `).get(bookingId, userId)
    }

    if (!booking) {
      res.status(404).json(errorResponse('预约不存在'))
      return
    }

    const review = db.prepare('SELECT * FROM reviews WHERE booking_id = ?').get(bookingId)
    const trainingNote = db.prepare('SELECT * FROM training_notes WHERE booking_id = ?').get(bookingId)

    res.json(successResponse({ booking, review, trainingNote }))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取预约详情失败'))
  }
})

router.put('/:id/status', authMiddleware, (req: Request, res: Response): void => {
  try {
    const bookingId = Number(req.params.id)
    const userId = req.user!.id
    const role = req.user!.role
    const { status } = req.body

    if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      res.status(400).json(errorResponse('状态无效'))
      return
    }

    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId) as any
    if (!booking) {
      res.status(404).json(errorResponse('预约不存在'))
      return
    }

    if (role === 'member' && booking.member_id !== userId) {
      res.status(403).json(errorResponse('权限不足'))
      return
    }
    if (role === 'coach' && booking.coach_id !== userId) {
      res.status(403).json(errorResponse('权限不足'))
      return
    }

    if (role === 'member' && status === 'confirmed') {
      res.status(403).json(errorResponse('只有教练可以确认预约'))
      return
    }

    if (role === 'coach' && status === 'cancelled' && booking.status === 'confirmed') {
      res.status(400).json(errorResponse('已确认的预约不能取消'))
      return
    }

    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, bookingId)

    res.json(successResponse(null, '状态更新成功'))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('更新失败'))
  }
})

router.post('/:id/sign-in', authMiddleware, (req: Request, res: Response): void => {
  try {
    const bookingId = Number(req.params.id)
    const userId = req.user!.id
    const role = req.user!.role

    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId) as any
    if (!booking) {
      res.status(404).json(errorResponse('预约不存在'))
      return
    }

    if (role === 'member' && booking.member_id !== userId) {
      res.status(403).json(errorResponse('权限不足'))
      return
    }
    if (role === 'coach' && booking.coach_id !== userId) {
      res.status(403).json(errorResponse('权限不足'))
      return
    }

    if (booking.status !== 'confirmed') {
      res.status(400).json(errorResponse('只有已确认的预约才能签到'))
      return
    }

    if (role === 'member') {
      db.prepare('UPDATE bookings SET member_signed_in = 1 WHERE id = ?').run(bookingId)
    } else {
      db.prepare('UPDATE bookings SET coach_signed_in = 1 WHERE id = ?').run(bookingId)
    }

    const updatedBooking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId) as any
    if (updatedBooking.member_signed_in && updatedBooking.coach_signed_in) {
      db.prepare("UPDATE bookings SET status = 'completed' WHERE id = ?").run(bookingId)
    }

    res.json(successResponse(null, '签到成功'))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('签到失败'))
  }
})

router.get('/admin/all', authMiddleware, requireRole('admin'), (req: Request, res: Response): void => {
  try {
    const { status, page = 1, pageSize = 10, startDate, endDate } = req.query

    let whereClause = 'WHERE 1=1'
    const params: any[] = []

    if (status && status !== 'all') {
      whereClause += ' AND b.status = ?'
      params.push(status)
    }
    if (startDate) {
      whereClause += ' AND b.date >= ?'
      params.push(startDate)
    }
    if (endDate) {
      whereClause += ' AND b.date <= ?'
      params.push(endDate)
    }

    const countResult = db.prepare(`SELECT COUNT(*) as total FROM bookings b ${whereClause}`).get(...params) as any
    const total = countResult.total

    const offset = (Number(page) - 1) * Number(pageSize)

    const bookings = db.prepare(`
      SELECT b.*,
             m.name as member_name, m.avatar as member_avatar,
             c.name as coach_name, c.avatar as coach_avatar
      FROM bookings b
      JOIN users m ON b.member_id = m.id
      JOIN users c ON b.coach_id = c.id
      ${whereClause}
      ORDER BY b.date DESC, b.start_time DESC
      LIMIT ? OFFSET ?
    `).all(...params, Number(pageSize), offset)

    res.json(successResponse({
      list: bookings,
      total,
      page: Number(page),
      pageSize: Number(pageSize)
    }))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取预约列表失败'))
  }
})

export default router
