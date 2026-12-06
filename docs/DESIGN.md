# DESIGN.md
# มาตรฐานการออกแบบ UI/UX และ Frontend Design System

## 1. วัตถุประสงค์ของ Design System

เอกสารนี้จัดทำขึ้นเพื่อกำหนดมาตรฐานการออกแบบ UI/UX และการพัฒนา Frontend ของเว็บไซต์ให้มีความสม่ำเสมอ ทั้งในด้านสี Typography, Layout, Spacing, Responsive Design, Component และ Accessibility

ใช้เอกสารนี้เป็นแนวทางหลักในการออกแบบ พัฒนา ปรับปรุง และดูแลเว็บไซต์ เพื่อให้ทุกหน้ามีรูปแบบการออกแบบที่เป็นมาตรฐานเดียวกัน

### หลักการออกแบบ

- เน้นการออกแบบ Modern Minimal และความเป็นมืออาชีพ
- สร้างลำดับความสำคัญของข้อมูลให้ชัดเจน
- ใช้รูปแบบ UI ที่สม่ำเสมอทุกหน้า
- รองรับการใช้งานบนทุกขนาดหน้าจอ
- คำนึงถึง Accessibility ตั้งแต่เริ่มออกแบบ
- ให้ความสำคัญกับการอ่านและการใช้งานมากกว่าการตกแต่ง
- ใช้ Design Tokens เพื่อควบคุมมาตรฐานของ UI
- หลีกเลี่ยงองค์ประกอบตกแต่งที่ไม่จำเป็นและความซับซ้อนเกินไป

---

## 2. ระบบสี (Color System)

เว็บไซต์ใช้ชุดสีหลัก Purple, Gold, Black และ Soft Ivory

สัดส่วนสี 60–30–10 เป็นแนวทางในการสร้างสมดุลของสีโดยรวม ไม่ใช่ข้อบังคับที่ต้องใช้ในทุก Component หรือทุกหน้า

### 2.1 Dark Mode

| ชื่อสี | Hex | หน้าที่ |
|---|---|---|
| Black | #050505 | สีพื้นหลังหลัก — 60% |
| Deep Purple | #3B0A6B | สีหลัก / พื้นที่ Section — 30% |
| Golden Amber | #FBBF24 | สีเน้น — 10% |
| Purple Surface | #1B1025 | สีพื้นผิวรอง |

#### การกำหนดบทบาทของสี

| องค์ประกอบ UI | สี |
|---|---|
| Main Background | #050505 |
| Primary Section | #3B0A6B |
| Primary Button | #FBBF24 |
| Button Text | #050505 |
| Link | #FBBF24 |
| Active Navigation | #FBBF24 |
| Border / Divider | #3B0A6B |
| Heading | #FAF9F6 หรือ #FBBF24 |
| Body Text | #FAF9F6 |
| Card / Secondary Surface | #1B1025 |
| Icon | #FBBF24 |

#### แนวทางการใช้สีทองใน Dark Mode

- ใช้ Golden Amber กับองค์ประกอบที่ต้องการเน้น เช่น Action สำคัญ, Selected State, Indicator และองค์ประกอบตกแต่งบางส่วน
- หลีกเลี่ยงการใช้สีทองในพื้นที่ขนาดใหญ่เกินความจำเป็น
- ไม่ควรใช้สีทองกับองค์ประกอบหลายตำแหน่งพร้อมกันจนเกิดการแข่งขันทางสายตา
- หลีกเลี่ยงการใช้สีทองเป็นข้อความขนาดเล็กบนพื้นสีดำหรือสีม่วง หากมี Contrast ไม่เพียงพอ
- หากข้อความบนพื้นสีทองอ่านไม่ชัด ให้พิจารณาใช้สี Soft Ivory หรือสีที่ผ่านเกณฑ์ Contrast

---

### 2.2 Light Mode

