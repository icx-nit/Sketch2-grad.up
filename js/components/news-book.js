/* ==========================================================================
   news-book.js
   ส่วน "ข่าวสารและประกาศ" แบบสมุดโน้ต ในหน้าแรก + หน้า "ข่าวทั้งหมด" + หน้า "รายละเอียดข่าว"
   - เส้นทาง (hash): ไม่มี hash/#news = หน้าแรก, #news-all = ข่าวทั้งหมด, #news-<id> = รายละเอียด
   - Animation: กดข่าวจากสมุด = พลิกหน้าข่าวไปซ้ายแล้วหน้ารายละเอียดซูมออกจากหน้าว่าง
                ขากลับย่อเข้าหน้าว่างแล้วพลิกกลับ · ระหว่างรายการ/รายละเอียด = กระดาษเต็มหน้า
                หน้าจอแคบใช้กระดาษเต็มหน้าแทนการพลิกสมุด · รองรับ prefers-reduced-motion
   - แสดงผลใน Shadow DOM เพื่อไม่ให้สไตล์ทั่วทั้งเว็บชนกัน (สไตล์อยู่ที่ css/components/news-book-shadow.css)
   - ข้อมูลข่าวด้านล่างเป็นข้อมูลจำลองบางส่วน: รายการที่มี real: ใช้ลิงก์จริงที่ยืนยันแล้ว
     (ดู DATA_SOURCE.md) ยอดชม/ยอดกดใจ/SDG/เนื้อหาข่าวเป็นข้อมูลจำลองทั้งหมด
   - ภาษา: ข้อความในส่วนนี้เป็นภาษาไทยเท่านั้น (ยังไม่ผูกกับ i18n.js)
   ========================================================================== */

