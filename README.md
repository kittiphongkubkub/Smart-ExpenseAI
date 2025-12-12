# Smart ExpenseAI 💰

ระบบจัดการรายรับรายจ่ายอัจฉริยะพร้อมเทคโนโลยี OCR และ AI สำหรับการจัดหมวดหมู่อัตโนมัติ

## ✨ ฟีเจอร์หลัก

- 🔐 **ระบบสมัครสมาชิก/เข้าสู่ระบบ** - ปลอดภัยด้วย Firebase Authentication
- 📝 **บันทึกรายรับรายจ่าย** - เพิ่ม แก้ไข ลบรายการได้ง่าย
- 📸 **อัปโหลดสลิป OCR** - อ่านข้อมูลจากสลิปอัตโนมัติด้วย Tesseract.js
- 🤖 **AI จัดหมวดหมู่** - ระบบแยกหมวดหมู่รายจ่ายอัจฉริยะ 9 หมวดหมู่
  - 🍔 อาหารและเครื่องดื่ม
  - 🚗 การเดินทาง
  - 🎬 ความบันเทิง
  - 🛒 ช้อปปิ้ง
  - 🏥 สุขภาพ
  - 🏠 ที่อยู่อาศัย
  - 💳 ค่าบริการ
  - 📚 การศึกษา
  - 💰 อื่นๆ
- 📊 **Dashboard พร้อมกราฟ** - แสดงสรุปเป็นกราฟสวยงาม
- 📈 **รายงานรายเดือน** - สรุปยอดแยกตามเดือน
- 🔒 **ปิดเดือน/สรุปยอดอัตโนมัติ** - ระบบปิดงวดและสรุปผล

## 🛠️ เทคโนโลยีที่ใช้

### Frontend
- HTML5, CSS3, JavaScript
- Tailwind CSS - สำหรับการออกแบบ UI สวยงาม
- Chart.js - สำหรับกราฟและการแสดงผล
- Firebase SDK - สำหรับ Authentication

### Backend
- Node.js + Express.js
- Firebase Admin SDK
- Tesseract.js - สำหรับ OCR
- Multer - สำหรับอัปโหลดไฟล์

### Database
- Firebase Firestore

## 📁 โครงสร้างโปรเจค

```
Smart ExpenseAI/
├── backend/
│   ├── config/
│   │   └── firebase-config.js      # Firebase configuration
│   ├── middleware/
│   │   └── auth-middleware.js      # Authentication middleware
│   ├── routes/
│   │   ├── auth.js                 # Authentication routes
│   │   ├── transactions.js         # Transaction CRUD + OCR
│   │   └── reports.js              # Reports & analytics
│   ├── services/
│   │   ├── ocr-service.js          # OCR processing
│   │   └── categorization-service.js # AI categorization
│   └── server.js                   # Main server
├── frontend/
│   ├── css/
│   │   ├── input.css               # Tailwind input
│   │   └── styles.css              # Compiled CSS
│   ├── js/
│   │   ├── firebase-init.js        # Firebase initialization
│   │   ├── auth.js                 # Auth helpers
│   │   ├── dashboard.js            # Dashboard logic
│   │   └── transactions.js         # Transaction management
│   └── pages/
│       ├── login.html              # Login page
│       ├── register.html           # Registration page
│       ├── dashboard.html          # Main dashboard
│       ├── transactions.html       # Transaction management
│       └── reports.html            # Reports & analytics
├── uploads/
│   └── receipts/                   # Uploaded receipts
├── .env.example                    # Environment variables template
├── package.json
├── tailwind.config.js
└── README.md
```

## 🚀 การติดตั้งและรัน

### 1. ติดตั้ง Dependencies

```bash
npm install
```

### 2. ตั้งค่า Firebase

