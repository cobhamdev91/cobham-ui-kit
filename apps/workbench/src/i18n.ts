import type { CobhamLocale } from '@cobham/ui-core';

/**
 * Strongly typed UI copy keys for the Workbench showcase application.
 */
export interface WorkbenchCopy {
  brandTitle: string;
  brandSubtitle: string;
  navCatalog: string;
  navMatrix: string;
  navStress: string;
  themeLabel: string;
  perfLabel: string;
  localeLabel: string;
  openCommand: string;
  openInspector: string;
  openModal: string;
  openDrawer: string;
  pushToast: string;
  catalogHeading: string;
  catalogSubheading: string;
  actionsHeading: string;
  filtersHeading: string;
  dataHeading: string;
  subpathsHeading: string;
  matrixHeading: string;
  matrixSubheading: string;
  spritesHeading: string;
  stressHeading: string;
  stressSubheading: string;
  stressCanvasTitle: string;
  stressCardsTitle: string;
  stressTableTitle: string;
  stressFilterLabel: string;
  inspectorTitle: string;
  dirtyLabel: string;
  sampleModalTitle: string;
  sampleModalBody: string;
  sampleDrawerTitle: string;
  frameTimeLabel: string;
  fpsLabel: string;
  domNodesLabel: string;
}

export const WORKBENCH_COPY: Record<'vi' | 'en', WorkbenchCopy> = {
  vi: {
    brandTitle: 'COBHAM UI WORKBENCH',
    brandSubtitle: 'Bộ Pixel Art Kit • Đa Chế Độ • Chống Tụt FPS',
    navCatalog: 'Thành phần',
    navMatrix: 'Bảng màu & Icon',
    navStress: 'Thử tải FPS',
    themeLabel: 'Giao diện',
    perfLabel: 'Hiệu năng',
    localeLabel: 'VI / EN',
    openCommand: 'Lệnh nhanh',
    openInspector: 'Chi tiết',
    openModal: 'Mở hộp thoại',
    openDrawer: 'Mở ngăn kéo',
    pushToast: 'Hiện thông báo',
    catalogHeading: 'Danh mục Component Cobham UI Kit',
    catalogSubheading: 'API trung lập hệ sinh thái, chạy ngay với i18n, bàn phím và tối ưu Chromium.',
    actionsHeading: 'Hành động & Trạng thái',
    filtersHeading: 'Bộ lọc & Nhập liệu',
    dataHeading: 'Hiển thị dữ liệu & Không gian làm việc',
    subpathsHeading: 'Gói mở rộng chạy ngay (Markdown, Kanban, Biểu đồ SVG)',
    matrixHeading: 'Ma trận Kit × Giao diện × Hiệu năng',
    matrixSubheading: 'Kiểm chứng độ tương phản WCAG AA trên cả 4 theme và 32 sprite pixel.',
    spritesHeading: 'Thư viện 32 biểu tượng Pixel 16×16',
    stressHeading: 'Phòng thí nghiệm Stress FPS & Ảo hóa',
    stressSubheading: '80.000 điểm Canvas chuyển động + 1.000 thẻ + bảng 2.000 dòng + bộ lọc 500 mục.',
    stressCanvasTitle: 'Canvas stress 80.000 điểm thời gian thực',
    stressCardsTitle: 'Danh sách ảo hóa 1.000 thẻ',
    stressTableTitle: 'Bảng ảo hóa 2.000 dòng',
    stressFilterLabel: 'Bộ lọc 500 mục',
    inspectorTitle: 'Ngăn kiểm tra',
    dirtyLabel: 'Thử nghiệm trạng thái chưa lưu',
    sampleModalTitle: 'Hộp thoại xác nhận tác vụ',
    sampleModalBody: 'Backdrop không dùng blur CSS để giữ nguyên tốc độ khung hình Chromium.',
    sampleDrawerTitle: 'Ngăn cấu hình nhanh',
    frameTimeLabel: 'Thời gian khung hình',
    fpsLabel: 'Tốc độ khung',
    domNodesLabel: 'Số phần tử DOM đang render',
  },
  en: {
    brandTitle: 'COBHAM UI WORKBENCH',
    brandSubtitle: 'Pixel Art Kit • Multi-Preset • Chromium FPS-Safe',
    navCatalog: 'Catalog',
    navMatrix: 'Theme Matrix',
    navStress: 'FPS Stress Lab',
    themeLabel: 'Preset',
    perfLabel: 'Perf',
    localeLabel: 'VI / EN',
    openCommand: 'Commands',
    openInspector: 'Inspector',
    openModal: 'Open Modal',
    openDrawer: 'Open Drawer',
    pushToast: 'Push Toast',
    catalogHeading: 'Cobham UI Kit Component Catalog',
    catalogSubheading: 'Ecosystem-neutral APIs, ready-to-run subpaths, accessible keyboard UX, zero FPS cliffs.',
    actionsHeading: 'Actions & Feedback',
    filtersHeading: 'Filtering & Inputs',
    dataHeading: 'Data & Productivity Workspace',
    subpathsHeading: 'Ready-to-Run Subpaths (Markdown, Kanban, SVG Charts)',
    matrixHeading: 'Kit × Preset × Perf Matrix',
    matrixSubheading: 'WCAG AA contrast verification across all 4 presets and 32 pixel sprites.',
    spritesHeading: '32 Crisp 16×16 Pixel Sprite Icons',
    stressHeading: 'FPS & Virtualization Stress Lab',
    stressSubheading: '80k-point live Canvas + 1,000 cards + 2,000-row DataTable + 500-option filter.',
    stressCanvasTitle: '80,000-Point Live Canvas Benchmark',
    stressCardsTitle: '1,000-Card VirtualList',
    stressTableTitle: '2,000-Row Virtualized DataTable',
    stressFilterLabel: '500-Option DropdownFilter',
    inspectorTitle: 'Inspector Panel',
    dirtyLabel: 'Simulate dirty unsaved edits',
    sampleModalTitle: 'Stacked Layer Dialog',
    sampleModalBody: 'Backdrop intentionally avoids blur() filter to preserve Chromium compositor throughput.',
    sampleDrawerTitle: 'Quick Settings Drawer',
    frameTimeLabel: 'Avg frame time',
    fpsLabel: 'Est. FPS',
    domNodesLabel: 'Active DOM nodes',
  },
};

/**
 * Resolve workbench localized strings cleanly for any locale string.
 */
export function resolveWorkbenchCopy(locale: CobhamLocale): WorkbenchCopy {
  return locale === 'en' ? WORKBENCH_COPY.en : WORKBENCH_COPY.vi;
}