(function(){
"use strict";
/* ============ DATA ============ */
var IMG = {cover:"assets/images/news/mock-cover.jpg",cal:"assets/images/calendar/calendar-art.jpg",n1:"assets/images/news/news-1.jpg",n2:"assets/images/news/news-2.jpg",n3:"assets/images/news/news-3.jpg",n4:"assets/images/news/news-4.jpg",n5:"assets/images/news/news-5.jpg",n6:"assets/images/news/news-6.jpg"};
var REAL = {
  l2:"https://www.facebook.com/photo?fbid=1446055740977843&set=a.415970597319701",
  r2:"https://grad.up.ac.th/uploads/news/69c5ff82d7866.jpg"
};
/* side: L = ข่าวล่าสุด (ซ้าย), G = ข่าวทั่วไป (ขวา) · real = มีลิงก์จริง · mock = ข้อมูลจำลอง */
var NEWS = [
 {id:"l1",isNew:true,side:"L",big:"ปฐมนิเทศ",tag:"ต้อนรับนิสิตใหม่ สู่ชุมชนวิชาการ UP",cap:"ปฐมนิเทศ / นิสิตใหม่",lab:"ปฐมนิเทศนิสิตใหม่",mock:true,cat:"กิจกรรม",date:"2026-11-28",views:2315,likes:184,img:"cover",pos:"50% 55%",
  title:"บัณฑิตวิทยาลัย ม.พะเยา จัดปฐมนิเทศนิสิตบัณฑิตศึกษาใหม่ ภาคการศึกษาปลาย ปีการศึกษา 2569",
  desc:"ต้อนรับนิสิตใหม่ระดับปริญญาโทและปริญญาเอก พร้อมแนะนำระบบ iThesis การขึ้นทะเบียนวิทยานิพนธ์ และบริการสนับสนุนการเรียนรู้ของบัณฑิตวิทยาลัย",
  p:["บัณฑิตวิทยาลัย มหาวิทยาลัยพะเยา จัดกิจกรรมปฐมนิเทศนิสิตบัณฑิตศึกษาใหม่ ภาคการศึกษาปลาย ปีการศึกษา 2569 เพื่อต้อนรับนิสิตระดับปริญญาโทและปริญญาเอกเข้าสู่ชุมชนวิชาการของมหาวิทยาลัย โดยมีผู้บริหาร คณาจารย์ และเจ้าหน้าที่ร่วมให้การต้อนรับ",
     "ภายในงานมีการบรรยายแนวทางการศึกษาระดับบัณฑิตศึกษา ขั้นตอนการเสนอหัวข้อและสอบวิทยานิพนธ์ การใช้ระบบ iThesis NexGen ตรวจรูปแบบวิทยานิพนธ์ รวมถึงการแนะนำทุนอุดหนุนการทำวิทยานิพนธ์และบริการห้องสมุดสำหรับนิสิตบัณฑิตศึกษา",
     "นิสิตสามารถติดตามกำหนดการสำคัญและประกาศต่าง ๆ ได้จากเว็บไซต์บัณฑิตวิทยาลัย และสอบถามข้อมูลเพิ่มเติมกับเจ้าหน้าที่ประจำหลักสูตรได้ตามช่องทางที่ประกาศไว้"],
  facts:[["รูปแบบ","ภาคบรรยายและกิจกรรมกลุ่มสัมพันธ์"],["ผู้เข้าร่วม","นิสิตบัณฑิตศึกษาใหม่ทุกหลักสูตร"],["สถานที่","อาคารบัณฑิตวิทยาลัย มหาวิทยาลัยพะเยา"]]},
 {id:"l2",isNew:true,side:"L",big:"สอบ QE",tag:"สมัครสอบวัดคุณสมบัติ ป.เอก ภาคปลาย 2569",cap:"สอบ QE / ครั้งที่ 1",lab:"สอบวัดคุณสมบัติ ป.เอก",real:REAL.l2,cat:"ประกาศสอบ",date:"2026-11-16",views:1284,likes:96,img:"n1",pos:"28% 20%",
  title:"การสมัครสอบวัดคุณสมบัติ สำหรับนิสิตระดับปริญญาเอก ภาคการศึกษาปลาย ปีการศึกษา 2569 (ครั้งที่ 1)",
  desc:"เปิดรับสมัครสอบวัดคุณสมบัติ (Qualifying Examination) ดูรายละเอียดและสมัครได้ที่ reg.up.ac.th",
  p:["บัณฑิตวิทยาลัยประกาศกำหนดการสมัครสอบวัดคุณสมบัติ (Qualifying Examination) สำหรับนิสิตระดับปริญญาเอก ภาคการศึกษาปลาย ปีการศึกษา 2569 ครั้งที่ 1 นิสิตที่มีคุณสมบัติครบถ้วนสามารถสมัครสอบได้ผ่านระบบบริการการศึกษา reg.up.ac.th",
     "ตามภาพประกาศ ผู้สมัครต้องแนบแบบฟอร์มที่เกี่ยวข้อง ชำระค่าสมัครสอบ และเลือกรายการสอบ QE ในระบบภายในช่วงเวลาที่กำหนด ผู้ที่สมัครล่าช้าต้องชำระค่าปรับตามประกาศ",
     "หน้านี้เป็นหน้ารายละเอียดจำลองเพื่อดูรูปแบบ Layout ข้อมูลฉบับจริงและภาพประกาศต้นฉบับดูได้จากลิงก์ด้านล่าง"],
  facts:[["สมัครสอบและชำระค่าสมัคร","16–20 พ.ย. 2569"],["สมัครล่าช้า","23–27 พ.ย. 2569"],["ประกาศรายชื่อผู้มีสิทธิ์สอบ","4 ธ.ค. 2569"],["สอบวัดคุณสมบัติ","11–13 ธ.ค. 2569"],["ประกาศผลการสอบ","8 ม.ค. 2570"]]},
 {id:"l3",side:"L",big:"งานวิจัย",tag:"เวทีนำเสนอผลงานวิจัยบัณฑิตศึกษา",cap:"วิจัย / ประชุมวิชาการ",lab:"UP Research Symposium",mock:true,cat:"วิจัย",date:"2026-11-10",views:1102,likes:88,img:"cal",pos:"50% 40%",
  title:"เปิดรับบทความ UP Graduate Research Symposium 2569 เวทีนำเสนอผลงานวิจัยของนิสิตบัณฑิตศึกษา",
  desc:"เชิญนิสิตและอาจารย์ที่ปรึกษาส่งบทความวิจัยฉบับเต็มหรือบทคัดย่อเพื่อนำเสนอในรูปแบบโปสเตอร์และบรรยาย",
  p:["บัณฑิตวิทยาลัย มหาวิทยาลัยพะเยา เปิดรับบทความเข้าร่วมงานประชุมวิชาการบัณฑิตศึกษา UP Graduate Research Symposium 2569 เพื่อเป็นเวทีให้นิสิตได้นำเสนอผลงานวิจัยและแลกเปลี่ยนความคิดเห็นกับผู้ทรงคุณวุฒิ",
     "ผลงานที่ผ่านการพิจารณาจะได้นำเสนอในรูปแบบบรรยายหรือโปสเตอร์ และมีโอกาสได้รับการคัดเลือกตีพิมพ์ในรายงานสืบเนื่องจากการประชุม (Proceedings) ของงาน",
     "นิสิตต้องได้รับความเห็นชอบจากอาจารย์ที่ปรึกษาก่อนส่งผลงานทุกครั้ง"],
  facts:[["ปิดรับบทความ","15 ธ.ค. 2569 (ตัวอย่าง)"],["ประกาศผลการพิจารณา","12 ม.ค. 2570 (ตัวอย่าง)"],["วันจัดงาน","กุมภาพันธ์ 2570 (ตัวอย่าง)"]]},
 {id:"l4",side:"L",big:"ทุนวิจัย",tag:"ทุนอุดหนุนวิทยานิพนธ์ รอบที่ 2",cap:"ทุน / วิทยานิพนธ์",lab:"ทุนอุดหนุนวิทยานิพนธ์",mock:true,cat:"ทุนการศึกษา",date:"2026-11-03",views:968,likes:73,img:"cover",pos:"6% 40%",
  title:"ทุนอุดหนุนการทำวิทยานิพนธ์ ประจำปีการศึกษา 2569 เปิดรับสมัครรอบที่ 2",
  desc:"นิสิตบัณฑิตศึกษาที่ผ่านการสอบเค้าโครงวิทยานิพนธ์แล้ว สามารถยื่นขอรับทุนผ่านเอกสารและระบบที่บัณฑิตวิทยาลัยกำหนด",
  p:["บัณฑิตวิทยาลัยเปิดรับสมัครทุนอุดหนุนการทำวิทยานิพนธ์ รอบที่ 2 ประจำปีการศึกษา 2569 สำหรับนิสิตระดับปริญญาโทและปริญญาเอกที่ผ่านการสอบเค้าโครงวิทยานิพนธ์แล้ว",
     "ผู้สมัครต้องจัดทำแบบเสนอขอรับทุน แนบเอกสารรับรองจากอาจารย์ที่ปรึกษา และแผนการใช้จ่ายงบประมาณอย่างชัดเจน คณะกรรมการจะพิจารณาจากความเหมาะสมของโครงการและความพร้อมในการดำเนินงาน"],
  facts:[["ผู้มีสิทธิ์สมัคร","นิสิต ป.โท / ป.เอก ที่สอบเค้าโครงผ่านแล้ว"],["ปิดรับสมัคร","30 พ.ย. 2569 (ตัวอย่าง)"],["ช่องทางยื่น","บัณฑิตวิทยาลัย (ตัวอย่าง)"]]},

 {id:"g1",side:"G",mock:true,cat:"อบรม",date:"2026-11-22",views:742,likes:51,img:"cover",pos:"72% 50%",
  title:"อบรมเชิงปฏิบัติการ การเขียนบทความวิจัยเพื่อตีพิมพ์ในวารสารระดับนานาชาติ สำหรับนิสิตบัณฑิตศึกษา",
  desc:"เรียนรู้โครงสร้างบทความ การเลือกวารสาร และการตอบข้อวิจารณ์ของผู้ประเมิน โดยวิทยากรผู้มีประสบการณ์ตีพิมพ์ในฐาน Scopus",
  p:["บัณฑิตวิทยาลัยจัดอบรมเชิงปฏิบัติการเพื่อพัฒนาทักษะการเขียนบทความวิจัยภาษาอังกฤษ ตั้งแต่การวางโครงสร้างบทความ การเลือกวารสารที่เหมาะสม ไปจนถึงการตอบข้อวิจารณ์ของผู้ประเมิน",
     "กิจกรรมเน้นการปฏิบัติจริง ผู้เข้าอบรมจะได้รับข้อเสนอแนะรายบุคคลต่อบทคัดย่อและโครงร่างบทความของตนเอง"],
  facts:[["รูปแบบ","ออนไลน์และในสถานที่ (ตัวอย่าง)"],["ค่าลงทะเบียน","ไม่มีค่าใช้จ่าย (ตัวอย่าง)"]]},
 {id:"r2",side:"G",real:REAL.r2,cat:"ประกาศสอบ",date:"2026-03-27",views:846,likes:61,img:"n3",pos:"50% 50%",
  title:"กำหนดการสมัครสอบวัดคุณสมบัติ สำหรับนิสิตปริญญาเอก ภาคฤดูร้อน ปีการศึกษา 2568",
  desc:"ประกาศกำหนดการสมัครสอบวัดคุณสมบัติ สมัครได้ที่ www.reg.up.ac.th",
  p:["บัณฑิตวิทยาลัยประกาศกำหนดการสมัครสอบวัดคุณสมบัติ สำหรับนิสิตปริญญาเอก ภาคฤดูร้อน ปีการศึกษา 2568 โดยนิสิตสมัครสอบและชำระค่าสมัครผ่านระบบ www.reg.up.ac.th ตามช่วงเวลาที่กำหนดในภาพประกาศ",
     "หน้านี้เป็นหน้ารายละเอียดจำลองเพื่อดูรูปแบบ Layout ภาพประกาศต้นฉบับดูได้จากลิงก์ด้านล่าง"],
  facts:[["สมัครสอบและชำระค่าสมัคร","30–31 มี.ค. และ 1–3 เม.ย. 2569"],["สมัครล่าช้า","7–10 เม.ย. 2569"],["ประกาศรายชื่อผู้มีสิทธิ์สอบ","20 เม.ย. 2569"],["สอบวัดคุณสมบัติ","24–26 เม.ย. 2569"],["ประกาศผลการสอบ","29 พ.ค. 2569"]]},
 {id:"r3",side:"G",cat:"อบรม",date:"2026-04-08",views:972,likes:74,img:"n2",pos:"50% 50%",
  title:"โครงการฝึกอบรมการใช้งานระบบ iThesis NexGen ผ่านสื่ออิเล็กทรอนิกส์จากระบบ Zoom Cloud Meeting",
  desc:"โครงการฝึกอบรมการใช้งานระบบ iThesis NexGen ผ่านการประชุมออนไลน์",
  p:["บัณฑิตวิทยาลัยจัดโครงการฝึกอบรมการใช้งานระบบ iThesis NexGen ผ่านสื่ออิเล็กทรอนิกส์จากระบบ Zoom Cloud Meeting เพื่อให้นิสิตและบุคลากรใช้ระบบตรวจรูปแบบวิทยานิพนธ์ได้อย่างถูกต้อง",
     "หน้านี้เป็นหน้ารายละเอียดจำลองเพื่อดูรูปแบบ Layout"],
  facts:[["รูปแบบ","ออนไลน์ผ่าน Zoom Cloud Meeting"]]},
 {id:"r4",side:"G",cat:"แจ้งระบบ",date:"2026-03-16",views:731,likes:55,img:"n4",pos:"50% 50%",
  title:"แจ้งปิดปรับปรุงระบบ iThesis ระหว่างวันที่ 25–31 มีนาคม 2569",
  desc:"ระบบ iThesis ปิดปรับปรุงช่วงวันที่ 25–31 มีนาคม 2569 ทำให้ใช้งานไม่ได้ชั่วคราว",
  p:["บัณฑิตวิทยาลัยแจ้งปิดปรับปรุงระบบ iThesis ระหว่างวันที่ 25–31 มีนาคม 2569 ทำให้ไม่สามารถใช้งานระบบได้ชั่วคราว ขออภัยในความไม่สะดวก",
     "หน้านี้เป็นหน้ารายละเอียดจำลองเพื่อดูรูปแบบ Layout"],
  facts:[["ช่วงปิดปรับปรุง","25–31 มี.ค. 2569"]]},
 {id:"r5",side:"G",cat:"ประกาศสอบ",date:"2026-02-20",views:615,likes:42,img:"n5",pos:"50% 50%",
  title:"กำหนดการสมัครสอบประมวลความรู้ สำหรับนิสิตปริญญาโท แผน ข หรือแผน 2 ภาคการศึกษาที่ 3 ปีการศึกษา 2568",
  desc:"ประกาศกำหนดการสมัครสอบประมวลความรู้ สมัครได้ที่ www.reg.up.ac.th",
  p:["บัณฑิตวิทยาลัยประกาศกำหนดการสมัครสอบประมวลความรู้ สำหรับนิสิตปริญญาโท แผน ข หรือแผน 2 ภาคการศึกษาที่ 3 ปีการศึกษา 2568 สมัครได้ที่ www.reg.up.ac.th",
     "หน้านี้เป็นหน้ารายละเอียดจำลองเพื่อดูรูปแบบ Layout"],
  facts:[["ช่องทางสมัคร","www.reg.up.ac.th"]]},
 {id:"r6",side:"G",cat:"ประกาศสอบ",date:"2026-01-12",views:498,likes:37,img:"n6",pos:"50% 50%",
  title:"การสมัครสอบวัดคุณสมบัติ สำหรับนิสิตระดับปริญญาเอก ภาคการศึกษาปลาย ปีการศึกษา 2568 (ครั้งที่ 2)",
  desc:"เปิดรับสมัครสอบวัดคุณสมบัติ (ครั้งที่ 2) สมัครได้ที่ reg.up.ac.th",
  p:["บัณฑิตวิทยาลัยเปิดรับสมัครสอบวัดคุณสมบัติ สำหรับนิสิตระดับปริญญาเอก ภาคการศึกษาปลาย ปีการศึกษา 2568 (ครั้งที่ 2) สมัครได้ที่ reg.up.ac.th",
     "หน้านี้เป็นหน้ารายละเอียดจำลองเพื่อดูรูปแบบ Layout"],
  facts:[["ช่องทางสมัคร","reg.up.ac.th"]]},

 {id:"a1",side:"A",mock:true,cat:"ความร่วมมือ",date:"2026-10-24",views:688,likes:47,img:"cal",pos:"20% 60%",
  title:"บัณฑิตวิทยาลัยลงนามความร่วมมือทางวิชาการกับสถาบันเครือข่ายภาคเหนือ เพื่อพัฒนาหลักสูตรร่วมและแลกเปลี่ยนนิสิต",
  desc:"ความร่วมมือครอบคลุมการใช้ทรัพยากรการเรียนรู้ร่วมกัน การเป็นที่ปรึกษาร่วม และการเปิดรายวิชาให้นิสิตข้ามสถาบัน",
  p:["บัณฑิตวิทยาลัย มหาวิทยาลัยพะเยา ลงนามบันทึกข้อตกลงความร่วมมือทางวิชาการกับสถาบันเครือข่ายในภาคเหนือ เพื่อส่งเสริมการจัดการเรียนการสอนและการวิจัยระดับบัณฑิตศึกษาร่วมกัน",
     "ความร่วมมือครอบคลุมการแลกเปลี่ยนอาจารย์ผู้สอน การเป็นอาจารย์ที่ปรึกษาร่วม และการเปิดโอกาสให้นิสิตลงทะเบียนรายวิชาข้ามสถาบัน"],
  facts:[["ลักษณะความร่วมมือ","MOU ทางวิชาการ (ตัวอย่าง)"]]},
 {id:"a2",side:"A",mock:true,cat:"แจ้งระบบ",date:"2026-10-15",views:604,likes:39,img:"cover",pos:"88% 30%",
  title:"แนวปฏิบัติการส่งวิทยานิพนธ์ฉบับสมบูรณ์ผ่านระบบ iThesis NexGen สำหรับนิสิตที่คาดว่าจะสำเร็จการศึกษา",
  desc:"สรุปขั้นตอนตรวจรูปแบบ การแก้ไขตามข้อเสนอแนะ และการยืนยันส่งไฟล์ฉบับสมบูรณ์ เพื่อให้ทันกำหนดสำเร็จการศึกษา",
  p:["บัณฑิตวิทยาลัยสรุปแนวปฏิบัติการส่งวิทยานิพนธ์ฉบับสมบูรณ์ผ่านระบบ iThesis NexGen ตั้งแต่การอัปโหลดไฟล์ การตรวจรูปแบบอัตโนมัติ ไปจนถึงการยืนยันจากเจ้าหน้าที่",
     "นิสิตควรตรวจสอบกำหนดการสำคัญของภาคการศึกษาและเผื่อเวลาสำหรับการแก้ไขตามข้อเสนอแนะ"],
  facts:[["ระบบที่ใช้","iThesis NexGen"]]},
 {id:"a3",side:"A",mock:true,cat:"กิจกรรม",date:"2026-10-05",views:559,likes:44,img:"cal",pos:"85% 55%",
  title:"ค่ายเสริมสร้างทักษะการวิจัยและจริยธรรมการวิจัย สำหรับนิสิตบัณฑิตศึกษา ประจำปีการศึกษา 2569",
  desc:"กิจกรรมเรียนรู้จริยธรรมการวิจัย การอ้างอิง และการป้องกันการคัดลอกผลงานทางวิชาการ พร้อมกิจกรรมเครือข่ายนิสิต",
  p:["บัณฑิตวิทยาลัยจัดค่ายเสริมสร้างทักษะการวิจัยและจริยธรรมการวิจัยสำหรับนิสิตบัณฑิตศึกษา เน้นการอ้างอิงที่ถูกต้อง การป้องกันการคัดลอกผลงาน และการจัดการข้อมูลวิจัย",
     "นิสิตได้ร่วมกิจกรรมกลุ่มและพบปะเครือข่ายนิสิตข้ามหลักสูตรเพื่อแลกเปลี่ยนประสบการณ์การทำวิทยานิพนธ์"],
  facts:[["ผู้เข้าร่วม","นิสิตบัณฑิตศึกษา (ตัวอย่าง)"]]},
 {id:"a4",side:"A",mock:true,cat:"ทุนการศึกษา",date:"2026-09-18",views:512,likes:35,img:"cover",pos:"30% 60%",
  title:"ประกาศรายชื่อนิสิตที่ได้รับทุนส่งเสริมการตีพิมพ์ผลงานวิจัย ประจำปีการศึกษา 2569",
  desc:"ประกาศรายชื่อผู้ได้รับทุน พร้อมแนวทางการเบิกจ่ายและเอกสารที่ต้องส่งหลังได้รับทุน",
  p:["บัณฑิตวิทยาลัยประกาศรายชื่อนิสิตที่ได้รับทุนส่งเสริมการตีพิมพ์ผลงานวิจัย ประจำปีการศึกษา 2569 พร้อมแนวทางการเบิกจ่ายและเอกสารที่ต้องส่งหลังได้รับทุน",
     "ผู้ได้รับทุนควรตรวจสอบเงื่อนไขการรับทุนและติดต่อเจ้าหน้าที่ตามช่องทางที่ประกาศไว้"],
  facts:[["สถานะ","ประกาศผลแล้ว (ตัวอย่าง)"]]}
];
NEWS.forEach(function(n){n.num=n.id.charAt(0)});
var byId={};NEWS.forEach(function(n){byId[n.id]=n});
var LEFT=NEWS.filter(function(n){return n.side==="L"});
var GENERAL=NEWS.filter(function(n){return n.side!=="L"&&n.side!=="A"});
var ALL=NEWS.slice().sort(function(a,b){return a.date<b.date?1:-1});
var CATS=["ทั้งหมด"].concat(Array.from(new Set(ALL.map(function(n){return n.cat}))));

/* ============ HELPERS ============ */
var MON=["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
function dLong(s){var d=s.split("-");return +d[2]+" "+MON[+d[1]-1]+" "+(+d[0]+543)}
function dShort(s){var d=s.split("-");return +d[2]+" "+MON[+d[1]-1]+" "+String(+d[0]+543).slice(2)}
function fmt(n){return n.toLocaleString("th-TH")}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var I={
 eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>',
 heart:'<svg class="ih" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/></svg>',
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/></svg>',
 arR:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
 chL:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
 chR:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
 arL:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></svg>',
 pause:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg>',
 clip:'<svg class="clip" viewBox="0 0 24 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M17 12v24a5 5 0 0 1-10 0V9a3.5 3.5 0 0 1 7 0v26a1.5 1.5 0 0 1-3 0V14"/></svg>',
 tag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/></svg>',
 ext:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>'
};
function imgTag(n,alt){return '<img src="'+IMG[n.img]+'" alt="'+esc(alt||"")+'" style="object-position:'+n.pos+'" loading="lazy" decoding="async">'}
/* ===== SDG ที่สอดคล้องกับข่าว (ข้อมูลจำลองสำหรับ Mockup) ===== */
var SDG_NAME={1:"No Poverty",2:"Zero Hunger",3:"Good Health and Well-being",4:"Quality Education",5:"Gender Equality",7:"Affordable and Clean Energy",8:"Decent Work and Economic Growth",9:"Industry, Innovation and Infrastructure",10:"Reduced Inequalities",11:"Sustainable Cities and Communities",12:"Responsible Consumption and Production",16:"Peace, Justice and Strong Institutions",17:"Partnerships for the Goals"};
var SDG_BY_CAT={"กิจกรรม":[4,17],"อบรม":[4,8],"ประกาศสอบ":[4],"แจ้งระบบ":[9],"ความร่วมมือ":[17,9],"ทุนการศึกษา":[4,1,10]};
var SDG_BY_ID={l1:[4,10],l2:[4],l3:[4,9,17],l4:[4,9,1]};
function sdgOf(n){return SDG_BY_ID[n.id]||SDG_BY_CAT[n.cat]||[4]}
function sdgRow(n,cls){var a=sdgOf(n);return '<div class="'+(cls||"csdg")+'" role="group" aria-label="เป้าหมายการพัฒนาที่ยั่งยืนที่เกี่ยวข้อง"><span class="csdg__l">SDG</span>'+a.map(function(k){return '<img src="assets/images/sdg/sdg-'+k+'.jpg" alt="SDG '+k+': '+SDG_NAME[k]+'" title="SDG '+k+': '+SDG_NAME[k]+'" loading="lazy" decoding="async">'}).join("")+'</div>'}
function cardHTML(n){
  return '<article class="card">'+
   '<a class="card__media" href="#news-'+n.id+'" tabindex="-1" aria-hidden="true">'+imgTag(n,"")+'</a>'+
   '<span class="chip-n">'+esc(n.cat)+'</span>'+
   '<h4><a href="#news-'+n.id+'">'+esc(n.title)+'</a></h4>'+
   '<div class="card__desc"><span>'+esc(n.desc)+'</span></div>'+
   '<div class="cfoot"><span class="date" title="วันที่เผยแพร่">'+I.cal+dShort(n.date)+'</span>'+
   '<span class="st" title="ยอดเข้าชม"><span class="sr-only">เข้าชม</span>'+I.eye+fmt(n.views)+'</span>'+
   '<span class="st lk" title="ยอดกดใจ"><span class="sr-only">กดใจ</span>'+I.heart+fmt(n.likes)+'</span>'+
   '<a class="more" href="#news-'+n.id+'" aria-label="อ่านต่อ: '+esc(n.title)+'">อ่านต่อ'+I.arR+'</a></div>'+
   sdgRow(n)+
  '</article>'
}

/* ============ HOME ============ */
var head=0,timer=null,playing=true,hovering=false,DUR=6500;
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
if(reduce)playing=false;

function homeHTML(){
  var stage=LEFT.map(function(n,i){
    return '<a class="fcard" data-id="'+n.id+'" href="#news-'+n.id+'" aria-label="'+esc(n.title)+'">'+imgTag(n,"")+
      '<span class="fc"><span class="ftop"><span class="fchip">'+esc(n.cat)+'</span>'+'</span><span class="ftitle">'+esc(n.title)+'</span><span class="fmeta"><span class="fdate">'+dLong(n.date)+'</span><span class="fst" title="ผู้เข้าชม">'+I.eye+fmt(n.views)+'</span><span class="fst fst--lk" title="ยอดไลก์">'+I.heart+fmt(n.likes)+'</span></span></span><span class="fmore" aria-hidden="true">อ่านต่อ'+I.arR+'</span></a>'
  }).join("");
  var rank=LEFT.map(function(n,i){
    return '<li data-i="'+i+'"><button type="button" aria-label="ไปที่ข่าวลำดับที่ '+(i+1)+': '+esc(n.title)+'"><b>0'+(i+1)+'</b><span>'+esc(n.lab)+'</span></button></li>'
  }).join("");
  var gen=GENERAL.map(cardHTML).join("");
  return '<div class="news-grid"><div class="spine" aria-hidden="true">'+new Array(27).join('<i></i>')+'</div>'+
    '<div class="folder" role="region" aria-roledescription="carousel" aria-labelledby="folder-title" id="folder" tabindex="-1">'+
      '<div class="newhang" role="img" aria-label="ข่าวใหม่"><i class="sp sp1"></i><i class="sp sp2"></i><i class="sp sp3"></i><i class="sp sp4"></i><i class="sp sp5"></i><span class="nh-word"><span class="nh nh1"><span class="nh__sw"><i class="nh__th"></i><b class="nh__ch" data-l="N">N</b></span></span><span class="nh nh2"><span class="nh__sw"><i class="nh__th"></i><b class="nh__ch" data-l="E">E</b></span></span><span class="nh nh3"><span class="nh__sw"><i class="nh__th"></i><b class="nh__ch" data-l="W">W</b></span></span></span></div>'+
      '<h3 class="folder__title" id="folder-title"><span class="nh-mega"><svg class="mg" viewBox="0 0 70 64" aria-hidden="true" focusable="false"><defs><linearGradient id="mgR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF5A66"/><stop offset=".55" stop-color="#D0182B"/><stop offset="1" stop-color="#7A0A18"/></linearGradient><linearGradient id="mgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1B8"/><stop offset=".5" stop-color="#FCD05C"/><stop offset="1" stop-color="#B9790C"/></linearGradient></defs><g class="mg-body"><rect x="14" y="38" width="9" height="16" rx="3" fill="url(#mgG)" transform="rotate(-8 18 46)"/><path d="M4 22 L18 22 L42 8 Q46 7 46 12 L46 46 Q46 51 42 49 L18 36 L4 36 Q1 36 1 33 L1 25 Q1 22 4 22Z" fill="url(#mgR)" stroke="#FCD05C" stroke-width="1.1"/><path d="M8 25 L18 25 L40 13" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="46" cy="29" rx="4.2" ry="21" fill="url(#mgG)" stroke="#8A5A06" stroke-width=".8"/><ellipse cx="47" cy="29" rx="2" ry="15" fill="#5E0612"/></g><g class="mg-wave" fill="none" stroke="#FCD05C" stroke-linecap="round" stroke-width="2.4"><path class="w1" d="M54 21 Q58 29 54 37"/><path class="w2" d="M60 15 Q67 29 60 43"/><path class="w3" d="M66 9 Q76 29 66 49" /></g></svg></span><span>ข่าวล่าสุด</span></h3>'+
      '<div class="folder__body"><div class="stage" id="stage">'+stage+'</div></div>'+
      '<div class="nav2"><button class="nav2__b" id="prev" type="button" aria-label="ข่าวก่อนหน้า">'+I.chL+'</button>'+
        '<button class="nav2__b" id="next" type="button" aria-label="ข่าวถัดไป">'+I.chR+'</button></div>'+
    '</div>'+
    '<div class="gnews"><div class="gnews__head"><h3 id="gn-title"><b class="gn-tt">ข่าวทั่วไป</b></h3>'+
      '<a class="btn btn--outline btn--sm" href="#news-all">ข่าวทั้งหมด</a></div>'+
      '<div class="gframe" id="gframe" tabindex="0" role="region" aria-labelledby="gn-title" aria-label="ข่าวทั่วไป เลื่อนเพื่อดูข่าวเพิ่มเติม"><div class="ggrid">'+gen+'</div></div>'+
      '<div class="gfade" id="gfade" aria-hidden="true">เลื่อนลงเพื่อดูข่าวเพิ่มเติม</div></div>'+
   '</div>'
}

function paintStage(){
  var els=H.querySelectorAll("#stage .fcard");
  els.forEach(function(el,i){
    var pos=(i-head+LEFT.length)%LEFT.length;
    el.dataset.slot=pos;
    el.tabIndex=pos===3?-1:0;
    el.setAttribute("aria-hidden",pos===3?"true":"false");
  });
  H.querySelectorAll("#rank li").forEach(function(li,i){
    li.classList.toggle("is-on",i===head);
    li.querySelector("button").setAttribute("aria-current",i===head?"true":"false");
  });
  var c=H.getElementById("cnt");if(c)c.textContent="0"+(head+1);
}
function paintPanel(first){
  return;
  var n=LEFT[head],box=H.getElementById("lpanel"),sw=H.getElementById("lswap");
  function fill(){
    var sz=n.big.length<=8?46:(n.big.length<=11?38:30);
    sw.innerHTML='<div class="kick">ข่าวล่าสุด · '+esc(n.cat)+'</div>'+
    '<h3 class="big" style="font-size:'+sz+'px"><a href="#news-'+n.id+'">'+esc(n.big)+'</a></h3>'+
    '<div class="tag">'+esc(n.tag)+'</div><p>'+esc(n.desc)+'</p>'+
    '<a class="more-link" href="#news-'+n.id+'">อ่านข่าวนี้'+I.arR+'</a>'+
    '<div class="lmeta"><span>'+I.cal+dLong(n.date)+'</span><span>'+I.eye+fmt(n.views)+'</span><span>'+I.heart+fmt(n.likes)+'</span></div>';
  }
  if(first||reduce){fill();return}
  box.classList.add("is-swapping");
  setTimeout(function(){fill();box.classList.remove("is-swapping")},240);
}
function go(to,user){
  head=(to+LEFT.length)%LEFT.length;paintStage();restart();
}
function restart(){
  clearTimeout(timer);
  if(playing&&!hovering&&!reduce)timer=setTimeout(function(){go(head+1)},DUR)
}
function bindHome(){
  head=0;paintStage();
  var folder=H.getElementById("folder");
  H.getElementById("next").onclick=function(){go(head+1)};
  H.getElementById("prev").onclick=function(){go(head-1)};
  folder.addEventListener("mouseenter",function(){hovering=true;restart()});
  folder.addEventListener("mouseleave",function(){hovering=false;restart()});
  folder.addEventListener("focusin",function(){hovering=true;restart()});
  folder.addEventListener("focusout",function(){hovering=false;restart()});
  folder.addEventListener("keydown",function(e){if(e.key==="ArrowRight"){go(head+1)}else if(e.key==="ArrowLeft"){go(head-1)}});
  var gf=H.getElementById("gframe"),fade=H.getElementById("gfade");
  function chk(){var more=gf.scrollHeight-gf.clientHeight>8;fade.classList.toggle("is-hidden",!more||gf.scrollTop+gf.clientHeight>=gf.scrollHeight-8)}
  gf.addEventListener("scroll",chk);setTimeout(chk,50);window.addEventListener("resize",chk);
  restart();
}

/* ============ ALL NEWS ============ */
var fCat="ทั้งหมด",fQ="",page=1,PER=4,hHead=0,hTimer=null;
function heroSlides(){return ALL.slice(0,3)}

function catHTML(){
  var cnt={};ALL.forEach(function(n){cnt[n.cat]=(cnt[n.cat]||0)+1});
  var tag='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/></svg>';
  var chk='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  return '<div class="cd" id="cd"><button type="button" class="cd__btn" id="catsel" aria-haspopup="listbox" aria-expanded="false" aria-controls="cdmenu" aria-label="เลือกหมวดหมู่ข่าว"><span class="cd__ic">'+tag+'</span><span class="cd__col"><span class="cd__val" id="cdval">'+esc(fCat)+'</span></span><span class="cd__chev" aria-hidden="true"></span></button>'+
   '<ul class="cd__menu" id="cdmenu" role="listbox" tabindex="-1" aria-label="หมวดหมู่ข่าว" hidden>'+
   CATS.map(function(c,i){return '<li class="cd__opt" role="option" id="cdo'+i+'" data-v="'+esc(c)+'" aria-selected="'+(c===fCat)+'"><span class="cd__chk">'+chk+'</span><span class="cd__t">'+esc(c)+'</span><span class="cd__n">'+(c==="ทั้งหมด"?ALL.length:cnt[c])+'</span></li>'}).join("")+'</ul></div>'
}
function bindCat(){
  var box=V.getElementById("cd"),btn=V.getElementById("catsel"),menu=V.getElementById("cdmenu"),val=V.getElementById("cdval");
  var opts=Array.prototype.slice.call(menu.querySelectorAll(".cd__opt")),act=-1;
  function mark(i){act=i;opts.forEach(function(o,j){o.classList.toggle("is-act",j===i)});if(i>-1){menu.setAttribute("aria-activedescendant",opts[i].id);opts[i].scrollIntoView({block:"nearest"})}}
  function open(){menu.hidden=false;box.classList.add("is-open");btn.setAttribute("aria-expanded","true");mark(Math.max(0,CATS.indexOf(fCat)));menu.focus({preventScroll:true})}
  function close(back){menu.hidden=true;box.classList.remove("is-open");btn.setAttribute("aria-expanded","false");if(back)btn.focus({preventScroll:true})}
  function pick(i){var c=CATS[i];close(true);if(c===fCat)return;fCat=c;page=1;val.textContent=c;opts.forEach(function(o,j){o.setAttribute("aria-selected",j===i)});paintList()}
  btn.onclick=function(){menu.hidden?open():close(true)};
  btn.onkeydown=function(e){if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(menu.hidden)open()}};
  opts.forEach(function(o,i){o.onclick=function(){pick(i)};o.onmousemove=function(){if(act!==i)mark(i)}});
  menu.onkeydown=function(e){var k=e.key;
    if(k==="ArrowDown"){e.preventDefault();mark(Math.min(opts.length-1,act+1))}
    else if(k==="ArrowUp"){e.preventDefault();mark(Math.max(0,act-1))}
    else if(k==="Home"){e.preventDefault();mark(0)}
    else if(k==="End"){e.preventDefault();mark(opts.length-1)}
    else if(k==="Enter"||k===" "){e.preventDefault();pick(act)}
    else if(k==="Escape"){e.preventDefault();close(true)}
    else if(k==="Tab"){close(false)}};
  window.addEventListener("pointerdown",function f(e){if(!box.isConnected){window.removeEventListener("pointerdown",f);return}if(e.composedPath().indexOf(box)<0&&!menu.hidden)close(false)});
}
function listHTML(){
  var H=heroSlides();
  return '<section class="vwrap"><div>'+
  '<nav class="crumb" aria-label="Breadcrumb"><a href="#news">หน้าแรก</a><span aria-hidden="true">/</span><span aria-current="page">ข่าวทั้งหมด</span></nav>'+
  '<h1 class="folder__title nlh"><span class="nh-mega"><svg class="mg" viewBox="0 0 70 64" aria-hidden="true" focusable="false"><defs><linearGradient id="mgR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF5A66"/><stop offset=".55" stop-color="#D0182B"/><stop offset="1" stop-color="#7A0A18"/></linearGradient><linearGradient id="mgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1B8"/><stop offset=".5" stop-color="#FCD05C"/><stop offset="1" stop-color="#B9790C"/></linearGradient></defs><g class="mg-body"><rect x="14" y="38" width="9" height="16" rx="3" fill="url(#mgG)" transform="rotate(-8 18 46)"/><path d="M4 22 L18 22 L42 8 Q46 7 46 12 L46 46 Q46 51 42 49 L18 36 L4 36 Q1 36 1 33 L1 25 Q1 22 4 22Z" fill="url(#mgR)" stroke="#FCD05C" stroke-width="1.1"/><path d="M8 25 L18 25 L40 13" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="46" cy="29" rx="4.2" ry="21" fill="url(#mgG)" stroke="#8A5A06" stroke-width=".8"/><ellipse cx="47" cy="29" rx="2" ry="15" fill="#5E0612"/></g><g class="mg-wave" fill="none" stroke="#FCD05C" stroke-linecap="round" stroke-width="2.4"><path class="w1" d="M54 21 Q58 29 54 37"/><path class="w2" d="M60 15 Q67 29 60 43"/><path class="w3" d="M66 9 Q76 29 66 49" /></g></svg></span><span>ข่าวล่าสุด</span><div class="newhang newhang--list" role="img" aria-label="ข่าวใหม่"><i class="sp sp1"></i><i class="sp sp2"></i><i class="sp sp3"></i><i class="sp sp4"></i><i class="sp sp5"></i><span class="nh-word"><span class="nh nh1"><span class="nh__sw"><i class="nh__th"></i><b class="nh__ch" data-l="N">N</b></span></span><span class="nh nh2"><span class="nh__sw"><i class="nh__th"></i><b class="nh__ch" data-l="E">E</b></span></span><span class="nh nh3"><span class="nh__sw"><i class="nh__th"></i><b class="nh__ch" data-l="W">W</b></span></span></span></div></h1>'+
  '<div class="hero" id="hero" role="region" aria-roledescription="carousel" aria-label="ข่าวล่าสุด">'+

   H.map(function(n,i){return '<a class="hs'+(i===0?' is-on':'')+'" href="#news-'+n.id+'" data-i="'+i+'"'+(i===0?'':' tabindex="-1" aria-hidden="true"')+'>'+imgTag(n,"")+
     '<span class="hs__c"><span class="hs__top"><span class="fchip">'+esc(n.cat)+'</span></span><span class="hs__t">'+esc(n.title)+'</span><span class="fmeta hs__m"><span class="fdate">'+dLong(n.date)+'</span><span class="fst" title="ผู้เข้าชม">'+I.eye+fmt(n.views)+'</span><span class="fst fst--lk" title="ยอดไลก์">'+I.heart+fmt(n.likes)+'</span><span class="hs__go" aria-hidden="true">อ่านต่อ <b>→</b></span></span></span></a>'}).join("")+
   '<button type="button" class="hero__b hero__b--l" id="hprev" aria-label="ข่าวก่อนหน้า">'+I.chL+'</button>'+
   '<button type="button" class="hero__b hero__b--r" id="hnext" aria-label="ข่าวถัดไป">'+I.chR+'</button>'+
   '<div class="hero__count" aria-hidden="true"><b id="hcur">01</b><span>/ 0'+H.length+'</span></div>'+
   '<div class="hero__dots" role="group" aria-label="เลือกข่าว">'+H.map(function(n,i){return '<button type="button" data-i="'+i+'" aria-label="ข่าวที่ '+(i+1)+'"'+(i===0?' aria-current="true"':'')+'></button>'}).join("")+'</div>'+
  '</div>'+
  '<form class="search search--wide" role="search" aria-label="ค้นหาข่าว" onsubmit="return false"><span class="search__ic">'+I.search+'</span><input id="q" type="search" name="q" placeholder="ค้นหา" aria-label="ค้นหาข่าว" autocomplete="off" value="'+esc(fQ)+'"><button type="button" class="search__x" id="qx" aria-label="ล้างคำค้นหา"'+(fQ?'':' hidden')+'>×</button></form>'+
  '<div class="sdg-slot"><slot name="sdg-book"></slot></div>'+
  '<div class="lhead"><h2 class="lhead__t"><span class="lh-tt">ข่าวสาร</span></h2>'+
   catHTML()+'</div>'+
  '<div id="alist" aria-live="polite"></div>'+
  '</div></section>'
}
function heroGo(i){
  var el=V.getElementById("hero");if(!el)return;
  var s=el.querySelectorAll(".hs"),d=el.querySelectorAll(".hero__dots button");
  hHead=(i+s.length)%s.length;
  var hc=el.querySelector('#hcur');if(hc)hc.textContent='0'+(hHead+1);
  s.forEach(function(x,k){var on=k===hHead;x.classList.toggle("is-on",on);if(on){x.removeAttribute("tabindex");x.removeAttribute("aria-hidden")}else{x.setAttribute("tabindex","-1");x.setAttribute("aria-hidden","true")}});
  d.forEach(function(x,k){if(k===hHead)x.setAttribute("aria-current","true");else x.removeAttribute("aria-current")});
}
function paintList(){
  var q=fQ.toLowerCase();
  var arr=ALL.filter(function(n){return(fCat==="ทั้งหมด"||n.cat===fCat)&&(!q||((n.title||"")+" "+(n.desc||"")+" "+(n.cat||"")+" "+(n.tag||"")+" "+(n.p||[]).join(" ")).toLowerCase().indexOf(q)>-1)});
  var pages=Math.max(1,Math.ceil(arr.length/PER));if(page>pages)page=pages;
  var cur=arr.slice((page-1)*PER,page*PER);
  var el=V.getElementById("alist");
  if(!arr.length){el.innerHTML='<div class="empty"><b>ไม่พบข่าวที่ตรงกับ'+(fQ?' “'+esc(fQ)+'”':'เงื่อนไข')+'</b><br>ลองเปลี่ยนหมวดหรือคำค้นหา</div>';return}
  var ws=1,we=pages;if(pages>3){ws=Math.min(Math.max(page-1,1),pages-2);we=ws+2}
  var pg="";for(var i=ws;i<=we;i++)pg+='<button type="button" data-p="'+i+'"'+(i===page?' aria-current="page"':'')+' aria-label="หน้า '+i+'">'+i+'</button>';
  el.innerHTML='<div class="agwrap"><button type="button" class="ag__b ag__b--l" data-d="-1" aria-label="หน้าก่อนหน้า"'+(page===1?' disabled':'')+'>'+I.chL+'</button><div class="agrid">'+cur.map(cardHTML).join("")+'</div><button type="button" class="ag__b ag__b--r" data-d="1" aria-label="หน้าถัดไป"'+(page===pages?' disabled':'')+'>'+I.chR+'</button></div>'+
   '<nav class="pager" aria-label="แบ่งหน้า">'+'<button type="button" data-p="'+(page-1)+'"'+(page===1?' disabled':'')+' aria-label="หน้าก่อนหน้า">«</button>'+pg+'<button type="button" data-p="'+(page+1)+'"'+(page===pages?' disabled':'')+' aria-label="หน้าถัดไป">»</button>'+'</nav>'+
   '<p class="cap" style="text-align:center;margin-top:16px">'+(fQ?'ผลการค้นหา “'+esc(fQ)+'” · ':'')+'แสดง '+cur.length+' จาก '+arr.length+' รายการ</p>';
  el.querySelectorAll(".ag__b").forEach(function(b){b.onclick=function(){
    var to=page+(+b.dataset.d);if(to<1||to>pages)return;page=to;paintList();
    var g=el.querySelector(".agrid");
    if(g&&g.animate&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches)g.animate([{opacity:0,transform:"translateX("+(+b.dataset.d*48)+"px)"},{opacity:1,transform:"none"}],{duration:380,easing:"cubic-bezier(.22,.8,.25,1)"});
  }});
  el.querySelectorAll(".pager button").forEach(function(b){b.onclick=function(){page=+b.dataset.p;paintList();V.getElementById("catsel").scrollIntoView({block:"start"})}});
}
function bindList(){
  paintList();hHead=0;
  var hero=V.getElementById("hero");
  function auto(){clearInterval(hTimer);hTimer=setInterval(function(){if(!V.getElementById("hero")){clearInterval(hTimer);return}heroGo(hHead+1)},6500)}
  V.getElementById("hprev").onclick=function(){heroGo(hHead-1);auto()};
  V.getElementById("hnext").onclick=function(){heroGo(hHead+1);auto()};
  hero.querySelectorAll(".hero__dots button").forEach(function(b){b.onclick=function(){heroGo(+b.dataset.i);auto()}});
  hero.addEventListener("mouseenter",function(){clearInterval(hTimer)});hero.addEventListener("mouseleave",auto);
  if(!window.matchMedia("(prefers-reduced-motion:reduce)").matches)auto();
  bindCat();
  var qi=V.getElementById("q"),qx=V.getElementById("qx");
  qi.oninput=function(e){fQ=e.target.value.trim();qx.hidden=!fQ;page=1;paintList()};
  qx.onclick=function(){qi.value="";fQ="";qx.hidden=true;page=1;paintList();qi.focus()};
  /* กดตรงไหนของช่องค้นหา (ขอบ/ไอคอน) ก็พิมพ์ได้ทันที */
  var qf=qi.closest(".search");
  if(qf)qf.addEventListener("mousedown",function(e){if(e.target===qi||(qx&&qx.contains(e.target)))return;e.preventDefault();qi.focus()});
}

/* ============ DETAIL ============ */
var liked={};
/* ===== หน้ารายละเอียดข่าว: ฝั่งซ้ายเนื้อข่าว / ฝั่งขวาบอร์ด "ข่าวอื่นที่น่าสนใจ" ห้อยลงมา (สไตล์ใน css/components/news-detail.css) ===== */
var HB_PER=6,hbPage=0;
var HB_TILT=[-2.6,2.2,2.0,-2.4,-1.8,2.4],HB_AMP=[1.3,1.6,1.9,1.5,1.2,1.7],HB_DUR=[7.4,8.6,6.6,9.2,8.0,7.0];
var DP_DEFS='<svg class="dp-defs" aria-hidden="true" focusable="false"><defs>'+
 '<linearGradient id="grGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset="1" stop-color="#D99A12"/></linearGradient>'+
 '<linearGradient id="fmSep" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#8E69DA"/><stop offset="1" stop-color="#D9CBFA"/></linearGradient>'+
 '<linearGradient id="fmCor" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3B0A6B"/><stop offset="1" stop-color="#7A3FB5"/></linearGradient>'+
 '<linearGradient id="fmLeaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6BBF59"/><stop offset="1" stop-color="#2F7D3A"/></linearGradient>'+
 '<symbol id="fm" viewBox="-50 -50 100 100">'+
 '<g fill="url(#fmSep)" stroke="rgba(59,10,107,.18)" stroke-width=".6"><path id="fmP" d="M0 -2C-16 -10 -17 -33 0 -48C17 -33 16 -10 0 -2Z"/><use href="#fmP" transform="rotate(72)"/><use href="#fmP" transform="rotate(144)"/><use href="#fmP" transform="rotate(216)"/><use href="#fmP" transform="rotate(288)"/></g>'+
 '<g stroke="rgba(255,255,255,.6)" stroke-width=".9" fill="none" stroke-linecap="round"><path id="fmV" d="M0 -8V-36"/><use href="#fmV" transform="rotate(72)"/><use href="#fmV" transform="rotate(144)"/><use href="#fmV" transform="rotate(216)"/><use href="#fmV" transform="rotate(288)"/></g>'+
 '<g fill="url(#fmCor)"><ellipse id="fmC" cx="0" cy="-9" rx="6.8" ry="10.5"/><use href="#fmC" transform="rotate(72)"/><use href="#fmC" transform="rotate(144)"/><use href="#fmC" transform="rotate(216)"/><use href="#fmC" transform="rotate(288)"/></g>'+
 '<circle r="3.4" fill="#FFF3C4"/></symbol>'+
 '<symbol id="fmLf" viewBox="0 0 40 60"><path d="M20 2C36 18 36 44 20 58C4 44 4 18 20 2Z" fill="url(#fmLeaf)"/><path d="M20 8V54" stroke="rgba(255,255,255,.45)" stroke-width="1.4" fill="none"/></symbol>'+
 '<symbol id="grStar" viewBox="-50 -50 100 100"><path d="M0-46C4-14 14-4 46 0 14 4 4 14 0 46-4 14-14 4-46 0-14-4-4-14 0-46z" fill="url(#grGold)"/></symbol>'+
 '</defs></svg>';
var DP_CLIP='<span class="dp-clip" aria-hidden="true"><svg viewBox="0 0 110 132"><defs>'+
 '<linearGradient id="cBoard" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7A2BBF"/><stop offset="1" stop-color="#2A0750"/></linearGradient>'+
 '<linearGradient id="cSkull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4B1288"/><stop offset="1" stop-color="#1F0440"/></linearGradient>'+
 '<linearGradient id="cGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE9A0"/><stop offset=".5" stop-color="#FBBF24"/><stop offset="1" stop-color="#B8820E"/></linearGradient></defs>'+
 '<path d="M25 52v20c0 11 13 18 30 18s30-7 30-18V52L55 64z" fill="url(#cSkull)" stroke="#FBBF24" stroke-width="1.2" stroke-linejoin="round"/>'+
 '<path d="M25 70c8 8 22 11 30 11s22-3 30-11" fill="none" stroke="url(#cGold)" stroke-width="3" stroke-linecap="round"/>'+
 '<path d="M5 40 55 63 105 40V47L55 70 5 47z" fill="#1F0440"/>'+
 '<path d="M55 14 105 37 55 60 5 37z" fill="url(#cBoard)" stroke="#FBBF24" stroke-width="2" stroke-linejoin="round"/>'+
 '<path d="M55 14 105 37 55 37z" fill="rgba(255,255,255,.14)"/>'+
 '<path d="M55 37 94 44V96" fill="none" stroke="url(#cGold)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'+
 '<path d="M94 92c-5 2-7 8-6 20h12c1-12-1-18-6-20z" fill="url(#cGold)" stroke="#8E6A12" stroke-width="1"/>'+
 '<path d="M90 100v12M94 100v12M98 100v12" stroke="rgba(120,80,5,.5)" stroke-width="1.2"/>'+
 '<rect x="90" y="88" width="8" height="7" rx="2" fill="url(#cGold)" stroke="#8E6A12" stroke-width="1"/>'+
 '<circle cx="55" cy="37" r="5" fill="url(#cGold)" stroke="#8E6A12" stroke-width="1"/></svg></span>';
function dpRibbon(n){
  return '<span class="dp-rib"><span class="dp-rib__fold" aria-hidden="true"></span><span class="dp-rib__body">'+
   '<span class="dp-rib__seal" aria-hidden="true">'+I.tag+'</span><span class="dp-rib__t">'+esc(n.cat)+'</span>'+
   '<span class="dp-rib__tw" aria-hidden="true"><svg viewBox="0 0 100 100" class="s1"><use href="#grStar"/></svg><svg viewBox="0 0 100 100" class="s2"><use href="#grStar"/></svg><svg viewBox="0 0 100 100" class="s3"><use href="#grStar"/></svg></span>'+
   '</span></span>';
}
/* ลำดับการ์ดคงที่ทุกข่าว: ชุดละ 6 ตามลำดับ ALL เสมอ ทุกช่องอยู่ที่เดิมเสมอ เปลี่ยนเมื่อกดข้ามชุดเท่านั้น */
var hbCat="ทั้งหมด";
/* หมวดหมู่ (ป้ายห้อยจากเถาวัลย์): รายการหมวดจาก ALL เรียงตามลำดับที่พบ + จำนวนข่าว */
function hbCats(){
  var m={},o=["ทั้งหมด"];
  ALL.forEach(function(x){if(m[x.cat]===undefined){m[x.cat]=0;o.push(x.cat)}m[x.cat]++});
  return o.map(function(c){return {c:c,n:c==="ทั้งหมด"?ALL.length:m[c]}});
}
function hbRel(n){return hbCat==="ทั้งหมด"?ALL:ALL.filter(function(x){return x.cat===hbCat})}
function hbPageItems(page,curId){var L=hbRel();return L.slice(page*HB_PER,page*HB_PER+HB_PER)}
function hbCard(x,slot){
  return '<a class="hc" href="#news-'+x.id+'" style="--tilt:'+HB_TILT[slot]+'deg;--i:'+slot+'" aria-label="'+esc(x.title)+'">'+
   '<span class="hc__img">'+imgTag(x,"")+'<span class="chip-n">'+esc(x.cat)+'</span></span>'+
   '<span class="hc__body"><span class="hc__t">'+esc(x.title)+'</span><span class="hc__d">'+esc(x.desc)+'</span>'+
   '<span class="hc__f"><span class="hc__st"><span>'+dShort(x.date)+'</span><span><span class="sr-only">เข้าชม</span>'+I.eye+fmt(x.views)+'</span><span class="lk"><span class="sr-only">กดใจ</span>'+I.heart+fmt(x.likes)+'</span></span><span class="hc__more">อ่านต่อ'+I.arR+'</span></span>'+
   '<span class="hc__sdg" aria-hidden="true">'+sdgOf(x).map(function(k){return '<img src="assets/images/sdg/sdg-'+k+'.jpg" alt="" loading="lazy" decoding="async">'}).join("")+'</span></span></a>';
}
/* โซ่ 2 ชั้น/คอลัมน์ ซ้อนกัน: ชั้นล่างห้อยต่อจากชั้นบน จึงแกว่งสะสมเหมือนลูกตุ้ม */
function hbChain(items,col){
  var html="",close="";
  for(var l=0;l<3;l++){
    var slot=l*2+col,x=items[slot];if(!x)break;
    var d=(0.3+slot*0.15).toFixed(2);
    html+='<div class="hb__link" style="--d:'+d+'s;--sd:'+(+d+0.7).toFixed(2)+'s;--amp:'+(HB_AMP[slot]*(col?-1:1))+'deg;--dur:'+HB_DUR[slot]+'s"><div class="hb__rope" aria-hidden="true"></div>'+hbCard(x,slot);
    close+='</div>';
  }
  return html+close;
}
function hbCols(rel,mode,curId){
  var items=hbPageItems(hbPage,curId);
  if(!items.length)return '<p class="hb__empty">ยังไม่มีข่าวอื่นในหมวดนี้</p>';
  return '<div class="hb__chain" data-flip="'+mode+'">'+hbChain(items,0)+'</div><div class="hb__chain" data-flip="'+mode+'">'+hbChain(items,1)+'</div>';
}
function hbDots(pages){var d="";for(var i=0;i<pages;i++)d+='<i class="'+(i===hbPage?"on":"")+'"></i>';return d}
/* ป้ายหมวดหมู่ห้อยจากเถาวัลย์ (มุมขวาของคาน) + เถาตกแต่งมุมซ้าย: กดแล้วป้ายพลิกเป็นแนวนอนและคลี่เป็น Dropdown */
var HB_CHEV='<svg class="ht__chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
var HB_CK='<svg class="ck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
function hbTagList(){
  return hbCats().map(function(o,i){
    return '<li role="option" id="hto'+i+'" data-i="'+i+'" style="--i:'+i+'" aria-selected="'+(o.c===hbCat)+'"><span class="nm">'+esc(o.c)+'</span><small>'+o.n+'</small>'+HB_CK+'</li>';
  }).join("");
}
function hbTagHTML(){
  return '<div class="ht" id="ht"><div class="ht__sw"><svg class="hv" viewBox="0 0 70 62" aria-hidden="true"><path class="st" d="M35 0C18 10 52 20 35 32S20 48 35 60"/>'+
   '<use class="lf" style="--ld:.8s" href="#fmLf" x="19" y="8" width="13" height="19" transform="rotate(-40 25 17)"/><use class="lf" style="--ld:.95s" href="#fmLf" x="40" y="17" width="13" height="19" transform="rotate(48 46 26)"/>'+
   '<use class="lf" style="--ld:1.1s" href="#fmLf" x="18" y="34" width="13" height="19" transform="rotate(-48 24 43)"/><use class="lf" style="--ld:1.25s" href="#fmLf" x="40" y="40" width="12" height="18" transform="rotate(40 46 49)"/></svg>'+
   '<div class="ht__card" id="htCard"><span class="ht__ring" aria-hidden="true"></span>'+
   '<button class="ht__btn" type="button" id="htBtn" aria-haspopup="listbox" aria-expanded="false" aria-controls="htList" aria-label="เลือกหมวดหมู่ข่าว"><span class="ht__lbl">หมวดหมู่</span><span class="ht__val" id="htVal">'+esc(hbCat)+'</span>'+HB_CHEV+'</button>'+
   '<ul class="ht__list" id="htList" role="listbox" tabindex="-1" aria-label="หมวดหมู่ข่าว">'+hbTagList()+'</ul></div></div></div>'+
   '<div class="hd" aria-hidden="true"><div class="hd__sw"><svg class="hv" viewBox="0 0 70 92"><path class="st" d="M35 0C52 12 18 24 35 38S52 62 35 78"/>'+
   '<use class="lf" style="--ld:.85s" href="#fmLf" x="42" y="10" width="13" height="19" transform="rotate(48 48 19)"/><use class="lf" style="--ld:1s" href="#fmLf" x="16" y="22" width="13" height="19" transform="rotate(-44 22 31)"/>'+
   '<use class="lf" style="--ld:1.15s" href="#fmLf" x="42" y="42" width="13" height="19" transform="rotate(44 48 51)"/><use class="lf" style="--ld:1.3s" href="#fmLf" x="16" y="56" width="12" height="18" transform="rotate(-40 22 65)"/>'+
   '<use class="fl" style="--ld:1.5s" href="#fm" x="22" y="68" width="26" height="26"/></svg></div></div>';
}
function boardHTML(n,keep){
  var rel=hbRel(n),pages=Math.max(1,Math.ceil(rel.length/HB_PER));
  if(hbPage>=pages)hbPage=0;
  return '<aside class="dp__side" aria-labelledby="hbh"><div class="hb'+(keep?' hb--keep':'')+'" id="hb">'+
   '<div class="hb__rail" aria-hidden="true"><div class="hb__vine" id="hbVine"></div></div>'+hbTagHTML()+
   '<div class="hb__root"><div class="hb__ropes" aria-hidden="true"><i></i><i></i></div>'+
   '<div class="hb__sign"><span class="hb__roll hb__roll--l" aria-hidden="true"></span><span class="hb__roll hb__roll--r" aria-hidden="true"></span>'+
   '<div class="hb__paper"><span class="hb__shine" aria-hidden="true"></span><h2 class="hb__h" id="hbh">ข่าวอื่นที่น่าสนใจ</h2><span class="hb__rule" aria-hidden="true"></span></div></div>'+
   '<div class="hb__cols" id="hbCols">'+hbCols(rel,"",n.id)+'</div></div>'+
   '<div class="hb__pager" id="hbPager"'+(pages<2?' hidden':'')+'><button class="hb__btn" type="button" id="hbPrev" aria-label="ข่าวชุดก่อนหน้า">'+I.chL+'</button>'+
   '<div class="hb__pg" role="status" aria-live="polite"><span id="hbPg">หน้า '+(hbPage+1)+'/'+pages+'</span><span class="hb__dots" id="hbDots" aria-hidden="true">'+hbDots(pages)+'</span></div>'+
   '<button class="hb__btn" type="button" id="hbNext" aria-label="ข่าวชุดถัดไป">'+I.chR+'</button></div>'+
  '</div></aside>';
}
function detailHTML(n,keep){
  var linkBtn=n.real?'<a class="btn btn--outline" href="'+n.real+'" target="_blank" rel="noopener noreferrer">ดูประกาศต้นฉบับ'+I.ext+'<span class="sr-only"> (เปิดในแท็บใหม่)</span></a>':'';
  var notice='';
  return '<section class="vwrap vwrap--d"><div class="dp">'+DP_DEFS+'<div class="dp__main"><article class="article">'+DP_CLIP+
  '<nav class="crumb" aria-label="Breadcrumb"><a href="#news">หน้าแรก</a><span aria-hidden="true">/</span><a href="#news-all">ข่าวทั้งหมด</a><span aria-hidden="true">/</span><span aria-current="page">รายละเอียดข่าว</span></nav>'+
  '<div class="dp-tags">'+dpRibbon(n)+(n.real?'<span class="badge">มีลิงก์ข่าวจริง</span>':'')+'</div>'+
  '<h1>'+esc(n.title)+'</h1>'+
  '<div class="ameta"><span>'+I.cal+dLong(n.date)+'</span><span>'+I.eye+fmt(n.views)+' ครั้ง</span><span>'+I.heart+'<span id="lk">'+fmt(n.likes+(liked[n.id]?1:0))+'</span></span><span>โดย บัณฑิตวิทยาลัย ม.พะเยา</span></div>'+
  '<div class="hero">'+imgTag(n,n.title)+'</div>'+
  (n.real?'<p class="cap">ภาพประกาศจากต้นฉบับ</p>':'')+
  '<div class="prose">'+n.p.map(function(t){return'<p>'+esc(t)+'</p>'}).join("")+'</div>'+
  '<aside class="facts" aria-labelledby="fh"><h2 id="fh">รายละเอียดสำคัญ</h2><dl>'+n.facts.map(function(f){return'<dt>'+esc(f[0])+'</dt><dd>'+esc(f[1])+'</dd>'}).join("")+'</dl></aside>'+
  '<div class="actions">'+sdgRow(n,"csdg csdg--a")+'<div class="actbar"><button class="btn actbar__like'+(liked[n.id]?' liked':'')+'" id="likeb" type="button" aria-pressed="'+!!liked[n.id]+'" aria-label="กดใจ" title="กดใจ">'+I.heart+'</button><span class="actbar__sep" aria-hidden="true"></span>'+shareHTML()+'</div>'+linkBtn+'</div>'+notice+
  '</article></div>'+boardHTML(n,keep)+'</div></section>'
}
/* แชร์ข่าว: Facebook / Instagram / LINE (ลิงก์แชร์ทางการของแต่ละแพลตฟอร์ม)
   Instagram ไม่มีลิงก์แชร์ผ่านเว็บ: มือถือเปิดหน้าต่างแชร์ของเครื่อง (เลือก Instagram ได้) / คอมพิวเตอร์คัดลอกลิงก์แล้วเปิด Instagram */
var SHARE_ICO={
 fb:'<svg class="sh-i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z"/></svg>',
 ig:'<svg class="sh-i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor"/></svg>',
 ln:'<svg class="sh-i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 3.5c-4.9 0-8.9 3.1-8.9 7 0 3.5 3.1 6.4 7.3 6.9.3.1.7.2.8.5.1.3.1.7 0 1l-.1.8c0 .3-.2 1.1 1 .6 1.2-.5 6.3-3.7 8.6-6.3 1.6-1.7 2.3-3.5 2.3-5.5 0-3.9-4-7-9-7zm-3.7 8.8H6.7c-.2 0-.4-.2-.4-.4V8.6c0-.2.2-.4.4-.4s.4.2.4.4v3.3h1.2c.2 0 .4.2.4.4s-.2.4-.4.4zm1.6-.4c0 .2-.2.4-.4.4s-.4-.2-.4-.4V8.6c0-.2.2-.4.4-.4s.4.2.4.4v3.3zm4.2 0c0 .2-.1.3-.3.4h-.1c-.1 0-.2-.1-.3-.2l-1.7-2.3v2.1c0 .2-.2.4-.4.4s-.4-.2-.4-.4V8.6c0-.2.1-.3.3-.4h.1c.1 0 .2.1.3.2l1.7 2.3V8.6c0-.2.2-.4.4-.4s.4.2.4.4v3.3zm2.7-2.4c.2 0 .4.2.4.4s-.2.4-.4.4h-1.2v.8h1.2c.2 0 .4.2.4.4s-.2.4-.4.4h-1.6c-.2 0-.4-.2-.4-.4V8.6c0-.2.2-.4.4-.4h1.6c.2 0 .4.2.4.4s-.2.4-.4.4h-1.2v.8h1.2z"/></svg>'
};
function shareHTML(){
  return '<div class="share" role="group" aria-label="แชร์ข่าวนี้"><span class="share__l">แชร์</span>'+
  '<button class="share__b share__b--fb" type="button" data-share="fb" aria-label="แชร์ข่าวนี้ไปที่ Facebook (เปิดหน้าต่างใหม่)">'+SHARE_ICO.fb+'</button>'+
  '<button class="share__b share__b--ig" type="button" data-share="ig" aria-label="แชร์ข่าวนี้ไปที่ Instagram">'+SHARE_ICO.ig+'</button>'+
  '<button class="share__b share__b--ln" type="button" data-share="ln" aria-label="แชร์ข่าวนี้ไปที่ LINE (เปิดหน้าต่างใหม่)">'+SHARE_ICO.ln+'</button>'+
  '<span class="share__t" id="sht" role="status" aria-live="polite"></span></div>'
}
function shareUrl(n){var u=window.location.href.split("#")[0];return u+"#news-"+n.id}
function copyText(t){
  function legacy(){return new Promise(function(ok,no){try{var a=document.createElement("textarea");a.value=t;a.setAttribute("readonly","");a.style.cssText="position:fixed;opacity:0;top:0;left:0";document.body.appendChild(a);a.select();var r=document.execCommand("copy");a.remove();r?ok():no()}catch(e){no()}})}
  if(navigator.clipboard&&navigator.clipboard.writeText&&window.isSecureContext){return navigator.clipboard.writeText(t).catch(legacy)}
  return legacy()
}
function bindShare(n){
  var box=V.querySelector(".share");if(!box)return;
  var tip=V.getElementById("sht"),tm=0;
  function say(t){tip.textContent=t;clearTimeout(tm);tm=setTimeout(function(){tip.textContent=""},4500)}
  function pop(u){var w=window.open(u,"_blank","noopener,noreferrer,width=640,height=640");if(!w)say("เบราว์เซอร์บล็อกหน้าต่างแชร์ กรุณาอนุญาตป๊อปอัป")}
  box.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("[data-share]");if(!b)return;
    var k=b.getAttribute("data-share"),url=shareUrl(n),enc=encodeURIComponent(url);
    if(k==="fb"){pop("https://www.facebook.com/sharer/sharer.php?u="+enc)}
    else if(k==="ln"){pop("https://social-plugins.line.me/lineit/share?url="+enc+"&text="+encodeURIComponent(n.title))}
    else{
      if(navigator.share&&/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)){
        navigator.share({title:n.title,text:n.title,url:url}).catch(function(){});
      }else{
        copyText(url).then(function(){say("คัดลอกลิงก์แล้ว วางในโพสต์หรือแชตของ Instagram ได้เลย");pop("https://www.instagram.com/")},function(){say("คัดลอกลิงก์ไม่สำเร็จ: "+url)});
      }
    }
  });
}
function bindDetail(n){
  var b=V.getElementById("likeb");
  b.onclick=function(){liked[n.id]=!liked[n.id];b.classList.toggle("liked",liked[n.id]);b.setAttribute("aria-pressed",!!liked[n.id]);V.getElementById("lk").textContent=fmt(n.likes+(liked[n.id]?1:0))};
  bindShare(n);
  bindBoard(n);
}
/* ดอกฟ้ามุ่ยและใบไม้พันคานไม้ (ทุกชิ้นอยู่ในแนวคาน ไม่บังป้ายหรือการ์ด) */
function hbBloom(host,x,y,sz,rot,d,dur,kind){
  var el=document.createElementNS("http://www.w3.org/2000/svg","svg"),leaf=kind==="fmLf";
  el.setAttribute("class",leaf?"hb-leaf":"hb-bloom");el.setAttribute("aria-hidden","true");
  el.style.cssText="left:"+x+";top:"+y+"px;width:"+sz+"px;height:"+(leaf?sz*1.5:sz)+"px;--r:"+rot+"deg;--bd:"+d+"s;--bdur:"+dur+"s;transform:translate(-50%,-50%) rotate("+rot+"deg)";
  el.innerHTML='<use href="#'+kind+'"/>';host.appendChild(el);
}
function hbVine(v){
  if(!v)return;
  var NS="http://www.w3.org/2000/svg",st=document.createElementNS(NS,"svg");
  st.setAttribute("class","hb__stem");st.setAttribute("viewBox","0 0 600 60");st.setAttribute("preserveAspectRatio","none");st.setAttribute("aria-hidden","true");
  var p="M0 30",x=0,k=0;
  while(x<600){var nx=x+30;p+=" C"+(x+10)+" "+(k%2?46:14)+","+(nx-10)+" "+(k%2?14:46)+","+nx+" 30";x=nx;k++}
  st.innerHTML='<path d="'+p+'"/>';v.appendChild(st);
  [[8,-35],[20,150],[33,-40],[47,145],[61,-30],[75,140],[88,-40]].forEach(function(a,i){hbBloom(v,a[0]+"%",28,19,a[1],0.25+i*0.04,6+i%3,"fmLf")});
  [[5,32],[26,34],[44,30],[64,34],[82,32],[96,30]].forEach(function(a,i){hbBloom(v,a[0]+"%",26,a[1],(i*47)%72,0.4+i*0.06,5+i%4,"fm")});
}
var hbOut=null;
function bindBoard(n){
  var cols=V.getElementById("hbCols");if(!cols)return;
  var busy=false;
  function pagesOf(){return Math.max(1,Math.ceil(hbRel(n).length/HB_PER))}
  hbVine(V.getElementById("hbVine"));
  function paint(mode){
    var pages=pagesOf();if(hbPage>=pages)hbPage=0;
    cols.innerHTML=hbCols(hbRel(n),mode,n.id);
    V.getElementById("hbPg").textContent="หน้า "+(hbPage+1)+"/"+pages;
    V.getElementById("hbDots").innerHTML=hbDots(pages);
    var pg=V.getElementById("hbPager");if(pg)pg.hidden=pages<2;
  }
  function flip(p){
    if(busy)return;busy=true;
    var pages=pagesOf();
    if(REDUCE){hbPage=(p+pages)%pages;paint("");busy=false;return}
    cols.querySelectorAll(".hb__chain").forEach(function(c){c.setAttribute("data-flip","out")});
    setTimeout(function(){
      hbPage=(p+pages)%pages;paint("in");
      /* คง data-flip="in" ไว้ เพื่อไม่ให้ animation ปล่อยเชือกเล่นซ้ำ */
      setTimeout(function(){busy=false},1100);
    },320+6*70);
  }
  V.getElementById("hbPrev").onclick=function(){flip(hbPage-1)};
  V.getElementById("hbNext").onclick=function(){flip(hbPage+1)};

  /* ----- ป้ายหมวดหมู่ ----- */
  var ht=V.getElementById("ht"),btn=V.getElementById("htBtn"),list=V.getElementById("htList"),val=V.getElementById("htVal"),board=V.getElementById("hb");
  if(hbOut){document.removeEventListener("pointerdown",hbOut);hbOut=null}
  if(!ht||!btn||!list)return;
  var cs=hbCats(),act=Math.max(0,cs.map(function(o){return o.c}).indexOf(hbCat)),open=false;
  function mark(i){
    act=i;[].forEach.call(list.children,function(li,j){li.classList.toggle("is-act",j===i)});
    list.setAttribute("aria-activedescendant","hto"+i);
  }
  function setOpen(on,back){
    open=on;ht.classList.toggle("is-open",on);board.classList.toggle("is-ht-open",on);btn.setAttribute("aria-expanded",on);
    if(!REDUCE){ht.classList.remove("is-swing");void ht.offsetWidth;ht.classList.add("is-swing")}
    if(on){mark(Math.max(0,cs.map(function(o){return o.c}).indexOf(hbCat)));setTimeout(function(){list.focus({preventScroll:true})},60)}
    else if(back)btn.focus({preventScroll:true});
  }
  function pick(i){
    var c=cs[i].c;
    if(c!==hbCat){
      hbCat=c;val.textContent=c;
      [].forEach.call(list.children,function(li,j){li.setAttribute("aria-selected",j===i)});
      busy=false;hbPage=0;
      /* เปลี่ยนชุดการ์ดเหมือนพลิกหน้า: ชุดเดิมหมุนออก ชุดใหม่หมุนเข้า */
      if(REDUCE)paint("");
      else{
        cols.querySelectorAll(".hb__chain").forEach(function(x){x.setAttribute("data-flip","out")});
        busy=true;
        setTimeout(function(){paint("in");setTimeout(function(){busy=false},1100)},320+6*70);
      }
    }
    setTimeout(function(){setOpen(false,true)},140);
  }
  btn.addEventListener("click",function(){setOpen(!open)});
  list.addEventListener("click",function(e){var li=e.target.closest("li");if(li)pick(+li.dataset.i)});
  list.addEventListener("mousemove",function(e){var li=e.target.closest("li");if(li&&+li.dataset.i!==act)mark(+li.dataset.i)});
  list.addEventListener("keydown",function(e){
    var k=e.key,L=cs.length;
    if(k==="ArrowDown"||k==="ArrowRight"){e.preventDefault();mark((act+1)%L)}
    else if(k==="ArrowUp"||k==="ArrowLeft"){e.preventDefault();mark((act-1+L)%L)}
    else if(k==="Home"){e.preventDefault();mark(0)}
    else if(k==="End"){e.preventDefault();mark(L-1)}
    else if(k==="Enter"||k===" "){e.preventDefault();pick(act)}
    else if(k==="Escape"||k==="Tab"){setOpen(false,k==="Escape")}
  });
  hbOut=function(e){if(open&&e.composedPath().indexOf(ht)<0)setOpen(false)};
  document.addEventListener("pointerdown",hbOut);
}