1. สร้างโปรเจคใน [Firebase Console](https://console.firebase.google.com/)
2. เปิดใช้งาน Authentication (Email/Password)
3. สร้าง Firestore Database
4. ดาวน์โหลด Service Account Key

### 3. ตั้งค่า Environment Variables

สร้างไฟล์ `.env` จาก `.env.example`:

```bash
cp .env.example .env
```

แก้ไขไฟล์ `.env`:

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email
PORT=3000
```

### 4. ตั้งค่า Firebase Config ใน Frontend

แก้ไขไฟล์ `frontend/js/firebase-init.js`:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 5. Build Tailwind CSS

```bash
npm run build:css
```

### 6. รันโปรแกรม

```bash
npm start
```

หรือใช้ Development mode:

```bash
npm run dev
```

เปิดเบราว์เซอร์ที่ `http://localhost:3000`

## 📱 การใช้งาน

### 1. สมัครสมาชิก
- เข้าหน้าสมัครสมาชิก
- กรอกชื่อ-นามสกุล, อีเมล, และรหัสผ่าน
- คลิก "สมัครสมาชิก"

### 2. เข้าสู่ระบบ
- ใส่อีเมลและรหัสผ่าน
- คลิก "เข้าสู่ระบบ"

### 3. บันทึกรายการ
- คลิก "เพิ่มรายการใหม่"
- เลือกประเภท (รายรับ/รายจ่าย)
- กรอกจำนวนเงิน, รายละเอียด, และวันที่
- (ไม่บังคับ) อัปโหลดสลิปเพื่อให้ระบบอ่านข้อมูลอัตโนมัติ
- ระบบจะแนะนำหมวดหมู่อัตโนมัติ
- คลิก "บันทึก"

### 4. ดู Dashboard
- ดูสรุปรายรับ รายจ่าย และยอดคงเหลือ
- ดูกราฟแยกตามหมวดหมู่
- ดูแนวโน้มรายเดือน

### 5. ปิดเดือน
- ไปที่หน้า "รายงาน"
- เลือกเดือนและปีที่ต้องการปิด
- คลิก "ปิดเดือน"
- ระบบจะสรุปยอดและบันทึกไว้

## 🔒 ความปลอดภัย

- ใช้ Firebase Authentication สำหรับการจัดการผู้ใช้
- ใช้ JWT Token สำหรับการยืนยันตัวตน
- Middleware ตรวจสอบสิทธิ์ทุก API Request
- ข้อมูลถูกจัดเก็บแยกตาม User ID

## 🎨 UI/UX Features

- ✨ การออกแบบที่ทันสมัยและสวยงาม
- 🌈 Gradient สีสันสดใส
- 📱 Responsive Design รองรับทุกขนาดหน้าจอ
- ⚡ Smooth Animations และ Transitions
- 🎯 ใช้งานง่าย เข้าใจได้ทันที

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - สมัครสมาชิก
- `GET /api/auth/profile/:uid` - ดูข้อมูลผู้ใช้

### Transactions
- `GET /api/transactions` - ดูรายการทั้งหมด
- `POST /api/transactions` - เพิ่มรายการใหม่
- `PUT /api/transactions/:id` - แก้ไขรายการ
- `DELETE /api/transactions/:id` - ลบรายการ
- `POST /api/transactions/upload-receipt` - อัปโหลดและ OCR สลิป

### Reports
- `GET /api/reports/summary` - สรุปรายเดือน
- `GET /api/reports/trend` - แนวโน้มหลายเดือน
- `POST /api/reports/close-month` - ปิดเดือน
- `GET /api/reports/categories` - ดูหมวดหมู่ทั้งหมด

## 🤝 การพัฒนา

หากต้องการพัฒนาเพิ่มเติม:

1. Fork repository นี้
2. สร้าง feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. เปิด Pull Request

## 📄 License

MIT License - ใช้งานได้อย่างอิสระ

## 👨‍💻 ผู้พัฒนา

https://github.com/kittiphongkubkub

---

**หมายเหตุ:** โปรเจคนี้สร้างขึ้นเพื่อการศึกษาและใช้งานส่วนตัว