| ชื่อสี | Hex | หน้าที่ |
|---|---|---|
| Soft Ivory | #FAF9F6 | สีพื้นหลังหลัก — 60% |
| Deep Purple | #3B0A6B | สีหลัก / พื้นที่ Section — 30% |
| Golden Amber | #FBBF24 | สีเน้น — 10% |
| Purple Surface | #EDE5F4 | สีพื้นผิวรอง |

#### การกำหนดบทบาทของสี

| องค์ประกอบ UI | สี |
|---|---|
| Main Background | #FAF9F6 |
| Primary Section | #3B0A6B |
| Primary Button | #3B0A6B |
| Button Text | #FAF9F6 |
| Link | #3B0A6B |
| Active Navigation | #3B0A6B |
| Border / Divider | #3B0A6B |
| Heading | #3B0A6B |
| Body Text | #3B0A6B |
| Card / Secondary Surface | #EDE5F4 |
| Icon | #3B0A6B |

#### แนวทางการใช้สีทองใน Light Mode

- ใช้สีทองกับองค์ประกอบตกแต่งและจุดเน้นที่ไม่จำเป็นต้องอ่านรายละเอียดมาก
- ห้ามใช้ #FBBF24 เป็นข้อความขนาดเล็กบนพื้น #FAF9F6
- หลีกเลี่ยงการใช้สีทองเป็นพื้นปุ่มร่วมกับข้อความสีขาว
- ใช้ Deep Purple กับข้อความ ไอคอน ลิงก์ และองค์ประกอบที่จำเป็นต้องอ่านหรือมองเห็นชัดเจน
- ใช้สีทองเฉพาะตำแหน่งที่มี Contrast เพียงพอ

---

### 2.3 แนวทางการใช้สีโดยรวม

- ใช้สีให้สอดคล้องกับบทบาทที่กำหนดไว้ใน Color System
- หลีกเลี่ยงการเพิ่มสีใหม่โดยไม่มีเหตุผลด้านการออกแบบ
- ตรวจสอบ Contrast ระหว่างข้อความและพื้นหลัง
- ห้ามใช้สีเพียงอย่างเดียวในการสื่อสารสถานะ
- Status Indicator ควรมีข้อความ ไอคอน หรือองค์ประกอบอื่นช่วยสื่อความหมาย
- การเปลี่ยน Theme ต้องไม่ทำให้ Layout หรือการใช้งานเปลี่ยนแปลงโดยไม่จำเป็น

---

## 3. ระบบ Typography

เว็บไซต์ใช้ Font Family จำนวน 3 แบบ โดยกำหนดหน้าที่ของแต่ละฟอนต์ให้ชัดเจน เพื่อให้การใช้งานมีความสม่ำเสมอและเหมาะสมกับประเภทของเนื้อหา

### 3.1 Font Family

#### 01 — IBM Plex Sans Thai

ฟอนต์หลักสำหรับ UI ภาษาไทย

ใช้กับ:

- Navigation ภาษาไทย
- Heading ภาษาไทย
- Body Text ภาษาไทย
- Button ภาษาไทย
- Form ภาษาไทย
- Table ภาษาไทย
- Label ภาษาไทย
- UI Components ภาษาไทย

เป็นฟอนต์หลักสำหรับการใช้งาน UI ภาษาไทยประมาณ 80–90% ของเว็บไซต์

#### 02 — IBM Plex Sans

ฟอนต์หลักสำหรับภาษาอังกฤษ

ใช้กับ:

- Heading ภาษาอังกฤษ
- Navigation ภาษาอังกฤษ
- Body Text ภาษาอังกฤษ
- Button และ Form ภาษาอังกฤษ
- ชื่อระบบ
- Branding
- Statistics
- ตัวเลขในส่วนที่เหมาะสม
- UI Components ภาษาอังกฤษ

#### 03 — Noto Serif Thai

ฟอนต์รองสำหรับเนื้อหาเชิง Editorial

ใช้กับ:

- หัวข้อบทความภาษาไทย
- เนื้อหาบทความภาษาไทย
- เนื้อหาที่เน้นการอ่านระยะยาว
- เนื้อหาบางส่วนที่ต้องการสร้างความแตกต่างด้านลักษณะตัวอักษร

