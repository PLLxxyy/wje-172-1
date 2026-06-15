import { Router, type Request, type Response } from 'express'
import { db } from '../db.js'
import { hashPassword, comparePassword, generateToken, authMiddleware, successResponse, errorResponse } from '../utils.js'

const router = Router()

router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { role, phone, email, password, name, gender, age } = req.body

    if (!role || !password || !name) {
      res.status(400).json(errorResponse('缺少必要参数'))
      return
    }

    if (!['member', 'coach', 'admin'].includes(role)) {
      res.status(400).json(errorResponse('角色无效'))
      return
    }

    if (!phone && !email) {
      res.status(400).json(errorResponse('手机号或邮箱至少填写一个'))
      return
    }

    const existingUser = db.prepare(`
      SELECT id FROM users WHERE phone = ? OR email = ?
    `).get(phone || null, email || null)

    if (existingUser) {
      res.status(400).json(errorResponse('用户已存在'))
      return
    }

    const hashedPassword = await hashPassword(password)

    const result = db.prepare(`
      INSERT INTO users (role, phone, email, password, name, gender, age)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(role, phone || null, email || null, hashedPassword, name, gender || null, age || null)

    const userId = result.lastInsertRowid as number

    const token = generateToken({ id: userId, role, name })

    const user = db.prepare(`
      SELECT id, role, phone, email, name, avatar, gender, age,
             expertise, experience_years, rating, review_count,
             price_per_hour, bio, introduction, coach_status, created_at
      FROM users WHERE id = ?
    `).get(userId)

    res.json(successResponse({ user, token }, '注册成功'))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('注册失败'))
  }
})

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { account, password } = req.body

    if (!account || !password) {
      res.status(400).json(errorResponse('请输入账号和密码'))
      return
    }

    const user = db.prepare(`
      SELECT * FROM users WHERE phone = ? OR email = ?
    `).get(account, account) as any

    if (!user) {
      res.status(400).json(errorResponse('用户不存在'))
      return
    }

    const isValid = await comparePassword(password, user.password)
    if (!isValid) {
      res.status(400).json(errorResponse('密码错误'))
      return
    }

    const token = generateToken({ id: user.id, role: user.role, name: user.name })

    const { password: _, ...userInfo } = user

    res.json(successResponse({ user: userInfo, token }, '登录成功'))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('登录失败'))
  }
})

router.get('/me', authMiddleware, (req: Request, res: Response): void => {
  try {
    const user = db.prepare(`
      SELECT id, role, phone, email, name, avatar, gender, age,
             height, weight, expertise, experience_years, rating, review_count,
             price_per_hour, bio, introduction, coach_status, created_at
      FROM users WHERE id = ?
    `).get(req.user!.id)

    if (!user) {
      res.status(404).json(errorResponse('用户不存在'))
      return
    }

    res.json(successResponse(user))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('获取用户信息失败'))
  }
})

router.put('/profile', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id
    const { name, avatar, gender, age, height, weight, bio, introduction, expertise, experience_years, price_per_hour } = req.body

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any
    if (!user) {
      res.status(404).json(errorResponse('用户不存在'))
      return
    }

    db.prepare(`
      UPDATE users SET
        name = COALESCE(?, name),
        avatar = COALESCE(?, avatar),
        gender = COALESCE(?, gender),
        age = COALESCE(?, age),
        height = COALESCE(?, height),
        weight = COALESCE(?, weight),
        bio = COALESCE(?, bio),
        introduction = COALESCE(?, introduction),
        expertise = COALESCE(?, expertise),
        experience_years = COALESCE(?, experience_years),
        price_per_hour = COALESCE(?, price_per_hour)
      WHERE id = ?
    `).run(
      name || null,
      avatar || null,
      gender || null,
      age || null,
      height || null,
      weight || null,
      bio || null,
      introduction || null,
      expertise || null,
      experience_years || null,
      price_per_hour || null,
      userId
    )

    const updatedUser = db.prepare(`
      SELECT id, role, phone, email, name, avatar, gender, age,
             height, weight, expertise, experience_years, rating, review_count,
             price_per_hour, bio, introduction, coach_status, created_at
      FROM users WHERE id = ?
    `).get(userId)

    res.json(successResponse(updatedUser, '更新成功'))
  } catch (err) {
    console.error(err)
    res.status(500).json(errorResponse('更新失败'))
  }
})

export default router
