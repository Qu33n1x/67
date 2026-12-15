"use strict";

/* Lesson content (data only). Base text follows the author's guide, rewritten in a
   plain teaching voice: experience-sharing, easy to follow, no corporate policy tone.
   Principles, standards and technical references are attached per lesson.
   No em-dashes anywhere in this file. */

(function () {
  const E = (type, x, y, label, extra) => Object.assign({ type, x, y, label }, extra || {});
  const link = (from, to, extra) => Object.assign({ from, to }, extra || {});
  const flow = (route, kind, extra) => Object.assign({ route, kind }, extra || {});
  const patch = (base, p) => {
    const out = {};
    for (const k in base) out[k] = Object.assign({}, base[k], p[k] || {});
    for (const k in p) if (!base[k]) out[k] = p[k];
    return out;
  };
  const only = (base, ids, p) => {
    const out = {};
    ids.forEach((k) => { out[k] = Object.assign({}, base[k], (p || {})[k] || {}); });
    for (const k in (p || {})) if (!out[k]) out[k] = p[k];
    return out;
  };

  /* ================= 01 · หลักคิดก่อนเริ่ม ================= */

  const mind = {
    you: E("person", 0, 2, "คุณ", { icon: "user", color: "teal" }),
    laptop: E("laptop", 3.4, 2, "ระบบของเรา", { icon: "laptop" }),
    cloud: E("server", 7, 2, "Internet", { icon: "cloud" }),
    thief: E("person", 7, 5, "ใครก็ได้ที่อยู่ตรงนั้น", { icon: "eye", color: "red" }),
  };

  const L0 = {
    id: "mindset", group: 0,
    title: "หลักคิดก่อนเริ่ม",
    subtitle: "อย่าเริ่มจากโจทย์ว่าต้องไม่หลุดเลย เริ่มจากคำถามว่า หลุดแล้วเราจัดการยังไง",
    minutes: 3, level: "Beginner",
    metrics: [["q", "คำถามที่ควรถาม"], ["plan", "แผนรับมือ"], ["a", "Availability"]],
    legend: ["req", "leak"],
    goals: [["ตั้งโจทย์ให้ถูกก่อนออกแบบ", 2], ["หกคำถามที่ต้องตอบได้", 2], ["หลักการสี่ตัวที่รองรับ", 3]],
    steps: [
      {
        short: "ตั้งโจทย์ผิด", chapter: "problem", title: "อย่าเริ่มจาก \"ต้องไม่หลุดเลย\"",
        body: [
          "หลายทีมเริ่มงาน Security ด้วยโจทย์ว่า ต้องทำยังไงให้ Secret ไม่มีวันหลุด หรือระบบไม่มีวันถูกเจาะ",
          "ในทางปฏิบัติ ไม่มีระบบไหนรับประกันเรื่องนี้ได้ 100% ยิ่งตั้งโจทย์แบบนี้ ยิ่งเดินไปทางไหนก็ไม่ถึงไหน",
        ],
        scene: { entities: mind, links: [link("you", "laptop"), link("laptop", "cloud")], flows: [flow(["you", "laptop", "cloud"], "req", { rate: 0.5 })] },
      },
      {
        short: "ถามให้ถูก", chapter: "technique", title: "คำถามที่ควรถามตั้งแต่ก่อนสร้าง",
        body: [
          "เปลี่ยนโจทย์เป็นคำถามชุดนี้ ถ้าตอบได้ครบ แปลว่าออกแบบมาถูกทางแล้ว ถ้าตอบไม่ได้ข้อไหน นั่นคืองานที่ต้องทำก่อน",
        ],
        list: [
          "ถ้า Password หรือ Secret หลุดออกไปแล้ว จะเกิดอะไรขึ้น?",
          "คนที่ได้ Secret ไป ใช้ต่อได้ทันทีหรือไม่?",
          "ตรวจสอบย้อนหลังได้ไหม ใครใช้ ใช้จากที่ไหน ใช้ทำอะไร?",
          "Revoke หรือ Rotate ได้เร็วแค่ไหน?",
          "ถ้าระบบที่เก็บ Secret ถูกเจาะ มีแผนรับมืออย่างไร?",
          "Security Control ที่เพิ่มเข้ามา กระทบ Availability กับผู้ใช้มากเกินไปไหม?",
        ],
        scene: {
          entities: patch(mind, { thief: { state: "risk", note: "อยู่บนอินเทอร์เน็ตเสมอ", noteIcon: "eye" } }),
          links: [link("you", "laptop"), link("laptop", "cloud")],
          flows: [flow(["you", "laptop", "cloud"], "req", { rate: 0.45 })],
        },
      },
      {
        short: "หลักรองรับ", chapter: "insight", title: "หลักการสี่ตัวที่อยู่เบื้องหลังคำถามพวกนี้",
        body: [
          "คำถามชุดนี้ไม่ได้มาจากลอย ๆ มันคือหลักการมาตรฐานของงาน Security ที่ใช้กันจริงในการออกแบบระบบ",
        ],
        defs: [
          ["Defense in Depth", "มีหลายชั้นของการป้องกัน ไม่พึ่งชั้นเดียว"],
          ["Least Privilege", "ให้สิทธิ์เท่าที่จำเป็น ไม่ให้เกินหน้าที่"],
          ["Assume Breach", "ออกแบบโดยสมมติว่าระบบอาจถูกเจาะได้เสมอ"],
          ["Resilience", "เมื่อเกิดเหตุ ระบบต้องรับมือและฟื้นฟูได้"],
        ],
        scene: {
          entities: only(mind, ["you", "laptop"], { laptop: { state: "ok" } }),
          links: [link("you", "laptop")],
          flows: [],
        },
      },
    ],
  };

  /* ================= 02 · Password Manager ================= */

  const pm = {
    you: E("person", 0, 2, "คุณ", { icon: "user", color: "teal" }),
    app: E("laptop", 3.4, 2, "Password Manager", { icon: "laptop" }),
    cloud: E("server", 8.2, 2, "Cloud Vault", { icon: "cloud", n: 4 }),
    bank: E("bank", 3.4, -1.8, "เว็บธนาคาร", { icon: "bank" }),
    mail: E("tower", 8.2, -1.8, "อีเมลบริษัท", { icon: "chat", h: 70, pal: "sky" }),
  };

  const L1 = {
    id: "password-manager", group: 0,
    title: "Password Manager",
    subtitle: "เลือกให้ทีมใช้เป็น แล้วเข้าใจว่ามันเก็บข้อมูลยังไง",
    minutes: 6, level: "Beginner",
    metrics: [["audit", "AUDIT"], ["salt", "SALT"], ["mfa", "MFA"]],
    legend: ["plain", "key", "sealed", "leak"],
    goals: [["เกณฑ์เลือก Password Manager", 1], ["Cloud ปลอดภัยไหม", 2], ["Salt ทำงานยังไง", 4], ["Vault เข้ารหัส ไม่ใช่ hash", 5], ["หลักการ + มาตรฐาน", 6]],
    steps: [
      {
        short: "เลือกให้ใช้เป็น", chapter: "setup", title: "เริ่มจากคนใช้ ไม่ใช่เริ่มจาก Security อย่างเดียว",
        body: [
          "การเลือก Password Manager เริ่มจากหาตัวที่น่าเชื่อถือและเหมาะกับองค์กรก่อน ยิ่งทีมไม่ค่อยมี Technical Background ยิ่งต้องคิดเรื่องนี้หนัก",
          "นอกจาก Security แล้ว ต้องดู User Experience (Friendly), Pricing, ความสะดวกในการบริหารจัดการ และ Availability ของบริการด้วย ของดีแต่ทีมใช้ไม่เป็น ก็จบเหมือนกัน",
        ],
        list: [
          "Security Architecture: เข้ารหัสยังไง, Key Management เป็นยังไง, เจ้าของบริการเข้าถึงข้อมูลใน Vault ได้ไหม",
          "Independent Security Audit: มี SOC 2 Type II, ISO/IEC 27001 หรือ Penetration Test จากหน่วยงานอิสระไหม",
          "Authentication: รองรับ MFA, SSO, Passkeys ไหม",
          "Access Control: กำหนดสิทธิ์ตาม User / Group / Role ได้ไหม",
          "Audit Logs: ตรวจย้อนหลังได้ไหม ใครเข้าถึงหรือแก้ Secret อะไร เมื่อไหร่",
          "Sharing: จำกัดผู้รับ จำกัดเวลา หรือ One-Time Share ได้ไหม",
          "Availability & Recovery: ถ้าผู้ให้บริการมีปัญหา จะสำรองและกู้คืนยังไง",
          "Pricing & Usability: ราคาเหมาะกับจำนวนผู้ใช้ไหม ทีมใช้ได้จริงไหม",
        ],
        callout: { kind: "tip", text: "มีใบรับรองไม่ได้แปลว่าไม่มีช่องโหว่ แต่มันเป็นหลักฐานหนึ่งที่ใช้ประกอบการตัดสินความน่าเชื่อถือได้" },
        changes: ["+ เกณฑ์เลือก 8 ข้อ"],
        metrics: { audit: "-", salt: "-", mfa: "off" },
        scene: { entities: pm, links: [link("you", "app"), link("app", "cloud"), link("app", "bank", { dash: true }), link("app", "mail", { dash: true, label: "autofill", icon: "key" })], flows: [flow(["you", "app"], "plain", { rate: 0.5 })] },
      },
      {
        short: "Cloud ปลอดภัยไหม", chapter: "problem", title: "Cloud ไม่ได้ไม่ปลอดภัย On-prem ก็ไม่ได้ปลอดภัยกว่าอัตโนมัติ",
        body: [
          "หลายคนคิดว่า Password Manager บน Cloud = ไม่ปลอดภัย จริง ๆ มันไม่ได้ขึ้นกับว่าอยู่บน Cloud หรือ On-premises",
          "ประเด็นจริงคือ ระบบออกแบบการจัดเก็บและเข้ารหัสข้อมูลยังไง และใครเข้าถึงข้อมูลพวกนั้นได้บ้าง",
        ],
        list: [
          "เข้ารหัสข้อมูลใน Vault ก่อนเก็บลง Cloud",
          "ใช้ Key Derivation Function (KDF) แปลง Master Password เป็น Key สำหรับเข้ารหัส",
          "ใช้ Salt ที่สุ่มและไม่ซ้ำกัน กันการเดา Hash ซ้ำ ๆ",
          "ใช้ Encryption Algorithm ที่ได้รับการยอมรับ และจัดการ Key อย่างเหมาะสม",
          "เปิด MFA กันกรณี Master Password ถูกขโมย",
        ],
        metrics: { audit: "-", salt: "-", mfa: "off" },
        scene: {
          entities: patch(pm, { cloud: { note: "เก็บได้ทั้งแบบเข้ารหัสและไม่เข้ารหัส", noteIcon: "alert" } }),
          links: [link("you", "app"), link("app", "cloud")],
          flows: [flow(["app", "cloud"], "plain", { rate: 0.4 }), flow(["app", "cloud"], "sealed", { rate: 0.4 })],
        },
      },
      {
        short: "Salt", chapter: "technique", title: "Salt ไม่ใช่การเอา Password มาต่อท้าย",
        body: [
          "ประเด็นที่คนเข้าใจผิดบ่อยที่สุด Salt ไม่ใช่การนำ Password มาต่อกันเพื่อให้ยากขึ้น มันคือค่าสุ่มที่ใช้ร่วมกับกระบวนการ Derive Key หรือ Password Hashing และ Salt ไม่จำเป็นต้องเป็นความลับ",
          "ตัวอย่างที่ผิด: มี Password เป็น Abc@123 แล้วพิมพ์ต่อเป็น Abc@123Abc@123 ไม่ได้เพิ่มความปลอดภัยอย่างมีนัยสำคัญเลย เพราะเป็นรูปแบบที่คาดเดาได้ ถ้าผู้โจมตีรู้วิธีแปลง ก็ใช้ได้เหมือนกัน",
          "สิ่งที่ควรทำคือ ใช้ Master Password ที่แข็งแรงและไม่ซ้ำกับบริการอื่น คู่กับ KDF ที่เหมาะสม และเปิด MFA",
        ],
        code: { lang: "python", title: "ตัวอย่างแนวทางของแอป", src: "salt = os.urandom(16)              # random, not secret\nkey  = argon2id(master_password,    # slow on purpose\n                salt, t=3, m=64*1024)\nblob = aes_gcm_encrypt(key, vault)\nupload(salt, blob)                  # cloud never sees key or password" },
        changes: ["+ Salt (สุ่ม, ไม่ต้องเป็นความลับ)", "+ KDF"],
        metrics: { audit: "-", salt: ["random", "ok"], mfa: "off" },
        scene: {
          entities: patch(pm, { app: { note: "KDF(password + salt)", noteIcon: "key" } }),
          links: [link("you", "app"), link("app", "cloud")],
          flows: [flow(["you", "app"], "key", { rate: 0.5 }), flow(["app", "cloud"], "sealed", { rate: 0.5 })],
        },
      },
      {
        short: "Vault ไม่ใช่ Hash", chapter: "insight", title: "Password Manager เก็บแบบเข้ารหัส ไม่ใช่เก็บแบบ Hash",
        body: [
          "อีกจุดที่ต้องแยกให้ออก Password Manager ต้องถอดรหัสรายการที่เราเก็บกลับมาใช้ได้ จึงไม่ใช่การเก็บ Password ของทุกเว็บเป็น Hash อย่างเดียว",
          "โดยทั่วไปมันเข้ารหัสข้อมูลไว้ใน Vault แล้วจัดการกุญแจให้เจ้าของ Vault เองถอดรหัสกลับได้ กุญแจมาจาก Master Password ของเรา ไม่ได้อยู่ที่ผู้ให้บริการ",
        ],
        scene: {
          entities: patch(pm, { cloud: { state: "safe", note: "ciphertext เท่านั้น", noteIcon: "lock", noteTone: "green" } }),
          links: [link("you", "app"), link("app", "cloud")],
          flows: [flow(["you", "app"], "key", { rate: 0.5 }), flow(["app", "cloud"], "sealed", { rate: 0.6 })],
        },
      },
      {
        short: "Session & Passkeys", chapter: "insight", title: "หลังเข้าระบบแล้ว: Sessions และ Passkeys",
        body: [
          "Password ใช้แค่ตอนยืนยันตัวครั้งแรก หลังจากนั้นระบบทั่วไปจะออก Session หรือ Token มาแทน จึงต้องดูแลมันเหมือนรหัสผ่านอีกชั้นหนึ่ง: มีอายุ, Revoke ได้ทุกอุปกรณ์ และหลุดแล้วกระทบทันที",
          "Passkeys เป็นทางเลือกที่กำลังแพร่หลาย: เก็บกุญแจไว้ในเครื่องเรา (หรือ Password Manager ที่รองรับ) ยืนยันด้วยลายนิ้วมือ / ใบหน้า / PIN ไม่มี Password เดินทางไปเซิร์ฟเวอร์เลย จึงกัน Phishing ได้ดีกว่า",
          "เวลาเลือก Password Manager จึงควรดูต่อว่ารองรับการเก็บ Passkeys ไว้ด้วยไหม เพราะมันกำลังกลายเป็นมาตรฐานที่ระบบใหญ่ ๆ ใช้กัน",
        ],
        callout: { kind: "tip", text: "Session ที่ไม่มีวันหมดอายุ = รหัสผ่านชุดที่สองที่ไม่มีใครจำได้ ตั้ง Expiration และ Revoke ได้เสมอ" },
        changes: ["+ Sessions", "+ Passkeys"],
        metrics: { audit: ["yes", "ok"], salt: ["random", "ok"], mfa: ["on", "ok"] },
        scene: {
          entities: patch(pm, { you: { state: "ok" }, cloud: { state: "safe" }, mfa: E("phone", 0, 5.4, "MFA / Passkey", { icon: "phone" }) }),
          links: [link("you", "app"), link("app", "cloud"), link("mfa", "you", { dash: true })],
          flows: [flow(["app", "cloud"], "sealed", { rate: 0.5 })],
        },
      },
      {
        short: "หลักการ + มาตรฐาน", chapter: "summary", title: "สรุปด้วยหลักการและมาตรฐานอ้างอิง",
        body: [
          "ทุกอย่างในบทนี้ย่อยกลับเป็นหลักการพื้นฐานได้ ใช้เป็นตัวชี้วัดตอนเลือกผลิตภัณฑ์หรือคุยกับทีม Security ได้เลย",
        ],
        defs: [
          ["Least Privilege", "ให้สิทธิ์เท่าที่จำเป็น"],
          ["Defense in Depth", "มีหลายชั้นของการป้องกัน"],
          ["Cryptographic Protection", "ใช้การเข้ารหัสและจัดการ Key อย่างถูกวิธี"],
          ["Secure by Default", "ค่าตั้งต้นต้องปลอดภัย ไม่รอให้ผู้ใช้ไปเปิดเอง"],
          ["Separation of Duties", "แยกหน้าที่ผู้ดูแลและผู้ใช้งานออกจากกัน"],
        ],
        refs: [
          ["NIST SP 800-63B-4", "Digital Identity Guidelines: Authentication and Authenticator Management"],
          ["OWASP Password Storage Cheat Sheet", "การเก็บรหัสผ่าน, KDF, Salt"],
          ["OWASP Cryptographic Storage Cheat Sheet", "การเข้ารหัสข้อมูลและการจัดการ Key"],
          ["ISO/IEC 27001:2022", "A.5.15 Access Control, A.5.17 Authentication Information, A.8.5 Secure Authentication"],
          ["NIST SP 800-63C-4", "Synced / Passkey Authenticators (federation and passkey guidance)"],
          ["RFC 9110", "HTTP Semantics (Sessions, Cookies, Authentication schemes)"],
        ],
        metrics: { audit: ["yes", "ok"], salt: ["random", "ok"], mfa: ["on", "ok"] },
        scene: {
          entities: patch(pm, { you: { state: "ok" }, cloud: { state: "safe" }, mfa: E("phone", 0, 5.4, "MFA", { icon: "phone" }) }),
          links: [link("you", "app"), link("app", "cloud"), link("mfa", "you", { dash: true })],
          flows: [flow(["mfa", "you"], "key", { rate: 0.4 }), flow(["app", "cloud"], "sealed", { rate: 0.5 })],
        },
      },
    ],
  };

  /* ================= 03 · การแชร์ Secret ================= */

  const sh = {
    owner: E("person", 0, 2, "คนแชร์", { icon: "user", color: "teal" }),
    chat: E("phone", 3.6, 2, "Chat / Email", { icon: "chat" }),
    recv: E("person", 7.2, 2, "คนรับ", { icon: "user", color: "blue" }),
  };

  const L2 = {
    id: "sharing", group: 0,
    title: "การแชร์ Secret",
    subtitle: "แชร์แล้วมีคนรู้แน่นอน สิ่งที่คุมได้คือการควบคุม ตรวจสอบ และจัดการเมื่อผิดปกติ",
    minutes: 6, level: "Beginner",
    metrics: [["who", "WHO KNOWS"], ["log", "AUDIT LOG"], ["ttl", "SECRET LIFETIME"]],
    legend: ["plain", "sealed", "key", "log"],
    goals: [["ธรรมชาติของการแชร์", 1], ["One-Time Access", 2], ["Approval / JIT Access", 3], ["Dynamic Secret / Rotation", 4], ["กรณีไม่มี Vault", 5]],
    steps: [
      {
        short: "ธรรมชาติ", chapter: "setup", title: "แชร์แล้ว = อีกคนรู้และใช้ได้",
        body: [
          "ธรรมชาติของการแชร์ข้อมูล คือเมื่อแชร์ Secret ให้ใครไปแล้ว คนนั้นรับรู้และนำไปใช้งานได้อยู่แล้ว",
          "จึงไม่ควรคาดหวังว่าแชร์ไปแล้วจะไม่มีใครใช้ต่อ หรือจะไม่หลุดออกไปเลย สิ่งที่ควรออกแบบคือ ให้การแชร์มีการควบคุม มีการตรวจสอบ และจัดการได้เมื่อเกิดเหตุผิดปกติ",
        ],
        metrics: { who: "2", log: "none", ttl: "forever" },
        scene: { entities: sh, links: [link("owner", "chat"), link("chat", "recv")], flows: [flow(["owner", "chat", "recv"], "plain", { rate: 0.5 })] },
      },
      {
        short: "ปัญหาแชท", chapter: "problem", title: "แปะในแชท = ค้างอยู่ตรงนั้นตลอดไป",
        body: ["รหัสที่ส่งผ่านแชทหรืออีเมล จะค้างอยู่ในประวัติของทุกเครื่องที่ sync และของทุกคนที่เข้าถึงแชทนั้นได้ในอนาคต", "และไม่มีใครรู้ได้ว่าใครเห็นไปแล้วบ้าง"],
        callout: { kind: "warn", text: "ถ้าบัญชีแชทหรืออีเมลของผู้รับถูกยึด รหัสทุกตัวที่เคยส่งไปก็หลุดตามไปหมด" },
        changes: ["+ ความเสี่ยงที่มองไม่เห็น"],
        metrics: { who: ["?", "bad"], log: ["none", "bad"], ttl: ["forever", "bad"] },
        scene: {
          entities: patch(sh, { chat: { state: "risk", note: "history ค้าง", noteIcon: "alert" }, snoop: E("person", 3.6, 5.2, "ใครก็ได้ในอนาคต", { icon: "eye", color: "red" }) }),
          links: [link("owner", "chat"), link("chat", "recv"), link("chat", "snoop", { bad: true })],
          flows: [flow(["owner", "chat", "recv"], "plain", { rate: 0.5 }), flow(["chat", "snoop"], "leak", { rate: 0.4 })],
        },
      },
      {
        short: "One-Time", chapter: "technique", title: "2.1 One-Time Access / One-Time Share",
        body: ["แชร์โดยจำกัดการเข้าถึง เช่น เปิดได้ครั้งเดียว หรือจำกัดระยะเวลา"],
        list: [
          "แชร์ Secret ได้เพียง 1 ครั้ง",
          "กำหนดระยะเวลาหมดอายุของ Link",
          "ระบุ Email หรือ Identity ของผู้รับที่เปิดดูได้",
          "ต้องผ่าน Authentication ก่อนเข้าถึง",
          "เปิดดูแล้ว ระบบยกเลิก Link ทันที เปิดซ้ำไม่ได้",
        ],
        callout: { kind: "tip", text: "One-Time Share ไม่ได้ทำให้ Secret หายไปจากโลกหลังเปิดดู ผู้รับยัง Copy หรือบันทึกได้ มันแค่จำกัดช่องทางและระยะเวลาที่คนอื่นจะเข้าถึง และระบุ Email อย่างเดียวไม่ยืนยันตัวตนสมบูรณ์ ถ้าเมลผู้รับถูกยึดก็จบ ควรผูกกับ SSO และ MFA ตามระดับความสำคัญของ Secret" },
        changes: ["~ แชท → One-Time link", "+ Audit log"],
        metrics: { who: ["1", "ok"], log: ["yes", "ok"], ttl: "1 view" },
        scene: {
          entities: patch(sh, { chat: { type: "doc", label: "One-Time Link", icon: "link", pal: "gold" }, logs: E("monitor", 3.6, 5.2, "Logs: ใครเปิด", { icon: "chart" }) }),
          links: [link("owner", "chat"), link("chat", "recv"), link("chat", "logs", { dash: true })],
          flows: [flow(["owner", "chat", "recv"], "sealed", { rate: 0.5 }), flow(["chat", "logs"], "log", { rate: 0.5 })],
        },
      },
      {
        short: "Approval / JIT", chapter: "technique", title: "2.2 Approval-based Access (JIT)",
        body: ["ระบบสำคัญออกแบบให้ต้องขออนุมัติก่อนเข้าถึง ตัวอย่างเช่น Dev ต้องการเข้าถึง Production Database Password"],
        list: [
          "Dev ส่ง Request ขอสิทธิ์",
          "Lead หรือผู้มีอำนาจอนุมัติ",
          "ระบบอนุญาตให้เข้าถึงตามระยะเวลาที่กำหนด",
          "หมดเวลา ระบบยกเลิกสิทธิ์อัตโนมัติ",
        ],
        callout: { kind: "tip", text: "แนวทางนี้เรียกว่า Just-in-Time (JIT) Access ใช้ร่วมกับ Privileged Access Management (PAM) ได้" },
        changes: ["+ ผู้อนุมัติ", "+ สิทธิ์หมดอายุอัตโนมัติ"],
        metrics: { who: ["1", "ok"], log: ["yes", "ok"], ttl: ["time-boxed", "ok"] },
        scene: {
          entities: {
            dev: E("person", 0, 2.9, "Dev", { icon: "user", color: "teal" }),
            lead: E("person", 3.6, -1.2, "ผู้อนุมัติ", { icon: "check", color: "lav" }),
            vault: E("vault", 3.6, 2.9, "Vault", { icon: "lock" }),
            db: E("server", 7.2, 2.9, "Production DB", { icon: "server" }),
          },
          links: [link("dev", "lead", { label: "request", icon: "file" }), link("lead", "vault", { dash: true, label: "approve" }), link("vault", "db")],
          flows: [flow(["dev", "lead", "vault", "db"], "key", { rate: 0.4 })],
        },
      },
      {
        short: "Dynamic Secret", chapter: "technique", title: "2.3 Dynamic Secret / Secret Rotation",
        body: [
          "อีกแนวทางคือไม่ต้องแชร์ Password เดิมให้ทุกคน แต่ให้ระบบสร้าง Credential ใหม่ตามความต้องการ",
        ],
        list: [
          "ขอ Secret ใหม่เมื่อมีการใช้งาน",
          "กำหนด TTL หรือ Lease Time",
          "หมดอายุแล้ว Credential ใช้งานไม่ได้",
          "เกิดเหตุผิดปกติ Revoke หรือ Rotate ได้ทันที",
        ],
        callout: { kind: "tip", text: "ตัวอย่างเช่น Dev ต้องการเข้า DB เพื่อ Debug แทนที่จะส่ง Production Password ให้ทุกคน ให้ Vault สร้าง Credential ชั่วคราวที่มีสิทธิ์เฉพาะ Database หรือ Schema ที่ต้องการ" },
        code: { lang: "bash", title: "ตัวอย่าง HashiCorp Vault", src: "vault read database/creds/app-readonly\n# lease_duration  1h\n# username        v-app-readonly-9Xk2   (new every read)\n# password        (generated)" },
        metrics: { who: ["1", "ok"], log: ["yes", "ok"], ttl: ["1h", "ok"] },
        scene: {
          entities: {
            dev: E("person", 0, 2.9, "Developer", { icon: "user", color: "teal" }),
            vault: E("vault", 3.6, 2.9, "Vault", { icon: "lock", note: "TTL 1h", noteIcon: "clock" }),
            db: E("server", 7.2, 2.9, "Database", { icon: "server" }),
          },
          links: [link("dev", "vault"), link("vault", "db")],
          flows: [flow(["dev", "vault", "db"], "key", { rate: 0.45 })],
        },
      },
      {
        short: "ไม่มี Vault", chapter: "insight", title: "2.4 กรณีไม่มีระบบ Vault ที่ดี",
        body: [
          "ถ้าองค์กรยังไม่มี Vault หรือ Secrets Management ที่เหมาะสม เริ่มจาก Password Manager ที่รองรับ One-Time Share หรือ Secure Sharing ก่อนก็ได้",
          "แต่ควรเลี่ยงการส่ง Secret ผ่านช่องทางทั่วไป เช่น Chat, Email หรือ Ticket ที่ไม่มีการควบคุมการเข้าถึงที่เหมาะสม",
          "และอย่าเข้าใจว่าแค่ส่งผ่าน HTTPS หรือ Encrypted Chat ก็ปลอดภัยหมดแล้ว ยังมี Endpoint Security, Account Compromise, Access Control และการจัดเก็บปลายทางเข้ามาเกี่ยวด้วย",
        ],
        changes: ["+ Password Manager แบบมี Sharing"],
        metrics: { who: ["1", "ok"], log: ["yes", "ok"], ttl: "1 view" },
        scene: {
          entities: {
            owner: E("person", 0, 2, "หัวหน้าทีม", { icon: "user", color: "teal" }),
            ot: E("doc", 3, 2, "One-Time", { icon: "link", pal: "gold" }),
            ops: E("person", 6, 2, "ทีมหน้างาน", { icon: "user", color: "gold" }),
            kp: E("laptop", 9, 2, "KeePass (Local)", { icon: "lock", note: "รหัสอื่นอยู่ในเครื่องหน้างาน", noteIcon: "key" }),
          },
          links: [link("owner", "ot"), link("ot", "ops"), link("ops", "kp")],
          flows: [flow(["owner", "ot", "ops"], "key", { rate: 0.5 }), flow(["ops", "kp"], "sealed", { rate: 0.4 })],
        },
      },
      {
        short: "หลักการ", chapter: "summary", title: "หลักการและมาตรฐานอ้างอิง",
        defs: [
          ["Least Privilege", "ให้สิทธิ์เท่าที่จำเป็น"],
          ["Need-to-Know", "เข้าถึงเฉพาะข้อมูลที่จำเป็นต่อหน้าที่"],
          ["Separation of Duties", "แยกผู้ร้องขอ ผู้อนุมัติ ผู้บริหารจัดการ Secret"],
          ["Just-in-Time Access", "ให้สิทธิ์เฉพาะช่วงเวลาที่ต้องใช้"],
          ["Accountability", "ตรวจย้อนหลังได้ว่าใครเข้าถึง Secret"],
          ["Revocation", "ยกเลิกสิทธิ์หรือทำให้ Secret ใช้ไม่ได้เมื่อจำเป็น"],
        ],
        refs: [
          ["NIST SP 800-53 Rev. 5", "AC-2 Account Management, AC-6 Least Privilege, IA-5 Authenticator Management, AU-2 / AU-6 Audit"],
          ["NIST SP 800-57 Part 1 Rev. 5", "Recommendation for Key Management"],
          ["OWASP Secrets Management Cheat Sheet", "แนวทางเก็บ แชร์ และ Rotate Secret"],
          ["ISO/IEC 27001:2022", "A.5.15, A.5.16, A.5.18 และ A.8.2"],
          ["OWASP Session Management Cheat Sheet", "การสร้าง จัดเก็บ และ Revoke Session อย่างปลอดภัย"],
          ["NIST SP 800-63B-4", "Authenticator Assurance: ความยากง่ายในการยืนยันตัวตนของผู้รับ"],
        ],
        metrics: { who: ["1", "ok"], log: ["yes", "ok"], ttl: ["short", "ok"] },
        scene: {
          entities: patch(sh, { owner: { state: "ok" }, chat: { type: "doc", pal: "gold" }, recv: { state: "ok" }, logs: E("monitor", 3.6, 5.2, "Audit Logs", { icon: "chart" }) }),
          links: [link("owner", "chat"), link("chat", "recv"), link("chat", "logs", { dash: true })],
          flows: [flow(["owner", "chat", "recv"], "sealed", { rate: 0.5 }), flow(["chat", "logs"], "log", { rate: 0.5 })],
        },
      },
    ],
  };

  /* ================= 04 · 3-Layer AI API Keys ================= */

  const zones = [
    { x: -1.3, y: -2.4, w: 2.4, d: 11, c: "blue", label: "LAYER 3 · SERVICES" },
    { x: 3.3, y: -2.4, w: 4.4, d: 11, c: "sand", label: "LAYER 2 · AI ROUTER" },
    { x: 10.2, y: -2.4, w: 2.6, d: 11, c: "lav", label: "LAYER 1 · PROVIDERS" },
  ];

  const A = {
    web: E("laptop", 0, -0.6, "Web App", { icon: "laptop", sub: "rtr_web_A" }),
    be: E("server", 0, 2.9, "Backend", { icon: "server", sub: "rtr_be_B" }),
    agent: E("monitor", 0, 6.4, "AI Agent", { icon: "bot", sub: "rtr_agent_C" }),
    router: E("router", 5.6, 2.9, "AI Router", { icon: "router" }),
    sm: E("vault", 5.6, -1.2, "Secrets Manager", { icon: "lock", pal: "lav" }),
    obs: E("monitor", 5.6, 6.6, "Langfuse", { icon: "chart" }),
    oai: E("tower", 11.4, -1, "OpenAI", { icon: "cloud", h: 84, pal: "sage" }),
    gem: E("tower", 11.4, 2.9, "Gemini", { icon: "cloud", h: 100, pal: "sky" }),
    ant: E("tower", 11.4, 6.8, "Anthropic", { icon: "cloud", h: 78, pal: "rose" }),
    az: E("tower", 14.2, 2.9, "Azure OpenAI", { icon: "cloud", h: 70, pal: "steel" }),
    guard: E("person", 12.6, 6.4, "Key Guardian", { icon: "key", color: "gold" }),
  };

  const svcL = ["web", "be", "agent"].map((s) => link(s, "router"));
  const provL = ["oai", "gem", "ant", "az"].map((p) => link("router", p));

  const L3 = {
    id: "three-layers", group: 1,
    title: "3-Layer AI API Keys",
    subtitle: "ออกแบบพื้นฐานการเรียกใช้และจัดการ API Keys ระหว่าง Services กับ AI Providers",
    minutes: 8, level: "Intermediate",
    metrics: [["holders", "HOLD REAL KEY"], ["blast", "BLAST RADIUS"], ["logs", "CENTRAL LOGS"]],
    legend: ["req", "resp", "key", "log"],
    goals: [["Provider Key คืออะไร ใครดูแล", 1], ["Services ยิงตรงเสี่ยงยังไง", 2], ["AI Router / Gateway", 3], ["Services รู้แค่ BaseURL + Router Key", 4], ["Logs ไม่ใช่ช่องรั่ว", 5], ["Router โดนเจาะ มีแผนไหม", 6]],
    steps: [
      {
        short: "Provider Key", chapter: "setup", title: "3.1 Provider API Keys",
        body: [
          "Provider API Keys คือ Keys ที่ได้รับจาก Provider ของ Agents / Models โดยตรง เช่น OpenAI, Google Gemini, Anthropic และ Azure OpenAI",
          "คนที่รับผิดชอบ Layer นี้ควรมีเพียงไม่กี่ Roles เช่น DevOps, Lead Developer หรือ Technical Lead ตามที่องค์กรกำหนด",
        ],
        list: [
          "Budget / Billing: คุมค่าใช้จ่าย ตั้ง Budget และ Billing Alert",
          "API Key Management: สร้าง ลบ และ Rotate Keys",
          "Access Restriction: Project, API Permissions, IP Allowlist ตามที่ Provider รองรับ",
          "Usage Monitoring: Key ไหนถูกใช้ ปริมาณเท่าไหร่ ค่าใช้จ่ายเท่าไหร่",
          "Audit Logs: ตรวจย้อนหลังการเรียกที่ผิดปกติ จากไหน ช่วงเวลาไหน",
          "Incident Response: Key หลุดต้อง Revoke, Rotate และจัดการผลกระทบได้ทันที",
        ],
        callout: { kind: "warn", text: "Provider แต่ละรายรองรับการ Restrict ไม่เหมือนกัน ไม่ใช่ทุกเจ้าล็อก IP, Domain, Header หรือ Session ได้ทั้งหมด ต้องเช็ก Documentation ก่อนทุกครั้ง และไม่ควรใช้ Key เดียวทั้งองค์กร ควรแยกตาม Project / Environment / Service เพื่อจำกัด Blast Radius" },
        changes: ["+ OpenAI", "+ Gemini", "+ Anthropic", "+ Azure OpenAI", "+ Key Guardian"],
        metrics: { holders: "1", blast: "-", logs: "-" },
        scene: { zones: [zones[2]], entities: only(A, ["oai", "gem", "ant", "az", "guard"]), links: [], flows: [] },
      },
      {
        short: "ยิงตรง", chapter: "problem", title: "3.2 Services Layer: ถือ Provider Key เองทั้งหมด",
        body: [
          "Services Layer คือ Web App, Mobile App, Backend หรือระบบอื่นที่ต้องเรียก AI Agents ปกติก็เรียกผ่าน BaseURL ของ Provider พร้อมส่ง Provider Key ไปใน Header",
          "แปลว่าทุก Service ต้องถือ Provider Key จริงเอาไว้ ถ้า Service ถูกเจาะ ผู้โจมตีได้ Key ไปเรียก API ต่อได้ทันที พร้อมค่าใช้จ่ายและผลกระทบตามสิทธิ์ของ Key นั้น",
          "ถ้าหลุด ก็ชิบหายวายป่วง เพราะต้องไล่ Rotate ทุกที่ที่ใช้ Key ตัวนั้น",
        ],
        callout: { kind: "warn", text: "ไม่มีตัวกลาง = Blast Radius คือทั้งองค์กร" },
        changes: ["+ Web App", "+ Backend", "+ AI Agent"],
        metrics: { holders: ["4", "bad"], blast: ["ทั้งองค์กร", "bad"], logs: ["none", "bad"] },
        scene: {
          zones: [zones[0], zones[2]],
          entities: only(A, ["web", "be", "agent", "oai", "gem", "ant"], {
            web: { state: "risk", sub: "sk-proj-REAL…" }, be: { state: "risk", sub: "AIzaSy-REAL…" }, agent: { state: "risk", sub: "sk-ant-REAL…" },
          }),
          links: [link("web", "oai"), link("be", "gem"), link("agent", "ant")],
          flows: [flow(["web", "oai"], "key", { rate: 0.45 }), flow(["be", "gem"], "key", { rate: 0.4 }), flow(["agent", "ant"], "key", { rate: 0.5 })],
        },
      },
      {
        short: "AI Router", chapter: "technique", title: "3.3 AI Router / AI Gateway",
        body: [
          "AI Router (หรือ AI Gateway) เป็นตัวกลางระหว่าง Application กับ AI Providers หลายราย ทำหน้าที่เป็น Single API Endpoint หรือ Proxy ที่ Services เรียกแทนการต่อ Provider โดยตรง",
          "มีหลายผลิตภัณฑ์ เช่น OpenRouter, OrcaRouter หรือจะนำ OrcaRouter Lite มาติดตั้งเป็น Local Infrastructure ในองค์กรเองก็ได้",
        ],
        refs: [
          ["GitHub: VariableAssignTechnology/agentic-ai-gateway", "Production-grade LLM routing with automatic fallbacks and multi-provider support"],
          ["RFC 9110 / RFC 9111", "HTTP Semantics และ HTTP Caching: เส้นทางข้อมูลระหว่าง Client, Gateway และ Origin"],
          ["OWASP Transport Layer Protection Cheat Sheet", "Encryption in Transit (TLS) สำหรับการเชื่อมต่อไปยัง Provider"],
          ["NIST SP 800-57 Part 1 Rev. 5", "Encryption at Rest: การจัดการ Key ของข้อมูลที่เก็บใน Router / Secrets Manager"],
        ],
        callout: { kind: "tip", text: "แนวคิดคือให้ Router เป็นตัวจัดการ Provider API Keys แทน Services ทั้งหมด" },
        changes: ["+ AI Router"],
        metrics: { holders: ["1", "ok"], blast: "router", logs: "-" },
        scene: {
          zones,
          entities: only(A, ["web", "be", "agent", "router", "oai", "gem", "ant", "az"]),
          links: svcL.concat(provL),
          flows: [flow(["web", "router", "oai"], "req", { rate: 0.45, back: "resp" }), flow(["agent", "router", "ant"], "req", { rate: 0.35, back: "resp" })],
        },
      },
      {
        short: "ยัด Key", chapter: "technique", title: "คนดูแล Key นำ Provider Keys เข้า Router",
        body: [
          "ติดตั้ง Router เสร็จ คนดูแล Provider Key จะนำ Keys ไปกำหนดไว้ใน Router โดยควรจัดเก็บผ่าน Secret Management ที่เหมาะสม",
          "ไม่ใช่เก็บเป็น Plaintext ใน Configuration File ที่ใครก็อ่านได้",
        ],
        code: { lang: "yaml", title: "router config อ้างถึง secret ไม่ใส่ค่าจริง", src: "providers:\n  openai:\n    api_key: ${secret:ai/openai/prod}     # injected at runtime\n  anthropic:\n    api_key: ${secret:ai/anthropic/prod}\n# never: api_key: sk-proj-..." },
        changes: ["+ Secrets Manager"],
        metrics: { holders: ["1", "ok"], blast: "router", logs: "-" },
        scene: {
          zones,
          entities: only(A, ["web", "be", "agent", "router", "sm", "oai", "gem", "ant", "az"]),
          links: svcL.concat(provL, [link("sm", "router", { dash: true, label: "inject keys", icon: "key" })]),
          flows: [flow(["sm", "router"], "key", { rate: 0.4 })],
        },
      },
      {
        short: "Router Key", chapter: "technique", title: "Services ต่อยังไง? Router ออก Key ให้เอง",
        body: [
          "พอใส่ Provider Key ให้ Router แล้ว Router จะเปิด Endpoint / BaseURL และสร้าง API Keys สำหรับ Services ใช้แทน",
          "Services ไม่จำเป็นต้องรู้ Provider Key จริงอีกต่อไป สิ่งที่ต้องรู้มีสามอย่าง: Router BaseURL, Router API Key ที่ได้รับอนุญาต, และ Model / Agent ที่ต้องการเรียก",
        ],
        code: { lang: "python", title: "ฝั่ง Service", src: "client = OpenAI(\n    base_url=\"https://ai-router.internal/v1\",  # router, not provider\n    api_key=os.environ[\"ROUTER_KEY\"],         # per service\n)" },
        metrics: { holders: ["1", "ok"], blast: ["1 service", "ok"], logs: "-" },
        scene: {
          zones,
          entities: only(A, ["web", "be", "agent", "router", "sm", "oai", "gem", "ant", "az"], { web: { state: "ok" }, be: { state: "ok" }, agent: { state: "ok" } }),
          links: svcL.concat(provL, [link("sm", "router", { dash: true })]),
          flows: [
            flow(["web", "router", "oai"], "req", { rate: 0.4, back: "resp" }),
            flow(["be", "router", "gem"], "req", { rate: 0.35, back: "resp" }),
            flow(["agent", "router", "ant"], "req", { rate: 0.3, back: "resp" }),
          ],
        },
      },
      {
        short: "Observability", chapter: "insight", title: "Monitoring: เห็นทุกอย่างที่จุดเดียว",
        body: [
          "Router รวมการเรียกไว้ที่เดียว จึงเอา Monitoring / Logging มาต่อได้ เช่น Langfuse หรือระบบ Observability อื่น ดูได้ว่า Service ไหนเรียก Model อะไร ใช้ Token เท่าไหร่ ค่าใช้จ่ายเท่าไหร่ มี Request ผิดปกติไหม",
          "ถ้าต้องการเก็บ Prompt / Response เพื่อวิเคราะห์ Sessions ก็ทำได้ตามรูปแบบการ Integrate แต่ระวัง Sensitive Data, PII และสิทธิ์การเข้าถึง Logs เพราะการเก็บ Prompt กับ Response เท่ากับสร้างแหล่งรวมข้อมูลสำคัญอีกแห่งหนึ่ง",
          "Observability เขียนว่ามี 3 สัญญาณหลัก: Metrics (ตัวเลข เช่น request, token, cost ต่อ key), Logs (เหตุการณ์แต่ละครั้ง) และ Traces (เส้นทางของ Request ข้าม Service) ตั้งค่าให้ครบสามอัน ตอนมีเหตุจะตามหาต้นเหตุได้เร็วกว่ามาก และไม่เก็บ key หรือข้อมูลลับลงสัญญาณไหนเลย",
        ],
        changes: ["+ Langfuse / Logs"],
        metrics: { holders: ["1", "ok"], blast: ["1 service", "ok"], logs: ["yes", "ok"] },
        scene: {
          zones,
          entities: only(A, ["web", "be", "agent", "router", "sm", "obs", "oai", "gem", "ant", "az"]),
          links: svcL.concat(provL, [link("sm", "router", { dash: true }), link("router", "obs", { dash: true })]),
          flows: [flow(["web", "router", "oai"], "req", { rate: 0.4, back: "resp" }), flow(["router", "obs"], "log", { rate: 0.5 })],
        },
      },
      {
        short: "Router โดนเจาะ", chapter: "problem", title: "3.4 แล้วถ้า Router ถูกเจาะล่ะ?",
        body: [
          "อ่ะฮ่า! จุดนี้ต้องคิดเผื่อไว้ Router เป็นระบบที่เก็บหรือเข้าถึง Provider Keys ได้ จึงเป็น High-value Target ขององค์กร",
          "หาก Router ถูกเจาะ ผู้โจมตีอาจเข้าถึง Provider Keys หรือใช้ Router เป็นช่องทางเรียก AI ต่อได้เลย",
        ],
        list: [
          "แยก Provider Key ตาม Project และ Environment",
          "จำกัด Key ให้เรียกได้เฉพาะ API หรือ Model ที่จำเป็น (ถ้า Provider รองรับ)",
          "จำกัด IP ต้นทางเป็น IP ของ Router",
          "กำหนด Budget, Rate Limit และ Usage Alert",
          "มี Audit Logs ตรวจสอบการใช้งาน",
          "มีขั้นตอน Revoke และ Rotate Provider Keys",
          "มีแผน Rebuild Router จาก Configuration ที่เชื่อถือได้",
        ],
        callout: { kind: "warn", text: "ต้องเข้าใจว่า IP Allowlist ไม่ได้ป้องกันกรณี Router ถูกยึดโดยสมบูรณ์ ผู้โจมตีใช้ Router ที่ถูกเจาะเป็นช่องทางเรียก Provider ผ่าน IP ที่อนุญาตอยู่แล้วได้ การจำกัด IP เป็นแค่อีกชั้นของการป้องกัน ไม่ใช่เหตุผลที่จะมั่นใจว่า Key จะไม่ถูกใช้ผิด" },
        metrics: { holders: ["1", "ok"], blast: ["router", "bad"], logs: ["yes", "ok"] },
        scene: {
          zones,
          entities: only(A, ["web", "be", "agent", "router", "sm", "oai", "gem", "ant"], { router: { state: "pwned", note: "High-value Target", noteIcon: "skull" }, oai: { state: "risk" }, gem: { state: "risk" }, ant: { state: "risk" }, az: { state: "risk" } }),
          links: svcL.concat(provL),
          flows: [flow(["router", "oai"], "leak", { rate: 0.5 }), flow(["router", "ant"], "leak", { rate: 0.45 })],
        },
      },
      {
        short: "Key Guardian", chapter: "summary", title: "สรุป Layer นี้: คนถือกุญแจต้องบริหารได้จริง",
        body: [
          "พูดง่าย ๆ คือคนรับผิดชอบ Provider Key ต้องเป็นคนที่บริหารความเสี่ยงใน Layer นี้ได้จริง",
          "ถ้าคนที่ถือกุญแจสำคัญขององค์กรยังไม่เข้าใจว่า Key ที่สร้างมีสิทธิ์อะไร ใช้ทำอะไรได้ มีค่าใช้จ่ายเท่าไหร่ และหลุดแล้วต้องจัดการยังไง โอกาสเกิดปัญหาทั้งองค์กรก็แน่ ๆ",
        ],
        changes: ["+ Key Guardian"],
        metrics: { holders: ["1", "ok"], blast: ["1 service", "ok"], logs: ["yes", "ok"] },
        scene: {
          zones,
          entities: only(A, ["web", "be", "agent", "router", "sm", "obs", "oai", "gem", "ant", "az", "guard"]),
          links: svcL.concat(provL, [link("sm", "router", { dash: true }), link("router", "obs", { dash: true })]),
          flows: [flow(["web", "router", "oai"], "req", { rate: 0.35, back: "resp" }), flow(["be", "router", "gem"], "req", { rate: 0.3, back: "resp" })],
        },
      },
    ],
  };

  /* ================= 05 · Flow ================= */

  const F = {
    dev: E("person", 0, 2.9, "Dev", { icon: "user", color: "teal" }),
    app: E("laptop", 0, 6, "Service ใหม่", { icon: "laptop" }),
    lead: E("person", 4.9, -0.6, "คนคุม Provider Key", { icon: "key", color: "gold" }),
    sm: E("vault", 7.6, -0.4, "Secrets Manager", { icon: "lock", pal: "lav" }),
    router: E("router", 4.9, 2.9, "AI Router", { icon: "router" }),
    prov: E("tower", 9.85, 2.9, "Provider", { icon: "cloud", h: 96 }),
  };

  const L4 = {
    id: "provisioning", group: 1,
    title: "Flow การขอใช้ Model",
    subtitle: "Dev ขอ → ผู้ดูแลตรวจและสร้าง → ยัด Router → ออก Router Key → Plug → ติดตามผล",
    minutes: 5, level: "Intermediate",
    metrics: [["dev", "DEV SEES REAL KEY"], ["keys", "ROUTER KEYS"], ["ready", "SERVICE LIVE"]],
    legend: ["req", "resp", "key"],
    goals: [["แจ้ง Model + Env + ข้อมูล", 1], ["Provider Key พร้อม Restriction", 2], ["ยัดผ่าน Secret Management", 3], ["Router Key แยกต่อ Service", 4], ["Monitoring + Incident Response", 6]],
    steps: [
      {
        short: "Dev สร้าง Service", chapter: "setup", title: "1 · Developer สร้าง Services",
        body: ["Dev ต้องการสร้าง Services เพื่อเรียก AI Agents เช่น GPT, Gemini หรือ Claude โดยแจ้งความต้องการใช้งาน Model, Environment และประเภทข้อมูลที่จะส่งให้ AI"],
        metrics: { dev: "no", keys: "0", ready: "no" },
        scene: {
          entities: only(F, ["dev", "app", "lead"]),
          links: [link("dev", "lead", { label: "Model + Env + ประเภทข้อมูล", icon: "chat" }), link("app", "dev", { dash: true })],
          flows: [flow(["dev", "lead"], "req", { rate: 0.5 })],
        },
      },
      {
        short: "ตรวจ + สร้าง", chapter: "technique", title: "2 · ผู้ดูแล Provider Keys ตรวจสอบและจัดเตรียม",
        body: ["ตรวจ Use Case, Budget และสิทธิ์ที่จำเป็น แล้วสร้าง Provider Key พร้อมกำหนด Restriction ตามความสามารถของ Provider"],
        changes: ["+ Provider Key (restricted)"],
        metrics: { dev: ["no", "ok"], keys: "0", ready: "no" },
        scene: {
          entities: only(F, ["dev", "app", "lead", "prov"], { prov: { note: "Budget + Restriction", noteIcon: "shield" } }),
          links: [link("lead", "prov"), link("app", "dev", { dash: true })],
          flows: [flow(["lead", "prov"], "req", { rate: 0.45, back: "key" })],
        },
      },
      {
        short: "ยัด Router", chapter: "technique", title: "3 · นำ Provider Key เข้า Router",
        body: ["จัดเก็บผ่าน Secret Management กำหนดให้ Router เข้าถึงได้ตามสิทธิ์ที่จำเป็น แล้วสร้าง Router BaseURL และ Router API Key สำหรับ Service นั้น", "ข้อมูลที่ Router ถืออยู่ควรถูกเข้ารหัสทั้งตอนพัก (at rest ใน Secret Storage) และตอนวิ่ง (in transit ระหว่าง Router กับ Provider) ถือเป็นค่าพื้นฐาน ไม่ใช่ระดับ Pro"],
        changes: ["+ Secrets Manager", "+ AI Router"],
        metrics: { dev: ["no", "ok"], keys: "0", ready: "no" },
        scene: {
          entities: only(F, ["dev", "app", "lead", "sm", "router", "prov"]),
          links: [link("lead", "sm"), link("sm", "router", { dash: true, label: "inject", icon: "key" }), link("router", "prov"), link("app", "dev", { dash: true })],
          flows: [flow(["lead", "sm", "router"], "key", { rate: 0.45 })],
        },
      },
      {
        short: "ส่งให้ Dev", chapter: "technique", title: "4 · ส่งข้อมูลเชื่อมต่อให้ Developer",
        body: ["Dev ได้รับ BaseURL และ Router API Key โดยไม่จำเป็นต้องรับรู้หรือถือ Provider API Key จริง"],
        changes: ["+ rtr_newsvc_D"],
        metrics: { dev: ["no", "ok"], keys: ["1", "ok"], ready: "no" },
        scene: {
          entities: only(F, ["dev", "app", "lead", "sm", "router", "prov"], { router: { note: "rtr_newsvc_D", noteIcon: "key" } }),
          links: [link("router", "dev", { label: "BaseURL + Router Key", icon: "link" }), link("sm", "router", { dash: true }), link("router", "prov"), link("app", "dev", { dash: true })],
          flows: [flow(["router", "dev"], "key", { rate: 0.5 })],
        },
      },
      {
        short: "Plug", chapter: "technique", title: "5 · Developer นำไป Plug-in กับ Services",
        body: ["Services เรียกใช้งาน AI ผ่าน Router ด้วย Credential ที่ได้รับ ไม่เชื่อมต่อ Provider โดยตรง"],
        metrics: { dev: ["no", "ok"], keys: ["1", "ok"], ready: ["yes", "ok"] },
        scene: {
          entities: only(F, ["dev", "app", "lead", "sm", "router", "prov"], { app: { state: "ok" } }),
          links: [link("app", "router"), link("router", "prov"), link("sm", "router", { dash: true })],
          flows: [flow(["app", "router", "prov"], "req", { rate: 0.5, back: "resp" })],
        },
      },
      {
        short: "ติดตามผล", chapter: "summary", title: "6 · Monitoring และ Incident Response",
        body: [
          "ผู้ดูแลตรวจสอบ Logs, Usage, Budget และเหตุการณ์ผิดปกติอยู่เสมอ",
          "หาก Services ใดถูกเจาะ สามารถ Revoke Router Key ของ Service นั้นได้ โดยไม่จำเป็นต้องเปลี่ยน Provider Key ทั้งองค์กร",
        ],
        changes: ["+ Logs / Usage / Budget review"],
        metrics: { dev: ["no", "ok"], keys: ["1", "ok"], ready: ["yes", "ok"] },
        scene: {
          entities: only(F, ["dev", "app", "lead", "sm", "router", "prov"], { app: { state: "ok" }, lead: { note: "watching logs", noteIcon: "chart" } }),
          links: [link("app", "router"), link("router", "prov"), link("sm", "router", { dash: true })],
          flows: [flow(["app", "router", "prov"], "req", { rate: 0.5, back: "resp" })],
        },
      },
    ],
  };

  /* ================= 06 · Blast radius ================= */

  const B = only(A, ["web", "be", "agent", "router", "sm", "oai", "gem", "ant", "az"]);
  const L5 = {
    id: "blast-radius", group: 2,
    title: "Blast Radius: หลุดแล้วจัดการยังไง",
    subtitle: "การแยกขอบเขตความเสียหายต้องเตรียมไว้ก่อน ไม่ใช่รอให้เกิดเหตุแล้วค่อยคิด",
    minutes: 6, level: "Intermediate",
    metrics: [["leaked", "LEAKED"], ["impact", "IMPACT"], ["fix", "FIX"]],
    legend: ["req", "resp", "key", "leak"],
    goals: [["Service โดนเจาะ", 2], ["Router Key หลุด", 3], ["Router ถูกเจาะ", 4], ["Provider Key หลุด", 5]],
    steps: [
      {
        short: "เตรียมก่อน", chapter: "setup", title: "ทั้งหมดนี้ต้องเตรียมไว้ก่อนเกิดเหตุ",
        body: ["Incident Response ต้องมีไว้ล่วงหน้า ไม่ใช่รอให้เกิดเหตุแล้วค่อยคิดว่าจะจัดการยังไง", "จำไว้ง่าย ๆ ว่าอะไรหลุดแล้วต้อง Revoke / Rotate อะไร ใครเป็นคนทำ", "และมีอีกชั้นที่หลายทีมมองข้าม: Control ที่ลดความเสียหายตอนเกิดเหตุ อย่าง Rate Limit ที่จำกัด Request ต่อ Key, Budget ที่ตัดการใช้จ่ายเมื่อเกินเพดาน และ Circuit Breaker / Timeout ที่หยุดยิงซ้ำเมื่อปลายทางผิดปกติ ของพวกนี้ทำงานอัตโนมัติ ซื้อเวลาให้ Revoke ทันก่อนค่าใช้จ่ายพุ่ง"],
        metrics: { leaked: "-", impact: "-", fix: "plan ready" },
        scene: {
          zones,
          entities: only(B, ["web", "be", "agent", "router", "sm", "oai", "gem", "ant", "az"]),
          links: svcL.concat(provL),
          flows: [flow(["web", "router", "oai"], "req", { rate: 0.4, back: "resp" })],
        },
      },
      {
        short: "Service โดนเจาะ", chapter: "problem", title: "Services ถูกเจาะ → Router Key หลุด",
        body: ["ผู้โจมตีได้ Router Key ของ Service นั้นไป ใช้ได้แค่ผ่าน Router ตาม Rate Limit และ Model Allowlist ที่กำหนดไว้ Provider Key ยังไม่รั่ว"],
        metrics: { leaked: ["1 router key", "bad"], impact: ["1 service", "ok"], fix: "-" },
        scene: {
          zones,
          entities: patch(only(B, ["web", "be", "agent", "router", "oai", "gem", "ant", "az"]), { web: { state: "pwned", note: "rtr_web_A หลุด", noteIcon: "skull" }, thief: E("person", -2.4, -0.4, "โจร", { icon: "skull", color: "red", hood: true }) }),
          links: svcL.concat(provL, [link("web", "thief", { bad: true })]),
          flows: [flow(["web", "thief"], "leak", { rate: 0.5 }), flow(["be", "router", "gem"], "req", { rate: 0.35, back: "resp" })],
        },
      },
      {
        short: "Revoke", chapter: "technique", title: "Services ถูกเจาะ: Revoke Router Key ของ Service นั้น และออก Key ใหม่",
        body: ["Revoke rtr_web_A แล้วออก Key ตัวใหม่ให้ Web App service อื่นวิ่งต่อปกติ ไม่ต้องเปลี่ยน Provider Key ทั้งองค์กร"],
        changes: ["- rtr_web_A", "+ rtr_web_A2"],
        metrics: { leaked: "rtr_web_A", impact: ["0", "ok"], fix: ["rotate 1 key", "ok"] },
        scene: {
          zones,
          entities: patch(only(B, ["web", "be", "agent", "router", "oai", "gem", "ant", "az"]), { web: { state: "ok", sub: "rtr_web_A2" }, thief: E("person", -2.4, -0.4, "โจร", { icon: "skull", color: "grey", state: "revoked", hood: true }) }),
          links: svcL.concat(provL, [link("web", "thief", { cut: true, noArrow: true })]),
          flows: [flow(["web", "router", "oai"], "req", { rate: 0.4, back: "resp" }), flow(["be", "router", "gem"], "req", { rate: 0.35, back: "resp" })],
        },
      },
      {
        short: "Router โดน", chapter: "problem", title: "Router ถูกเจาะ → ถือว่า Provider Keys ที่เข้าถึงได้มีความเสี่ยง",
        body: ["Router เป็นระบบที่เข้าถึง Provider Keys ได้ จึงต้อง Revoke / Rotate และตรวจสอบการใช้งานทันที", "อย่าลืมว่า IP Allowlist ไม่ได้ป้องกันกรณีนี้ ผู้โจมตีใช้ Router ที่ถูกเจาะเรียก Provider ผ่าน IP ที่อนุญาตอยู่แล้วได้"],
        changes: ["+ โจรในเครื่อง Router"],
        metrics: { leaked: ["provider keys", "bad"], impact: ["ทุก provider", "bad"], fix: "-" },
        scene: {
          zones,
          entities: patch(only(B, ["web", "be", "agent", "router", "sm", "oai", "gem", "ant", "az"]), { router: { state: "pwned", note: "IP allowlisted ก็ไม่ช่วย", noteIcon: "alert" }, oai: { state: "risk" }, gem: { state: "risk" }, ant: { state: "risk" }, thief: E("person", 2.6, 8.6, "โจรในเครื่อง Router", { icon: "skull", color: "red", hood: true }) }),
          links: svcL.concat(provL, [link("thief", "router", { bad: true })]),
          flows: [flow(["thief", "router", "oai"], "leak", { rate: 0.55 }), flow(["thief", "router", "ant"], "leak", { rate: 0.45 })],
        },
      },
      {
        short: "Provider หลุด", chapter: "technique", title: "Provider Key หลุด → Revoke, ตรวจ Logs, ออก Key ใหม่",
        body: ["Revoke Provider Key เดิม ตรวจสอบ Logs ว่าถูกใช้ทำอะไรไปบ้าง แล้วสร้าง Key ใหม่ตามกระบวนการเดิม", "และ Rebuild Router จาก Configuration ที่เชื่อถือได้"],
        changes: ["- Provider Keys เดิม", "+ Provider Keys ใหม่", "~ Rebuild Router"],
        metrics: { leaked: "provider keys", impact: ["contained", "ok"], fix: ["rotate + rebuild", "ok"] },
        scene: {
          zones,
          entities: patch(only(B, ["web", "be", "agent", "router", "sm", "oai", "gem", "ant", "az"]), { router: { state: "ok", label: "AI Router (Rebuild)" }, thief: E("person", 2.6, 8.6, "โจร", { icon: "skull", color: "grey", state: "revoked", hood: true }) }),
          links: svcL.concat(provL, [link("sm", "router", { dash: true, label: "new keys", icon: "key" }), link("thief", "router", { cut: true, noArrow: true })]),
          flows: [flow(["sm", "router"], "key", { rate: 0.5 }), flow(["web", "router", "oai"], "req", { rate: 0.35, back: "resp" })],
        },
      },
    ],
  };

  /* ================= 07 · CIA + Balance ================= */

  const C = {
    c: E("block", 0, 0, "Confidentiality", { letter: "C", pal: "sky" }),
    i: E("block", 3.4, 0, "Integrity", { letter: "I", pal: "sage" }),
    a: E("block", 6.8, 0, "Availability", { letter: "A", pal: "gold" }),
    user: E("person", 6.8, 3.6, "พนักงาน", { icon: "user", color: "teal" }),
  };
  const L6 = {
    id: "balance", group: 2,
    title: "หลักการ Security ที่ควรนำไปพิจารณา",
    subtitle: "ทั้งหมดย้อนกลับมาที่ CIA Triad และการ Balance กับ Availability และ Usability",
    minutes: 5, level: "Beginner",
    metrics: [["c", "C"], ["i", "I"], ["a", "A"]],
    legend: ["req", "sealed"],
    goals: [["CIA Triad", 1], ["Security Principles 8 ข้อ", 2], ["Balance กับ Availability", 3], ["ตัดสินตามบริบทองค์กร", 4]],
    steps: [
      {
        short: "CIA", chapter: "insight", title: "CIA Triad",
        body: ["ทุกอย่างที่กล่าวมา ไม่ว่าจะเป็น Password Manager, Secret Sharing หรือ AI Router สุดท้ายย้อนกลับมาที่หลักการพื้นฐานของ Information Security"],
        defs: [
          ["Confidentiality (ความลับ)", "ผู้ไม่มีสิทธิ์ต้องไม่เข้าถึงข้อมูลหรือ Secret นั้นได้"],
          ["Integrity (ความถูกต้องครบถ้วน)", "เชื่อถือข้อมูลได้ ไม่มีใครแก้ไขหรือทำลายโดยไม่ได้รับอนุญาต และตรวจสอบได้"],
          ["Availability (ความพร้อมใช้งาน)", "ระบบและข้อมูลต้องเข้าถึงได้เมื่อมีความจำเป็น"],
        ],
        scene: { entities: only(C, ["c", "i", "a", "user"]), links: [link("user", "a")], flows: [flow(["user", "a"], "req", { rate: 0.5 })] },
      },
      {
        short: "Principles", chapter: "technique", title: "Security Principles ที่ใช้ร่วมกัน",
        body: ["นอกจาก CIA แล้ว ยังมีหลักการที่ควรนำมาใช้ร่วมกัน"],
        defs: [
          ["Least Privilege", "ให้สิทธิ์เท่าที่จำเป็น"],
          ["Need-to-Know", "เข้าถึงเฉพาะข้อมูลที่จำเป็นต่อหน้าที่"],
          ["Defense in Depth", "มีหลายชั้นของการป้องกัน"],
          ["Separation of Duties", "แยกผู้ดูแล ผู้อนุมัติ ผู้ใช้งาน"],
          ["Zero Trust", "ไม่เชื่อถือเพียงเพราะอยู่ใน Network ต้องตรวจสอบ Identity และสิทธิ์"],
          ["Assume Breach", "ออกแบบโดยสมมติว่าระบบอาจถูกเจาะได้"],
          ["Secure by Design", "คำนึงถึง Security ตั้งแต่เริ่มออกแบบ"],
          ["Resilience", "เมื่อเกิดเหตุ ระบบต้องรับมือและฟื้นฟูได้"],
        ],
        scene: {
          entities: {
            lp: E("block", 0, 0, "Least Priv.", { letter: "1", pal: "sky" }),
    nitk: E("block", 2.2, 0, "Need-to-Know", { letter: "2", pal: "sage" }),
    did: E("block", 4.4, 0, "Defense", { letter: "3", pal: "lav" }),
    sod: E("block", 6.6, 0, "SoD", { letter: "4", pal: "gold" }),
    zt: E("block", 0, 2.6, "Zero Trust", { letter: "5", pal: "steel" }),
    ab: E("block", 2.2, 2.6, "Assume Breach", { letter: "6", pal: "rose" }),
    sbd: E("block", 4.4, 2.6, "By Design", { letter: "7", pal: "sage" }),
    res: E("block", 6.6, 2.6, "Resilience", { letter: "8", pal: "sky" }),
          },
          links: [],
          flows: [],
        },
      },
      {
        short: "ฝังดิน", chapter: "problem", title: "Security ต้อง Balance กับ Availability และ Usability",
        body: [
          "ไม่ใช่ว่าจะรักษาทุกอย่างให้แข็งแรงที่สุดจน User ใช้งานไม่ได้ หรือเพิ่มขั้นตอนการอนุมัติจนกระทบการทำงานขององค์กร",
          "ตัวอย่างคลาสสิก: ถอดปลั๊กเซิร์ฟเวอร์แล้วเอาไปฝังดิน ข้อมูลปลอดภัย 100% ไม่มี Disclosure ไม่มี Alteration แต่ไม่มี Availability ข้อมูลก็ไร้ประโยชน์",
        ],
        metrics: { c: ["max", "ok"], i: ["max", "ok"], a: ["0", "bad"] },
        scene: {
          entities: patch(only(C, ["c", "i", "a", "user"]), { c: { h: 92 }, i: { h: 80 }, a: { h: 12, state: "pwned", pal: "cream" }, user: { note: "เข้าไม่ได้", noteIcon: "lock", noteTone: "red" } }),
          links: [link("user", "a", { cut: true, noArrow: true })],
        },
      },
      {
        short: "ตัดสินตามบริบท", chapter: "summary", title: "สุดท้ายต้องดูบริบทขององค์กรเอง",
        body: [
          "การตัดสินใจควรพิจารณาจาก ความสำคัญของข้อมูล ระดับความเสี่ยง ความสามารถในการรับมือ และความพร้อมขององค์กรเอง",
          "และอย่าลืมสองเรื่องที่ควรแยกจากกัน: Password Manager ไว้ให้คนเก็บ login ส่วน Secrets Manager ไว้ให้ Apps / Services ดึงไปใช้ และ AI Router ช่วยแยก Key กับรวมศูนย์การคุม แต่ไม่ใช่เกราะกันกระสุน 100% ถ้าโดนยึด Provider Keys ข้างในก็เสี่ยงแล้ว",
        ],
        metrics: { c: ["ok", "ok"], i: ["ok", "ok"], a: ["ok", "ok"] },
        scene: { entities: patch(only(C, ["c", "i", "a", "user"]), { user: { state: "ok" } }), links: [link("user", "a")], flows: [flow(["user", "a"], "sealed", { rate: 0.5 })] },
      },
    ],
  };

  /* ================= กลุ่ม Credential Management (จาก suggestion.md) ================= */

  const credBox = (x, y, label, letter, pal) => E("block", x, y, label, { letter, pal });

  /* ---- บท CM-1: ประเภทของ Credentials + Policy ---- */

  const CM1 = {
    id: "cred-types", group: 3,
    title: "ประเภทของ Credentials",
    subtitle: "Password, API Key, Token และ Encryption Key ไม่ใช่สิ่งเดียวกัน บริหารด้วยวิธีเดียวกันไม่ได้ทั้งหมด",
    minutes: 5, level: "Beginner",
    metrics: [["types", "ประเภท"], ["owner", "มี Owner ชัด"], ["policy", "มี Policy"]],
    legend: ["req", "key"],
    goals: [["แยกประเภท Credentials 6 แบบ", 1], ["Policy ขั้นต่ำ 11 หัวข้อ", 2], ["มาตรฐานอ้างอิง", 3]],
    steps: [
      {
        short: "ปลายสาย", chapter: "problem", title: "เครื่องมือคือปลายสาย ไม่ใช่ต้นทาง",
        body: [
          "ถ้ามองจากหลักการในตำราและมาตรฐานจริง ๆ Password Manager, Vault หรือ AI Router เป็นปลายสายแล้ว",
          "องค์กรที่ยังไม่เข้าใจการบริหาร Credentials ปัญหาจริงอาจไม่ใช่การขาดเครื่องมือ แต่คือยังไม่มีระบบบริหาร Identity และ Credentials ตลอดวงจรชีวิต (Credential Lifecycle Management)",
          "สิ่งที่ควรทำคือวางพื้นฐานก่อนว่า Credential คืออะไร ใครเป็นเจ้าของ ใครมีสิทธิ์ใช้ ใช้กับอะไร และเมื่อใดควรยกเลิก",
        ],
        scene: {
          entities: {
            tools: E("vault", 0, 2, "เครื่องมือ (ปลายสาย)", { icon: "lock" }),
            proc: E("block", 5, 2, "กระบวนการ (ต้นทาง)", { letter: "?", pal: "gold" }),
          },
          links: [link("proc", "tools")],
          flows: [],
        },
      },
      {
        short: "6 ประเภท", chapter: "technique", title: "แยกประเภท Credentials ให้ออกก่อน",
        body: [
          "องค์กรต้องแยก Credentials ออกเป็นประเภท เพราะแต่ละประเภทมีวิธีบริหารและความเสี่ยงต่างกัน",
        ],
        defs: [
          ["Human Credentials", "Username, Password, Passkey, MFA จัดการด้วย Identity Management, MFA, SSO"],
          ["Privileged Credentials", "Domain Admin, Root, Database Admin จัดการด้วย PAM, JIT Access, Approval"],
          ["Application Credentials", "API Key, Client Secret จัดการด้วย Secrets Management, Rotation"],
          ["Machine / Workload Identity", "Service Account, Managed Identity ใช้ Short-lived Credentials"],
          ["Cryptographic Keys", "Encryption Key, Signing Key ต้องมี KMS หรือ HSM"],
          ["Shared Credentials", "Shared Account ควรลดการใช้ และควบคุมการเข้าถึงถ้าเลี่ยงไม่ได้"],
        ],
        callout: { kind: "tip", text: "Password Manager เหมาะกับ Credential ของบุคลากร แต่ไม่ได้แปลว่าเหมาะกับ Database Password ที่ Application เรียกใช้อัตโนมัติ หรือ Cryptographic Keys ที่ต้องควบคุมวงจรชีวิตเฉพาะทาง" },
        metrics: { types: ["6", "ok"], owner: "-", policy: "-" },
        scene: {
          entities: {
            c1: credBox(0, 0, "Human", "1", "sky"),
            c2: credBox(2.6, 0, "Privileged", "2", "rose"),
            c3: credBox(5.2, 0, "App Cred", "3", "gold"),
            c4: credBox(0, 3, "Workload", "4", "sage"),
            c5: credBox(2.6, 3, "Crypto Keys", "5", "lav"),
            c6: credBox(5.2, 3, "Shared", "6", "steel"),
          },
          links: [], flows: [],
        },
      },
      {
        short: "Policy", chapter: "technique", title: "กำหนด Credential Management Policy ขั้นต่ำ",
        body: ["ก่อนเลือกเครื่องมือ องค์กรควรมีนโยบายขั้นต่ำให้ชัดเจน อย่างน้อยครอบคลุมหัวข้อเหล่านี้"],
        defs: [
          ["Ownership", "ใครเป็นเจ้าของ ใครรับผิดชอบ"],
          ["Creation", "ใครมีสิทธิ์สร้าง"],
          ["Approval", "ประเภทใดต้องผ่านการอนุมัติ"],
          ["Storage", "อนุญาตให้จัดเก็บที่ไหน"],
          ["Access", "ใครเข้าถึงและใช้งานได้"],
          ["Scope", "ใช้เข้าถึง Resource อะไรได้บ้าง"],
          ["Expiration", "มีอายุการใช้งานหรือไม่"],
          ["Rotation", "เปลี่ยนเมื่อไหร่ ใครรับผิดชอบ"],
          ["Revocation", "เมื่อไหร่ต้องยกเลิก ยกเลิกยังไง"],
          ["Monitoring", "ตรวจการใช้งานและเหตุผิดปกติยังไง"],
          ["Incident Response", "หลุดแล้วดำเนินการอย่างไร"],
        ],
        callout: { kind: "warn", text: "สิ่งสำคัญคือ Credential ทุกตัวต้องมี Owner ที่ชัดเจน ไม่ใช่สร้างขึ้นมาแล้วไม่มีใครรู้ว่าใครรับผิดชอบ" },
        metrics: { types: ["6", "ok"], owner: ["yes", "ok"], policy: ["draft", "ok"] },
        scene: {
          entities: {
            owner: E("person", 0, 2, "Credential Owner", { icon: "user", color: "gold" }),
            doc: E("doc", 3.6, 2, "Policy", { icon: "file", pal: "gold" }),
          },
          links: [link("owner", "doc")],
          flows: [],
        },
      },
      {
        short: "Access Control", chapter: "insight", title: "Authorization: สิทธิ์หลังยืนยันตัว",
        body: [
          "ยืนยันตัว (Authentication) ตอบว่าเป็นใคร ส่วน Authorization ตอบว่าทำอะไรได้ ในโลก Credentials คือ Scope ของ Key แต่ละตัว และสิทธิ์ของแต่ละคนในระบบจัดการ Secrets",
          "หลักที่ใช้: Ownership (ทุก Credential มีเจ้าของ), Role-based Access (กำหนดเป็นกลุ่ม ไม่ไล่ให้ทีละคน), และตรวจทุกครั้งว่าการกระทำนั้นอยู่ใน Scope ของ Credential ที่ใช้ ไม่ใช่ยืนยันตัวแล้วเปิดทุกอย่าง",
        ],
        callout: { kind: "tip", text: "ยืนยันตัวได้แต่ขอเกิน Scope = โดนปฏิเสธ ถือว่าระบบทำงานถูกต้อง ไม่ใช่ระบบพัง" },
        changes: ["+ Authorization view"],
        metrics: { types: ["6", "ok"], owner: ["yes", "ok"], policy: ["draft", "ok"] },
        scene: {
          entities: {
            who: E("person", 0, 2, "User / Service", { icon: "user", color: "teal" }),
            scope: E("vault", 3.6, 2, "Scope ของ Key", { icon: "lock" }),
            deny: E("monitor", 7.2, 2, "ตรวจทุกครั้ง", { icon: "chart" }),
          },
          links: [link("who", "scope"), link("scope", "deny", { dash: true })],
          flows: [flow(["who", "scope", "deny"], "key", { rate: 0.45 })],
        },
      },
      {
        short: "มาตรฐาน", chapter: "summary", title: "มาตรฐานอ้างอิงของบทนี้",
        refs: [
          ["NIST SP 800-53 Rev. 5", "AC-2 Account Management, AC-6 Least Privilege, IA-5 Authenticator Management"],
          ["ISO/IEC 27001:2022", "A.5.16 Identity Management, A.5.17 Authentication Information, A.5.18 Access Rights"],
          ["NIST SP 800-53 Rev. 5 AC-5 / AC-6", "Separation of Duties และ Least Privilege (Authorization)"],
          ["NIST SP 800-207", "Zero Trust Architecture: ตรวจสอบสิทธิ์ทุกครั้ง ไม่เชื่อตามตำแหน่ง Network"],
        ],
        metrics: { types: ["6", "ok"], owner: ["yes", "ok"], policy: ["written", "ok"] },
        scene: {
          entities: {
            owner: E("person", 0, 2, "Owner", { icon: "user", color: "gold", state: "ok" }),
            doc: E("doc", 3.6, 2, "Policy", { icon: "file", pal: "gold" }),
            inv: E("monitor", 7.2, 2, "Inventory", { icon: "chart" }),
          },
          links: [link("owner", "doc"), link("doc", "inv", { dash: true })],
          flows: [],
        },
      },
    ],
  };

  /* ---- บท CM-2: Credential Inventory ---- */

  const CM2 = {
    id: "cred-inventory", group: 3,
    title: "Credential Inventory",
    subtitle: "องค์กรที่ยังไม่เข้าใจ Credential Management มักไม่รู้ด้วยซ้ำว่าตัวเองมี Credentials อยู่ที่ไหนบ้าง",
    minutes: 5, level: "Beginner",
    metrics: [["found", "เจอซ่อนอยู่"], ["inv", "Inventory"], ["owner", "รู้ Owner"]],
    legend: ["plain", "leak", "log"],
    goals: [["รู้จักจุดซ่อนทั่วไป", 2], ["ทำ Inventory 10 fields", 3], ["ห้ามใส่ค่า Secret จริง", 4]],
    steps: [
      {
        short: "จุดซ่อน", chapter: "problem", title: "Credentials ซ่อนอยู่ที่ไหนบ้าง",
        body: ["สิ่งที่เจอกันบ่อยในองค์กรที่ยังไม่มีระบบ ลองไล่ดูว่าที่บ้านเรามีกี่ข้อ"],
        list: [
          "Developer เก็บ API Keys ไว้ใน .env",
          "Database Password อยู่ใน Configuration File",
          "Service Account ใช้ Password เดียวกันหลายระบบ",
          "API Key ถูก Hardcode อยู่ใน Source Code",
          "Admin Password ถูกแชร์ผ่าน Chat",
          "Access Token ถูกเก็บไว้ใน Logs",
          "Credentials ของระบบเก่ายังใช้งานได้ ทั้งที่ไม่มีใครดูแลแล้ว",
        ],
        scene: {
          entities: {
            env: E("doc", 0, 0, ".env", { icon: "file", pal: "rose" }),
            cfg: E("doc", 2.8, 0, "config", { icon: "file", pal: "rose" }),
            code: E("laptop", 5.6, 0, "Hardcode", { icon: "laptop", state: "risk" }),
            chat: E("phone", 0, 3.4, "Chat", { icon: "chat", state: "risk" }),
            logs: E("monitor", 2.8, 3.4, "Logs", { icon: "chart", state: "risk" }),
            legacy: E("server", 5.6, 3.4, "ระบบเก่า", { icon: "server", state: "risk" }),
          },
          links: [], flows: [],
        },
      },
      {
        short: "Inventory", chapter: "technique", title: "เริ่มสำรวจและทำ Inventory",
        body: ["ตัวอย่างข้อมูลที่ควรจัดเก็บต่อ Credential หนึ่งตัว"],
        defs: [
          ["Credential ID", "DB-PROD-001"],
          ["Credential Type", "Database Credential"],
          ["Owner", "Database Team"],
          ["Application", "Finance Backend"],
          ["Environment", "Production"],
          ["Access Scope", "Finance Database"],
          ["Storage Location", "Secrets Manager"],
          ["Expiration", "ตามนโยบาย"],
          ["Rotation Owner", "Database Team"],
          ["Status", "Active"],
        ],
        callout: { kind: "warn", text: "ห้ามนำค่า Password หรือ Secret จริงมาใส่ใน Inventory เด็ดขาด Inventory มีหน้าที่บอกว่า Credential อยู่ที่ไหน ใครดูแล และมีขอบเขตยังไง ไม่ใช่ที่เก็บ Secret" },
        changes: ["+ Inventory 10 fields"],
        metrics: { found: ["7", "ok"], inv: ["started", "ok"], owner: "-" },
        scene: {
          entities: {
            inv: E("monitor", 3.6, 2, "Inventory", { icon: "chart" }),
            d1: E("doc", 0, 0, ".env", { icon: "file" }),
            d2: E("doc", 7.2, 2, "config", { icon: "file" }),
          },
          links: [link("d1", "inv"), link("d2", "inv")],
          flows: [flow(["d1", "inv"], "log", { rate: 0.4 }), flow(["d2", "inv"], "log", { rate: 0.4 })],
        },
      },
      {
        short: "ได้อะไร", chapter: "summary", title: "สิ่งที่ต้องได้จากขั้นตอนนี้",
        body: [
          "องค์กรต้องตอบได้ว่า มี Credentials อะไรอยู่บ้าง อยู่ที่ไหน ใครเป็นเจ้าของ และมีระบบใดบ้างที่พึ่งพา Credentials เหล่านั้น",
          "ได้คำตอบแล้วจึงจะกำหนดมาตรฐานการจัดเก็บและการใช้งานได้ถูก ซึ่งจะเล่าต่อในบทถัดไป",
        ],
        metrics: { found: ["done", "ok"], inv: ["done", "ok"], owner: ["yes", "ok"] },
        scene: {
          entities: {
            inv: E("monitor", 3.6, 2, "Inventory", { icon: "chart", state: "ok" }),
            own: E("person", 0, 4, "Owners", { icon: "user", color: "gold" }),
          },
          links: [link("own", "inv")],
          flows: [],
        },
      },
    ],
  };

  /* ---- บท CM-3: Lifecycle + Incident Response ---- */

  const CM3 = {
    id: "cred-lifecycle", group: 3,
    title: "Credential Lifecycle & Incident Response",
    subtitle: "Credential ไม่ใช่ของที่เก็บแล้วจบ มันมีวงจรชีวิต และต้องมีแผนเมื่อหลุด",
    minutes: 6, level: "Intermediate",
    metrics: [["stage", "Lifecycle"], ["playbook", "Playbook"], ["deps", "Dependency Map"]],
    legend: ["key", "req", "leak"],
    goals: [["วงจร 7 ขั้น", 2], ["Rotate ไม่ใช่เหมารวม", 3], ["Playbook 6 เหตุการณ์", 4], ["Dependency Mapping", 5]],
    steps: [
      {
        short: "วงจรชีวิต", chapter: "setup", title: "Credential Lifecycle 7 ขั้น",
        body: ["องค์กรไม่ควรมอง Credential เป็นแค่ข้อมูลลับที่ต้องเก็บให้ปลอดภัย แต่ต้องมองว่าเป็นทรัพยากรที่มีวงจรชีวิต"],
        defs: [
          ["1. Creation / Provisioning", "สร้างผ่านกระบวนการที่ได้รับอนุญาต"],
          ["2. Distribution", "ส่งมอบให้ผู้ใช้งานหรือระบบที่ได้รับอนุญาต"],
          ["3. Storage", "จัดเก็บในระบบที่เหมาะสม ควบคุมการเข้าถึง"],
          ["4. Usage / Monitoring", "ตรวจสอบการใช้งานและพฤติกรรมผิดปกติ"],
          ["5. Rotation / Renewal", "เปลี่ยนหรือออกใหม่ตามนโยบายและความเสี่ยง"],
          ["6. Revocation", "ยกเลิกเมื่อหมดความจำเป็น ผิดปกติ หรือเสี่ยงรั่ว"],
          ["7. Retirement", "ตรวจ Dependency และนำออกจากระบบอย่างสมบูรณ์"],
        ],
        metrics: { stage: "7", playbook: "-", deps: "-" },
        scene: {
          entities: {
            s1: credBox(0, 0, "Create", "1", "sky"),
            s2: credBox(2.6, 0, "Distribute", "2", "sage"),
            s3: credBox(5.2, 0, "Store", "3", "gold"),
            s4: credBox(0, 2.6, "Monitor", "4", "lav"),
            s5: credBox(2.6, 2.6, "Rotate", "5", "steel"),
            s6: credBox(5.2, 2.6, "Revoke", "6", "rose"),
            s7: credBox(2.6, 5.2, "Retire", "7", "grey"),
          },
          links: [link("s1", "s2"), link("s2", "s3"), link("s3", "s4"), link("s4", "s5"), link("s5", "s6"), link("s6", "s7")],
          flows: [],
        },
      },
      {
        short: "Rotate ไม่ใช่เหมารวม", chapter: "insight", title: "อย่าบังคับ Rotate ทุก 30/90 วันแบบไม่คิด",
        body: ["ไม่ควรกำหนดให้ทุก Credential ต้อง Rotate ตามรอบเหมารวมโดยไม่พิจารณาประเภทและความสามารถของระบบ"],
        defs: [
          ["Human Password", "เน้นความแข็งแรง ความไม่ซ้ำ เปลี่ยนเมื่อมีเหตุสงสัยว่าถูก compromise มากกว่าบังคับเปลี่ยนตามรอบ"],
          ["API Keys", "จำกัด Scope, อายุการใช้งาน และ Rotation ตามความเสี่ยงและความสามารถของ Provider"],
          ["Workload Identity", "พิจารณา Short-lived Credentials และ Automated Renewal"],
          ["Cryptographic Keys", "ต้องมี Key Lifecycle Policy ตามประเภทและวัตถุประสงค์"],
        ],
        metrics: { stage: "7", playbook: "-", deps: "-" },
        scene: {
          entities: {
            a: E("doc", 0, 0, "Human PW", { icon: "file" }),
            b: E("doc", 3, 0, "API Key", { icon: "key", pal: "gold" }),
            c: E("server", 6, 0, "Workload", { icon: "server" }),
            d: E("vault", 0, 3.4, "Crypto Keys", { icon: "lock", pal: "lav" }),
          },
          links: [], flows: [],
        },
      },
      {
        short: "Playbook", chapter: "technique", title: "เตรียม Incident Response Playbook",
        body: ["องค์กรที่บริหารดีไม่ใช่องค์กรที่ไม่มี Credential หลุดเลย แต่เป็นองค์กรที่ตรวจจับและจำกัดผลกระทบได้เมื่อเกิดเหตุ"],
        defs: [
          ["Employee Password Leak", "Reset Password, Revoke Sessions, ตรวจสอบ MFA"],
          ["API Key Leak", "Revoke Key, Issue New Key, ตรวจ Usage และ Billing"],
          ["Database Credential Leak", "Rotate Credential, ตรวจ Database Access และ Logs"],
          ["Service Account Compromise", "Disable หรือ Revoke Identity, ตรวจ Workload"],
          ["Cloud Access Key Leak", "Disable Key, ตรวจ Cloud Audit Logs และ Resource Changes"],
          ["Encryption Key Compromise", "ประเมินขอบเขตผลกระทบ ดำเนินการตาม Key Compromise Procedure"],
        ],
        metrics: { stage: "7", playbook: ["6", "ok"], deps: "-" },
        scene: {
          entities: {
            pb: E("doc", 3.6, 2, "Playbook", { icon: "file", pal: "gold" }),
            ir: E("person", 0, 4.4, "IR Team", { icon: "user", color: "teal" }),
          },
          links: [link("ir", "pb")],
          flows: [],
        },
      },
      {
        short: "Dependency", chapter: "problem", title: "ระวัง Dependency Mapping",
        body: [
          "การ Rotate Credential บางตัวอาจกระทบ Application หลายระบบ ถ้าไม่วางแผนไว้ การ Revoke เพื่อแก้ Security Incident อาจทำให้ Production ล่มได้",
          "เพราะงั้นต้องรู้ก่อนว่า Credential แต่ละตัวมีระบบไหนพึ่งพาอยู่ ซึ่งกลับไปที่ Inventory ในบทก่อนนั่นเอง",
        ],
        callout: { kind: "warn", text: "หากไม่มีการวางแผน Dependency ไว้ การ Revoke Credential เพื่อแก้เหตุอาจกลายเป็นการทำ Production ล่มด้วยมือตัวเอง" },
        changes: ["+ Dependency Map"],
        refs: [
          ["NIST SP 800-61 Rev. 3", "Computer Security Incident Handling Guide: โครง IR จาก Prepare ถึง Lessons Learned"],
          ["NIST SP 800-57 Part 1 Rev. 5", "Key Compromise Procedure สำหรับ Encryption Keys"],
        ],
        metrics: { stage: "7", playbook: ["6", "ok"], deps: ["mapped", "ok"] },
        scene: {
          entities: {
            key: E("vault", 3.6, 1.4, "Credential", { icon: "key", pal: "gold" }),
            app1: E("laptop", 0, 4.2, "App A", { icon: "laptop" }),
            app2: E("server", 3.6, 4.4, "Service B", { icon: "server" }),
            app3: E("monitor", 7.2, 4.2, "App C", { icon: "bot" }),
          },
          links: [link("key", "app1"), link("key", "app2"), link("key", "app3")],
          flows: [flow(["key", "app1"], "key", { rate: 0.4 }), flow(["key", "app2"], "key", { rate: 0.35 }), flow(["key", "app3"], "key", { rate: 0.4 })],
        },
      },
    ],
  };

  /* ---- บท CM-4: Roadmap + คำถาม 10 ข้อ ---- */

  const CM4 = {
    id: "cred-roadmap", group: 3,
    title: "Roadmap & คำถาม 10 ข้อ",
    subtitle: "อย่าเริ่มจากซื้อเครื่องมือ เริ่มจาก Governance และคำถามที่องค์กรต้องตอบได้",
    minutes: 5, level: "Beginner",
    metrics: [["phase", "Phase"], ["q10", "คำถาม 10 ข้อ"], ["order", "ลำดับ"]],
    legend: ["req", "key"],
    goals: [["Roadmap 3 Phase", 1], ["คำถาม 10 ข้อตอบได้", 2], ["ลำดับที่ถูกต้อง", 3]],
    steps: [
      {
        short: "3 Phase", chapter: "technique", title: "Roadmap สำหรับองค์กรที่ยังไม่มีพื้นฐาน",
        body: ["ไม่แนะนำให้เริ่มด้วยการ Implement Vault หรือ PAM ขนาดใหญ่ทันที เพราะองค์กรอาจยังไม่พร้อมดูแลระบบเหล่านั้น"],
        defs: [
          ["Phase 1: Establish Governance", "รู้ว่ามีอะไร ใครดูแล ใครมีสิทธิ์: Inventory, Owner, แบ่งประเภท, Policy, ตรวจ Shared Accounts และ Hardcoded Secrets, กำหนดช่องทางจัดเก็บ/แชร์ที่อนุญาต"],
          ["Phase 2: Implement Security Controls", "ควบคุมการเข้าถึง: Enterprise Password Manager, Secrets Manager, MFA/SSO, แยก Prod/Dev, จำกัด Scope, Rotation/Revocation Procedure, Audit Logs"],
          ["Phase 3: Automation & Maturity", "ลดงานมือ: PAM + JIT, Workload Identity, Dynamic Credentials, Automated Rotation, Centralized Monitoring/SIEM, Leak Detection, ทดสอบ IR"],
        ],
        metrics: { phase: "3", q10: "-", order: "-" },
        scene: {
          entities: {
            p1: credBox(0, 0, "Governance", "1", "sky"),
            p2: credBox(2.6, 0, "Controls", "2", "gold"),
            p3: credBox(5.2, 0, "Automation", "3", "sage"),
          },
          links: [link("p1", "p2"), link("p2", "p3")],
          flows: [],
        },
      },
      {
        short: "10 คำถาม", chapter: "technique", title: "คำถาม 10 ข้อ ก่อนเสนอชื่อผลิตภัณฑ์",
        body: ["ถ้าเข้าไปให้คำแนะนำองค์กรที่ยังไม่เข้าใจการบริหาร Credentials จะยังไม่เริ่มจากการเสนอชื่อผลิตภัณฑ์ แต่เริ่มด้วยคำถาม 10 ข้อนี้ก่อน"],
        list: [
          "ปัจจุบันองค์กรมี Credentials ประเภทใดบ้าง?",
          "รู้ไหมว่า Credentials เหล่านั้นถูกเก็บไว้ที่ไหน?",
          "ใครเป็นเจ้าของและรับผิดชอบ Credential แต่ละตัว?",
          "ใครสามารถสร้างหรือขอ Credential ใหม่ได้?",
          "ระบุได้ไหมว่า Credential แต่ละตัวเข้าถึงระบบอะไรได้บ้าง?",
          "แยก Credential ระหว่าง Production กับ Development หรือยัง?",
          "Employee ลาออกหรือเปลี่ยนหน้าที่ จัดการ Credentials และ Access Rights ยังไง?",
          "API Key หรือ Password หลุด Revoke ได้เร็วแค่ไหน?",
          "ตรวจย้อนหลังได้ไหมว่า Credential ถูกใช้งานอย่างไร?",
          "ถ้าต้อง Rotate ตอนนี้ อะไรจะได้รับผลกระทบบ้าง?",
        ],
        callout: { kind: "tip", text: "ถ้าตอบคำถามเหล่านี้ไม่ได้ ควรเริ่มจาก Governance และ Inventory ก่อนการซื้อเครื่องมือ" },
        metrics: { phase: "3", q10: ["10", "ok"], order: "-" },
        scene: {
          entities: {
            q: E("doc", 3.6, 2, "10 คำถาม", { icon: "file", pal: "gold" }),
            team: E("person", 0, 4.6, "ทีมบริหาร", { icon: "user", color: "teal" }),
          },
          links: [link("team", "q")],
          flows: [],
        },
      },
      {
        short: "ลำดับที่ถูก", chapter: "summary", title: "ลำดับที่ถูกต้อง และมาตรฐานแกนหลัก",
        body: [
          "Credential Management ไม่ใช่แค่การหาที่เก็บ Password ให้ปลอดภัย แต่เป็นการบริหาร Identity, Authentication Information, Access Rights และ Secrets ตลอดวงจรชีวิต",
        ],
        list: [
          "Understand → Inventory → Ownership → Policy → Access Control → Secure Storage → Lifecycle Management → Monitoring → Incident Response → Automation",
        ],
        callout: { kind: "tip", text: "เมื่อองค์กรมีพื้นฐานเหล่านี้แล้ว ค่อยเลือก Password Manager, PAM, Secrets Manager, KMS หรือ Workload Identity ให้เหมาะกับสภาพแวดล้อมจริง เพราะถ้ายังไม่รู้ว่าใครเป็นเจ้าของ Credential ใครควรมีสิทธิ์ และจะยกเลิกยังไง ต่อให้ซื้อ Vault ที่ดีที่สุดมา ก็เป็นแค่การย้าย Secret จากที่หนึ่งไปอีกที่หนึ่งเท่านั้น" },
        refs: [
          ["NIST SP 800-53 Rev. 5", "Account Management, Access Control, Authenticator Management, Audit"],
          ["NIST SP 800-57 Part 1 Rev. 5", "Cryptographic Key Management"],
          ["NIST SP 800-63B-4", "Human Authentication และ Authenticator Management"],
          ["NIST SP 800-207", "Zero Trust Architecture"],
          ["ISO/IEC 27001:2022", "Governance, Identity, Access Rights, Authentication Information"],
          ["CIS Controls v8.1", "Account Management และ Access Control"],
          ["OWASP Secrets Management Cheat Sheet", "แนวทางจัดการ Secrets ในระบบ Application"],
          ["OWASP ASVS", "Security Requirements สำหรับการพัฒนา Application"],
          ["NIST SP 800-53 Rev. 5 SC-5 / SC-7", "Rate Limiting (Denial-of-Service Protection) และ Boundary Protection"],
          ["RFC 9110", "HTTP Semantics: Retry-After, 429 Too Many Requests ที่ Rate Limit ควรตอบ"],
          ["OWASP Transport Layer Protection Cheat Sheet", "Encryption in Transit: TLS ระหว่าง Services, Router และ Provider"],
          ["NIST SP 800-57 Part 1 Rev. 5", "Encryption at Rest: Key ของข้อมูลที่ Router / Secrets Manager เก็บ"],
        ],
        metrics: { phase: "3", q10: ["answered", "ok"], order: ["clear", "ok"] },
        scene: {
          entities: {
            chain: E("block", 3.6, 1.8, "Understand > Inventory > ... > Automation", { letter: "!", pal: "gold" }),
          },
          links: [], flows: [],
        },
      },
    ],
  };

  window.LESSONS = [L0, CM1, CM2, CM3, CM4, L1, L2, L3, L4, L5, L6];
  window.GROUPS = [
    { title: "พื้นฐาน & Secrets", color: "#e3b24a" },
    { title: "Credential Management", color: "#8fbe6c" },
    { title: "AI API Keys", color: "#6e86b4" },
    { title: "เมื่อมันหลุด & หลักคิด", color: "#d15b4c" },
  ];
  window.CHAPTERS = {
    setup: { label: "SETUP", tone: "sand" },
    problem: { label: "PROBLEM", tone: "red" },
    technique: { label: "TECHNIQUE", tone: "blue" },
    insight: { label: "INSIGHT", tone: "lav" },
    summary: { label: "SUMMARY", tone: "green" },
  };
})();
