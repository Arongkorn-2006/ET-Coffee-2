# ET Coffee — Full-Stack Café & Ordering Web App

เว็บแอปพลิเคชันร้านกาแฟ ET Coffee แบบ Full Stack พัฒนาด้วย **Node.js + Express + Mongoose (MongoDB Atlas)** พร้อมหน้าเว็บสไตล์มินิมอลโทนสีขาว (`#FFFFFF`, `#EDE4D3`, `#c89f54`, `#4A2E1B`)

## รายชื่อสมาชิก
1. อรงกรณ์ เตียเพชร์ `จัดการ Frontend และออกแบบหน้าเว็ปไซต์`
2. เจษฎา ชาญกระบี่ `จัดการ Backend สร้างฐานข้อมูลและทดสอบ API`
3. เพชรรัตน์ ใสกระจ่าง `จัดเตรียมเนื้อหาสำหรับนำเสนอ`
4. ธีรภัทร์ พุ่มแก้ว `ช่วยคิด Concept ร้าน`
5. สุวพิชญ์ สูนดารา `ออกจากการศึกษา`

## โครงสร้างฐานข้อมูล MongoDB (3 Collections)

1. **`user`** (`models/User.js`): ข้อมูลสมาชิกและผู้ดูแลระบบ (`name`, `email`, `password`, `phone`, `role: customer | admin`)
2. **`product`** (`models/Product.js`): รายการสินค้าและเมนูทั้งหมด (`name`, `category`, `description`, `price`, `image`, `isAvailable`)
3. **`order`** (`models/Order.js`): ข้อมูลคำสั่งซื้อ (`orderCode`, `user`, `customerName`, `phone`, `orderType`, `tableOrAddress`, `note`, `items`, `totalAmount`, `status`)

## ฟีเจอร์หลัก

1. **ระบบ Login / Register (`/login.html`)**: เข้าสู่ระบบและสมัครสมาชิกด้วย JWT HttpOnly Cookie และรหัสผ่านเข้ารหัสด้วย bcrypt
2. **ระบบสั่งซื้อสินค้าและตะกร้า (`/menu.html`, `/orders.html`)**: เลือกดูเมนูตามหมวดหมู่ ค้นหาเมนู หยิบใส่ตะกร้า ปรับจำนวน ยืนยันสั่งซื้อลง MongoDB และดูประวัติ/สถานะออเดอร์
3. **ระบบ Admin (`/admin.html`)**: เพิ่ม ลบ แก้ไขข้อมูลสินค้า อัปโหลดรูปภาพสินค้า สลับสถานะสินค้าหมด และอัปเดตสถานะคำสั่งซื้อของลูกค้า

## การติดตั้งและเริ่มต้นใช้งาน (MongoDB Atlas)

1. ติดตั้งแพ็กเกจ:
   ```bash
   npm install
   ```
2. เปิดไฟล์ `.env` แล้วใส่ Connection String ของ **MongoDB Atlas** ลงในตัวแปร `MONGODB_URI`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/et_coffee?retryWrites=true&w=majority
   PORT=3000
   JWT_SECRET=your-secret-key
   ```
3. รันเซิร์ฟเวอร์ (ระบบจะสร้างข้อมูลสินค้าเริ่มต้น 27 เมนู และบัญชีตัวอย่างให้โดยอัตโนมัติหากยังไม่มีข้อมูล):
   ```bash
   npm start
   ```
4. เปิดเบราว์เซอร์ไปที่ `http://localhost:3000`

## บัญชีทดลองใช้งาน (Auto-Seeded)

- **Admin**: `admin@etcoffee.com` / `admin123`
- **Customer**: `customer@etcoffee.com` / `customer123`

## การรันทดสอบอัตโนมัติ

```bash
npm test
```
