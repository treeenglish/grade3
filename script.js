// ================= EMAIL CONFIG =================
// Dán link endpoint Formspree của bạn vào đây, ví dụ: "https://formspree.io/f/xxxxxxxx"
const FORMSPREE_ENDPOINT = "PASTE_YOUR_FORMSPREE_ENDPOINT_HERE";

// ================= ANSWER KEYS =================
const ANSWERS = {
  // Listening Part 1 - person matching (dropdown, generated below)
  l1: ["Helen","Betty","Emma","Katy","Robert"],
  // Listening Part 2 - fill in text
  l2: ["Jones","Computer","20","2","Notebook"],
  // Listening Part 3 - letters
  l3: ["F","H","B","E","A"],
  // Listening Part 4 - multiple choice (generated below)
  l4: ["A","A","C","B","C"],
  // Listening Part 5 - colour / write
  l5: [
    ["gold"],
    ["purple","dark purple","tím"],
    ["blue","xanh duong","xanh dương"],
    ["tidy"],
    ["pink","magenta","hong","hồng"]
  ],
  // Reading Part 1
  r1: [["a driver","driver"],["soup"],["stairs"],["tuesday"],["wind"]],
  // Reading Part 2 - MC
  r2: ["B","A","C","C","A","B"],
  // Reading Part 3
  r3text: ["cinema","river","sandwiches","buy","quickly"],
  r3mc: "C",
  // Reading Part 4
  r4: ["where","called","for","any","are"],
  // Reading Part 5
  r5: [
    ["pirates"],["saturday"],["watered"],["grandparents"],["easy"],["clever"],["shopping"]
  ],
  // Reading Part 6
  r6: [
    ["hiding","standing","hiding behind a tree"],
    ["above","near","higher than","above the pink cloud","near the pink cloud"],
    ["machine","popcorn machine"],
    ["circle","green circle"],
    ["three","3"],
    ["purple"]
  ]
};

// person options for listening part 1 dropdown
const PEOPLE = ["Emma","Katy","Betty","Robert","Helen"];

// ================= BUILD DYNAMIC QUESTIONS =================
window.addEventListener("DOMContentLoaded", () => {
  // Part 1 dropdowns
  const l1box = document.getElementById("l1-questions");
  for (let i = 1; i <= 5; i++) {
    const row = document.createElement("div");
    row.className = "qrow";
    row.innerHTML = `<label>${i}.</label> Vị trí số ${i}:
      <select id="l1-${i}">
        <option value="">--Chọn tên--</option>
        ${PEOPLE.map(p => `<option value="${p}">${p}</option>`).join("")}
      </select>`;
    l1box.appendChild(row);
  }

  // Part 4 multiple choice
  const l4box = document.getElementById("l4-questions");
  const l4Questions = [
    "1. What did Robert forget to put on the invitation?",
    "2. What did Robert put on his pizza?",
    "3. What did Robert and his friends do at his party?",
    "4. What was Robert's favourite present?",
    "5. What did Robert wish for?"
  ];
  l4Questions.forEach((q, idx) => {
    const i = idx + 1;
    const div = document.createElement("div");
    div.className = "mc-question";
    div.innerHTML = `<p>${q}</p>
      <div class="mc-options">
        <label><input type="radio" name="l4-${i}" value="A"> A</label>
        <label><input type="radio" name="l4-${i}" value="B"> B</label>
        <label><input type="radio" name="l4-${i}" value="C"> C</label>
      </div>`;
    l4box.appendChild(div);
  });
});

// ================= HELPERS =================
function norm(s) {
  return (s || "").toString().trim().toLowerCase().replace(/\s+/g, " ");
}

function markResult(inputEl, isCorrect, correctText) {
  // remove old result if any
  let next = inputEl.nextElementSibling;
  if (next && next.classList && next.classList.contains("result")) {
    next.remove();
  }
  const span = document.createElement("span");
  span.className = "result " + (isCorrect ? "correct" : "wrong");
  span.textContent = isCorrect ? " ✔" : ` ✘ (Đáp án: ${correctText})`;
  inputEl.insertAdjacentElement("afterend", span);
}

