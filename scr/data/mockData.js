// src/data/mockData.js

// Dữ liệu đăng nhập giả định 
export const MOCK_USERS = [
  { username: 'baove1', password: '123', role: 'BAO_VE', name: 'Nguyễn Văn A' },
  { username: 'vesinh1', password: '123', role: 'VE_SINH', name: 'Trần Thị B' },
];

// Danh sách công việc giả định 
export const MOCK_TASKS = [
  {
    id: 'T01',
    title: 'Sửa bóng đèn hành lang',
    location: 'Tầng 5 - Hành lang B',
    priority: 'NORMAL', // Bình thường
    status: 'PENDING', // Cần xử lý
    type: 'VE_SINH',
    description: 'Bóng đèn nhấp nháy, cần thay mới.',
    time: '10:30 21/10/2025'
  },
  {
    id: 'T02',
    title: 'Xử lý xe đỗ sai quy định',
    location: 'Hầm B1 - Cột A05',
    priority: 'HIGH', // Khẩn cấp
    status: 'PROCESSING', // Đang xử lý
    type: 'BAO_VE',
    description: 'Xe 65A-12345 đỗ chắn lối đi.',
    time: '08:15 21/10/2025'
  }
];

// Danh sách căn hộ cần ghi điện nước (Chỉ cho Bảo vệ) [cite: 190]
export const MOCK_METERS = [
  { id: '501', owner: 'Lê Văn C', oldElec: 1200, oldWater: 50 },
  { id: '502', owner: 'Phạm Thị D', oldElec: 1350, oldWater: 62 },
];