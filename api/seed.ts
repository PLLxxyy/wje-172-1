import Database from 'better-sqlite3'
import bcrypt from 'bcryptjs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const dbPath = path.join(__dirname, '..', 'fitness.db')

const db = new Database(dbPath)

async function seed() {
  console.log('🌱 开始插入测试数据...')

  const hashPassword = (pw: string) => bcrypt.hashSync(pw, 10)

  const adminPassword = hashPassword('123456')
  const memberPassword = hashPassword('123456')
  const coachPassword = hashPassword('123456')

  db.prepare('DELETE FROM reviews').run()
  db.prepare('DELETE FROM training_notes').run()
  db.prepare('DELETE FROM bookings').run()
  db.prepare('DELETE FROM time_slots').run()
  db.prepare('DELETE FROM users').run()

  db.prepare("DELETE FROM sqlite_sequence WHERE name = 'users'").run()
  db.prepare("DELETE FROM sqlite_sequence WHERE name = 'time_slots'").run()
  db.prepare("DELETE FROM sqlite_sequence WHERE name = 'bookings'").run()
  db.prepare("DELETE FROM sqlite_sequence WHERE name = 'reviews'").run()
  db.prepare("DELETE FROM sqlite_sequence WHERE name = 'training_notes'").run()

  const insertAdmin = db.prepare(`
    INSERT INTO users (role, phone, email, password, name, avatar, gender, age, coach_status)
    VALUES ('admin', 'admin', 'admin@fitpro.com', ?, '系统管理员', null, 'male', 35, 'approved')
  `)
  insertAdmin.run(adminPassword)
  console.log('✅ 管理员账号创建成功 (admin / 123456)')

  const coaches = [
    { name: '王教练', phone: 'coach1', email: 'wang@fitpro.com', password: coachPassword, gender: 'male', age: 32, expertise: '增肌、力量训练', experience_years: 8, rating: 4.9, review_count: 128, price_per_hour: 300, bio: '国家一级健身指导员，专注增肌和力量训练8年', introduction: '🏆 国家一级健身指导员\n💪 8年健身教练经验\n🎯 擅长增肌、减脂、力量训练\n\n个人经历：\n- 2016年获得国家一级健身指导员认证\n- 2018年全国健美锦标赛75kg级季军\n- 累计服务学员500+，帮助众多学员达成健身目标\n\n教学理念：\n科学训练，循序渐进。每个人都有适合自己的训练方式，我会根据你的身体状况和目标，制定最适合你的训练计划。', coach_status: 'approved' },
    { name: '李教练', phone: 'coach2', email: 'li@fitpro.com', password: coachPassword, gender: 'female', age: 28, expertise: '瑜伽、普拉提', experience_years: 6, rating: 4.8, review_count: 96, price_per_hour: 280, bio: '资深瑜伽教练，RYT-500小时认证', introduction: '🧘‍♀️ RYT-500小时认证瑜伽教练\n🌸 6年瑜伽教学经验\n🎯 擅长哈他瑜伽、流瑜伽、阴瑜伽\n\n资质认证：\n- 美国瑜伽联盟RYT-500认证\n- 普拉提垫上认证\n- 孕产瑜伽认证\n\n教学风格：\n温柔耐心，注重呼吸与体式的结合，帮助学员在瑜伽中找到内心的平静与身体的力量。', coach_status: 'approved' },
    { name: '张教练', phone: 'coach3', email: 'zhang@fitpro.com', password: coachPassword, gender: 'male', age: 30, expertise: '搏击、体能训练', experience_years: 7, rating: 4.7, review_count: 85, price_per_hour: 350, bio: '前职业拳击运动员，专业搏击教练', introduction: '🥊 前职业拳击运动员\n💥 7年搏击教学经验\n🎯 擅长拳击、泰拳、综合体能训练\n\n运动经历：\n- 2015-2018 职业拳击运动员\n- 2017年全国拳击锦标赛64kg级亚军\n- 持有国家级拳击教练员证书\n\n教学特色：\n专业系统的搏击教学，既能减脂塑形，又能学习防身技能。', coach_status: 'approved' },
    { name: '陈教练', phone: 'coach4', email: 'chen@fitpro.com', password: coachPassword, gender: 'female', age: 26, expertise: '减脂、塑形', experience_years: 5, rating: 4.9, review_count: 156, price_per_hour: 260, bio: '专注女性减脂塑形，帮助百名学员成功蜕变', introduction: '🔥 专注女性减脂塑形\n✨ 5年健身教练经验\n🎯 擅长减脂、塑形、产后恢复\n\n专业资质：\n- ACE认证私人教练\n- 国家级健身指导员\n- 产后恢复认证教练\n\n教学理念：\n减脂不只是减重，更是塑造健康美丽的自己。我会用科学的方法，帮助你快乐减脂，轻松拥有理想身材。', coach_status: 'approved' },
    { name: '刘教练', phone: 'coach5', email: 'liu@fitpro.com', password: coachPassword, gender: 'male', age: 35, expertise: '康复训练、功能性训练', experience_years: 10, rating: 4.9, review_count: 78, price_per_hour: 400, bio: '运动康复专家，10年康复训练经验', introduction: '🏥 运动康复专家\n📚 10年康复训练经验\n🎯 擅长运动损伤康复、体态矫正、功能性训练\n\n专业背景：\n- 运动人体科学硕士\n- 国家一级运动员\n- 美国NASM-CES矫正训练专家认证\n\n擅长领域：\n- 颈肩腰腿痛康复\n- 运动损伤术后恢复\n- 体态矫正（圆肩、驼背、骨盆前倾等）\n- 功能性训练提升运动表现', coach_status: 'approved' },
    { name: '赵教练', phone: 'coach6', email: 'zhao@fitpro.com', password: coachPassword, gender: 'male', age: 29, expertise: '增肌、健体', experience_years: 6, rating: 4.6, review_count: 45, price_per_hour: 250, bio: '健体比赛冠军，专业增肌教练', introduction: '🏅 健体比赛冠军\n💪 6年健身教练经验\n🎯 擅长增肌、健体造型、备赛指导\n\n比赛成绩：\n- 2020年上海市健体比赛A组冠军\n- 2021年全国健身公开赛健体季军\n- 2022年黄金健美超级联赛健体第四名\n\n教学特色：\n用比赛级的专业知识，帮助你打造完美身材。无论是增肌还是备赛，我都能给你最专业的指导。', coach_status: 'pending' },
  ]

  const insertCoach = db.prepare(`
    INSERT INTO users (role, phone, email, password, name, gender, age, expertise, experience_years, rating, review_count, price_per_hour, bio, introduction, coach_status)
    VALUES ('coach', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const coachIds: number[] = []
  coaches.forEach((coach) => {
    const result = insertCoach.run(
      coach.phone, coach.email, coach.password, coach.name,
      coach.gender, coach.age, coach.expertise, coach.experience_years,
      coach.rating, coach.review_count, coach.price_per_hour,
      coach.bio, coach.introduction, coach.coach_status
    )
    coachIds.push(result.lastInsertRowid as number)
  })
  console.log(`✅ ${coaches.length} 位教练创建成功`)

  const members = [
    { name: '小明', phone: 'member1', email: 'xiaoming@example.com', password: memberPassword, gender: 'male', age: 25, height: 175, weight: 70 },
    { name: '小红', phone: 'member2', email: 'xiaohong@example.com', password: memberPassword, gender: 'female', age: 23, height: 165, weight: 55 },
    { name: '小刚', phone: 'member3', email: 'xiaogang@example.com', password: memberPassword, gender: 'male', age: 30, height: 180, weight: 85 },
    { name: '小美', phone: 'member4', email: 'xiaomei@example.com', password: memberPassword, gender: 'female', age: 28, height: 168, weight: 60 },
  ]

  const insertMember = db.prepare(`
    INSERT INTO users (role, phone, email, password, name, gender, age, height, weight)
    VALUES ('member', ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const memberIds: number[] = []
  members.forEach((member) => {
    const result = insertMember.run(
      member.phone, member.email, member.password, member.name,
      member.gender, member.age, member.height, member.weight
    )
    memberIds.push(result.lastInsertRowid as number)
  })
  console.log(`✅ ${members.length} 位会员创建成功`)

  const insertTimeSlot = db.prepare(`
    INSERT INTO time_slots (coach_id, day_of_week, start_time, end_time)
    VALUES (?, ?, ?, ?)
  `)

  const timeSlots = [
    { start: '09:00', end: '10:00' },
    { start: '10:00', end: '11:00' },
    { start: '14:00', end: '15:00' },
    { start: '15:00', end: '16:00' },
    { start: '16:00', end: '17:00' },
    { start: '19:00', end: '20:00' },
    { start: '20:00', end: '21:00' },
  ]

  coachIds.forEach((coachId, index) => {
    const days = index % 2 === 0 ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 5, 6, 0]
    const slotsPerDay = 3 + (index % 3)

    days.forEach((day) => {
      const shuffled = [...timeSlots].sort(() => Math.random() - 0.5)
      shuffled.slice(0, slotsPerDay).forEach((slot) => {
        insertTimeSlot.run(coachId, day, slot.start, slot.end)
      })
    })
  })
  console.log('✅ 教练时段设置完成')

  const insertBooking = db.prepare(`
    INSERT INTO bookings (member_id, coach_id, date, start_time, end_time, status, notes, member_signed_in, coach_signed_in)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const today = new Date()
  const bookingData = [
    { member: 0, coach: 0, daysOffset: -3, status: 'completed', notes: '希望增加力量训练强度', memberIn: 1, coachIn: 1 },
    { member: 0, coach: 0, daysOffset: 1, status: 'confirmed', notes: '', memberIn: 0, coachIn: 0 },
    { member: 0, coach: 1, daysOffset: -1, status: 'pending', notes: '想体验瑜伽课', memberIn: 0, coachIn: 0 },
    { member: 1, coach: 1, daysOffset: -5, status: 'completed', notes: '', memberIn: 1, coachIn: 1 },
    { member: 1, coach: 3, daysOffset: -2, status: 'completed', notes: '减脂目标：3个月减10斤', memberIn: 1, coachIn: 1 },
    { member: 1, coach: 3, daysOffset: 2, status: 'confirmed', notes: '', memberIn: 0, coachIn: 0 },
    { member: 2, coach: 2, daysOffset: -7, status: 'completed', notes: '学习拳击基础', memberIn: 1, coachIn: 1 },
    { member: 2, coach: 4, daysOffset: -4, status: 'completed', notes: '腰不好，希望做康复训练', memberIn: 1, coachIn: 1 },
    { member: 2, coach: 0, daysOffset: 3, status: 'pending', notes: '想增肌', memberIn: 0, coachIn: 0 },
    { member: 3, coach: 3, daysOffset: -6, status: 'completed', notes: '产后恢复训练', memberIn: 1, coachIn: 1 },
    { member: 3, coach: 1, daysOffset: 0, status: 'confirmed', notes: '', memberIn: 0, coachIn: 0 },
    { member: 0, coach: 2, daysOffset: -10, status: 'completed', notes: '体验搏击课', memberIn: 1, coachIn: 1 },
  ]

  const bookingIds: number[] = []
  bookingData.forEach((data) => {
    const date = new Date(today)
    date.setDate(date.getDate() + data.daysOffset)
    const dateStr = date.toISOString().split('T')[0]

    const result = insertBooking.run(
      memberIds[data.member],
      coachIds[data.coach],
      dateStr,
      '10:00',
      '11:00',
      data.status,
      data.notes,
      data.memberIn,
      data.coachIn
    )
    bookingIds.push(result.lastInsertRowid as number)
  })
  console.log(`✅ ${bookingData.length} 条预约创建成功`)

  const insertReview = db.prepare(`
    INSERT INTO reviews (booking_id, member_id, coach_id, rating, content)
    VALUES (?, ?, ?, ?, ?)
  `)

  const reviews = [
    { bookingIdx: 0, rating: 5, content: '王教练非常专业，训练计划很科学，效果明显！' },
    { bookingIdx: 3, rating: 5, content: '李教练的瑜伽课让人很放松，体验非常好。' },
    { bookingIdx: 4, rating: 5, content: '陈教练很有耐心，减脂效果显著，已经瘦了5斤了！' },
    { bookingIdx: 6, rating: 4, content: '张教练的搏击课很有挑战性，虽然累但是很充实。' },
    { bookingIdx: 7, rating: 5, content: '刘教练的康复训练非常专业，腰痛缓解了很多。' },
    { bookingIdx: 9, rating: 5, content: '产后恢复找陈教练太对了，身材恢复得很快。' },
    { bookingIdx: 11, rating: 4, content: '第一次体验搏击，张教练教得很认真，学到了不少。' },
  ]

  reviews.forEach((review) => {
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingIds[review.bookingIdx]) as any
    if (booking) {
      insertReview.run(booking.id, booking.member_id, booking.coach_id, review.rating, review.content)
    }
  })
  console.log(`✅ ${reviews.length} 条评价创建成功`)

  const insertNote = db.prepare(`
    INSERT INTO training_notes (booking_id, coach_id, member_id, content)
    VALUES (?, ?, ?, ?)
  `)

  const notes = [
    {
      bookingIdx: 0,
      content: '今日训练内容：\n1. 热身：跑步机10分钟\n2. 胸部训练：\n   - 平板卧推 4组x12次\n   - 上斜哑铃飞鸟 3组x15次\n   - 龙门架夹胸 3组x12次\n3. 肱三头肌：\n   - 绳索下压 3组x15次\n   - 窄距卧推 3组x10次\n4. 腹部训练 10分钟\n\n学员表现：力量不错，动作标准，继续保持。\n下次计划：增加训练重量。',
    },
    {
      bookingIdx: 3,
      content: '今日课程：哈他瑜伽\n\n体式序列：\n1. 山式调息\n2. 猫牛式 10组\n3. 下犬式 30秒x3组\n4. 战士一式 每侧30秒\n5. 三角式 每侧30秒\n6. 树式 每侧30秒\n7. 蝴蝶式 1分钟\n8. 仰卧扭转 每侧30秒\n9. 挺尸式 5分钟\n\n学员表现：身体柔韧性不错，呼吸配合得很好。\n建议：每天在家练习15分钟。',
    },
    {
      bookingIdx: 4,
      content: '今日训练：HIIT燃脂训练\n\n内容：\n1. 动态热身 5分钟\n2. HIIT循环（4组）：\n   - 波比跳 30秒\n   - 高抬腿 30秒\n   - 登山跑 30秒\n   - 深蹲跳 30秒\n   - 休息 30秒\n3. 腹部训练 10分钟\n4. 拉伸放松 5分钟\n\n学员表现：体能不错，动作标准，坚持得很好。\n饮食建议：控制碳水摄入，多吃蛋白质。',
    },
  ]

  notes.forEach((note) => {
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingIds[note.bookingIdx]) as any
    if (booking) {
      insertNote.run(booking.id, booking.coach_id, booking.member_id, note.content)
    }
  })
  console.log(`✅ ${notes.length} 条训练笔记创建成功`)

  console.log('\n🎉 测试数据插入完成！')
  console.log('\n📋 测试账号：')
  console.log('   管理员：admin / 123456')
  console.log('   会员：member1 / 123456')
  console.log('   教练：coach1 / 123456')

  db.close()
}

seed().catch(console.error)