function checkTextField(id, correctList, score) {
  const el = document.getElementById(id);
  if (!el) return score;
  const val = norm(el.value);
  const list = Array.isArray(correctList) ? correctList : [correctList];
  const ok = list.some(c => norm(c) === val);
  markResult(el, ok, list[0]);
  return score + (ok ? 1 : 0);
}

function checkRadioGroup(name, correct, containerSelector) {
  const radios = document.getElementsByName(name);
  let selected = null;
  radios.forEach(r => { if (r.checked) selected = r.value; });
  const ok = selected === correct;
  // find the parent mc-question / block and annotate
  let parent = radios[0] ? radios[0].closest(".mc-question") : null;
  if (parent) {
    let resultTag = parent.querySelector(".result");
    if (resultTag) resultTag.remove();
    const span = document.createElement("span");
    span.className = "result " + (ok ? "correct" : "wrong");
    span.textContent = ok ? " ✔" : ` ✘ (Đáp án đúng: ${correct})`;
    parent.appendChild(span);
  }
  return ok ? 1 : 0;
}

// ================= MAIN CHECK =================
function checkAll() {
  const studentName = document.getElementById("studentName").value.trim();
  const testDate = document.getElementById("testDate").value;
  const parentPhone = document.getElementById("parentPhone").value.trim();

  if (!studentName || !parentPhone) {
    alert("Vui lòng nhập đầy đủ Họ tên học sinh và SĐT phụ huynh trước khi nộp bài!");
    return;
  }

  let score = 0;
  let total = 0;
  const detailLines = [];

  function logDetail(label, given, correctList, ok) {
    const correctText = Array.isArray(correctList) ? correctList[0] : correctList;
    detailLines.push(`${label}: HS trả lời "${given || "(để trống)"}" - ${ok ? "Đúng" : `Sai (đáp án: ${correctText})`}`);
  }

  // Listening Part 1
  for (let i = 1; i <= 5; i++) {
    total++;
    const el = document.getElementById(`l1-${i}`);
    const ok = el && el.value === ANSWERS.l1[i - 1];
    score += ok ? 1 : 0;
    let next = el.parentElement.querySelector(".result");
    if (next) next.remove();
    const span = document.createElement("span");
    span.className = "result " + (ok ? "correct" : "wrong");
    span.textContent = ok ? " ✔" : ` ✘ (Đáp án: ${ANSWERS.l1[i - 1]})`;
    el.parentElement.appendChild(span);
  }

  // Listening Part 2
  for (let i = 1; i <= 5; i++) {
    total++;
    score = checkTextField(`l2-${i}`, ANSWERS.l2[i - 1], score);
  }

  // Listening Part 3
  for (let i = 1; i <= 5; i++) {
    total++;
    score = checkTextField(`l3-${i}`, ANSWERS.l3[i - 1], score);
  }

  // Listening Part 4
  for (let i = 1; i <= 5; i++) {
    total++;
    score += checkRadioGroup(`l4-${i}`, ANSWERS.l4[i - 1]);
  }

  // Listening Part 5
  for (let i = 1; i <= 5; i++) {
    total++;
    score = checkTextField(`l5-${i}`, ANSWERS.l5[i - 1], score);
  }

  // Reading Part 1
  for (let i = 1; i <= 5; i++) {
    total++;
    score = checkTextField(`r1-${i}`, ANSWERS.r1[i - 1], score);
  }

  // Reading Part 2
  for (let i = 1; i <= 6; i++) {
    total++;
    score += checkRadioGroup(`r2-${i}`, ANSWERS.r2[i - 1]);
  }

  // Reading Part 3 (text 1-5 + mc 6)
  for (let i = 1; i <= 5; i++) {
    total++;
    score = checkTextField(`r3-${i}`, ANSWERS.r3text[i - 1], score);
  }
  total++;
  {
    const el = document.getElementById("r3-6");
    const ok = el.value === ANSWERS.r3mc;
    score += ok ? 1 : 0;
    let next = el.parentElement.querySelector(".result");
    if (next) next.remove();
    const span = document.createElement("span");
    span.className = "result " + (ok ? "correct" : "wrong");
    span.textContent = ok ? " ✔" : ` ✘ (Đáp án: ${ANSWERS.r3mc})`;
    el.parentElement.appendChild(span);
  }

  // Reading Part 4
  for (let i = 1; i <= 5; i++) {
    total++;
    score = checkTextField(`r4-${i}`, ANSWERS.r4[i - 1], score);
  }

  // Reading Part 5
  for (let i = 1; i <= 7; i++) {
    total++;
    score = checkTextField(`r5-${i}`, ANSWERS.r5[i - 1], score);
  }

  // Reading Part 6
  for (let i = 1; i <= 6; i++) {
    total++;
    score = checkTextField(`r6-${i}`, ANSWERS.r6[i - 1], score);
  }

  // Build a plain-text summary of every question for the email
  const summaryLines = [];
  document.querySelectorAll(".qrow, .mc-question").forEach(block => {
    const resultSpan = block.querySelector(".result");
    if (!resultSpan) return;
    const clone = block.cloneNode(true);
    const cloneResult = clone.querySelector(".result");
    if (cloneResult) cloneResult.remove();
    // collect current values of inputs/selects/radios inside this block
    let answerGiven = "";
    const inputEl = block.querySelector("input[type=text], input[type=tel]");
    const selectEl = block.querySelector("select");
    const checkedRadio = block.querySelector("input[type=radio]:checked");
    if (inputEl) answerGiven = inputEl.value;
    else if (selectEl) answerGiven = selectEl.value;
    else if (checkedRadio) answerGiven = checkedRadio.value;
    const questionText = clone.textContent.replace(/\s+/g, " ").trim();
    summaryLines.push(`${questionText} => Trả lời: "${answerGiven}" | ${resultSpan.textContent.trim()}`);
  });

  const box = document.getElementById("scoreBox");
  box.style.display = "block";
  const name = studentName || "Bạn";
  box.innerHTML = `🎉 ${name} đạt <span style="color:#e8672e">${score}/${total}</span> điểm!`;
  box.scrollIntoView({ behavior: "smooth", block: "center" });

  // ---- Send result via email ----
  // 1) If a Formspree endpoint is configured, send silently in the background.
  if (FORMSPREE_ENDPOINT && FORMSPREE_ENDPOINT.indexOf("PASTE_") === -1) {
    const payload = {
      _subject: `Kết quả test Grade 3 - ${studentName} - ${score}/${total} điểm`,
      "Họ tên học sinh": studentName,
      "Ngày làm bài": testDate,
      "SĐT phụ huynh": parentPhone,
      "Điểm số": `${score}/${total}`,
      "Chi tiết bài làm": summaryLines.join("\n")
    };
    fetch(FORMSPREE_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    }).catch(err => console.error("Gửi email thất bại:", err));
  }

  // 2) Always also open a pre-filled email (mailto) as a no-signup-required fallback.
  //    The person just needs to press Send in their mail app.
  const RESULT_EMAIL = "bichnguyen260887@gmail.com";
  const subject = `Ket qua test Grade 3 - ${studentName} - ${score}/${total} diem`;
  const bodyLines = [
    `Ho ten hoc sinh: ${studentName}`,
    `Ngay lam bai: ${testDate}`,
    `SDT phu huynh: ${parentPhone}`,
    `Diem so: ${score}/${total}`,
    ``,
    `Chi tiet bai lam:`,
    ...summaryLines
  ];
  const mailtoUrl = `mailto:${RESULT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;

  const mailBtn = document.createElement("a");
  mailBtn.href = mailtoUrl;
  mailBtn.className = "btn";
  mailBtn.style.display = "inline-block";
  mailBtn.style.marginTop = "14px";
  mailBtn.style.textDecoration = "none";
  mailBtn.textContent = "📧 Gửi kết quả qua Email";
  box.appendChild(document.createElement("br"));
  box.appendChild(mailBtn);

  // try to auto-open the mail client too
  window.location.href = mailtoUrl;
}