ไม่ใช้ Noto Serif Thai เป็นฟอนต์หลักของ UI

ควรเลือกใช้เฉพาะส่วนที่เหมาะสม เพื่อสร้างความแตกต่างด้าน Editorial โดยไม่ทำให้ UI ทั้งระบบมีรูปแบบเหมือนเอกสารหรือหนังสือมากเกินไป

---

### 3.2 Font Family CSS Tokens

```css
:root {
  --font-thai-ui: "IBM Plex Sans Thai", sans-serif;
  --font-english-ui: "IBM Plex Sans", sans-serif;
  --font-thai-editorial: "Noto Serif Thai", serif;
}
```

### 3.3 ตารางมาตรฐานการใช้งาน Typography

| ส่วนประกอบเว็บไซต์ | Font Family | Size | Weight |
|---|---|---|---|
| Logo / English Branding | IBM Plex Sans | 24–32px | 600–700 |
| Hero Heading ภาษาอังกฤษ | IBM Plex Sans | 48–56px | 600 |
| Hero Heading ภาษาไทย | IBM Plex Sans Thai | 40–56px | 600 |
| Page Title ภาษาไทย | IBM Plex Sans Thai | 32–40px | 600 |
| Page Title ภาษาอังกฤษ | IBM Plex Sans | 32–40px | 600 |
| Section Heading ภาษาไทย | IBM Plex Sans Thai | 24–32px | 600 |
| Section Heading ภาษาอังกฤษ | IBM Plex Sans | 24–32px | 600 |
| Card Title ภาษาไทย | IBM Plex Sans Thai | 18–24px | 500–600 |
| Card Title ภาษาอังกฤษ | IBM Plex Sans | 18–24px | 500–600 |
| Navbar ภาษาไทย | IBM Plex Sans Thai | 16px | 500 |
| Navbar ภาษาอังกฤษ | IBM Plex Sans | 16px | 500 |
| Button ภาษาไทย | IBM Plex Sans Thai | 16px | 500 |
| Button ภาษาอังกฤษ | IBM Plex Sans | 16px | 500 |
| Form Label ภาษาไทย | IBM Plex Sans Thai | 14–16px | 500 |
| Form Label ภาษาอังกฤษ | IBM Plex Sans | 14–16px | 500 |
| Input ภาษาไทย | IBM Plex Sans Thai | 16px | 400 |
| Input ภาษาอังกฤษ | IBM Plex Sans | 16px | 400 |
| Body ภาษาไทย | IBM Plex Sans Thai | 16px | 400 |
| Body ภาษาอังกฤษ | IBM Plex Sans | 16px | 400 |
| Article Heading ภาษาไทย | Noto Serif Thai | 24–32px | 600 |
| Article Body ภาษาไทย | Noto Serif Thai | 16–18px | 400 |
| Article Body ภาษาอังกฤษ | IBM Plex Sans | 16–18px | 400 |
| Table Content | IBM Plex Sans Thai | 14–16px | 400 |
| Statistics Number | IBM Plex Sans | 32–48px | 600 |
| Badge / Status ภาษาไทย | IBM Plex Sans Thai | 12–14px | 500 |
| Breadcrumb ภาษาไทย | IBM Plex Sans Thai | 14px | 400–500 |
| Caption ภาษาไทย | IBM Plex Sans Thai | 12–14px | 400 |

---

## 4. Typography Scale

กำหนด Typography Scale เป็นมาตรฐานกลางของเว็บไซต์ เพื่อให้การจัดลำดับข้อมูล การอ่าน และการแสดงผลมีความสม่ำเสมอ

### 4.1 Desktop Typography

