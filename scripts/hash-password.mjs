// Sinh giá trị ADMIN_PASSWORD_HASH (+ SESSION_SECRET ngẫu nhiên) cho .env.local
// Dùng: npm run admin:hash-password -- "mat-khau-cua-ban"
import { randomBytes, scryptSync } from 'node:crypto'

const password = process.argv[2]
if (!password || password.length < 10) {
  console.error('Cần mật khẩu từ 10 ký tự trở lên: npm run admin:hash-password -- "mat-khau"')
  process.exit(1)
}
const salt = randomBytes(16)
const hash = scryptSync(password, salt, 64)
console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt.toString('hex')}:${hash.toString('hex')}`)
console.log(`SESSION_SECRET=${randomBytes(32).toString('base64url')}`)