var hostH=document.getElementById("nv-home"),hostV=document.getElementById("nv-view");
if(!hostH||!hostV)return;
var H=hostH.attachShadow({mode:"open"}),V=hostV.attachShadow({mode:"open"}),STYLE="";
function setMode(on){document.documentElement.classList.toggle("nv-mode",on)}
var REDUCE=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,booted=false,flipEl=null;
function mkLayer(){
  if(flipEl){flipEl.remove();flipEl=null}
  var W=document.createElement("div");W.id="nv-flip";W.setAttribute("aria-hidden","true");
  W.style.cssText="position:fixed;inset:0;z-index:90;perspective:2400px;perspective-origin:0% 50%;pointer-events:none;overflow:hidden;contain:layout paint";
  document.body.appendChild(W);flipEl=W;return W;
}
var curKind="home",listY=0;

function ghostEl(html,src){
  var g=document.createElement("div");g.id="nv-ghost";g.style.cssText="position:absolute;left:"+src.left+"px;width:"+src.width+"px;top:"+src.top+"px";
  g.attachShadow({mode:"open"}).innerHTML=html;return g;
}
function pageLayer(html,src){
  var W=mkLayer();W.style.perspective="none";
  var u=document.createElement("div");u.style.cssText="position:absolute;inset:0;overflow:hidden;isolation:isolate;z-index:0;background:var(--desk,#EDE5F4)";
  u.appendChild(ghostEl(html,src));W.appendChild(u);return {W:W,base:u};
}
function blankSheet(){
  var dark=document.documentElement.getAttribute("data-theme")==="dark";
  var s=document.createElement("div");
  s.style.cssText="position:absolute;inset:0;z-index:2;border-radius:18px 18px 0 0;background:"+(dark?"#1B1025":"#FAF9F6")+";box-shadow:0 -30px 70px -8px rgba(27,16,37,.6),inset 0 0 0 2px "+(dark?"rgba(250,249,246,.14)":"rgba(59,10,107,.16)")+";will-change:transform";
  return s;
}
/* รายการ -> รายละเอียด: หน้าเปล่าขึ้นมาก่อน แล้วหน้ารายละเอียดขึ้นมาซ้อนทับ
   รายละเอียด -> รายการ: หน้าเปล่าขึ้นมาซ้อนทับเอง แล้วเลื่อนออกเผยหน้ารายการ */