| Token | Font Size | Weight | Line Height | การใช้งาน |
|---|---|---|---|---|
| Display | 56px | 600 | 1.2 | Hero |
| H1 | 40px | 600 | 1.3 | Page Heading |
| H2 | 32px | 600 | 1.35 | Section Heading |
| H3 | 24px | 600 | 1.4 | Card / Section |
| H4 | 20px | 500 | 1.5 | Subheading |
| H5 | 18px | 500 | 1.5 | Minor Heading |
| Body Large | 18px | 400 | 1.7 | Intro / Lead |
| Body | 16px | 400 | 1.7 | ข้อความหลัก |
| Body Small | 14px | 400 | 1.6 | Supporting Text |
| Caption | 12px | 400 | 1.5 | Metadata |
| Button | 16px | 500 | 1.5 | Button |
| Navbar | 16px | 500 | 1.5 | Navigation |

### 4.2 Mobile Typography

| Token | Font Size | Weight | Line Height |
|---|---|---|---|
| Display | 36px | 600 | 1.2 |
| H1 | 30px | 600 | 1.3 |
| H2 | 24px | 600 | 1.35 |
| H3 | 20px | 600 | 1.4 |
| H4 | 18px | 500 | 1.5 |
| Body Large | 18px | 400 | 1.7 |
| Body | 16px | 400 | 1.7 |
| Body Small | 14px | 400 | 1.6 |
| Caption | 12px | 400 | 1.5 |

---

## 5. Responsive Typography

### 5.1 Responsive Breakpoints

| กลุ่มหน้าจอ | ความกว้าง | การใช้งาน |
|---|---|---|
| Desktop | 1024px ขึ้นไป | คอมพิวเตอร์และจอขนาดใหญ่ |
| Tablet | 768–1023px | iPad และ Tablet |
| Mobile | ต่ำกว่า 768px | โทรศัพท์มือถือ |

Breakpoints เป็นจุดเริ่มต้นสำหรับการออกแบบ Responsive ไม่ใช่ข้อกำหนดตายตัวของอุปกรณ์จริง

ควรตรวจสอบจากพื้นที่ Layout ที่ใช้งานจริง ความยาวเนื้อหา และพฤติกรรมขององค์ประกอบแต่ละส่วน

---

### 5.2 Heading Typography

| Element | Desktop | Tablet | Mobile |
|---|---|---|---|
| Display / Hero | 56px | 44px | 36px |
| H1 | 40px | 36px | 30px |
| H2 | 32px | 28px | 24px |
| H3 | 24px | 22px | 20px |
| H4 | 20px | 18px | 18px |
| H5 | 18px | 18px | 16px |
| H6 | 16px | 16px | 16px |

Heading ภาษาไทยใช้ IBM Plex Sans Thai และ Heading ภาษาอังกฤษใช้ IBM Plex Sans

กำหนด Font Weight 600 เป็นหลักสำหรับ Heading และใช้ Weight 500 สำหรับหัวข้อรองตามความเหมาะสม

---

### 5.3 Body / Content Typography

| Element | Desktop | Tablet | Mobile |
|---|---|---|---|
| Body Large | 18px | 18px | 18px |
| Body | 16px | 16px | 16px |
| Body Small | 14px | 14px | 14px |
| Caption | 14px | 14px | 12–14px |
| Helper Text | 14px | 14px | 14px |
| Article Body | 18px | 18px | 16px |
| Article Intro | 20px | 18px | 18px |

Body Text ไม่จำเป็นต้องลดขนาดเมื่อเข้าสู่ Tablet หรือ Mobile

ควรให้ความสำคัญกับ Layout, Spacing, Line Length และการจัดองค์ประกอบมากกว่าการลดขนาดข้อความ

---

### 5.4 UI Typography

| Element | Desktop | Tablet | Mobile |
|---|---|---|---|
| Navbar | 16px | 15–16px | 16px |
| Button | 16px | 16px | 16px |
| Form Label | 16px | 16px | 14–16px |
| Input | 16px | 16px | 16px |
| Select | 16px | 16px | 16px |
| Tab | 16px | 15–16px | 14–16px |
| Badge | 14px | 14px | 12–14px |
| Breadcrumb | 14px | 14px | 12–14px |
| Pagination | 14px | 14px | 14px |
| Table | 16px | 15–16px | 14px |
| Card Title | 20px | 18px | 18px |
| Card Description | 16px | 16px | 14–16px |

