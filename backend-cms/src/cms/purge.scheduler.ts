import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { CmsStoreService } from './cms-store.service.js';

const SIX_HOURS = 6 * 60 * 60 * 1000;

/**
 * Tự xoá vĩnh viễn mục Thùng rác quá 30 ngày (C4) và lịch hẹn quá 90 ngày sau ngày hẹn (C6):
 * chạy khi server khởi động rồi mỗi 6 giờ. Mở trang quản trị (GET /admin/snapshot) cũng tự dọn.
 */
@Injectable()
export class PurgeScheduler implements OnApplicationBootstrap {
  private readonly logger = new Logger('CmsPurge');

  constructor(private readonly store: CmsStoreService) {}

  onApplicationBootstrap() {
    void this.run();
  }

  @Interval(SIX_HOURS)
  async run() {
    try {
      const n = await this.store.purgeExpired();
      if (n) this.logger.log(`Đã xoá vĩnh viễn ${n} mục quá hạn (thùng rác, lịch hẹn)`);
    } catch (e) {
      this.logger.error('Lỗi dọn thùng rác', e as Error);
    }
  }
}