function pageStack(forward,oldHTML,oldSrc,newHTML,newSrc){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||!Element.prototype.animate)return;
  var L=pageLayer(oldHTML,oldSrc),W=L.W,H2=innerHeight;
  var dimEl=document.createElement("i");dimEl.style.cssText="position:absolute;inset:0;z-index:1;background:rgba(27,16,37,.55);opacity:0";W.appendChild(dimEl);dimEl.animate([{opacity:0},{opacity:1}],{duration:520,fill:"forwards"});
  var blank=blankSheet();W.appendChild(blank);
  var done=function(){if(flipEl===W){W.remove();flipEl=null}};
  var up=[{transform:"translateY("+H2+"px)"},{transform:"translateY(0)"}];
  var a=blank.animate(up,{duration:650,easing:"cubic-bezier(.22,.75,.25,1)",fill:"forwards"});
  if(forward){
    a.onfinish=function(){setTimeout(function(){
      var n=document.createElement("div");n.style.cssText="position:absolute;inset:0;z-index:3;isolation:isolate;overflow:hidden;background:var(--desk,#EDE5F4);border-radius:18px 18px 0 0;box-shadow:0 -24px 60px -10px rgba(27,16,37,.45)";
      n.appendChild(ghostEl(newHTML,newSrc));W.appendChild(n);
      var b=n.animate(up,{duration:620,easing:"cubic-bezier(.22,.75,.25,1)",fill:"forwards"});
      b.onfinish=done;
    },380)};
  }else{
    a.onfinish=function(){
      L.base.remove();
      var b=blank.animate([{transform:"translateY(0)",opacity:1},{transform:"translateY("+H2+"px)",opacity:1}],{duration:600,delay:380,easing:"cubic-bezier(.5,0,.75,.4)",fill:"forwards"});
      dimEl.animate([{opacity:1},{opacity:0}],{duration:600,delay:380,fill:"forwards"});
      b.onfinish=done;
    };
  }
  setTimeout(done,2600);
}