#### แนวทางการออกแบบ Table บน Mobile

- ห้ามลดขนาดข้อความจนอ่านยาก
- ใช้ Horizontal Scroll เมื่อจำเป็น
- ให้ความสำคัญกับคอลัมน์ข้อมูลหลัก
- ซ่อนคอลัมน์รองได้เมื่อเหมาะสม
- พิจารณาเปลี่ยน Table เป็น Card Layout
- ต้องรักษาความสามารถในการเข้าถึงข้อมูล

---

## 6. Font Weight และ Line Height

Font Weight ไม่จำเป็นต้องเปลี่ยนตาม Desktop, Tablet หรือ Mobile ให้ใช้ Weight เดิมเพื่อรักษาความสม่ำเสมอของ Design System

| Element | Font Weight | Line Height |
|---|---|---|
| Display | 600 | 1.2 |
| H1 | 600 | 1.3 |
| H2 | 600 | 1.35 |
| H3 | 600 | 1.4 |
| H4 | 500 | 1.5 |
| H5 | 500 | 1.5 |
| H6 | 500 | 1.5 |
| Body Large | 400 | 1.7 |
| Body | 400 | 1.7 |
| Body Small | 400 | 1.6 |
| Article | 400 | 1.8 |
| Navbar | 500 | 1.5 |
| Button | 500 | 1.5 |
| Form Label | 500 | 1.5 |
| Caption | 400 | 1.5 |
| Badge | 500 | 1.4 |
| Table | 400 | 1.6 |

---

## 7. Responsive Layout Standards

### 7.1 หลักการ Responsive Design

- ใช้แนวทาง Mobile-first
- ออกแบบ Layout ตามพื้นที่หน้าจอที่มีอยู่
- หลีกเลี่ยง Fixed Width ที่ทำให้เกิด Overflow
- ใช้ Layout ที่ยืดหยุ่น
- รักษาความสม่ำเสมอของ Spacing
- ให้เนื้อหาอ่านง่าย
- ป้องกัน Horizontal Overflow ของหน้าหลัก
- ใช้รูปภาพและ Media ที่รองรับ Responsive
- ปรับ Navigation ให้เหมาะกับหน้าจอขนาดเล็ก
- ให้ความสำคัญกับข้อมูลหลักบน Mobile
- หลีกเลี่ยง Layout ที่ซับซ้อนเกินความจำเป็น

### 7.2 Container Standards

| Screen | แนวทาง |
|---|---|
| Mobile | ใช้ความกว้างเต็มพื้นที่พร้อม Responsive Padding |
| Tablet | ใช้ความกว้างแบบยืดหยุ่นและควบคุม Margin |
| Desktop | ใช้ Container แบบจัดกึ่งกลางและกำหนด Max Width |

ขนาด Container ที่แนะนำ:

- Standard Content: 1200px
- Wide Content: 1320px
- Reading Content: 720–800px

สามารถปรับตามประเภทเนื้อหาและ Layout ที่ต้องการ

### 7.3 Responsive Grid

| Screen | Grid ที่แนะนำ |
|---|---|
| Mobile | 1 Column |
| Tablet | 2 Columns เมื่อเหมาะสม |
| Desktop | 3–4 Columns เมื่อเหมาะสม |

Grid ต้องปรับตามขนาดพื้นที่และเนื้อหา ไม่ควรบังคับจำนวน Column เมื่อทำให้เนื้อหาอ่านยาก

---

## 8. Spacing System

ใช้ระบบ Spacing ที่เพิ่มขึ้นทีละ 4px เพื่อสร้างความสม่ำเสมอในการจัดระยะห่าง

| Token | Value |
|---|---|
| Space 1 | 4px |
| Space 2 | 8px |
| Space 3 | 12px |
| Space 4 | 16px |
| Space 5 | 20px |
| Space 6 | 24px |
| Space 8 | 32px |
| Space 10 | 40px |
| Space 12 | 48px |
| Space 16 | 64px |
| Space 20 | 80px |
| Space 24 | 96px |

