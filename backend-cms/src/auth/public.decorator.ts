import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = 'isPublic';

/** Mở route cho khách (không cần đăng nhập admin). Mặc định mọi route đều cần đăng nhập */
export const Public = () => SetMetadata(IS_PUBLIC, true);