function pageGeo(){
  var g=H.querySelector(".gnews");if(!g)return null;var r=g.getBoundingClientRect();
  var f=H.querySelector(".folder");if(!r.width||!f)return null;var fr=f.getBoundingClientRect();if(r.left<fr.left+fr.width*.5||r.top<0||r.bottom>innerHeight+400)return null;return {x:r.left,y:r.top,w:r.width,h:r.height};
}
function paperBg(){return document.documentElement.getAttribute("data-theme")==="dark"?"#1B1025":"#FAF9F6"}
/* สมุดโน้ต: หน้าข่าว (ขวา) พลิกไปซ้าย -> หน้ารายละเอียดเด้งซูมออกจากหน้าว่าง / ขากลับย่อเข้าหน้าว่างแล้วพลิกกลับ */
/* รายละเอียดข่าวขยายขึ้นจากหน้าโน้ตสีขาว: พื้นที่กระดาษขยายเต็มจอด้วย clip-path และเนื้อหาค่อย ๆ ซูมเข้าเล็กน้อยจากกลางโน้ต
   ไม่ย่อทั้งหน้า (จึงไม่เห็นกรอบ/พื้นหลังจิ๋วซ้อนในโน้ต) · rev=true คือย้อนกลับเข้าโน้ต */
function openFromNote(W,geo,viewHTML,viewSrc,rev,done){
  var vw=innerWidth,vh=innerHeight,rad="6px 26px 26px 6px";
  var from="inset("+geo.y+"px "+(vw-geo.x-geo.w)+"px "+(vh-geo.y-geo.h)+"px "+geo.x+"px round "+rad+")",to="inset(0px 0px 0px 0px round 0px)";
  var box=document.createElement("div");
  box.style.cssText="position:absolute;z-index:3;left:0;top:0;width:"+vw+"px;height:"+vh+"px;overflow:hidden;isolation:isolate;background:"+paperBg()+";will-change:clip-path";
  var c=document.createElement("div");
  c.style.cssText="position:absolute;inset:0;overflow:hidden;isolation:isolate;background:var(--desk,#EDE5F4);transform-origin:"+(geo.x+geo.w/2)+"px "+(geo.y+geo.h/2)+"px;will-change:transform,opacity";
  if(viewHTML)c.appendChild(ghostEl(viewHTML,viewSrc));
  box.appendChild(c);W.appendChild(box);
  var D=rev?620:820,E=rev?"cubic-bezier(.5,0,.75,.4)":"cubic-bezier(.22,.8,.25,1)";
  var k1=[{clipPath:from},{clipPath:to}],k2=[{opacity:0,transform:"scale(.82) translateY(36px)"},{opacity:1,transform:"scale(1) translateY(0)",offset:.6},{opacity:1,transform:"scale(1) translateY(0)"}];
  if(rev){k1.reverse();k2=[{opacity:1,transform:"scale(1) translateY(0)"},{opacity:1,transform:"scale(1) translateY(0)",offset:.4},{opacity:0,transform:"scale(.82) translateY(36px)"}]}
  var a=box.animate(k1,{duration:D,easing:E,fill:"forwards"});c.animate(k2,{duration:D,easing:E,fill:"forwards"});
  a.onfinish=function(){if(rev)box.remove();done()};
  return box;
}
function notebookFlip(forward,homeHTML,homeSrc,geo,viewHTML,viewSrc){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||!Element.prototype.animate||!geo)return;
  var W=mkLayer();W.style.perspective="2200px";W.style.perspectiveOrigin=(geo.x)+"px 50%";
  var vw=innerWidth,vh=innerHeight;
  var base=document.createElement("div");base.style.cssText="position:absolute;inset:0;overflow:hidden;isolation:isolate;z-index:0;background:var(--desk,#EDE5F4)";
  base.appendChild(ghostEl(homeHTML,homeSrc));W.appendChild(base);
  var rad="6px 26px 26px 6px";
  var blank=document.createElement("div");blank.style.cssText="position:absolute;z-index:1;left:"+geo.x+"px;top:"+geo.y+"px;width:"+geo.w+"px;height:"+geo.h+"px;border-radius:"+rad+";background:"+paperBg()+";box-shadow:inset 18px 0 24px -14px rgba(27,16,37,.35)";
  W.appendChild(blank);
  var sheet=document.createElement("div");
  sheet.style.cssText="position:absolute;z-index:2;left:"+geo.x+"px;top:"+geo.y+"px;width:"+geo.w+"px;height:"+geo.h+"px;transform-origin:0 50%;transform-style:preserve-3d;will-change:transform";
  var front=document.createElement("div");front.style.cssText="position:absolute;inset:0;overflow:hidden;border-radius:"+rad+";backface-visibility:hidden;-webkit-backface-visibility:hidden";
  front.appendChild(ghostEl(homeHTML,{left:homeSrc.left-geo.x,top:homeSrc.top-geo.y,width:homeSrc.width}));
  var shade=document.createElement("i");shade.style.cssText="position:absolute;inset:0;pointer-events:none;opacity:0;background:linear-gradient(90deg,rgba(27,16,37,.55),rgba(27,16,37,0) 70%)";front.appendChild(shade);
  var back=document.createElement("div");back.style.cssText="position:absolute;inset:0;border-radius:26px 6px 6px 26px;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateY(180deg);background:"+paperBg()+";box-shadow:inset -22px 0 30px -16px rgba(27,16,37,.35),0 10px 30px -10px rgba(27,16,37,.45)";
  sheet.appendChild(front);sheet.appendChild(back);W.appendChild(sheet);
  var s=Math.min(geo.w/vw,geo.h/vh),tx=geo.x+(geo.w-vw*s)/2,ty=geo.y+(geo.h-vh*s)/2;
  var from="translate("+tx+"px,"+ty+"px) scale("+s+")",to="translate(0,0) scale(1)";
  var done=function(){if(flipEl===W){W.remove();flipEl=null}};
  var detail=document.createElement("div");
  detail.style.cssText="position:absolute;z-index:3;left:0;top:0;width:"+vw+"px;height:"+vh+"px;overflow:hidden;isolation:isolate;transform-origin:0 0;background:var(--desk,#EDE5F4);will-change:transform";
  var FL=950,ZM=700,EASE_F="cubic-bezier(.45,.05,.25,1)",EASE_Z="cubic-bezier(.22,.8,.25,1)";
  var flipKF=function(rev){var a=[{transform:"rotateY(0deg)"},{transform:"rotateY(-88deg)",offset:.5},{transform:"rotateY(-180deg)"}];return rev?a.slice().reverse().map(function(k,i){return {transform:k.transform,offset:[0,.5,1][i]}}):a};
  if(forward){
    if(viewHTML)detail.appendChild(ghostEl(viewHTML,viewSrc));
    var f=sheet.animate(flipKF(false),{duration:FL,easing:EASE_F,fill:"forwards"});
    shade.animate([{opacity:0},{opacity:.9,offset:.5},{opacity:0}],{duration:FL,fill:"forwards"});
    f.onfinish=function(){openFromNote(W,geo,viewHTML,viewSrc,false,done)};
  }else{
    sheet.style.transform="rotateY(-180deg)";
    openFromNote(W,geo,viewHTML,viewSrc,true,function(){
      
      var f2=sheet.animate(flipKF(true),{duration:FL,easing:EASE_F,fill:"forwards"});
      shade.animate([{opacity:0},{opacity:.9,offset:.5},{opacity:0}],{duration:FL,fill:"forwards"});
      f2.onfinish=done;
    });
  }
  setTimeout(done,3200);
}
/* พลิกหน้ากระดาษแบบ 3D: บานพับอยู่ที่มุมบนซ้ายของหน้า แผ่นเดิมพลิกเฉียงขึ้นด้านบนเผยหน้าใหม่ด้านล่าง
   (forward=true) ส่วนตอนกดกลับ (forward=false) แผ่นของหน้าที่กลับไปพลิกลงมาทับในทิศทางย้อนกลับ
   มี Perspective, เงาบางๆ บนหน้าด้านล่างและบนแผ่น และด้านหลังกระดาษสีครีม · ไม่แตะเนื้อหา/Layout ของหน้าจริง */