### แนวทางการใช้ Spacing

- ใช้ Spacing Tokens แทนการกำหนดค่าตามอำเภอใจ
- รักษาระยะห่างขององค์ประกอบที่เกี่ยวข้องให้สม่ำเสมอ
- ใช้ระยะห่างขนาดใหญ่เพื่อแบ่ง Section
- ใช้ระยะห่างขนาดเล็กกับองค์ประกอบที่เกี่ยวข้องกัน
- หลีกเลี่ยง Spacing ที่มากเกินไปจนทำให้การอ่านสะดุด
- ปรับ Spacing ตาม Responsive

---

## 9. มาตรฐาน UI Components

### 9.1 Buttons

ประเภท Button:

- Primary
- Secondary
- Outline
- Ghost
- Text
- Disabled

แนวทาง:

- ใช้ Padding และ Border Radius ที่สม่ำเสมอ
- รักษาความอ่านง่ายของข้อความ
- ใช้ความสูงของ Button ที่เป็นมาตรฐาน
- ใช้ข้อความที่ระบุ Action ชัดเจน
- รองรับ Hover, Focus, Active และ Disabled State
- หลีกเลี่ยง Primary Button หลายปุ่มที่แข่งขันกันทางสายตาในพื้นที่เดียวกัน

ความสูงที่แนะนำ:

- Desktop: 40–48px
- Mobile: 44px ขึ้นไป

### 9.2 Forms

องค์ประกอบ Form ได้แก่:

- Input
- Textarea
- Select
- Checkbox
- Radio
- Switch
- Date Picker

แนวทาง:

- ต้องมี Label ทุก Field
- ใช้ Placeholder เมื่อจำเป็น
- ห้ามใช้ Placeholder แทน Label
- แสดง Validation Message
- ระบุ Required Field อย่างชัดเจน
- รองรับ Error, Success, Disabled และ Focus State
- รักษาระยะห่างของ Form Field ให้สม่ำเสมอ

ความสูง Input ที่แนะนำ:

- Desktop: 40–48px
- Mobile: 44px ขึ้นไป

### 9.3 Cards

Card ต้อง:

- มีระยะห่างภายในที่สม่ำเสมอ
- มีลำดับความสำคัญของข้อมูลชัดเจน
- หลีกเลี่ยงการตกแต่งมากเกินไป
- รองรับ Responsive Layout
- ใช้ Border, Radius และ Surface Tokens ที่สม่ำเสมอ
- ใช้ Interactive State เฉพาะเมื่อ Card มีการโต้ตอบ

### 9.4 Navigation

Navigation ต้อง:

- แสดงสถานะหน้าปัจจุบันชัดเจน
- ใช้ Typography ที่สม่ำเสมอ
- รองรับ Responsive
- รองรับการใช้งานที่เข้าถึงได้
- หลีกเลี่ยงการแสดงเมนูมากเกินไป
- ปรับรูปแบบ Navigation สำหรับ Mobile เมื่อจำเป็น

### 9.5 Tables

Table ต้อง:

- ใช้ขนาดข้อความที่อ่านง่าย
- จัดตำแหน่งข้อมูลให้สม่ำเสมอ
- มี Column Heading ที่ชัดเจน
- รองรับ Responsive
- หลีกเลี่ยงคอลัมน์ที่ไม่จำเป็น
- มี Pagination เมื่อจำเป็น
- รองรับ Horizontal Scroll หรือ Layout ทางเลือกบน Mobile

### 9.6 Badges และ Status

Badge ต้อง:

- ใช้ขนาดที่สม่ำเสมอ
- มีข้อความที่อ่านง่าย
- สื่อความหมายของ Status ได้ชัดเจน
- ไม่พึ่งพาสีเพียงอย่างเดียว
- ใช้ Icon หรือ Text ช่วยสื่อความหมายเมื่อเหมาะสม

### 9.7 Statistics

Statistics ต้อง:

- จัดลำดับความสำคัญของตัวเลขให้ชัดเจน
- ใช้ IBM Plex Sans สำหรับตัวเลข
- มี Label ที่อ่านง่าย
- ใช้สี Chart อย่างสม่ำเสมอ
- หลีกเลี่ยง Visual Effect ที่ไม่จำเป็น
- รองรับการเข้าถึงข้อมูลจาก Chart

---

## 10. Border Radius และ Elevation

### Border Radius

| Component | Radius |
|---|---|
| Small UI | 4–6px |
| Input / Button | 8px |
| Card | 12px |
| Large Card / Section | 16px |
| Modal | 16px |

ค่าเหล่านี้เป็นค่ามาตรฐานเริ่มต้น สามารถปรับตามความเหมาะสมของ Component

### Elevation

- ใช้ Shadow เท่าที่จำเป็น
- ให้ความสำคัญกับ Contrast และ Surface Differentiation
- หลีกเลี่ยง Glow Effect ที่มากเกินไป
- หลีกเลี่ยง Shadow หนักที่ทำให้ UI ดูไม่ชัดเจน
- ใช้ Elevation เมื่อช่วยสื่อถึงลำดับความสำคัญขององค์ประกอบ

---

## 11. Accessibility Standards

เว็บไซต์ต้องคำนึงถึง Accessibility ตั้งแต่เริ่มออกแบบและพัฒนา

### 11.1 Color Contrast

เป้าหมาย WCAG 2.2 AA ตามความเหมาะสม:

- ข้อความทั่วไป: Contrast Ratio อย่างน้อย 4.5:1
- ข้อความขนาดใหญ่: Contrast Ratio อย่างน้อย 3:1
- UI Components และ Graphic ที่มีความหมาย: Contrast Ratio อย่างน้อย 3:1

ต้องตรวจสอบชุดสีที่ใช้งานจริง โดยเฉพาะสีทองบน Soft Ivory และสีทองบนพื้น Purple หรือ Black

### 11.2 Keyboard Accessibility

- Interactive Components ต้องใช้งานด้วย Keyboard ได้
- ต้องมี Focus Indicator ที่มองเห็นได้
- หลีกเลี่ยง Keyboard Trap
- ใช้ Semantic HTML
- รองรับ Keyboard Navigation

### 11.3 Touch Target

- แนะนำขนาด Touch Target อย่างน้อย 44 × 44px
- หลีกเลี่ยงการวาง Interactive Control ชิดกันเกินไป
- ทำให้การใช้งานบน Mobile สะดวก

### 11.4 Content Accessibility

- ใช้ Heading Hierarchy ที่เหมาะสม
- ใส่ Alternative Text ให้ภาพที่มีความหมาย
- ใช้ Label ที่เข้าถึงได้สำหรับ Form
- ห้ามใช้สีเพียงอย่างเดียวในการสื่อสาร
- รองรับการอ่านและการ Zoom ข้อความ
- หลีกเลี่ยงข้อความที่มีขนาดเล็กเกินไป

---

## 12. Dark Mode และ Light Mode

เว็บไซต์ต้องรองรับ Dark Mode และ Light Mode

แนวทาง:

- รักษา Layout และ Hierarchy ให้เหมือนกันทั้งสอง Theme
- ใช้ Color Tokens ตาม Theme
- หลีกเลี่ยงการกำหนดสีแบบ Hardcode ในแต่ละ Component
- ตรวจสอบความอ่านง่ายทั้งสอง Theme
- รักษา Interactive States
- หลีกเลี่ยงการใช้สีทองมากเกินไป
- ตรวจสอบ Contrast
- รองรับ User Preference เมื่อเหมาะสม

การเปลี่ยน Theme ต้องไม่ทำให้เกิด Layout Shift หรือเปลี่ยนแปลงเนื้อหาโดยไม่จำเป็น

---

## 13. CSS Design Tokens

ใช้ CSS Variables เพื่อควบคุมมาตรฐานของ Design System

