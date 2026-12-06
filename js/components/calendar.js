/* ==========================================================================
   Academic Calendar - University of Phayao Graduate School
   Data sourced from:
   1) ประกาศมหาวิทยาลัยพะเยา เรื่อง กำหนดปฏิทินการศึกษา ปีการศึกษา 2569
      สำหรับนิสิตระดับบัณฑิตศึกษา ภาคปกติ (reg.up.ac.th)
   2) ประกาศและข่าวสารบัณฑิตวิทยาลัย มหาวิทยาลัยพะเยา (grad.up.ac.th)
   ========================================================================== */

(function () {
  "use strict";

  var section = document.querySelector("[data-calendar]");
  if (!section) {
    return;
  }

  var grid = section.querySelector("[data-calendar-grid]");
  var weekdays = section.querySelector("[data-calendar-weekdays]");
  var monthLabel = section.querySelector("[data-calendar-month]");
  var layout = section.querySelector("[data-calendar-layout]");
  var details = section.querySelector("[data-calendar-details]");
  var selectedDateLabel = section.querySelector("[data-calendar-selected-date]");
  var eventList = section.querySelector("[data-calendar-events]");
  var emptyState = section.querySelector("[data-calendar-empty]");
  var prompt = section.querySelector("[data-calendar-prompt]");
  var frame = section.querySelector(".cb__frame");
  var book = section.querySelector("[data-calendar-book]");
  var side = section.querySelector("[data-calendar-side]");
  var countEl = section.querySelector("[data-calendar-count]");
  var yearEl = section.querySelector("[data-calendar-year]");
  var eraEl = section.querySelector("[data-calendar-era]");
  var acYearEl = section.querySelector("[data-calendar-acyear]");

  /* Staff Dialog Controls */
  var staffBtn = section.querySelector("[data-calendar-staff-btn]");
  var dialog = section.querySelector("[data-calendar-dialog]");
  var dialogClose = section.querySelector("[data-calendar-dialog-close]");
  var form = section.querySelector("[data-calendar-form]");
  var formHeading = section.querySelector("[data-form-heading]");
  var formMode = section.querySelector("[data-form-mode]");
  var formId = section.querySelector("[data-form-id]");
  var formTitle = section.querySelector("[data-form-title]");
  var formCategory = section.querySelector("[data-form-category]");
  var formStart = section.querySelector("[data-form-start]");
  var formEnd = section.querySelector("[data-form-end]");
  var formLink = section.querySelector("[data-form-link]");
  var formDesc = section.querySelector("[data-form-desc]");
  var formCancel = section.querySelector("[data-form-cancel]");
  var resetBtn = section.querySelector("[data-calendar-reset]");
  var tableList = section.querySelector("[data-calendar-table-list]");
  var eventCountEl = section.querySelector("[data-calendar-event-count]");
  var searchEl = section.querySelector("[data-calendar-search]");

  var LABELS = {
    th: {
      weekday: ["จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส.", "อา."],
      weekdayFull: [
        "วันจันทร์",
        "วันอังคาร",
        "วันพุธ",
        "วันพฤหัสบดี",
        "วันศุกร์",
        "วันเสาร์",
        "วันอาทิตย์"
      ],
      monthGrid: "ปฏิทิน",
      event: "กำหนดการ",
      viewEvent: "ไปยังบริการ / แบบฟอร์ม",
      download: "ดาวน์โหลดเอกสาร",
      promptDefault: "เลือกวันที่เพื่อดูรายละเอียดกำหนดการ",
      promptEmpty: "เดือนนี้ไม่มีกิจกรรมสำคัญของงานทะเบียนและบัณฑิตศึกษา",
      startEnd: "ช่วงเวลา",
      statusActive: "กำลังดำเนินการ",
      statusPast: "สิ้นสุดแล้ว",
      statusUpcoming: "เร็วๆ นี้"
    },
    en: {
      weekday: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      weekdayFull: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
      ],
      monthGrid: "Calendar",
      event: "Schedule",
      viewEvent: "Go to Service / Form",
      download: "Download document",
      promptDefault: "Select a date to view its schedule",
      promptEmpty: "No scheduled events for this month",
      startEnd: "Period",
      statusActive: "In Progress",
      statusPast: "Completed",
      statusUpcoming: "Upcoming"
    }
  };

  /* 4 หมวดสี: holiday=แดง, registrar=เหลือง, term=น้ำเงิน, activity=เขียว */
  var CAT = {
    holiday: { th: "วันหยุดราชการ / นักขัตฤกษ์ / งดการเรียนการสอน", en: "Holidays & No-class Days" },
    registrar: { th: "ช่วงเวลาสำคัญทางทะเบียน", en: "Registration Deadlines" },
    term: { th: "เปิด-ปิดภาคเรียน / ช่วงสอบ", en: "Semester & Examinations" },
    activity: { th: "กิจกรรมนักศึกษา / คำร้องทั่วไป", en: "Student Activities & Petitions" }
  };

  /* แปลงหมวดเดิมเป็น 4 หมวดใหม่ (รวมข้อมูลที่เคยบันทึกไว้ในเบราว์เซอร์) */
  var LEGACY_CAT = {
    gs1: "activity", review: "activity", petition: "activity", thesis: "activity", grant: "activity",
    exam: "term", register: "registrar"
  };
  var TERM_ID = /-(term-start|term-end|final-exam|qe\d?-exam)$/;
  var REGISTRAR_ID = /-(course-plan|schedule-announce|reg-prep|regular-reg|reg|late-reg|late-pay|defer-pay-final|defer-petition|drop-w|qe\d?-apply|qe\d?-late-apply)$/;

  function normalizeCategory(ev) {
    if (!ev) return ev;
    if (CAT[ev.category]) return ev;
    var id = String(ev.id || "");
    if (TERM_ID.test(id)) ev.category = "term";
    else if (REGISTRAR_ID.test(id)) ev.category = "registrar";
    else ev.category = LEGACY_CAT[ev.category] || "activity";
    return ev;
  }


  var DEFAULT_EVENTS = [
  {
    "id": "sem1-course-plan",
    "title": {
      "th": "วันสุดท้ายคณะส่งข้อมูลรายวิชาตามแผนการศึกษา ถึง กองบริการการศึกษา",
      "en": "Deadline for faculties to submit curriculum course offerings to Educational Services"
    },
    "category": "register",
    "date": "2026-03-02",
    "dateEnd": "2026-03-02",
    "description": {
      "th": "คณะส่งข้อมูลรายวิชาที่จะเปิดสอนตามแผนการศึกษาสำหรับภาคการศึกษาต้น ปีการศึกษา 2569",
      "en": "Faculties submit course offering plans for Semester 1/2026."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem1-transfer-docs",
    "title": {
      "th": "วันสุดท้ายของการรับเอกสารขอโอนย้ายสถานศึกษา",
      "en": "Deadline for accepting university transfer documents"
    },
    "category": "petition",
    "date": "2026-05-15",
    "dateEnd": "2026-05-15",
    "description": {
      "th": "กำหนดการวันสุดท้ายสำหรับการยื่นเอกสารขอโอนย้ายสถานศึกษาเข้าศึกษาในระดับบัณฑิตศึกษา",
      "en": "Final day for submitting institution transfer documentation."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem1-credit-transfer",
    "title": {
      "th": "นิสิตยื่นคำร้องขอเทียบโอนรายวิชาและผลการเรียนจากสถานศึกษาเดิม (UP06)",
      "en": "Students submit course and credit transfer requests (UP06)"
    },
    "category": "petition",
    "date": "2026-05-15",
    "dateEnd": "2026-06-15",
    "description": {
      "th": "ยื่นคำร้องเทียบโอนรายวิชาและผลการเรียนตามแบบฟอร์ม UP06 ณ คณะต้นสังกัด",
      "en": "Submit credit transfer request form UP06 at the faculty."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem1-faculty-transfer",
    "title": {
      "th": "นิสิตยื่นคำร้องขอย้ายคณะ หลักสูตร และแผนการศึกษา",
      "en": "Students request faculty, program, or study plan change"
    },
    "category": "petition",
    "date": "2026-05-04",
    "dateEnd": "2026-05-08",
    "description": {
      "th": "ยื่นคำร้องขอย้ายคณะ หลักสูตร หรือแผนการศึกษา ถึงคณะต้นสังกัดของนิสิต",
      "en": "Submit transfer request between faculties, programs, or study plans."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem1-gs1-period",
    "title": {
      "th": "ช่วงเวลายื่น บศ.1 เสนอหัวข้อวิทยานิพนธ์และแต่งตั้งอาจารย์ที่ปรึกษา",
      "en": "Form GS.1 submission period (Thesis topic & advisor proposal)"
    },
    "category": "gs1",
    "date": "2026-05-18",
    "dateEnd": "2026-06-19",
    "description": {
      "th": "นิสิตระดับบัณฑิตศึกษายื่นแบบคำร้อง บศ.1 เพื่อเสนอขออนุมัติหัวข้อและแต่งตั้งคณะกรรมการที่ปรึกษาวิทยานิพนธ์/การค้นคว้าอิสระ",
      "en": "Graduate students submit form GS.1 proposing thesis topic and thesis advisors."
    },
    "href": "pages/announcements/announce-form.html"
  },
  {
    "id": "sem1-schedule-announce",
    "title": {
      "th": "วันประกาศตารางเรียนตารางสอบ และวันพบอาจารย์ที่ปรึกษา",
      "en": "Class and exam schedule announcement & advisor consultation day"
    },
    "category": "register",
    "date": "2026-06-02",
    "dateEnd": "2026-06-02",
    "description": {
      "th": "ระบบทะเบียนประกาศตารางเรียนตารางสอน และนิสิตเข้าพบอาจารย์ที่ปรึกษาเพื่อวางแผนการเรียน",
      "en": "REG system announces timetable; students meet advisors for course planning."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem1-reg-prep",
    "title": {
      "th": "นิสิตเตรียมลงทะเบียนเรียน ภาคการศึกษาต้น",
      "en": "Student registration preparation period"
    },
    "category": "register",
    "date": "2026-06-01",
    "dateEnd": "2026-06-05",
    "description": {
      "th": "ตรวจสอบรายวิชา แผนการเรียน และเงื่อนไขการลงทะเบียนผ่านระบบบริการการศึกษา",
      "en": "Check course offerings and prerequisites via the REG system."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem1-regular-reg",
    "title": {
      "th": "วันลงทะเบียนเรียน และชำระเงินค่าลงทะเบียน ภาคการศึกษาต้น",
      "en": "Course registration and tuition fee payment (Semester 1)"
    },
    "category": "register",
    "date": "2026-06-08",
    "dateEnd": "2026-06-12",
    "description": {
      "th": "ลงทะเบียนเรียนและรักษาสภาพการเป็นนิสิตผ่านระบบออนไลน์ เริ่มชำระเงินได้ตั้งแต่นิสิตยืนยันการลงทะเบียน",
      "en": "Online course registration and tuition payment starting after enrollment confirmation."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem1-defer-petition",
    "title": {
      "th": "นิสิตยื่นคำร้องขอผ่อนผันการลงทะเบียนเรียน (UP18)",
      "en": "Students submit tuition payment deferral request (UP18)"
    },
    "category": "petition",
    "date": "2026-06-08",
    "dateEnd": "2026-06-12",
    "description": {
      "th": "ยื่นคำร้องขอผ่อนผันการชำระเงินค่าลงทะเบียนเรียนผ่านคณะต้นสังกัด",
      "en": "Submit payment postponement petition form UP18 through the student faculty."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem1-term-start",
    "title": {
      "th": "วันเปิดภาคการศึกษาต้น ปีการศึกษา 2569",
      "en": "First day of classes (Semester 1/2026)"
    },
    "category": "register",
    "date": "2026-06-15",
    "dateEnd": "2026-06-15",
    "description": {
      "th": "วันเปิดภาคการศึกษาต้น สำหรับนิสิตระดับบัณฑิตศึกษา ภาคปกติ",
      "en": "First day of classes for graduate students, regular program."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem1-late-reg",
    "title": {
      "th": "ลงทะเบียนเรียนล่าช้า และเพิ่ม-ถอนรายวิชาไม่ได้รับอักษร W",
      "en": "Late registration and add/drop period without grade W"
    },
    "category": "register",
    "date": "2026-06-15",
    "dateEnd": "2026-06-26",
    "description": {
      "th": "นิสิตลงทะเบียนล่าช้า รักษาสภาพ และเพิ่ม-ถอนรายวิชาโดยไม่ได้รับอักษร W (ชำระค่าปรับตามระเบียบ)",
      "en": "Late enrollment, status maintenance, and course add/drop without grade W."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem1-grad-app",
    "title": {
      "th": "นิสิตยื่นคำร้องขอสำเร็จการศึกษา (UP24) และชำระค่าขึ้นทะเบียนปริญญาบัตร",
      "en": "Students apply for graduation (UP24) and pay graduation fee"
    },
    "category": "thesis",
    "date": "2026-06-15",
    "dateEnd": "2026-07-14",
    "description": {
      "th": "ยื่นคำร้องขอสำเร็จการศึกษาสำหรับผู้ที่คาดว่าจะสำเร็จการศึกษาในภาคการศึกษาต้น",
      "en": "Submit graduation intent form UP24 and pay degree registration fee."
    },
    "href": "pages/announcements/announce-form.html"
  },
  {
    "id": "sem1-petition-review",
    "title": {
      "th": "ช่วงเวลาพิจารณาคำร้อง บศ.1 และคำร้องทั่วไป โดยคณะและบัณฑิตวิทยาลัย",
      "en": "Faculty & Graduate School review period for Form GS.1 & general petitions"
    },
    "category": "review",
    "date": "2026-06-22",
    "dateEnd": "2026-07-03",
    "description": {
      "th": "คณะกรรมการประจำคณะและคณะกรรมการบริหารบัณฑิตวิทยาลัยพิจารณาคำร้อง บศ.1 และคำร้องทางวิชาการ",
      "en": "Faculty and Graduate School committees review GS.1 forms and academic petitions."
    },
    "href": "pages/announcements/announce-form.html"
  },
  {
    "id": "sem1-drop-w",
    "title": {
      "th": "นิสิตยื่นคำร้องขอถอนรายวิชาโดยได้รับอักษร W (UP08)",
      "en": "Course withdrawal period with grade W (UP08)"
    },
    "category": "petition",
    "date": "2026-06-27",
    "dateEnd": "2026-09-11",
    "description": {
      "th": "ถอนรายวิชาผ่านระบบทะเบียนโดยบันทึกอักษร W บนใบแสดงผลการศึกษา",
      "en": "Withdraw from courses with grade W on the transcript."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem1-qe1-apply",
    "title": {
      "th": "วันสมัครสอบและชำระเงินค่าสมัครสอบวัดคุณสมบัติ (QE) ครั้งที่ 1",
      "en": "Application and fee payment for Qualifying Examination (QE) No. 1"
    },
    "category": "exam",
    "date": "2026-06-29",
    "dateEnd": "2026-07-03",
    "description": {
      "th": "นิสิตระดับปริญญาเอกสมัครสอบวัดคุณสมบัติ (QE) ครั้งที่ 1 ภาคการศึกษาต้น",
      "en": "Doctoral students register for the Qualifying Examination (QE) round 1."
    },
    "href": "pages/announcements/announce-exam.html"
  },
  {
    "id": "sem1-qe1-exam",
    "title": {
      "th": "วันสอบวัดคุณสมบัติ (Qualifying Examination - QE) ครั้งที่ 1",
      "en": "Qualifying Examination (QE) test dates - Round 1"
    },
    "category": "exam",
    "date": "2026-07-24",
    "dateEnd": "2026-07-26",
    "description": {
      "th": "การจัดสอบวัดคุณสมบัติสำหรับนิสิตปริญญาเอก ณ คณะ/วิทยาลัยที่เปิดสอน",
      "en": "Qualifying Examination for doctoral students conducted by respective faculties."
    },
    "href": "pages/announcements/announce-exam.html"
  },
  {
    "id": "sem1-grant-apply",
    "title": {
      "th": "วันสมัครขอรับทุนอุดหนุนการทำวิทยานิพนธ์ (สมัครที่คณะ/วิทยาลัย)",
      "en": "Thesis research grant application period"
    },
    "category": "grant",
    "date": "2026-08-03",
    "dateEnd": "2026-08-07",
    "description": {
      "th": "นิสิตยื่นใบสมัครขอรับทุนอุดหนุนการทำวิทยานิพนธ์ระดับบัณฑิตศึกษา ณ คณะ/วิทยาลัยต้นสังกัด",
      "en": "Graduate students apply for thesis grants at their respective faculties."
    },
    "href": "pages/announcements/announce-scholarship.html"
  },
  {
    "id": "sem1-grant-review",
    "title": {
      "th": "ช่วงเวลาพิจารณาคุณสมบัติผู้สมัครขอรับทุนอุดหนุนการทำวิทยานิพนธ์",
      "en": "Committee review period for thesis grant applicants"
    },
    "category": "review",
    "date": "2026-08-10",
    "dateEnd": "2026-08-21",
    "description": {
      "th": "คณะ/วิทยาลัยและบัณฑิตวิทยาลัยพิจารณาคุณสมบัติและผลงานของผู้สมัครขอรับทุน",
      "en": "Faculties and Graduate School evaluate qualifications of grant applicants."
    },
    "href": "pages/announcements/announce-scholarship.html"
  },
  {
    "id": "sem1-thesis-format",
    "title": {
      "th": "วันสุดท้ายของการส่งวิทยานิพนธ์เพื่อตรวจรูปแบบ",
      "en": "Deadline for submitting thesis draft for format checking"
    },
    "category": "thesis",
    "date": "2026-09-25",
    "dateEnd": "2026-09-25",
    "description": {
      "th": "ส่งเล่มวิทยานิพนธ์ผ่านระบบ iThesis หรือบัณฑิตวิทยาลัยเพื่อตรวจสอบรูปแบบความถูกต้องตามคู่มือ",
      "en": "Submit thesis draft via iThesis for formatting verification."
    },
    "href": "pages/announcements/announce-guidebook.html"
  },
  {
    "id": "sem1-final-exam",
    "title": {
      "th": "วันสอบปลายภาค ภาคการศึกษาต้น ปีการศึกษา 2569 (งดการเรียนการสอน)",
      "en": "Final examinations period (Semester 1/2026)"
    },
    "category": "exam",
    "date": "2026-10-05",
    "dateEnd": "2026-10-16",
    "description": {
      "th": "การสอบปลายภาคการศึกษาต้น ทุกชั้นปี",
      "en": "Semester 1 final exams for all years."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem1-grad-forms-final",
    "title": {
      "th": "วันสุดท้ายของการส่งแบบฟอร์มขออนุมัติสำเร็จการศึกษา (บศ.16, บศ.17)",
      "en": "Final deadline for graduation approval forms (GS.16, GS.17)"
    },
    "category": "thesis",
    "date": "2026-10-16",
    "dateEnd": "2026-10-16",
    "description": {
      "th": "ส่งแบบฟอร์ม บศ.16 (ปริญญาโท) หรือ บศ.17 (ปริญญาเอก) พร้อมเอกสารแนบเพื่อขออนุมัติสำเร็จการศึกษา",
      "en": "Final deadline to submit form GS.16 (Master) or GS.17 (Doctoral) for graduation."
    },
    "href": "pages/announcements/announce-form.html"
  },
  {
    "id": "sem1-term-end",
    "title": {
      "th": "วันสำเร็จการศึกษา และวันปิดภาคการศึกษาต้น",
      "en": "Graduation day and last day of Semester 1/2026"
    },
    "category": "register",
    "date": "2026-10-19",
    "dateEnd": "2026-10-19",
    "description": {
      "th": "วันอนุมัติสำเร็จการศึกษาและปิดภาคการศึกษาต้น 2569",
      "en": "Official graduation approval date and closure of Semester 1/2026."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem2-course-plan",
    "title": {
      "th": "วันสุดท้ายคณะส่งข้อมูลรายวิชาตามแผนการศึกษา ภาคปลาย ถึง กองบริการฯ",
      "en": "Deadline for faculties to submit Semester 2 course offerings"
    },
    "category": "register",
    "date": "2026-07-20",
    "dateEnd": "2026-07-20",
    "description": {
      "th": "คณะส่งข้อมูลรายวิชาที่จะเปิดสอนตามแผนการศึกษาสำหรับภาคปลาย ปีการศึกษา 2569",
      "en": "Faculties submit course offerings for Semester 2."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem2-credit-transfer",
    "title": {
      "th": "นิสิตยื่นคำร้องขอเทียบโอนรายวิชาและผลการเรียนจากสถานศึกษาเดิม (UP06)",
      "en": "Students submit course and credit transfer requests (UP06)"
    },
    "category": "petition",
    "date": "2026-10-02",
    "dateEnd": "2026-11-02",
    "description": {
      "th": "ยื่นคำร้องเทียบโอนรายวิชาและผลการเรียนตามแบบฟอร์ม UP06 สำหรับภาคการศึกษาปลาย",
      "en": "Submit credit transfer requests form UP06 for Semester 2."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem2-schedule-announce",
    "title": {
      "th": "วันประกาศตารางเรียนตารางสอบ และวันพบอาจารย์ที่ปรึกษา (ภาคปลาย)",
      "en": "Class timetable announcement & advisor meeting (Semester 2)"
    },
    "category": "register",
    "date": "2026-10-19",
    "dateEnd": "2026-10-19",
    "description": {
      "th": "ระบบทะเบียนประกาศตารางเรียนตารางสอน และนิสิตเข้าพบอาจารย์ที่ปรึกษา",
      "en": "Timetable published; students consult advisors."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem2-reg-prep",
    "title": {
      "th": "นิสิตเตรียมลงทะเบียนเรียน ภาคการศึกษาปลาย",
      "en": "Student registration preparation period (Semester 2)"
    },
    "category": "register",
    "date": "2026-10-19",
    "dateEnd": "2026-10-22",
    "description": {
      "th": "เตรียมความพร้อม วางแผนรายวิชา และตรวจสอบตารางสอนก่อนวันลงทะเบียนจริง",
      "en": "Prepare course lists and check requirements ahead of registration."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem2-regular-reg",
    "title": {
      "th": "วันลงทะเบียนเรียน และชำระเงินค่าลงทะเบียน ภาคการศึกษาปลาย",
      "en": "Course registration and tuition fee payment (Semester 2)"
    },
    "category": "register",
    "date": "2026-10-26",
    "dateEnd": "2026-10-30",
    "description": {
      "th": "ลงทะเบียนเรียนและรักษาสภาพการเป็นนิสิตผ่านระบบออนไลน์ (วันแรกเริ่มเวลา 09.00 น.)",
      "en": "Online course registration and tuition payment via REG UP."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem2-defer-petition",
    "title": {
      "th": "นิสิตยื่นคำร้องขอผ่อนผันการลงทะเบียนเรียน (UP18)",
      "en": "Students submit tuition payment deferral request (UP18)"
    },
    "category": "petition",
    "date": "2026-10-26",
    "dateEnd": "2026-10-30",
    "description": {
      "th": "ยื่นคำร้องขอผ่อนผันการชำระเงินค่าลงทะเบียนเรียนภาคการศึกษาปลาย",
      "en": "Submit tuition deferral petition form UP18."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem2-term-start",
    "title": {
      "th": "วันเปิดภาคการศึกษาปลาย ปีการศึกษา 2569",
      "en": "First day of classes (Semester 2/2026)"
    },
    "category": "register",
    "date": "2026-11-02",
    "dateEnd": "2026-11-02",
    "description": {
      "th": "วันเปิดภาคการศึกษาปลาย สำหรับนิสิตระดับบัณฑิตศึกษา ภาคปกติ",
      "en": "Semester 2 commencement for graduate programs."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem2-late-reg",
    "title": {
      "th": "ลงทะเบียนเรียนล่าช้า และเพิ่ม-ถอนรายวิชาไม่ได้รับอักษร W",
      "en": "Late registration and add/drop period without grade W"
    },
    "category": "register",
    "date": "2026-11-02",
    "dateEnd": "2026-11-13",
    "description": {
      "th": "ลงทะเบียนเรียนล่าช้าและรักษาสภาพการเป็นนิสิต เพิ่ม-ถอนรายวิชาโดยไม่ได้รับอักษร W (ชำระค่าปรับตามระเบียบ)",
      "en": "Late registration and course change without grade W."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem2-late-pay",
    "title": {
      "th": "ชำระเงินค่าลงทะเบียนเรียนทุกชั้นปี สำหรับนิสิตที่ลงทะเบียนล่าช้า",
      "en": "Tuition payment for late registrants"
    },
    "category": "register",
    "date": "2026-11-03",
    "dateEnd": "2026-11-13",
    "description": {
      "th": "ชำระเงินค่าลงทะเบียนเรียนสำหรับนิสิตที่ลงทะเบียนในรอบล่าช้า",
      "en": "Fee payment period for late registering students."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem2-gs1-period",
    "title": {
      "th": "ช่วงเวลายื่น บศ.1 เสนอหัวข้อวิทยานิพนธ์และแต่งตั้งอาจารย์ที่ปรึกษา (ภาคปลาย)",
      "en": "Form GS.1 submission period (Thesis topic & advisor proposal - Sem 2)"
    },
    "category": "gs1",
    "date": "2026-11-02",
    "dateEnd": "2026-11-27",
    "description": {
      "th": "นิสิตระดับบัณฑิตศึกษายื่นแบบคำร้อง บศ.1 เพื่อเสนอแต่งตั้งคณะกรรมการที่ปรึกษาวิทยานิพนธ์ และเสนอชื่อเรื่องโครงร่าง",
      "en": "Graduate students submit form GS.1 proposing thesis topic and thesis advisors."
    },
    "href": "pages/announcements/announce-form.html"
  },
  {
    "id": "sem2-grad-app",
    "title": {
      "th": "นิสิตยื่นคำร้องขอสำเร็จการศึกษา (UP24) และชำระค่าขึ้นทะเบียนปริญญาบัตร",
      "en": "Students apply for graduation (UP24) and pay degree fee"
    },
    "category": "thesis",
    "date": "2026-11-02",
    "dateEnd": "2026-12-01",
    "description": {
      "th": "ยื่นคำร้องขอสำเร็จการศึกษาสำหรับผู้ที่คาดว่าจะสำเร็จการศึกษาในภาคการศึกษาปลาย",
      "en": "Submit graduation intent form UP24 and pay degree registration fee."
    },
    "href": "pages/announcements/announce-form.html"
  },
  {
    "id": "sem2-drop-w",
    "title": {
      "th": "นิสิตยื่นคำร้องขอถอนรายวิชาโดยได้รับอักษร W (UP08)",
      "en": "Course withdrawal period with grade W (UP08)"
    },
    "category": "petition",
    "date": "2026-11-14",
    "dateEnd": "2027-01-29",
    "description": {
      "th": "ถอนรายวิชาผ่านระบบทะเบียนโดยบันทึกอักษร W บนใบแสดงผลการศึกษา",
      "en": "Course withdrawal period with grade W record."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem2-qe1-apply",
    "title": {
      "th": "วันสมัครสอบและชำระเงินค่าสมัครสอบวัดคุณสมบัติ (QE) ครั้งที่ 1",
      "en": "Application and fee payment for Qualifying Examination (QE) No. 1"
    },
    "category": "exam",
    "date": "2026-11-16",
    "dateEnd": "2026-11-20",
    "description": {
      "th": "นิสิตระดับปริญญาเอกสมัครสอบวัดคุณสมบัติ (QE) ครั้งที่ 1 ประจำภาคการศึกษาปลาย",
      "en": "Doctoral students register for Qualifying Examination (QE) Round 1."
    },
    "href": "pages/announcements/announce-exam.html"
  },
  {
    "id": "sem2-qe1-late-apply",
    "title": {
      "th": "วันสมัครสอบและชำระเงินค่าสอบวัดคุณสมบัติ (QE) ครั้งที่ 1 ล่าช้า",
      "en": "Late registration and fee payment for QE Round 1"
    },
    "category": "exam",
    "date": "2026-11-23",
    "dateEnd": "2026-11-27",
    "description": {
      "th": "สมัครสอบวัดคุณสมบัติรอบล่าช้า (มีค่าธรรมเนียมปรับตามระเบียบ)",
      "en": "Late registration period for Qualifying Examination."
    },
    "href": "pages/announcements/announce-exam.html"
  },
  {
    "id": "sem2-petition-review",
    "title": {
      "th": "ช่วงเวลาพิจารณาคำร้อง บศ.1 และคำร้องทั่วไป โดยคณะและบัณฑิตวิทยาลัย",
      "en": "Faculty & Graduate School review period for Form GS.1 & general petitions"
    },
    "category": "review",
    "date": "2026-11-30",
    "dateEnd": "2026-12-15",
    "description": {
      "th": "คณะกรรมการประจำคณะและบัณฑิตวิทยาลัยพิจารณาคำร้อง บศ.1 และคำร้องผ่อนผัน/เทียบโอน",
      "en": "Committees evaluate and approve GS.1 forms and academic petitions."
    },
    "href": "pages/announcements/announce-form.html"
  },
  {
    "id": "sem2-qe1-exam",
    "title": {
      "th": "วันสอบวัดคุณสมบัติ (Qualifying Examination - QE) ครั้งที่ 1",
      "en": "Qualifying Examination (QE) test dates - Round 1"
    },
    "category": "exam",
    "date": "2026-12-11",
    "dateEnd": "2026-12-13",
    "description": {
      "th": "จัดสอบวัดคุณสมบัติข้อเขียน/ปากเปล่าสำหรับนิสิตปริญญาเอก",
      "en": "Doctoral Qualifying Examination testing sessions."
    },
    "href": "pages/announcements/announce-exam.html"
  },
  {
    "id": "sem2-defer-pay-final",
    "title": {
      "th": "วันสุดท้ายของการชำระค่าลงทะเบียนเรียน (กรณีได้รับอนุมัติให้ผ่อนผัน UP18)",
      "en": "Final tuition payment deadline for deferred students"
    },
    "category": "register",
    "date": "2026-12-18",
    "dateEnd": "2026-12-18",
    "description": {
      "th": "วันสุดท้ายของการชำระค่าลงทะเบียนเรียนสำหรับนิสิตที่ได้รับอนุมัติผ่อนผัน",
      "en": "Final deadline for postponed tuition fee settlement."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem2-grant-apply",
    "title": {
      "th": "วันสมัครขอรับทุนอุดหนุนการทำวิทยานิพนธ์ (สมัครที่คณะ/วิทยาลัย)",
      "en": "Thesis research grant application period (Round 2)"
    },
    "category": "grant",
    "date": "2026-12-21",
    "dateEnd": "2026-12-25",
    "description": {
      "th": "นิสิตยื่นใบสมัครขอรับทุนอุดหนุนการทำวิทยานิพนธ์ระดับบัณฑิตศึกษา ณ คณะ/วิทยาลัย",
      "en": "Graduate students apply for thesis grants at their faculties."
    },
    "href": "pages/announcements/announce-scholarship.html"
  },
  {
    "id": "sem2-grant-review",
    "title": {
      "th": "ช่วงเวลาพิจารณาคุณสมบัติผู้สมัครขอรับทุนอุดหนุนการทำวิทยานิพนธ์",
      "en": "Committee review period for thesis grant applicants"
    },
    "category": "review",
    "date": "2026-12-28",
    "dateEnd": "2027-01-05",
    "description": {
      "th": "คณะ/วิทยาลัยและบัณฑิตวิทยาลัยพิจารณาคุณสมบัติผู้ขอรับทุนวิทยานิพนธ์",
      "en": "Evaluation of grant applicant eligibility and research proposals."
    },
    "href": "pages/announcements/announce-scholarship.html"
  },
  {
    "id": "sem2-qe2-apply",
    "title": {
      "th": "วันสมัครสอบและชำระเงินค่าสอบวัดคุณสมบัติ (QE) ครั้งที่ 2",
      "en": "Application and fee payment for QE Round 2"
    },
    "category": "exam",
    "date": "2027-01-11",
    "dateEnd": "2027-01-15",
    "description": {
      "th": "สมัครสอบวัดคุณสมบัติรอบที่ 2 สำหรับนิสิตปริญญาเอก",
      "en": "Registration period for QE Round 2."
    },
    "href": "pages/announcements/announce-exam.html"
  },
  {
    "id": "sem2-qe2-exam",
    "title": {
      "th": "วันสอบวัดคุณสมบัติ (Qualifying Examination - QE) ครั้งที่ 2",
      "en": "Qualifying Examination (QE) test dates - Round 2"
    },
    "category": "exam",
    "date": "2027-02-05",
    "dateEnd": "2027-02-07",
    "description": {
      "th": "จัดสอบวัดคุณสมบัติรอบที่ 2",
      "en": "Testing period for QE Round 2."
    },
    "href": "pages/announcements/announce-exam.html"
  },
  {
    "id": "sem2-thesis-format",
    "title": {
      "th": "วันสุดท้ายของการส่งวิทยานิพนธ์เพื่อตรวจรูปแบบ",
      "en": "Deadline for submitting thesis draft for format checking"
    },
    "category": "thesis",
    "date": "2027-02-12",
    "dateEnd": "2027-02-12",
    "description": {
      "th": "ส่งเล่มวิทยานิพนธ์ผ่านระบบ iThesis หรือบัณฑิตวิทยาลัยเพื่อตรวจสอบรูปแบบ",
      "en": "Submit thesis draft via iThesis for format checking."
    },
    "href": "pages/announcements/announce-guidebook.html"
  },
  {
    "id": "sem2-leave-quit",
    "title": {
      "th": "วันสุดท้ายของการยื่นคำร้องขอลาพักการศึกษา (UP13) และขอลาออก (UP14)",
      "en": "Final deadline for leave of absence (UP13) or resignation (UP14)"
    },
    "category": "petition",
    "date": "2027-02-26",
    "dateEnd": "2027-02-26",
    "description": {
      "th": "ยื่นคำร้องขอลาพักการศึกษา หรือลาออกโดยไม่ได้รับผลการเรียน",
      "en": "Submit leave of absence or resignation request."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem2-final-exam",
    "title": {
      "th": "วันสอบปลายภาค ภาคการศึกษาปลาย ปีการศึกษา 2569 (งดการเรียนการสอน)",
      "en": "Final examinations period (Semester 2/2026)"
    },
    "category": "exam",
    "date": "2027-03-01",
    "dateEnd": "2027-03-12",
    "description": {
      "th": "การสอบปลายภาคการศึกษาปลาย ทุกชั้นปี",
      "en": "Semester 2 final examination period."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "sem2-grad-forms-final",
    "title": {
      "th": "วันสุดท้ายของการส่งแบบฟอร์มขออนุมัติสำเร็จการศึกษา (บศ.16, บศ.17)",
      "en": "Final deadline for graduation approval forms (GS.16, GS.17)"
    },
    "category": "thesis",
    "date": "2027-03-05",
    "dateEnd": "2027-03-05",
    "description": {
      "th": "ส่งแบบฟอร์ม บศ.16 (ปริญญาโท) หรือ บศ.17 (ปริญญาเอก) พร้อมวิทยานิพนธ์ฉบับสมบูรณ์",
      "en": "Submit form GS.16 (Master) or GS.17 (Doctoral) and complete thesis."
    },
    "href": "pages/announcements/announce-form.html"
  },
  {
    "id": "sem2-term-end",
    "title": {
      "th": "วันสำเร็จการศึกษา และวันปิดภาคการศึกษาปลาย",
      "en": "Graduation day and last day of Semester 2/2026"
    },
    "category": "register",
    "date": "2027-03-15",
    "dateEnd": "2027-03-15",
    "description": {
      "th": "วันอนุมัติสำเร็จการศึกษาและปิดภาคการศึกษาปลาย 2569",
      "en": "Graduation approval and closure of Semester 2."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "summer-reg",
    "title": {
      "th": "วันลงทะเบียนเรียน และชำระเงินค่าลงทะเบียน ภาคฤดูร้อน",
      "en": "Summer session registration and tuition payment"
    },
    "category": "register",
    "date": "2027-03-15",
    "dateEnd": "2027-03-19",
    "description": {
      "th": "ลงทะเบียนเรียนและชำระค่าลงทะเบียนภาคฤดูร้อนผ่านระบบออนไลน์",
      "en": "Online course registration and fee payment for summer session."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "summer-term-start",
    "title": {
      "th": "วันเปิดภาคฤดูร้อน ปีการศึกษา 2569",
      "en": "First day of summer session"
    },
    "category": "register",
    "date": "2027-03-22",
    "dateEnd": "2027-03-22",
    "description": {
      "th": "วันเปิดเรียนภาคฤดูร้อน สำหรับนิสิตระดับบัณฑิตศึกษา",
      "en": "First day of classes for summer session."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "summer-late-reg",
    "title": {
      "th": "ลงทะเบียนเรียนล่าช้า และเพิ่ม-ถอนรายวิชา ภาคฤดูร้อน",
      "en": "Late registration and add/drop period (Summer)"
    },
    "category": "register",
    "date": "2027-03-22",
    "dateEnd": "2027-03-26",
    "description": {
      "th": "ลงทะเบียนเรียนล่าช้าและเพิ่ม-ถอนรายวิชาภาคฤดูร้อน",
      "en": "Late course registration and adjustments for summer session."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "summer-qe-apply",
    "title": {
      "th": "วันสมัครสอบวัดคุณสมบัติ (QE) ภาคฤดูร้อน",
      "en": "Summer QE application period"
    },
    "category": "exam",
    "date": "2027-03-29",
    "dateEnd": "2027-04-02",
    "description": {
      "th": "สมัครสอบวัดคุณสมบัติสำหรับนิสิตปริญญาเอก ภาคฤดูร้อน",
      "en": "Doctoral Qualifying Examination registration for summer session."
    },
    "href": "pages/announcements/announce-exam.html"
  },
  {
    "id": "summer-grant-apply",
    "title": {
      "th": "วันสมัครขอรับทุนอุดหนุนการทำวิทยานิพนธ์ ภาคฤดูร้อน",
      "en": "Summer thesis grant application"
    },
    "category": "grant",
    "date": "2027-04-27",
    "dateEnd": "2027-05-03",
    "description": {
      "th": "ยื่นใบสมัครขอรับทุนอุดหนุนการทำวิทยานิพนธ์ ณ คณะ/วิทยาลัย",
      "en": "Submit thesis grant applications during summer."
    },
    "href": "pages/announcements/announce-scholarship.html"
  },
  {
    "id": "summer-qe-exam",
    "title": {
      "th": "วันสอบวัดคุณสมบัติ (QE) ภาคฤดูร้อน",
      "en": "Summer Qualifying Examination test dates"
    },
    "category": "exam",
    "date": "2027-04-30",
    "dateEnd": "2027-05-02",
    "description": {
      "th": "สอบวัดคุณสมบัติสำหรับนิสิตปริญญาเอก ภาคฤดูร้อน",
      "en": "Summer session QE testing period."
    },
    "href": "pages/announcements/announce-exam.html"
  },
  {
    "id": "summer-grant-review",
    "title": {
      "th": "ช่วงเวลาพิจารณาคุณสมบัติผู้สมัครขอรับทุน ภาคฤดูร้อน",
      "en": "Summer grant applicant review period"
    },
    "category": "review",
    "date": "2027-05-05",
    "dateEnd": "2027-05-11",
    "description": {
      "th": "คณะ/วิทยาลัยและบัณฑิตวิทยาลัยพิจารณาคุณสมบัติผู้สมัครรับทุน",
      "en": "Review of summer grant applicants."
    },
    "href": "pages/announcements/announce-scholarship.html"
  },
  {
    "id": "summer-final-exam",
    "title": {
      "th": "วันสอบปลายภาค ภาคฤดูร้อน (งดการเรียนการสอน)",
      "en": "Summer session final examinations"
    },
    "category": "exam",
    "date": "2027-05-24",
    "dateEnd": "2027-05-28",
    "description": {
      "th": "การสอบปลายภาคฤดูร้อน ปีการศึกษา 2569",
      "en": "Final exams for summer session."
    },
    "href": "https://reg.up.ac.th"
  },
  {
    "id": "summer-grad-forms",
    "title": {
      "th": "วันสุดท้ายของการส่งแบบฟอร์มขออนุมัติสำเร็จการศึกษา (บศ.16, บศ.17)",
      "en": "Final deadline for graduation approval forms (GS.16, GS.17)"
    },
    "category": "thesis",
    "date": "2027-05-28",
    "dateEnd": "2027-05-28",
    "description": {
      "th": "ส่งแบบฟอร์ม บศ.16, บศ.17 และวิทยานิพนธ์ฉบับสมบูรณ์เพื่อขอสำเร็จการศึกษา",
      "en": "Submit forms GS.16, GS.17 and completed thesis for graduation."
    },
    "href": "pages/announcements/announce-form.html"
  },
  {
    "id": "summer-term-end",
    "title": {
      "th": "วันสำเร็จการศึกษา และวันปิดภาคฤดูร้อน",
      "en": "Graduation day and last day of summer session"
    },
    "category": "register",
    "date": "2027-05-31",
    "dateEnd": "2027-05-31",
    "description": {
      "th": "วันอนุมัติสำเร็จการศึกษาและปิดภาคฤดูร้อน 2569",
      "en": "Official graduation approval and closure of summer session."
    },
    "href": "https://reg.up.ac.th"
  }
];

  /* ==========================================================================
     วันหยุดราชการจริง (เพิ่มเข้าปฏิทิน ไม่แก้กำหนดการเดิม)
     ที่มา: มติ ครม. / ประกาศวันหยุดราชการประจำปี 2569 และปฏิทินวันหยุด 2570
     (kapook, thansettakij, thebangkokinsight — ตรวจเมื่อ 30 พ.ย. 2569)
     หมายเหตุ: ไม่รวมวันแรงงานแห่งชาติ (ธนาคาร/เอกชน) และวันหยุดพิเศษเฉพาะ กทม. 16 ต.ค. 2569
     วันที่ปี 2570 อาจมีวันหยุดพิเศษเพิ่มจากมติ ครม. ภายหลัง
     ========================================================================== */
  var HOLIDAY_LIST = [
    ["2026-01-01", null, "วันขึ้นปีใหม่", "New Year's Day", "วันขึ้นปีใหม่", "วันหยุดราชการประจำปี"],
    ["2026-01-02", null, "วันหยุดราชการเพิ่มเป็นกรณีพิเศษ", "Special additional public holiday", "หยุดพิเศษ", "วันหยุดราชการเพิ่มเป็นกรณีพิเศษ เพื่อให้มีวันหยุดต่อเนื่องช่วงปีใหม่"],
    ["2026-03-03", null, "วันมาฆบูชา", "Makha Bucha Day", "วันมาฆบูชา", "วันหยุดราชการประจำปี"],
    ["2026-04-06", null, "วันจักรี", "Chakri Memorial Day", "วันจักรี", "วันพระบาทสมเด็จพระพุทธยอดฟ้าจุฬาโลกมหาราช และวันที่ระลึกมหาจักรีบรมราชวงศ์"],
    ["2026-04-13", "2026-04-15", "วันสงกรานต์", "Songkran Festival", "วันสงกรานต์", "วันหยุดราชการประจำปี 13–15 เมษายน"],
    ["2026-05-04", null, "วันฉัตรมงคล", "Coronation Day", "วันฉัตรมงคล", "วันหยุดราชการประจำปี"],
    ["2026-05-13", null, "วันพืชมงคล", "Royal Ploughing Ceremony Day", "วันพืชมงคล", "วันหยุดราชการประจำปี"],
    ["2026-05-31", null, "วันวิสาขบูชา", "Visakha Bucha Day", "วันวิสาขบูชา", "วันหยุดราชการประจำปี (ตรงกับวันอาทิตย์ มีวันหยุดชดเชย 1 มิถุนายน)"],
    ["2026-06-01", null, "วันหยุดชดเชยวันวิสาขบูชา", "Visakha Bucha substitute holiday", "ชดเชยวิสาขบูชา", "วันหยุดชดเชยเนื่องจากวันวิสาขบูชาตรงกับวันอาทิตย์"],
    ["2026-06-03", null, "วันเฉลิมพระชนมพรรษาสมเด็จพระนางเจ้าฯ พระบรมราชินี", "Queen Suthida's Birthday", "วันเฉลิมฯ พระราชินี", "วันหยุดราชการประจำปี"],
    ["2026-07-28", null, "วันเฉลิมพระชนมพรรษาพระบาทสมเด็จพระวชิรเกล้าเจ้าอยู่หัว", "King Vajiralongkorn's Birthday", "วันเฉลิมฯ ร.10", "วันหยุดราชการประจำปี"],
    ["2026-07-29", null, "วันอาสาฬหบูชา", "Asalha Bucha Day", "วันอาสาฬหบูชา", "วันหยุดราชการประจำปี"],
    ["2026-07-30", null, "วันเข้าพรรษา", "Buddhist Lent Day", "วันเข้าพรรษา", "วันหยุดราชการประจำปี"],
    ["2026-08-12", null, "วันเฉลิมพระชนมพรรษาสมเด็จพระนางเจ้าสิริกิติ์ฯ และวันแม่แห่งชาติ", "Queen Mother's Birthday and Mother's Day", "วันแม่แห่งชาติ", "วันหยุดราชการประจำปี"],
    ["2026-10-13", null, "วันนวมินทรมหาราช", "King Bhumibol Memorial Day", "วันนวมินทรมหาราช", "วันหยุดราชการประจำปี"],
    ["2026-10-23", null, "วันปิยมหาราช", "Chulalongkorn Day", "วันปิยมหาราช", "วันหยุดราชการประจำปี"],
    ["2026-12-05", null, "วันพ่อแห่งชาติ", "Father's Day", "วันพ่อแห่งชาติ", "วันคล้ายวันพระบรมราชสมภพ พระบาทสมเด็จพระบรมชนกาธิเบศร มหาภูมิพลอดุลยเดชมหาราช บรมนาถบพิตร วันชาติ และวันพ่อแห่งชาติ"],
    ["2026-12-07", null, "วันหยุดชดเชยวันพ่อแห่งชาติ", "Father's Day substitute holiday", "ชดเชยวันพ่อฯ", "วันหยุดชดเชยเนื่องจากวันพ่อแห่งชาติตรงกับวันเสาร์"],
    ["2026-12-10", null, "วันรัฐธรรมนูญ", "Constitution Day", "วันรัฐธรรมนูญ", "วันหยุดราชการประจำปี"],
    ["2026-12-31", null, "วันสิ้นปี", "New Year's Eve", "วันสิ้นปี", "วันหยุดราชการประจำปี"],
    ["2027-01-01", null, "วันขึ้นปีใหม่", "New Year's Day", "วันขึ้นปีใหม่", "วันหยุดราชการประจำปี"],
    ["2027-02-21", null, "วันมาฆบูชา", "Makha Bucha Day", "วันมาฆบูชา", "วันหยุดราชการประจำปี (ตรงกับวันอาทิตย์ มีวันหยุดชดเชย 22 กุมภาพันธ์)"],
    ["2027-02-22", null, "วันหยุดชดเชยวันมาฆบูชา", "Makha Bucha substitute holiday", "ชดเชยมาฆบูชา", "วันหยุดชดเชยเนื่องจากวันมาฆบูชาตรงกับวันอาทิตย์"],
    ["2027-04-06", null, "วันจักรี", "Chakri Memorial Day", "วันจักรี", "วันพระบาทสมเด็จพระพุทธยอดฟ้าจุฬาโลกมหาราช และวันที่ระลึกมหาจักรีบรมราชวงศ์"],
    ["2027-04-13", "2027-04-15", "วันสงกรานต์", "Songkran Festival", "วันสงกรานต์", "วันหยุดราชการประจำปี 13–15 เมษายน"],
    ["2027-05-04", null, "วันฉัตรมงคล", "Coronation Day", "วันฉัตรมงคล", "วันหยุดราชการประจำปี"],
    ["2027-05-20", null, "วันวิสาขบูชา", "Visakha Bucha Day", "วันวิสาขบูชา", "วันหยุดราชการประจำปี"],
    ["2027-06-03", null, "วันเฉลิมพระชนมพรรษาสมเด็จพระนางเจ้าฯ พระบรมราชินี", "Queen Suthida's Birthday", "วันเฉลิมฯ พระราชินี", "วันหยุดราชการประจำปี"]
  ];
  var HOLIDAY_EVENTS = HOLIDAY_LIST.map(function (h) {
    return {
      id: "hol-" + h[0] + (h[1] ? "-" + h[1].slice(5) : ""),
      category: "holiday",
      date: h[0],
      dateEnd: h[1] || h[0],
      title: { th: h[2], en: h[3] },
      short: { th: h[4], en: h[3] },
      description: { th: h[5], en: h[3] }
    };
  });
  DEFAULT_EVENTS = DEFAULT_EVENTS.concat(HOLIDAY_EVENTS);

  /* ชื่อย่อสำหรับแสดงบนช่องวันที่ (ชื่อเต็มยังอยู่ในหน้ารายละเอียดและคำอธิบายเมื่อชี้) */
  var SHORT_TH = {
    "sem1-course-plan": "ส่งข้อมูลรายวิชา", "sem1-transfer-docs": "ส่งเอกสารโอนย้าย", "sem1-credit-transfer": "เทียบโอนรายวิชา (UP06)",
    "sem1-faculty-transfer": "ขอย้ายคณะ/หลักสูตร", "sem1-gs1-period": "ยื่น บศ.1", "sem1-schedule-announce": "ประกาศตารางเรียน/สอบ",
    "sem1-reg-prep": "เตรียมลงทะเบียน", "sem1-regular-reg": "ลงทะเบียนเรียน", "sem1-defer-petition": "ขอผ่อนผัน (UP18)",
    "sem1-term-start": "เปิดภาคเรียนต้น", "sem1-late-reg": "ลงทะเบียนล่าช้า / เพิ่ม-ถอน", "sem1-grad-app": "ขอสำเร็จการศึกษา (UP24)",
    "sem1-petition-review": "พิจารณาคำร้อง บศ.1", "sem1-drop-w": "ถอนรายวิชา W (UP08)", "sem1-qe1-apply": "สมัครสอบ QE ครั้งที่ 1",
    "sem1-qe1-exam": "สอบ QE ครั้งที่ 1", "sem1-grant-apply": "สมัครทุนวิทยานิพนธ์", "sem1-grant-review": "พิจารณาทุนวิทยานิพนธ์",
    "sem1-thesis-format": "ส่งตรวจรูปแบบวิทยานิพนธ์", "sem1-final-exam": "สอบปลายภาค", "sem1-grad-forms-final": "ส่งแบบฟอร์ม บศ.16/17",
    "sem1-term-end": "ปิดภาค / สำเร็จการศึกษา",
    "sem2-course-plan": "ส่งข้อมูลรายวิชา", "sem2-credit-transfer": "เทียบโอนรายวิชา (UP06)", "sem2-schedule-announce": "ประกาศตารางเรียน/สอบ",
    "sem2-reg-prep": "เตรียมลงทะเบียน", "sem2-regular-reg": "ลงทะเบียนเรียน", "sem2-defer-petition": "ขอผ่อนผัน (UP18)",
    "sem2-term-start": "เปิดภาคเรียนปลาย", "sem2-late-reg": "ลงทะเบียนล่าช้า / เพิ่ม-ถอน", "sem2-late-pay": "ชำระเงินลงทะเบียนล่าช้า",
    "sem2-gs1-period": "ยื่น บศ.1", "sem2-grad-app": "ขอสำเร็จการศึกษา (UP24)", "sem2-drop-w": "ถอนรายวิชา W (UP08)",
    "sem2-qe1-apply": "สมัครสอบ QE ครั้งที่ 1", "sem2-qe1-late-apply": "สมัครสอบ QE (ล่าช้า)", "sem2-petition-review": "พิจารณาคำร้อง บศ.1",
    "sem2-qe1-exam": "สอบ QE ครั้งที่ 1", "sem2-defer-pay-final": "ชำระเงิน (ผ่อนผัน UP18)", "sem2-grant-apply": "สมัครทุนวิทยานิพนธ์",
    "sem2-grant-review": "พิจารณาทุนวิทยานิพนธ์", "sem2-qe2-apply": "สมัครสอบ QE ครั้งที่ 2", "sem2-qe2-exam": "สอบ QE ครั้งที่ 2",
    "sem2-thesis-format": "ส่งตรวจรูปแบบวิทยานิพนธ์", "sem2-leave-quit": "ลาพัก / ลาออก", "sem2-final-exam": "สอบปลายภาค",
    "sem2-grad-forms-final": "ส่งแบบฟอร์ม บศ.16/17", "sem2-term-end": "ปิดภาค / สำเร็จการศึกษา",
    "summer-reg": "ลงทะเบียนเรียน", "summer-term-start": "เปิดภาคฤดูร้อน", "summer-late-reg": "ลงทะเบียนล่าช้า / เพิ่ม-ถอน",
    "summer-qe-apply": "สมัครสอบ QE", "summer-grant-apply": "สมัครทุนวิทยานิพนธ์", "summer-qe-exam": "สอบ QE",
    "summer-grant-review": "พิจารณาทุน", "summer-final-exam": "สอบปลายภาค", "summer-grad-forms": "ส่งแบบฟอร์ม บศ.16/17",
    "summer-term-end": "ปิดภาค / สำเร็จการศึกษา"
  };

  var STORAGE_KEY = "grad_up_calendar_events_v2";

  function loadEvents() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          var stored = parsed.map(normalizeCategory);
          /* ข้อมูลที่เคยบันทึกไว้ในเบราว์เซอร์ยังไม่มีวันหยุดราชการ: เติมให้ (ไม่แก้รายการเดิม) */
          var hasHoliday = stored.some(function (e) { return String(e.id || "").indexOf("hol-") === 0; });
          return hasHoliday ? stored : stored.concat(HOLIDAY_EVENTS);
        }
      }
    } catch (e) {
      console.warn("Cannot load events from localStorage", e);
    }
    return DEFAULT_EVENTS.map(normalizeCategory);
  }

  function saveEvents(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      console.warn("Cannot save events to localStorage", e);
    }
  }

  var EVENTS = loadEvents();
  var today = startOfDay(new Date());
  var viewedMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  var selectedDate = null;

  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function currentLanguage() {
    return document.documentElement.getAttribute("data-lang") === "en" ? "en" : "th";
  }

  function dateKey(date) {
    var month = String(date.getMonth() + 1).padStart(2, "0");
    var day = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + day;
  }

  function dateFromKey(key) {
    var parts = key.split("-");
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  function formatDate(date) {
    var locale = currentLanguage() === "en" ? "en-US" : "th-TH";
    return new Intl.DateTimeFormat(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(date);
  }

  function formatShortDate(dateStr) {
    if (!dateStr) return "";
    var d = dateFromKey(dateStr);
    var locale = currentLanguage() === "en" ? "en-US" : "th-TH";
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      year: "numeric"
    }).format(d);
  }

  function formatMonth(date) {
    /* แสดงเฉพาะภาษาที่เลือก: ไทย = พฤศจิกายน 2569 / อังกฤษ = November 2026 */
    var lang = currentLanguage();
    return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "th-TH", {
      month: "long",
      year: "numeric"
    }).format(date);
  }

  function eventText(value) {
    if (!value) return "";
    if (typeof value === "string") {
      return value;
    }
    var lang = currentLanguage();
    return value[lang] || value.th || value.en || "";
  }

  function eventCoversDate(event, key) {
    if (event.date === key) {
      return true;
    }
    var endDate = event.dateEnd || event.date;
    return key >= event.date && key <= endDate;
  }

  function eventsForDate(date) {
    var key = dateKey(date);
    return EVENTS.filter(function (event) {
      return eventCoversDate(event, key);
    }).sort(function (a, b) {
      /* เรียงตามความสำคัญ: วันหยุด → เปิด-ปิดภาค/สอบ → ทะเบียน → กิจกรรม แล้วตามวันเริ่ม */
      var order = { holiday: 0, term: 1, registrar: 2, activity: 3 };
      var diff = (order[a.category] || 0) - (order[b.category] || 0);
      if (diff) return diff;
      return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
    });
  }

  function monthHasEvents(monthDate) {
    var y = monthDate.getFullYear();
    var m = monthDate.getMonth();
    var first = new Date(y, m, 1);
    var last = new Date(y, m + 1, 0);
    var firstKey = dateKey(first);
    var lastKey = dateKey(last);

    return EVENTS.some(function (event) {
      var evStart = event.date;
      var evEnd = event.dateEnd || event.date;
      return evStart <= lastKey && evEnd >= firstKey;
    });
  }

  function renderWeekdays() {
    var lang = currentLanguage();
    var fragment = document.createDocumentFragment();

    LABELS[lang].weekday.forEach(function (label, index) {
      var cell = document.createElement("span");
      cell.className = "cb__weekday";
      cell.setAttribute("role", "columnheader");
      cell.setAttribute("aria-label", LABELS[lang].weekdayFull[index]);
      cell.textContent = label;
      fragment.appendChild(cell);
    });

    weekdays.replaceChildren(fragment);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function eventEnd(ev) {
    return ev.dateEnd || ev.date;
  }

  /* ช่วงวันที่แบบย่อ เช่น 26–30 พ.ย. หรือ 30 พ.ย.–15 ธ.ค. */
  function rangeLabel(ev) {
    var end = eventEnd(ev);
    if (end === ev.date) return "";
    var a = dateFromKey(ev.date);
    var b = dateFromKey(end);
    var fmt = new Intl.DateTimeFormat(currentLanguage() === "en" ? "en-GB" : "th-TH", { month: "short" });
    if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
      return a.getDate() + "–" + b.getDate() + " " + fmt.format(b);
    }
    return a.getDate() + " " + fmt.format(a) + "–" + b.getDate() + " " + fmt.format(b);
  }

  /* ชื่อย่อบนช่องวันที่: ใช้ฟิลด์ short ถ้ามี ไม่เช่นนั้นใช้ตารางชื่อย่อ แล้วจึงใช้ชื่อเต็ม */
  function chipLabel(ev) {
    if (ev.short) return eventText(ev.short);
    if (currentLanguage() === "th" && SHORT_TH[ev.id]) return SHORT_TH[ev.id];
    return eventText(ev.title);
  }

  var MAX_CHIPS = 2;
  var focusEventId = null;

  function createDayCell(date, focusKey, firstKey, column) {
    var lang = currentLanguage();
    if (date.getMonth() !== viewedMonth.getMonth()) {
      var outside = el("div", "cb__out", String(date.getDate()));
      outside.setAttribute("role", "gridcell");
      outside.setAttribute("aria-hidden", "true");
      return outside;
    }

    var key = dateKey(date);
    var selectedKey = selectedDate ? dateKey(selectedDate) : "";
    var events = eventsForDate(date);
    /* ป้ายชื่อกิจกรรมแสดงที่ "วันเริ่ม" (หรือวันแรกของเดือน ถ้ากิจกรรมเริ่มก่อนหน้า) */
    var starters = events.filter(function (ev) {
      return ev.date === key || (ev.date < firstKey && key === firstKey);
    });
    var rest = events.filter(function (ev) {
      return starters.indexOf(ev) < 0;
    });

    var cell = el("div", "cb__cell");
    cell.setAttribute("role", "gridcell");
    cell.dataset.cellDate = key;
    if (column >= 5) cell.classList.add("is-wk");
    if (events.some(function (ev) { return ev.category === "holiday"; })) cell.classList.add("is-hol");
    if (dateKey(today) === key) cell.classList.add("is-today");
    if (selectedKey === key) cell.classList.add("is-sel");

    var button = el("button", "cb__num", String(date.getDate()));
    button.type = "button";
    button.dataset.calendarDate = key;
    button.setAttribute("aria-pressed", String(selectedKey === key));
    button.setAttribute(
      "aria-label",
      events.length
        ? formatDate(date) + ", " + events.length + " " + LABELS[lang].event
        : formatDate(date)
    );
    button.tabIndex = focusKey === key ? 0 : -1;
    cell.appendChild(button);

    starters.slice(0, MAX_CHIPS).forEach(function (ev) {
      var range = rangeLabel(ev);
      var chip = el("button", "cb__chip cb__cat--" + ev.category + (ev.id === focusEventId ? " is-focus" : ""));
      chip.type = "button";
      chip.dataset.eventId = ev.id;
      chip.title = eventText(ev.title) +
        (range ? " (" + formatShortDate(ev.date) + " – " + formatShortDate(eventEnd(ev)) + ")" : "");
      chip.appendChild(el("b", "", chipLabel(ev)));
      if (range) chip.appendChild(el("i", "", range));
      cell.appendChild(chip);
    });

    var foot = el("div", "cb__foot");
    if (starters.length > MAX_CHIPS) {
      var extra = starters.length - MAX_CHIPS;
      var more = el("button", "cb__more", "+" + extra + " " + (lang === "en" ? "more" : "รายการ"));
      more.type = "button";
      more.setAttribute("aria-label", lang === "en"
        ? "View all events, " + extra + " more"
        : "ดูกิจกรรมทั้งหมด เหลืออีก " + extra + " รายการ");
      foot.appendChild(more);
    }
    if (rest.length) {
      /* วันที่อยู่ภายในช่วงของกิจกรรมที่เริ่มไปแล้ว: จุดสีเล็กๆ ที่ท้ายช่อง */
      var dots = el("div", "cb__dots");
      rest.slice(0, 4).forEach(function (ev) {
        var dot = el("span", "cb__cat--" + ev.category);
        dot.dataset.eventId = ev.id;
        dot.title = eventText(ev.title) + " (" + rangeLabel(ev) + ")";
        dots.appendChild(dot);
      });
      foot.appendChild(dots);
    }
    cell.appendChild(foot);
    return cell;
  }

  /* ปีการศึกษา: เริ่มเดือนมิถุนายน */
  function academicYear() {
    var y = today.getMonth() >= 5 ? today.getFullYear() : today.getFullYear() - 1;
    return currentLanguage() === "en" ? y : y + 543;
  }

  function renderMonth(focusSelected) {
    var lang = currentLanguage();
    var locale = lang === "en" ? "en-US" : "th-TH";
    monthLabel.textContent = new Intl.DateTimeFormat(locale, { month: "long" }).format(viewedMonth);
    /* ป้ายปีการศึกษา: ปีการศึกษาเริ่มเดือนมิถุนายน */
    var acY = viewedMonth.getMonth() >= 5 ? viewedMonth.getFullYear() : viewedMonth.getFullYear() - 1;
    if (yearEl) yearEl.textContent = String(lang === "en" ? acY : acY + 543);
    if (eraEl) eraEl.textContent = lang === "en" ? "A.D." : "พ.ศ.";
    if (acYearEl) acYearEl.textContent = String(academicYear());
    grid.setAttribute(
      "aria-label",
      LABELS[lang].monthGrid + " " + formatMonth(viewedMonth)
    );

    /* Check if current viewed month has any events */
    var hasEvents = monthHasEvents(viewedMonth);
    if (prompt) {
      prompt.textContent = hasEvents
        ? LABELS[lang].promptDefault
        : LABELS[lang].promptEmpty;
    }

    var firstOfMonth = new Date(viewedMonth.getFullYear(), viewedMonth.getMonth(), 1);
    var mondayOffset = (firstOfMonth.getDay() + 6) % 7;
    var daysInMonth = new Date(viewedMonth.getFullYear(), viewedMonth.getMonth() + 1, 0).getDate();
    var weekCount = Math.ceil((mondayOffset + daysInMonth) / 7);
    var gridStart = new Date(
      viewedMonth.getFullYear(),
      viewedMonth.getMonth(),
      1 - mondayOffset
    );
    var firstKey = dateKey(firstOfMonth);
    var focusKey = selectedDate && focusSelected && selectedDate.getMonth() === viewedMonth.getMonth()
      && selectedDate.getFullYear() === viewedMonth.getFullYear()
      ? dateKey(selectedDate)
      : dateKey(
          today.getMonth() === viewedMonth.getMonth() &&
          today.getFullYear() === viewedMonth.getFullYear()
            ? today
            : firstOfMonth
        );
    var fragment = document.createDocumentFragment();

    for (var weekIndex = 0; weekIndex < weekCount; weekIndex += 1) {
      var week = document.createElement("div");
      week.className = "cb__week";
      week.setAttribute("role", "row");

      for (var dayIndex = 0; dayIndex < 7; dayIndex += 1) {
        var date = new Date(gridStart);
        date.setDate(gridStart.getDate() + weekIndex * 7 + dayIndex);
        week.appendChild(createDayCell(date, focusKey, firstKey, dayIndex));
      }

      fragment.appendChild(week);
    }

    grid.replaceChildren(fragment);
  }

  function appendLocalizedText(parent, tagName, className, value) {
    var element = document.createElement(tagName);
    if (className) {
      element.className = className;
    }
    element.textContent = eventText(value);
    parent.appendChild(element);
    return element;
  }

  /* ไอคอนเส้นบางแบบเดียวกับเมนูหลักของเว็บ */
  function svgIcon(paths, className) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("class", className);
    paths.forEach(function (d) {
      var path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
    });
    return svg;
  }

  /* วันที่แบบเต็ม เช่น 5 พฤศจิกายน 2569 (ปี พ.ศ. สำหรับภาษาไทย) */
  function formatLongDate(key) {
    var parts = key.split("-");
    var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    var locale = currentLanguage() === "en" ? "en-GB" : "th-TH-u-ca-buddhist";
    return date.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });
  }

  function renderEvent(event) {
    var card = el("article", "cb-ev cb__cat--" + event.category + (event.id === focusEventId ? " is-focus" : ""));

    /* ป้ายประเภทกิจกรรม */
    var catInfo = CAT[event.category] || { th: event.category, en: event.category };
    card.appendChild(el("span", "cb-ev__tag", eventText(catInfo)));

    /* ชื่อกิจกรรม */
    appendLocalizedText(card, "h4", "cb-ev__title", event.title);

    /* วันที่และเวลา */
    var dateText = event.dateEnd && event.dateEnd !== event.date
      ? formatLongDate(event.date) + " – " + formatLongDate(event.dateEnd)
      : formatLongDate(event.date);
    var dateRow = el("p", "cb-ev__row");
    dateRow.appendChild(svgIcon(["M8 2v3", "M16 2v3", "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z", "M3 9h18"], "cb-ev__icon"));
    dateRow.appendChild(el("span", "", dateText));
    card.appendChild(dateRow);

    var timeText = eventText(event.time);
    if (timeText) {
      var timeRow = el("p", "cb-ev__row");
      timeRow.appendChild(svgIcon(["M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z", "M12 6v6l4 2"], "cb-ev__icon"));
      timeRow.appendChild(el("span", "", timeText));
      card.appendChild(timeRow);
    }

    /* รายละเอียด */
    if (event.description) {
      card.appendChild(el("hr", "cb-ev__rule"));
      card.appendChild(el("h5", "cb-ev__h", currentLanguage() === "en" ? "Details" : "รายละเอียด"));
      appendLocalizedText(card, "p", "cb-ev__text", event.description);
    }

    var actions = el("div", "cb-ev__actions");

    /* ปุ่มไปยังหน้าบริการที่เกี่ยวข้อง (ลิงก์เดิมตาม event.href; วันหยุดไม่มีลิงก์) */
    var detailsHref = event.href || (event.category === "holiday" ? "" : "https://reg.up.ac.th");
    if (detailsHref) {
      var detailsLink = document.createElement("a");
      detailsLink.className = "cb-ev__link";
      detailsLink.href = detailsHref;
      if (detailsHref.indexOf("http") === 0) {
        detailsLink.target = "_blank";
        detailsLink.rel = "noopener noreferrer";
      }
      detailsLink.appendChild(svgIcon(["M15 3h6v6", "M10 14 21 3", "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"], "cb-ev__icon"));
      detailsLink.appendChild(el("span", "", eventText(event.linkLabel) || LABELS[currentLanguage()].viewEvent));
      actions.appendChild(detailsLink);
    }

    var documents = event.documents || (event.documentUrl
      ? [{ url: event.documentUrl, label: event.documentLabel }]
      : []);

    documents.forEach(function (doc) {
      var downloadLink = document.createElement("a");
      downloadLink.className = "cb-ev__link cb-ev__link--doc";
      downloadLink.href = doc.url;
      downloadLink.target = "_blank";
      downloadLink.rel = "noopener noreferrer";
      downloadLink.download = "";
      downloadLink.textContent =
        eventText(doc.label) || LABELS[currentLanguage()].download;
      actions.appendChild(downloadLink);
    });

    if (actions.childNodes.length) card.appendChild(actions);
    eventList.appendChild(card);
  }

  /* ---- หน้า 2 (หน้าขวา): พลิกจากภาพตกแต่งเป็นรายละเอียด ---- */
  var flipTimer = null;
  var faceTarget = false;

  function reduceMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function applyFace(open) {
    window.clearTimeout(flipTimer);
    if (side) side.classList.remove("turn-out", "turn-in");
    if (book) book.classList.toggle("is-detail", open);
    details.hidden = !open;
  }

  function setFace(open) {
    if (open === faceTarget) return;
    faceTarget = open;
    if (!side || reduceMotion()) {
      applyFace(open);
      return;
    }
    window.clearTimeout(flipTimer);
    side.classList.remove("turn-in");
    side.classList.add("turn-out");
    flipTimer = window.setTimeout(function () {
      applyFace(open);
      side.classList.add("turn-in");
      flipTimer = window.setTimeout(function () {
        side.classList.remove("turn-in");
      }, 380);
    }, 260);
  }

  function renderDetails() {
    if (!selectedDate) {
      layout.classList.remove("is-selected");
      setFace(false);
      return;
    }

    layout.classList.add("is-selected");
    selectedDateLabel.textContent = formatDate(selectedDate);

    var events = eventsForDate(selectedDate).slice();
    if (focusEventId) {
      events.sort(function (a, b) {
        return (a.id === focusEventId ? 0 : 1) - (b.id === focusEventId ? 0 : 1);
      });
    }
    if (countEl) {
      countEl.textContent = events.length
        ? events.length + " " + (currentLanguage() === "en" ? (events.length > 1 ? "items" : "item") : "รายการ")
        : "";
    }
    eventList.replaceChildren();
    emptyState.hidden = events.length > 0;
    events.forEach(renderEvent);
    eventList.scrollTop = 0;
    setFace(true);
  }

  function selectDate(date, focusButton, eventId) {
    selectedDate = startOfDay(date);
    focusEventId = eventId || null;
    renderMonth(true);
    renderDetails();

    if (focusButton) {
      var selectedButton = grid.querySelector(
        '[data-calendar-date="' + dateKey(selectedDate) + '"]'
      );
      if (selectedButton) {
        selectedButton.focus({ preventScroll: true });
      }
    }

    /* จอแคบ: รายละเอียดแทนที่หน้าปฏิทิน ให้เลื่อนกลับมาที่ด้านบนของสมุด */
    if (frame && frame.getBoundingClientRect().width < 1000) {
      book.scrollIntoView({
        behavior: reduceMotion() ? "auto" : "smooth",
        block: "start"
      });
    }
  }

  function shiftMonth(amount) {
    viewedMonth = new Date(
      viewedMonth.getFullYear(),
      viewedMonth.getMonth() + amount,
      1
    );
    selectedDate = null;
    focusEventId = null;
    renderMonth(false);
    renderDetails();
  }

  function onGridClick(event) {
    var cell = event.target.closest("[data-cell-date]");
    if (!cell) {
      return;
    }
    var item = event.target.closest("[data-event-id]");
    selectDate(dateFromKey(cell.dataset.cellDate), true, item ? item.dataset.eventId : null);
  }

  /* ชี้/โฟกัสที่ป้ายหรือจุดของกิจกรรม: ไฮไลต์ทุกวันในช่วงของกิจกรรมนั้น */
  function highlightEvent(id) {
    var ev = id ? EVENTS.filter(function (e) { return e.id === id; })[0] : null;
    grid.querySelectorAll(".cb__cell").forEach(function (cell) {
      var on = Boolean(ev) && eventCoversDate(ev, cell.dataset.cellDate);
      cell.classList.toggle("is-hl", on);
      if (on) cell.dataset.hl = ev.category;
      else delete cell.dataset.hl;
    });
  }

  function onGridKeydown(event) {
    var button = event.target.closest("[data-calendar-date]");
    if (!button) {
      return;
    }

    var moves = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7
    };
    var amount = moves[event.key];
    if (!amount) {
      return;
    }

    event.preventDefault();
    var targetDate = dateFromKey(button.dataset.calendarDate);
    targetDate.setDate(targetDate.getDate() + amount);

    if (
      targetDate.getMonth() !== viewedMonth.getMonth() ||
      targetDate.getFullYear() !== viewedMonth.getFullYear()
    ) {
      viewedMonth = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
    }

    selectedDate = targetDate;
    focusEventId = null;
    renderMonth(true);
    renderDetails();
    var nextButton = grid.querySelector(
      '[data-calendar-date="' + dateKey(targetDate) + '"]'
    );
    if (nextButton) {
      nextButton.focus();
    }
  }

  /* ==========================================================================
     Staff Management Modal Logic
     ========================================================================== */

  function renderStaffTable(filterKeyword) {
    if (!tableList) return;
    var kw = (filterKeyword || "").trim().toLowerCase();

    var filtered = EVENTS.filter(function (ev) {
      if (!kw) return true;
      var titleStr = (eventText(ev.title) || "").toLowerCase();
      var descStr = (eventText(ev.description) || "").toLowerCase();
      var catStr = (CAT[ev.category] ? CAT[ev.category].th : ev.category).toLowerCase();
      return titleStr.indexOf(kw) !== -1 || descStr.indexOf(kw) !== -1 || catStr.indexOf(kw) !== -1;
    });

    if (eventCountEl) {
      eventCountEl.textContent = String(filtered.length);
    }

    tableList.replaceChildren();

    if (filtered.length === 0) {
      var noItem = document.createElement("div");
      noItem.style.padding = "1rem";
      noItem.style.color = "#6F687A";
      noItem.style.textAlign = "center";
      noItem.textContent = "ไม่พบรายการที่ค้นหา";
      tableList.appendChild(noItem);
      return;
    }

    filtered.forEach(function (ev) {
      var row = document.createElement("div");
      row.className = "calendar-item-row";

      var info = document.createElement("div");
      info.className = "calendar-item-row__info";

      var title = document.createElement("div");
      title.className = "calendar-item-row__title";
      title.textContent = eventText(ev.title);
      title.title = eventText(ev.title);
      info.appendChild(title);

      var meta = document.createElement("div");
      meta.className = "calendar-item-row__meta";

      var catTag = document.createElement("span");
      catTag.style.fontWeight = "700";
      catTag.style.color = "#582C83";
      catTag.textContent = CAT[ev.category] ? CAT[ev.category].th : ev.category;
      meta.appendChild(catTag);

      var dates = document.createElement("span");
      dates.className = "calendar-item-row__dates";
      dates.textContent = "📅 " + formatShortDate(ev.date) + (ev.dateEnd ? " – " + formatShortDate(ev.dateEnd) : "");
      meta.appendChild(dates);

      info.appendChild(meta);
      row.appendChild(info);

      var actions = document.createElement("div");
      actions.className = "calendar-item-row__actions";

      var editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "calendar-item-btn calendar-item-btn--edit";
      editBtn.textContent = "แก้ไข";
      editBtn.addEventListener("click", function () {
        populateFormForEdit(ev);
      });
      actions.appendChild(editBtn);

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "calendar-item-btn calendar-item-btn--delete";
      delBtn.textContent = "ลบ";
      delBtn.addEventListener("click", function () {
        deleteEvent(ev.id);
      });
      actions.appendChild(delBtn);

      row.appendChild(actions);
      tableList.appendChild(row);
    });
  }

  function resetForm() {
    if (!form) return;
    form.reset();
    if (formId) formId.value = "";
    if (formHeading) formHeading.textContent = "เพิ่ม / แก้ไขกำหนดการ";
    if (formMode) {
      formMode.textContent = "โหมด: เพิ่มรายการใหม่";
      formMode.style.color = "#582C83";
    }
    if (formCancel) formCancel.style.display = "none";
  }

  function populateFormForEdit(ev) {
    if (!form) return;
    if (formId) formId.value = ev.id;
    if (formTitle) formTitle.value = eventText(ev.title);
    if (formCategory) formCategory.value = ev.category || "registrar";
    if (formStart) formStart.value = ev.date || "";
    if (formEnd) formEnd.value = ev.dateEnd || ev.date || "";
    if (formLink) formLink.value = ev.href || "";
    if (formDesc) formDesc.value = eventText(ev.description) || "";

    if (formHeading) formHeading.textContent = "แก้ไขกำหนดการ: " + eventText(ev.title);
    if (formMode) {
      formMode.textContent = "โหมด: กำลังแก้ไขกำหนดการ";
      formMode.style.color = "#B45309";
    }
    if (formCancel) formCancel.style.display = "inline-flex";

    form.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function deleteEvent(id) {
    if (!window.confirm("ยืนยันการลบกำหนดการนี้หรือไม่?")) {
      return;
    }
    EVENTS = EVENTS.filter(function (e) {
      return e.id !== id;
    });
    saveEvents(EVENTS);
    renderStaffTable(searchEl ? searchEl.value : "");
    renderMonth(Boolean(selectedDate));
    renderDetails();
  }

  function onFormSubmit(e) {
    e.preventDefault();
    var id = formId ? formId.value : "";
    var titleVal = formTitle.value.trim();
    var catVal = formCategory.value;
    var startVal = formStart.value;
    var endVal = formEnd.value || startVal;
    var linkVal = formLink.value.trim();
    var descVal = formDesc.value.trim();

    if (!titleVal || !startVal) {
      alert("กรุณากรอกชื่อกิจกรรมและวันเริ่มต้น");
      return;
    }

    if (endVal < startVal) {
      alert("วันสิ้นสุดต้องไม่เกิดขึ้นก่อนวันเริ่มต้น");
      return;
    }

    if (id) {
      /* Update existing */
      var existing = EVENTS.find(function (item) {
        return item.id === id;
      });
      if (existing) {
        existing.title = { th: titleVal, en: titleVal };
        existing.category = catVal;
        existing.date = startVal;
        existing.dateEnd = endVal;
        existing.href = linkVal || (existing.href || "pages/announcements/announce-form.html");
        existing.description = { th: descVal, en: descVal };
      }
    } else {
      /* Create new */
      var newEv = {
        id: "custom-" + Date.now(),
        title: { th: titleVal, en: titleVal },
        category: catVal,
        date: startVal,
        dateEnd: endVal,
        href: linkVal || "pages/announcements/announce-form.html",
        description: { th: descVal, en: descVal }
      };
      EVENTS.push(newEv);
    }

    saveEvents(EVENTS);
    renderStaffTable(searchEl ? searchEl.value : "");
    renderMonth(Boolean(selectedDate));
    renderDetails();
    resetForm();
    alert("บันทึกข้อมูลเรียบร้อยแล้ว");
  }

  function resetToDefaults() {
    if (!window.confirm("ยืนยันการคืนค่าเริ่มต้นตามประกาศทางการหรือไม่? การเปลี่ยนแปลงทั้งหมดจะถูกรีเซ็ต")) {
      return;
    }
    localStorage.removeItem(STORAGE_KEY);
    EVENTS = DEFAULT_EVENTS.slice();
    saveEvents(EVENTS);
    renderStaffTable(searchEl ? searchEl.value : "");
    renderMonth(Boolean(selectedDate));
    renderDetails();
    resetForm();
    alert("คืนค่าเริ่มต้นตามประกาศเรียบร้อยแล้ว");
  }

  function initScrollAnimation() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    var visible = false;

    function show() {
      section.classList.remove("is-armed", "is-in");
      section.classList.add("is-armed");
      void section.offsetWidth;
      section.classList.add("is-in");
    }

    function syncVisibility(nextVisible) {
      if (nextVisible === visible) {
        return;
      }
      visible = nextVisible;
      if (visible) {
        show();
      } else {
        section.classList.remove("is-armed", "is-in");
      }
    }

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            syncVisibility(entry.isIntersecting);
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -8% 0px" }
      );
      observer.observe(section);
    } else {
      function checkVisibility() {
        var rect = section.getBoundingClientRect();
        syncVisibility(
          rect.top < window.innerHeight * 0.9 &&
            rect.bottom > window.innerHeight * 0.1
        );
      }
      window.addEventListener("scroll", checkVisibility, { passive: true });
      window.addEventListener("resize", checkVisibility);
      checkVisibility();
    }
  }

  /* Listeners */
  section.querySelector("[data-calendar-prev]").addEventListener("click", function () {
    shiftMonth(-1);
  });
  section.querySelector("[data-calendar-next]").addEventListener("click", function () {
    shiftMonth(1);
  });
  var todayBtn = section.querySelector("[data-calendar-today]");
  if (todayBtn) {
    todayBtn.addEventListener("click", function () {
      viewedMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      selectDate(today, true);
    });
  }
  section.querySelector("[data-calendar-back]").addEventListener("click", function () {
    selectedDate = null;
    focusEventId = null;
    renderMonth(false);
    renderDetails();
    var focusTarget = section.querySelector(".cb__cell.is-today .cb__num") || section.querySelector(".cb__num");
    if (focusTarget) focusTarget.focus();
  });

  /* Staff dialog open / close */
  if (staffBtn && dialog) {
    staffBtn.addEventListener("click", function () {
      resetForm();
      renderStaffTable();
      dialog.showModal();
    });
  }

  if (dialogClose && dialog) {
    dialogClose.addEventListener("click", function () {
      dialog.close();
    });
  }

  if (dialog) {
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) {
        dialog.close();
      }
    });
  }

  if (form) {
    form.addEventListener("submit", onFormSubmit);
  }

  if (formCancel) {
    formCancel.addEventListener("click", resetForm);
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", resetToDefaults);
  }

  if (searchEl) {
    searchEl.addEventListener("input", function () {
      renderStaffTable(searchEl.value);
    });
  }

  grid.addEventListener("click", onGridClick);
  grid.addEventListener("keydown", onGridKeydown);
  grid.addEventListener("mouseover", function (event) {
    var item = event.target.closest("[data-event-id]");
    if (item) highlightEvent(item.dataset.eventId);
  });
  grid.addEventListener("mouseout", function (event) {
    if (event.target.closest("[data-event-id]")) highlightEvent(null);
  });
  grid.addEventListener("focusin", function (event) {
    var item = event.target.closest("[data-event-id]");
    if (item) highlightEvent(item.dataset.eventId);
  });
  grid.addEventListener("focusout", function () {
    highlightEvent(null);
  });
  /* กด Esc เพื่อกลับจากหน้ารายละเอียดไปหน้าปฏิทิน */
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || !selectedDate || (dialog && dialog.open)) return;
    var back = section.querySelector("[data-calendar-back]");
    if (back) back.click();
  });
  document.addEventListener("gu:languagechange", function () {
    renderWeekdays();
    renderMonth(Boolean(selectedDate));
    renderDetails();
  });

  renderWeekdays();
  renderMonth(false);
  initScrollAnimation();
})();
