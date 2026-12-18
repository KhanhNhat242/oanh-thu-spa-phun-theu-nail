// Chuyển ảnh tải lên đang nằm trên đĩa (bản cũ lưu ở storage/uploads) vào MongoDB, collection cms_media.
// Dùng: npm run media:import                 → đọc ./storage/uploads
//       npm run media:import -- <thư mục>    → đọc thư mục khác
// Đọc MONGODB_URI / MONGODB_DB từ .env. Chạy lại nhiều lần không sao: ảnh đã có trong database được bỏ qua.
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';

const NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/;
const dir = path.resolve(process.argv[2] ?? path.join(import.meta.dirname, '..', 'storage', 'uploads'));
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Thiếu MONGODB_URI (chạy bằng "npm run media:import" để đọc .env)');
  process.exit(1);
}

let files;
try {
  files = (await readdir(dir)).filter((f) => NAME.test(f));
} catch {
  console.error(`Không đọc được thư mục ${dir}`);
  process.exit(1);
}

await mongoose.connect(uri, { dbName: process.env.MONGODB_DB || undefined });
const media = mongoose.connection.db.collection('cms_media');
let added = 0;
for (const name of files) {
  const file = path.join(dir, name);
  const data = await readFile(file);
  const createdAt = (await stat(file)).mtime;
  const res = await media.updateOne(
    { _id: name },
    { $setOnInsert: { data, size: data.length, createdAt } },
    { upsert: true },
  );
  if (res.upsertedCount) added++;
}
console.log(`${dir}: ${files.length} ảnh, thêm mới ${added}, đã có sẵn ${files.length - added}`);
await mongoose.disconnect();