```css
:root {
  /* Typography */
  --font-thai-ui: "IBM Plex Sans Thai", sans-serif;
  --font-english-ui: "IBM Plex Sans", sans-serif;
  --font-thai-editorial: "Noto Serif Thai", serif;

  /* Light Mode */
  --color-bg: #FAF9F6;
  --color-primary: #3B0A6B;
  --color-accent: #FBBF24;
  --color-surface: #EDE5F4;
  --color-text: #3B0A6B;

  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;

  /* Radius */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;

  /* Container */
  --container-width: 1200px;
  --reading-width: 800px;
}

[data-theme="dark"] {
  --color-bg: #050505;
  --color-primary: #3B0A6B;
  --color-accent: #FBBF24;
  --color-surface: #1B1025;
  --color-text: #FAF9F6;
}
```

สามารถเพิ่ม Tokens สำหรับ Component States, Border, Semantic Colors และองค์ประกอบอื่นตามความจำเป็นของเว็บไซต์

---

## 14. ข้อกำหนดในการพัฒนา

- ต้องปฏิบัติตามเอกสารนี้เป็นมาตรฐานหลักด้านการออกแบบ
- ห้ามเพิ่ม Font Family ใหม่โดยไม่มีเหตุผล
- ห้ามเพิ่มสีใหม่โดยไม่มีเหตุผลด้านการออกแบบ
- ใช้ Typography Tokens อย่างสม่ำเสมอ
- ใช้ Spacing Tokens อย่างสม่ำเสมอ
- ต้องรองรับ Responsive
- ต้องคำนึงถึง Accessibility
- ใช้ Component ที่มีอยู่แล้วเมื่อเหมาะสม
- หลีกเลี่ยงการสร้าง Component ซ้ำโดยไม่จำเป็น
- หลีกเลี่ยงรูปแบบ UI ที่ไม่สม่ำเสมอระหว่างหน้า
- ห้าม Redesign UI เดิมโดยไม่ได้รับข้อกำหนด
- รักษารูปแบบ UI เดิมเมื่อเพิ่ม Feature ใหม่
- ให้ความสำคัญกับ Usability, Maintainability, Readability และ Consistency

---

## 15. Design Review Checklist

### Typography

- [ ] ใช้ Font Family ถูกต้องตามภาษาและประเภทเนื้อหา
- [ ] Font Size และ Weight ถูกต้อง
- [ ] Line Height ถูกต้อง
- [ ] รองรับ Responsive Typography
- [ ] อ่านง่ายทุกขนาดหน้าจอ

### Color

- [ ] ใช้สีตาม Theme
- [ ] ใช้สีตาม Color Roles
- [ ] Contrast ผ่านเกณฑ์ที่กำหนด
- [ ] ใช้ Golden Amber อย่างเหมาะสม
- [ ] UI States มองเห็นชัดเจน

### Responsive

- [ ] Mobile Layout ใช้งานได้
- [ ] Tablet Layout ใช้งานได้
- [ ] Desktop Layout ใช้งานได้
- [ ] ไม่มี Horizontal Overflow ที่ไม่จำเป็น
- [ ] Navigation ปรับตามขนาดหน้าจอ
- [ ] Table และ Content ปรับตามขนาดหน้าจอ

### UI Components

- [ ] Button มีมาตรฐานเดียวกัน
- [ ] Form เข้าถึงได้
- [ ] Card มีมาตรฐานเดียวกัน
- [ ] Navigation ชัดเจน
- [ ] Interactive States ครบถ้วน
- [ ] Component สามารถนำกลับมาใช้ได้

### Accessibility

- [ ] Keyboard Navigation ใช้งานได้
- [ ] Focus Indicator มองเห็นได้
- [ ] Touch Target เหมาะสม
- [ ] Text Contrast เพียงพอ
- [ ] ใช้ Semantic HTML
- [ ] เนื้อหาเข้าถึงได้

### Consistency

- [ ] Spacing เป็นไปตาม Design System
- [ ] Typography เป็นไปตาม Design System
- [ ] Colors เป็นไปตาม Design System
- [ ] Components เป็นไปตาม Design System
- [ ] ไม่มีการ Redesign ที่ไม่จำเป็น
