import { Router, type Request, type Response } from 'express'
import { db } from '../db.js'
import { authMiddleware, requireRole, successResponse, errorResponse } from '../utils.js'

const router = Router()

router.get('/', authMiddleware, requireRole('coach'), (req: Request, res: Response): void => {
  try {
    const coachId = req.user!.id

    const timeSlots = db.prepare(`
      SELECT id, day_of_week, start_time, end_time
      FROM time_slots
      WHERE coach_id = ?
      ORDER BY day_of_week, start_time
    `).all(coachId)

    res.json(successResponse(timeSlots))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取时段失败'))
  }
})

router.post('/', authMiddleware, requireRole('coach'), (req: Request, res: Response): void => {
  try {
    const coachId = req.user!.id
    const { day_of_week, start_time, end_time } = req.body

    if (day_of_week === undefined || !start_time || !end_time) {
      res.status(400).json(errorResponse('缺少必要参数'))
      return
    }

    if (day_of_week < 0 || day_of_week > 6) {
      res.status(400).json(errorResponse('星期几无效'))
      return
    }

    const existing = db.prepare(`
      SELECT id FROM time_slots
      WHERE coach_id = ? AND day_of_week = ?
      AND (
        (start_time < ? AND end_time > ?) OR
        (start_time < ? AND end_time > ?) OR
        (start_time >= ? AND end_time <= ?)
      )
    `).get(coachId, day_of_week, end_time, start_time, end_time, start_time, start_time, end_time)

    if (existing) {
      res.status(400).json(errorResponse('时段冲突'))
      return
    }

    const result = db.prepare(`
      INSERT INTO time_slots (coach_id, day_of_week, start_time, end_time)
      VALUES (?, ?, ?, ?)
    `).run(coachId, day_of_week, start_time, end_time)

    res.json(successResponse({ id: result.lastInsertRowid }, '添加成功'))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('添加失败'))
  }
})

router.put('/:id', authMiddleware, requireRole('coach'), (req: Request, res: Response): void => {
  try {
    const coachId = req.user!.id
    const slotId = Number(req.params.id)
    const { day_of_week, start_time, end_time } = req.body

    const slot = db.prepare('SELECT * FROM time_slots WHERE id = ? AND coach_id = ?').get(slotId, coachId)
    if (!slot) {
      res.status(404).json(errorResponse('时段不存在'))
      return
    }

    const newDay = day_of_week !== undefined ? day_of_week : (slot as any).day_of_week
    const newStart = start_time || (slot as any).start_time
    const newEnd = end_time || (slot as any).end_time

    const conflicting = db.prepare(`
      SELECT id FROM time_slots
      WHERE coach_id = ? AND id != ? AND day_of_week = ?
      AND (
        (start_time < ? AND end_time > ?) OR
        (start_time < ? AND end_time > ?) OR
        (start_time >= ? AND end_time <= ?)
      )
    `).get(coachId, slotId, newDay, newEnd, newStart, newEnd, newStart, newStart, newEnd)

    if (conflicting) {
      res.status(400).json(errorResponse('时段冲突'))
      return
    }

    db.prepare(`
      UPDATE time_slots SET day_of_week = ?, start_time = ?, end_time = ?
      WHERE id = ?
    `).run(newDay, newStart, newEnd, slotId)

    res.json(successResponse(null, '更新成功'))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('更新失败'))
  }
})

router.delete('/:id', authMiddleware, requireRole('coach'), (req: Request, res: Response): void => {
  try {
    const coachId = req.user!.id
    const slotId = Number(req.params.id)

    const slot = db.prepare('SELECT id FROM time_slots WHERE id = ? AND coach_id = ?').get(slotId, coachId)
    if (!slot) {
      res.status(404).json(errorResponse('时段不存在'))
      return
    }

    db.prepare('DELETE FROM time_slots WHERE id = ?').run(slotId)

    res.json(successResponse(null, '删除成功'))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('删除失败'))
  }
})

router.post('/batch', authMiddleware, requireRole('coach'), (req: Request, res: Response): void => {
  try {
    const coachId = req.user!.id
    const { slots } = req.body

    if (!Array.isArray(slots)) {
      res.status(400).json(errorResponse('参数格式错误'))
      return
    }

    db.prepare('DELETE FROM time_slots WHERE coach_id = ?').run(coachId)

    const insertStmt = db.prepare(`
      INSERT INTO time_slots (coach_id, day_of_week, start_time, end_time)
      VALUES (?, ?, ?, ?)
    `)

    const transaction = db.transaction((slots: any[]) => {
      for (const slot of slots) {
        if (slot.day_of_week !== undefined && slot.start_time && slot.end_time) {
          insertStmt.run(coachId, slot.day_of_week, slot.start_time, slot.end_time)
        }
      }
    })

    transaction(slots)

    res.json(successResponse(null, '保存成功'))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('保存失败'))
  }
})

export default router
