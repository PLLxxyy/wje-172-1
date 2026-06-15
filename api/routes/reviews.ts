import { Router, type Request, type Response } from 'express'
import { db } from '../db.js'
import { authMiddleware, requireRole, successResponse, errorResponse } from '../utils.js'

const router = Router()

router.post('/reviews', authMiddleware, requireRole('member'), (req: Request, res: Response): void => {
  try {
    const memberId = req.user!.id
    const { booking_id, rating, content } = req.body

    if (!booking_id || !rating || !content) {
      res.status(400).json(errorResponse('缺少必要参数'))
      return
    }

    if (rating < 1 || rating > 5) {
      res.status(400).json(errorResponse('评分必须在1-5之间'))
      return
    }

    const booking = db.prepare('SELECT * FROM bookings WHERE id = ? AND member_id = ?').get(booking_id, memberId) as any
    if (!booking) {
      res.status(404).json(errorResponse('预约不存在'))
      return
    }

    if (booking.status !== 'completed') {
      res.status(400).json(errorResponse('只有已完成的课程才能评价'))
      return
    }

    const existingReview = db.prepare('SELECT id FROM reviews WHERE booking_id = ?').get(booking_id)
    if (existingReview) {
      res.status(400).json(errorResponse('已评价过该课程'))
      return
    }

    const result = db.prepare(`
      INSERT INTO reviews (booking_id, member_id, coach_id, rating, content)
      VALUES (?, ?, ?, ?, ?)
    `).run(booking_id, memberId, booking.coach_id, rating, content)

    const coachStats = db.prepare(`
      SELECT AVG(rating) as avg_rating, COUNT(*) as review_count
      FROM reviews
      WHERE coach_id = ?
    `).get(booking.coach_id) as any

    db.prepare(`
      UPDATE users SET rating = ?, review_count = ?
      WHERE id = ?
    `).run(coachStats.avg_rating || 0, coachStats.review_count || 0, booking.coach_id)

    res.json(successResponse({ id: result.lastInsertRowid }, '评价成功'))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('评价失败'))
  }
})

router.get('/coaches/:coachId/reviews', (req: Request, res: Response): void => {
  try {
    const coachId = Number(req.params.coachId)
    const { page = 1, pageSize = 10 } = req.query

    const countResult = db.prepare('SELECT COUNT(*) as total FROM reviews WHERE coach_id = ?').get(coachId) as any
    const total = countResult.total

    const offset = (Number(page) - 1) * Number(pageSize)

    const reviews = db.prepare(`
      SELECT r.*, m.name as member_name, m.avatar as member_avatar
      FROM reviews r
      JOIN users m ON r.member_id = m.id
      WHERE r.coach_id = ?
      ORDER BY r.created_at DESC
      LIMIT ? OFFSET ?
    `).all(coachId, Number(pageSize), offset)

    res.json(successResponse({
      list: reviews,
      total,
      page: Number(page),
      pageSize: Number(pageSize)
    }))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取评价失败'))
  }
})

router.post('/training-notes', authMiddleware, requireRole('coach'), (req: Request, res: Response): void => {
  try {
    const coachId = req.user!.id
    const { booking_id, content } = req.body

    if (!booking_id || !content) {
      res.status(400).json(errorResponse('缺少必要参数'))
      return
    }

    const booking = db.prepare('SELECT * FROM bookings WHERE id = ? AND coach_id = ?').get(booking_id, coachId) as any
    if (!booking) {
      res.status(404).json(errorResponse('预约不存在'))
      return
    }

    if (booking.status !== 'completed') {
      res.status(400).json(errorResponse('只有已完成的课程才能写训练笔记'))
      return
    }

    const existingNote = db.prepare('SELECT id FROM training_notes WHERE booking_id = ?').get(booking_id)
    if (existingNote) {
      db.prepare('UPDATE training_notes SET content = ? WHERE booking_id = ?').run(content, booking_id)
      res.json(successResponse(null, '训练笔记更新成功'))
      return
    }

    const result = db.prepare(`
      INSERT INTO training_notes (booking_id, coach_id, member_id, content)
      VALUES (?, ?, ?, ?)
    `).run(booking_id, coachId, booking.member_id, content)

    res.json(successResponse({ id: result.lastInsertRowid }, '训练笔记保存成功'))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('保存失败'))
  }
})

router.get('/training-notes/:bookingId', authMiddleware, (req: Request, res: Response): void => {
  try {
    const bookingId = Number(req.params.bookingId)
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

    const note = db.prepare('SELECT * FROM training_notes WHERE booking_id = ?').get(bookingId)

    res.json(successResponse(note || null))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取训练笔记失败'))
  }
})

router.get('/members/:memberId/training-history', authMiddleware, requireRole('coach'), (req: Request, res: Response): void => {
  try {
    const coachId = req.user!.id
    const memberId = Number(req.params.memberId)
    const { page = 1, pageSize = 20 } = req.query

    const countResult = db.prepare(`
      SELECT COUNT(*) as total FROM bookings
      WHERE coach_id = ? AND member_id = ? AND status = 'completed'
    `).get(coachId, memberId) as any
    const total = countResult.total

    const offset = (Number(page) - 1) * Number(pageSize)

    const history = db.prepare(`
      SELECT b.*, tn.content as training_note, r.rating, r.content as review_content
      FROM bookings b
      LEFT JOIN training_notes tn ON b.id = tn.booking_id
      LEFT JOIN reviews r ON b.id = r.booking_id
      WHERE b.coach_id = ? AND b.member_id = ? AND b.status = 'completed'
      ORDER BY b.date DESC, b.start_time DESC
      LIMIT ? OFFSET ?
    `).all(coachId, memberId, Number(pageSize), offset)

    res.json(successResponse({
      list: history,
      total,
      page: Number(page),
      pageSize: Number(pageSize)
    }))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取训练历史失败'))
  }
})

router.get('/coach/members', authMiddleware, requireRole('coach'), (req: Request, res: Response): void => {
  try {
    const coachId = req.user!.id

    const members = db.prepare(`
      SELECT DISTINCT m.id, m.name, m.avatar, m.phone, m.email, m.gender, m.age,
             COUNT(b.id) as total_classes,
             MAX(b.date) as last_class_date
      FROM users m
      JOIN bookings b ON m.id = b.member_id
      WHERE b.coach_id = ? AND b.status = 'completed'
      GROUP BY m.id
      ORDER BY last_class_date DESC
    `).all(coachId)

    res.json(successResponse(members))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取学员列表失败'))
  }
})

export default router
