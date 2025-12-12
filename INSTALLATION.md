# คำแนะนำการติดตั้งและรัน

## ⚠️ สิ่งที่ต้องเตรียม

1. **Node.js** - ดาวน์โหลดจาก https://nodejs.org/ (แนะนำ LTS version)
2. **Firebase Account** - สมัครฟรีที่ https://firebase.google.com/

## 📝 ขั้นตอนการติดตั้ง

### 1. ติดตั้ง Node.js
- ดาวน์โหลดและติดตั้ง Node.js
- ตรวจสอบการติดตั้งด้วยคำสั่ง:
  ```bash
  node --version
  npm --version
  ```

### 2. ติดตั้ง Dependencies
เปิด Command Prompt หรือ PowerShell ใน folder โปรเจค:

```bash
cd "C:\github\Smart ExpenseAI"
npm install
```

### 3. ตั้งค่า Firebase

#### สร้าง Firebase Project
1. ไปที่ https://console.firebase.google.com/
2. คลิก "Add project"
3. ตั้งชื่อโปรเจค เช่น "smart-expense-ai"
4. ปิด Google Analytics (ไม่จำเป็น)
5. คลิก "Create project"

#### เปิดใช้งาน Authentication
1. ไปที่ Authentication → Sign-in method
2. เปิดใช้งาน "Email/Password"
3. คลิก "Save"

#### สร้าง Firestore Database
1. ไปที่ Firestore Database
2. คลิก "Create database"
3. เลือก "Start in production mode"
4. เลือก region ที่ใกล้ที่สุด (asia-southeast1)
5. คลิก "Enable"

#### ดาวน์โหลด Service Account Key
1. ไปที่ Project Settings (⚙️ icon)
2. เลือกแท็บ "Service accounts"
3. คลิก "Generate new private key"
4. คลิก "Generate key" (ไฟล์ JSON จะดาวน์โหลด)

#### รับ Firebase Config สำหรับ Web
1. ไปที่ Project Settings → General
2. ในส่วน "Your apps" คลิก Web icon (</>)
3. ตั้งชื่อแอป เช่น "Smart ExpenseAI Web"
4. คลิก "Register app"
5. คัดลอก firebaseConfig object

### 4. ตั้งค่า Environment Variables

สร้างไฟล์ `.env` ใน root folder:

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
PORT=3000
```

ข้อมูลหาได้จากไฟล์ JSON ที่ดาวน์โหลดในขั้นตอน 3:
- `FIREBASE_PROJECT_ID` → project_id
- `FIREBASE_PRIVATE_KEY` → private_key (ต้องแทน \\n ด้วย \n)
- `FIREBASE_CLIENT_EMAIL` → client_email

### 5. ตั้งค่า Firebase Client Config

แก้ไขไฟล์ `frontend/js/firebase-init.js`:

```javascript
const firebaseConfig = {
  apiKey: "AIza....",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

ใช้ข้อมูลจาก firebaseConfig ที่คัดลอกในขั้นตอน 3

### 6. Build Tailwind CSS

```bash
npm run build:css
```

ถ้า error ให้รันแทนด้วย:

```bash
npx tailwindcss -i ./frontend/css/input.css -o ./frontend/css/styles.css
```

### 7. รันโปรแกรม

```bash
npm start
```

หรือใช้ Development mode (auto-reload):

```bash
npm run dev
```

### 8. เปิดเบราว์เซอร์

ไปที่ `http://localhost:3000`

## 🎯 การใช้งานครั้งแรก

1. คลิก "สมัครสมาชิก"
2. กรอกชื่อ, อีเมล, รหัสผ่าน
3. กด "สมัครสมาชิก"
4. ระบบจะพาไปหน้า Dashboard อัตโนมัติ

## 🐛 แก้ไขปัญหาที่พบบ่อย

### Error: Firebase Configuration Invalid
- ตรวจสอบว่าไฟล์ `.env` มีข้อมูลถูกต้อง
- ตรวจสอบว่า private_key มี \\n ในที่ที่ถูกต้อง

### Error: Port 3000 already in use
- เปลี่ยน PORT ในไฟล์ `.env` เป็นหมายเลขอื่น เช่น 3001

### CSS ไม่แสดงผล
- รัน `npm run build:css` อีกครั้ง
- ตรวจสอบว่ามีไฟล์ `frontend/css/styles.css`

### OCR ไม่ทำงาน
- ตรวจสอบว่า folder `uploads/receipts/` ถูกสร้างแล้ว
- ตรวจสอบว่าอัปโหลดไฟล์ภาพ JPG หรือ PNG

## 📞 ติดต่อ

หากมีปัญหาในการติดตั้งหรือใช้งาน กรุณาสร้าง Issue ใน GitHub