function pageFlip(forward,oldHTML,oldSrc,newHTML,newSrc){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||!Element.prototype.animate)return;
  var W=mkLayer();W.style.perspective="2800px";W.style.perspectiveOrigin="0% 0%";
  var dark=document.documentElement.getAttribute("data-theme")==="dark",paper=dark?"#1B1025":"#FAF9F6";
  function face(html,src){var f=document.createElement("div");f.style.cssText="position:absolute;inset:0;overflow:hidden;isolation:isolate;background:var(--desk,#EDE5F4)";f.appendChild(ghostEl(html,src));return f}
  var under=face(forward?newHTML:oldHTML,forward?newSrc:oldSrc);under.style.zIndex="0";W.appendChild(under);
  var shade=document.createElement("i");shade.style.cssText="position:absolute;inset:0;z-index:1;pointer-events:none;opacity:0;background:linear-gradient(118deg,rgba(27,16,37,.42) 0%,rgba(27,16,37,.16) 38%,rgba(27,16,37,0) 72%)";W.appendChild(shade);
  var sheet=document.createElement("div");sheet.style.cssText="position:absolute;inset:0;z-index:2;transform-origin:0 0;transform-style:preserve-3d;will-change:transform";
  var front=face(forward?oldHTML:newHTML,forward?oldSrc:newSrc);front.style.backfaceVisibility="hidden";front.style.webkitBackfaceVisibility="hidden";
  var fs=document.createElement("i");fs.style.cssText="position:absolute;inset:0;pointer-events:none;opacity:0;background:linear-gradient(180deg,rgba(27,16,37,0) 45%,rgba(27,16,37,.28) 100%)";front.appendChild(fs);
  var back=document.createElement("div");back.style.cssText="position:absolute;inset:0;transform:rotateX(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;background:linear-gradient(0deg,"+paper+" 0%,"+(dark?"#241532":"#F1ECF5")+" 100%);box-shadow:inset 0 0 0 2px "+(dark?"rgba(250,249,246,.12)":"rgba(59,10,107,.14)");
  sheet.appendChild(front);sheet.appendChild(back);W.appendChild(sheet);
  var DUR=980,EASE="cubic-bezier(.45,.05,.25,1)",dir=forward?"normal":"reverse";
  var done=function(){if(flipEl===W){W.remove();flipEl=null}};
  var a=sheet.animate([
    {transform:"rotateX(0deg) rotateY(0deg) rotateZ(0deg)",opacity:1,offset:0},
    {transform:"rotateX(62deg) rotateY(-9deg) rotateZ(-3deg)",opacity:1,offset:.5},
    {transform:"rotateX(112deg) rotateY(-14deg) rotateZ(-7deg)",opacity:1,offset:.88},
    {transform:"rotateX(128deg) rotateY(-16deg) rotateZ(-8deg)",opacity:0,offset:1}
  ],{duration:DUR,easing:EASE,fill:"both",direction:dir});
  shade.animate([{opacity:0},{opacity:1,offset:.5},{opacity:0}],{duration:DUR,easing:"linear",fill:"both",direction:dir});
  fs.animate([{opacity:0},{opacity:1,offset:.4},{opacity:.2}],{duration:DUR,easing:"linear",fill:"both",direction:dir});
  a.onfinish=done;setTimeout(done,DUR+700);
}
/* ข่าวหนึ่ง -> อีกข่าวหนึ่ง: แผ่นข่าวเดิมพลิกเฉียงขึ้นไปมุมซ้ายบนเหมือนเปิดเอกสาร เผยแผ่นข่าวใหม่ด้านล่าง */
function leafFlip(oldHTML,src,oa){
  var na=V.querySelector(".dp__main");
  if(!na||REDUCE||!Element.prototype.animate)return;
  var nr=na.getBoundingClientRect(),dark=document.documentElement.getAttribute("data-theme")==="dark";
  var W=mkLayer();W.style.perspective="none";
  var sh=document.createElement("div");sh.style.cssText="position:absolute;left:"+nr.left+"px;top:"+nr.top+"px;width:"+nr.width+"px;height:"+nr.height+"px;filter:drop-shadow(8px 14px 18px rgba(40,6,70,.38))";
  var leaf=document.createElement("div");leaf.style.cssText="position:absolute;inset:0;transform-origin:0 0;transform-style:preserve-3d;will-change:transform";
  var front=document.createElement("div");
  front.style.cssText="position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;clip-path:inset(-90px -6px -40px -40px)";
  front.appendChild(ghostEl(oldHTML,{left:src.left-oa.left,width:src.width,top:src.top-oa.top}));
  var back=document.createElement("div");
  back.style.cssText="position:absolute;inset:0;border-radius:6px;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotate3d(1,-1,0,180deg);background:linear-gradient(135deg,rgba(59,10,107,"+(dark?0:.16)+"),rgba(59,10,107,0) 40%),"+paperBg()+";box-shadow:inset 0 0 0 1px "+(dark?"rgba(255,255,255,.12)":"rgba(59,10,107,.16)");
  leaf.appendChild(front);leaf.appendChild(back);sh.appendChild(leaf);W.appendChild(sh);
  var P="perspective(2600px) rotate3d(1,-1,0,";
  var a=leaf.animate([
    {transform:P+"0deg)",offset:0},
    {transform:P+"-16deg)",offset:.12},
    {transform:P+"-104deg)",offset:.55},
    {transform:P+"-176deg) translate(-3%,-3%)",opacity:1,offset:.86},
    {transform:P+"-180deg) translate(-6%,-6%)",opacity:0,offset:1}
  ],{duration:1650,easing:"cubic-bezier(.45,.05,.3,1)",fill:"forwards"});
  var done=function(){if(flipEl===W){W.remove();flipEl=null}};
  a.onfinish=done;setTimeout(done,1650+700);
}
var navStack=[];
function route(){
  clearTimeout(timer);
  var h=location.hash||"",m;var isBack=false;if(navStack.length>=2&&navStack[navStack.length-2]===h){navStack.pop();isBack=true}else if(navStack[navStack.length-1]!==h){navStack.push(h)}if(!/^#news-/.test(h))navStack=[h];
  var wasV=document.documentElement.classList.contains("nv-mode"),sy=window.scrollY;if(wasV&&curKind==="list")listY=sy;var prevKind=curKind,oaEl=(wasV&&curKind==="detail")?V.querySelector(".dp__main"):null,oaR=oaEl?oaEl.getBoundingClientRect():null;
  var hr=hostH.getBoundingClientRect(),vr=hostV.getBoundingClientRect();
  var oldHTML=wasV?V.innerHTML:H.innerHTML;var geoF=!wasV?pageGeo():null;
  var src=wasV?{left:vr.left,width:vr.width,top:-sy+(vr.top+sy)*0}:{left:hr.left,width:hr.width,top:hr.top};
  if(wasV){src.top=vr.top}
  var goV=false,dir="next";
  if(h==="#news-all"){setMode(true);V.innerHTML=STYLE+listHTML();bindList();window.scrollTo(0,(curKind==="detail"?listY:0));curKind="list";goV=true;dir="prev"}
  else if((m=h.match(/^#news-(\w+)$/))&&byId[m[1]]){setMode(true);var n=byId[m[1]],keep=wasV&&prevKind==="detail";if(!keep){hbPage=0;hbCat="ทั้งหมด"}V.innerHTML=STYLE+detailHTML(n,keep);bindDetail(n);window.scrollTo(0,0);curKind="detail";goV=true;dir="next"}
  else{setMode(false);curKind="home";restart();dir="prev";
    if(wasV&&h==="#news"){var s=document.getElementById("news");if(s){var de=document.documentElement,sb=de.style.scrollBehavior;de.style.scrollBehavior="auto";s.scrollIntoView();de.style.scrollBehavior=sb}}}
  document.documentElement.classList.toggle("nv-list",curKind==="list"); /* กล่องของขวัญ SDG แสดงเฉพาะหน้า "ข่าวทั้งหมด" */
  if(booted&&(wasV||goV)&&oldHTML&&!(wasV&&goV&&oldHTML===V.innerHTML)){if(!wasV&&goV){var vr3=hostV.getBoundingClientRect();var vv={left:vr3.left,width:vr3.width,top:vr3.top+window.scrollY};if(geoF){notebookFlip(true,oldHTML,src,geoF,V.innerHTML,vv)}else{pageStack(true,oldHTML,src,V.innerHTML,vv)}}else if(wasV&&!goV){var hr3=hostH.getBoundingClientRect();var g3=pageGeo();if(g3){notebookFlip(false,H.innerHTML,{left:hr3.left,width:hr3.width,top:hr3.top},g3,oldHTML,src)}else{pageStack(false,oldHTML,src,null,null)}}else if(oaR&&curKind==="detail"){leafFlip(oldHTML,src,oaR)}else{var vr2=hostV.getBoundingClientRect();pageFlip(dir==="next"&&!isBack,oldHTML,src,V.innerHTML,{left:vr2.left,width:vr2.width,top:vr2.top})}}
}
window.addEventListener("hashchange",route);
document.addEventListener("visibilitychange",function(){if(document.hidden){clearTimeout(timer)}else if(!document.documentElement.classList.contains("nv-mode")){restart()}});

/* ============ เริ่มทำงาน: โหลด CSS ของ Shadow DOM ก่อนแล้วจึงแสดงสมุด ============ */
function start(css){
  STYLE=css;
  H.innerHTML=STYLE+homeHTML();bindHome();
  window.addEventListener("hashchange",route);
  document.addEventListener("visibilitychange",function(){if(document.hidden){clearTimeout(timer)}else if(!document.documentElement.classList.contains("nv-mode")){restart()}});
  route();booted=true;
}
(function load(){
  var lk=document.getElementById("nv-shadow-css"),href=lk?lk.getAttribute("href"):"css/components/news-book-shadow.css";
  var lk2=document.getElementById("nv-detail-css"),href2=lk2?lk2.getAttribute("href"):"css/components/news-detail.css";
  var link='<link rel="stylesheet" href="'+href+'"><link rel="stylesheet" href="'+href2+'">';
  if(!window.fetch){start(link);return}
  function get(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(r.status);return r.text()})}
  Promise.all([get(href),get(href2)])
    .then(function(t){start("<style>"+t[0]+"\n"+t[1]+"</style>")})
    .catch(function(){start(link)});
})();

})();
