// Xuất dữ liệu mặc định của landing page ra file JSON để nhập vào MongoDB (mongoimport --jsonArray / Compass).
// Dùng: npm run build && npm run seed:export   → ghi vào seed/mongodb/
// Nội dung được chạy qua đúng bộ kiểm tra của API lưu (validateSection) nên giống hệt bản admin bấm Lưu.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const dist = path.resolve(import.meta.dirname, '..', 'dist', 'cms');
const { buildDefaultContent } = await import(pathToUrl(path.join(dist, 'domain', 'defaults.js')));
const { validateSection } = await import(pathToUrl(path.join(dist, 'domain', 'schema.js')));
const { SECTION_KEYS, SECTION_LABELS } = await import(pathToUrl(path.join(dist, 'domain', 'types.js')));
const { COLLECTIONS, CONTENT_DOC_ID } = await import(pathToUrl(path.join(dist, 'persistence', 'mongo.schemas.js')));

function pathToUrl(p) {
  return new URL(`file:///${p.replace(/\\/g, '/')}`).href;
}

const defaults = buildDefaultContent();
const content = {};
for (const key of SECTION_KEYS) content[key] = validateSection(key, defaults[key], SECTION_LABELS[key]);

const out = path.resolve(import.meta.dirname, '..', 'seed', 'mongodb');
await mkdir(out, { recursive: true });

const files = {
  [COLLECTIONS.contents]: [{ _id: CONTENT_DOC_ID, revision: 1, updatedAt: new Date().toISOString(), content }],
  // Thùng rác, lịch hẹn và ảnh tải lên mặc định trống – app tự thêm bản ghi khi dùng
  [COLLECTIONS.trash]: [],
  [COLLECTIONS.bookings]: [],
  [COLLECTIONS.media]: [],
};
for (const [name, docs] of Object.entries(files)) {
  await writeFile(path.join(out, `${name}.json`), `${JSON.stringify(docs, null, 2)}\n`, 'utf8');
  console.log(`seed/mongodb/${name}.json – ${docs.length} bản ghi`);
}
