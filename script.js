const STORAGE_KEY = "vvitu_fee_exam_permission_v1";

const DEFAULT_DATA = {
  maxAllowedDue: 0,
  examWindowOpen: true,
  students: [
    { id: "2025DAMBT10010", name: "Y. Abhilash", totalFee: 50000 },
    { id: "2025DAMBT10011", name: "R. Abhinav", totalFee: 50000 },
    { id: "2025DAMBT10012", name: "A. Kamal Teja", totalFee: 50000 },
    { id: "2025DAMBT10016", name: "A. Srinadh", totalFee: 50000 },
    { id: "2025DAMBT10038", name: "A. Akash Vardhan", totalFee: 50000 },
    { id: "2026DAIBT2L005", name: "B. Manikanta Rakesh", totalFee: 50000 }
  ],
  payments: [
    { id: "P1", studentId: "2025DAMBT10010", feeType: "Tuition Fee", amount: 20000, date: "2026-10-10", ref: "TXN2026101001", status: "Verified" },
    { id: "P2", studentId: "2025DAMBT10010", feeType: "Tuition Fee", amount: 15000, date: "2026-11-12", ref: "TXN2026111202", status: "Verified" },
    { id: "P3", studentId: "2025DAMBT10010", feeType: "Exam Fee", amount: 5000, date: "2026-12-16", ref: "TXN2026121603", status: "Submitted" },
    { id: "P4", studentId: "2025DAMBT10011", feeType: "Tuition Fee", amount: 50000, date: "2026-11-05", ref: "TXN2026110504", status: "Verified" },
    { id: "P5", studentId: "2025DAMBT10012", feeType: "Tuition Fee", amount: 30000, date: "2026-11-18", ref: "TXN2026111805", status: "Verified" }
  ],
  applications: [
    { id: "EX101", studentId: "2025DAMBT10011", examName: "II B.Tech I Sem Regular", date: "2026-12-12", status: "Approved", remarks: "Full fee verified and cleared." },
    { id: "EX102", studentId: "2025DAMBT10010", examName: "II B.Tech I Sem Regular", date: "2026-12-16", status: "Under Verification", remarks: "Awaiting verification of ₹5,000 exam fee." }
  ],
  auditLogs: [
    { time: "2026-12-12 10:15", text: "Exam Cell approved EX101 for R. Abhinav (2025DAMBT10011)." },
    { time: "2026-12-16 14:20", text: "Y. Abhilash submitted payment TXN2026121603 (₹5,000) — awaiting verification." }
  ]
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn("Could not read localStorage:", err);
  }
  return structuredClone(DEFAULT_DATA);
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function logAudit(message) {
  const now = new Date().toISOString().slice(0, 16).replace("T", " ");
  state.auditLogs.unshift({ time: now, text: message });
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.add("hidden"), 3200);
}

function inr(num) {
  return "₹" + Number(num).toLocaleString("en-IN");
}

function getStudentBalance(studentId) {
  const st = state.students.find((s) => s.id === studentId);
  const totalFee = st ? st.totalFee : 0;
  const verifiedPaid = state.payments
    .filter((p) => p.studentId === studentId && p.status === "Verified")
    .reduce((sum, p) => sum + Number(p.amount), 0);
  const pendingFee = Math.max(0, totalFee - verifiedPaid);
  return { totalFee, verifiedPaid, pendingFee };
}

function getBadgeClass(status) {
  if (status === "Verified" || status === "Approved") return "badge-verified";
  if (status === "Rejected") return "badge-rejected";
  return "badge-submitted";
}

function renderAll() {
  renderStudentView();
  renderAccountsView();
  renderExamCellView();
  renderAdminView();
}

function renderStudentView() {
  const switcher = document.getElementById("studentSwitcher");
  const prev = switcher.value;
  switcher.innerHTML = state.students.map((s) => `<option value="${s.id}">${s.name} (${s.id})</option>`).join("");
  if (prev && state.students.some((s) => s.id === prev)) switcher.value = prev;
  const activeId = switcher.value || state.students[0].id;

  const bal = getStudentBalance(activeId);
  document.getElementById("stuTotalFee").textContent = inr(bal.totalFee);
  document.getElementById("stuVerifiedPaid").textContent = inr(bal.verifiedPaid);
  document.getElementById("stuPendingFee").textContent = inr(bal.pendingFee);

  const myPayments = state.payments.filter((p) => p.studentId === activeId);
  document.getElementById("studentPaymentsBody").innerHTML = myPayments.length
    ? myPayments
        .map(
          (p) => `
        <tr>
          <td>${p.date}</td>
          <td>${p.feeType}</td>
          <td>${p.ref}</td>
          <td><strong>${inr(p.amount)}</strong></td>
          <td><span class="badge ${getBadgeClass(p.status)}">${p.status}</span></td>
        </tr>`
        )
        .join("")
    : `<tr><td colspan="5" class="muted">No payment records found.</td></tr>`;

  const myApps = state.applications.filter((a) => a.studentId === activeId);
  document.getElementById("studentAppsBody").innerHTML = myApps.length
    ? myApps
        .map((a) => {
          const cleared = bal.pendingFee <= state.maxAllowedDue;
          return `
          <tr>
            <td>${a.id}</td>
            <td>${a.examName}</td>
            <td>${a.date}</td>
            <td><span class="badge ${cleared ? "badge-cleared" : "badge-due"}">${cleared ? "Cleared" : `Due ${inr(bal.pendingFee)}`}</span></td>
            <td><span class="badge ${getBadgeClass(a.status)}">${a.status}</span></td>
            <td>${a.remarks || "—"}</td>
          </tr>`;
        })
        .join("")
    : `<tr><td colspan="6" class="muted">No exam permission applications submitted yet.</td></tr>`;
}

function renderAccountsView() {
  const totalVerified = state.payments
    .filter((p) => p.status === "Verified")
    .reduce((sum, p) => sum + Number(p.amount), 0);
  const awaitingCount = state.payments.filter((p) => p.status === "Submitted").length;
  const totalDues = state.students.reduce((sum, s) => sum + getStudentBalance(s.id).pendingFee, 0);

  document.getElementById("accTotalVerified").textContent = inr(totalVerified);
  document.getElementById("accPendingVerify").textContent = awaitingCount;
  document.getElementById("accTotalDues").textContent = inr(totalDues);

  document.getElementById("accountsPaymentsBody").innerHTML = state.payments
    .map((p) => {
      const st = state.students.find((s) => s.id === p.studentId);
      const action =
        p.status === "Submitted"
          ? `<div class="action-stack">
              <button class="btn btn-sm btn-approve" onclick="verifyPayment('${p.id}', 'Verified')">Verify</button>
              <button class="btn btn-sm btn-reject" onclick="verifyPayment('${p.id}', 'Rejected')">Reject</button>
            </div>`
          : `<span class="muted">Processed</span>`;
      return `
        <tr>
          <td>${p.date}</td>
          <td>${st ? st.name : p.studentId}</td>
          <td>${p.feeType}</td>
          <td>${p.ref}</td>
          <td><strong>${inr(p.amount)}</strong></td>
          <td><span class="badge ${getBadgeClass(p.status)}">${p.status}</span></td>
          <td>${action}</td>
        </tr>`;
    })
    .join("");
}

function renderExamCellView() {
  document.getElementById("exTotalApps").textContent = state.applications.length;
  document.getElementById("exApprovedApps").textContent = state.applications.filter((a) => a.status === "Approved").length;
  document.getElementById("exPendingApps").textContent = state.applications.filter(
    (a) => a.status === "Pending" || a.status === "Under Verification"
  ).length;

  document.getElementById("examAppsBody").innerHTML = state.applications
    .map((a) => {
      const st = state.students.find((s) => s.id === a.studentId);
      const bal = getStudentBalance(a.studentId);
      const isFinal = a.status === "Approved" || a.status === "Rejected";
      const controls = isFinal
        ? `<span>${a.remarks || "—"}</span>`
        : `<div class="action-stack">
            <input class="remark-input" id="rem-${a.id}" type="text" placeholder="Remarks (required to reject)" />
            <button class="btn btn-sm btn-approve" onclick="decideExamApp('${a.id}', 'Approved')">Approve</button>
            <button class="btn btn-sm btn-reject" onclick="decideExamApp('${a.id}', 'Rejected')">Reject</button>
          </div>`;
      return `
        <tr>
          <td>${a.id}</td>
          <td>${st ? `${st.name} (${st.id})` : a.studentId}</td>
          <td>${a.examName}</td>
          <td><span class="badge ${bal.pendingFee <= state.maxAllowedDue ? "badge-cleared" : "badge-due"}">${inr(bal.pendingFee)}</span></td>
          <td><span class="badge ${getBadgeClass(a.status)}">${a.status}</span></td>
          <td>${controls}</td>
        </tr>`;
    })
    .join("");
}

function renderAdminView() {
  document.getElementById("maxDueInput").value = state.maxAllowedDue;
  document.getElementById("examWindowOpen").checked = state.examWindowOpen;

  document.getElementById("adminSummaryBody").innerHTML = state.students
    .map((s) => {
      const bal = getStudentBalance(s.id);
      const cleared = bal.pendingFee <= state.maxAllowedDue;
      return `
        <tr>
          <td>${s.id}</td>
          <td>${s.name}</td>
          <td>${inr(bal.totalFee)}</td>
          <td>${inr(bal.verifiedPaid)}</td>
          <td>${inr(bal.pendingFee)}</td>
          <td><span class="badge ${cleared ? "badge-cleared" : "badge-due"}">${cleared ? "Cleared" : "Pending Due"}</span></td>
        </tr>`;
    })
    .join("");

  document.getElementById("auditLogList").innerHTML = state.auditLogs
    .map((l) => `<div class="log-item"><strong>${l.time}</strong> — ${l.text}</div>`)
    .join("");
}

window.verifyPayment = function (paymentId, decision) {
  const p = state.payments.find((x) => x.id === paymentId);
  if (!p) return;
  p.status = decision;
  logAudit(`Accounts marked payment ${p.ref} (${inr(p.amount)}) as ${decision}.`);
  saveState();
  renderAll();
  showToast(`Payment ${p.ref} marked as ${decision}.`);
};

window.decideExamApp = function (appId, decision) {
  const app = state.applications.find((a) => a.id === appId);
  if (!app) return;
  const input = document.getElementById(`rem-${appId}`);
  const remarks = input ? input.value.trim() : "";
  if (decision === "Rejected" && !remarks) {
    showToast("Remarks are mandatory when rejecting an exam permission application (BR-06).");
    return;
  }
  app.status = decision;
  app.remarks = remarks || "Approved after verification.";
  logAudit(`Exam Cell ${decision.toLowerCase()} ${app.id} for ${app.studentId}. Remarks: ${app.remarks}`);
  saveState();
  renderAll();
  showToast(`Application ${app.id} ${decision.toLowerCase()}.`);
};

document.addEventListener("DOMContentLoaded", () => {
  const today = new Date().toISOString().split("T")[0];
  document.getElementById("payDate").value = today;

  document.getElementById("roleSelect").addEventListener("change", (e) => {
    const role = e.target.value;
    document.getElementById("studentView").classList.toggle("hidden", role !== "student");
    document.getElementById("accountsView").classList.toggle("hidden", role !== "accounts");
    document.getElementById("examcellView").classList.toggle("hidden", role !== "examcell");
    document.getElementById("adminView").classList.toggle("hidden", role !== "admin");
  });

  document.getElementById("studentSwitcher").addEventListener("change", renderStudentView);

  document.getElementById("paymentForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const studentId = document.getElementById("studentSwitcher").value;
    const amount = Number(document.getElementById("payAmount").value);
    const ref = document.getElementById("payRef").value.trim().toUpperCase();
    const feeType = document.getElementById("payFeeType").value;
    const date = document.getElementById("payDate").value;

    const bal = getStudentBalance(studentId);
    if (state.payments.some((p) => p.ref.toUpperCase() === ref)) {
      showToast("Duplicate transaction reference rejected (BR-02).");
      return;
    }
    if (amount <= 0 || amount > bal.pendingFee) {
      showToast(`Amount must be between ₹1 and pending balance (${inr(bal.pendingFee)}) (BR-03).`);
      return;
    }

    state.payments.unshift({
      id: "P" + (state.payments.length + 1),
      studentId,
      feeType,
      amount,
      date,
      ref,
      status: "Submitted"
    });
    logAudit(`Student ${studentId} submitted payment ${ref} (${inr(amount)}) for verification.`);
    e.target.reset();
    document.getElementById("payDate").value = today;
    saveState();
    renderAll();
    showToast("Payment submitted! Awaiting Accounts Department verification.");
  });

  document.getElementById("applyExamBtn").addEventListener("click", () => {
    if (!state.examWindowOpen) {
      showToast("Examination application window is currently closed (BR-08).");
      return;
    }
    const studentId = document.getElementById("studentSwitcher").value;
    const exists = state.applications.some((a) => a.studentId === studentId && a.examName === "II B.Tech I Sem Regular");
    if (exists) {
      showToast("You have already applied for II B.Tech I Sem Regular.");
      return;
    }
    const id = "EX" + (101 + state.applications.length);
    state.applications.unshift({
      id,
      studentId,
      examName: "II B.Tech I Sem Regular",
      date: today,
      status: "Under Verification",
      remarks: "Queued for Exam Cell review."
    });
    logAudit(`Student ${studentId} submitted exam permission application ${id}.`);
    saveState();
    renderAll();
    showToast(`Exam application ${id} submitted.`);
  });

  document.getElementById("rulesForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.maxAllowedDue = Number(document.getElementById("maxDueInput").value) || 0;
    state.examWindowOpen = document.getElementById("examWindowOpen").checked;
    logAudit(`Admin updated rules: Max allowed due = ${inr(state.maxAllowedDue)}, Exam window = ${state.examWindowOpen ? "Open" : "Closed"}.`);
    saveState();
    renderAll();
    showToast("System configuration updated.");
  });

  document.getElementById("exportFeeCsvBtn").addEventListener("click", () => {
    const rows = [["RegdNo", "StudentName", "TotalFee", "VerifiedPaid", "PendingFee", "Clearance"]];
    state.students.forEach((s) => {
      const b = getStudentBalance(s.id);
      rows.push([s.id, s.name, b.totalFee, b.verifiedPaid, b.pendingFee, b.pendingFee <= state.maxAllowedDue ? "Cleared" : "Due"]);
    });
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fee_clearance_report.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Fee report exported as CSV.");
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    state = structuredClone(DEFAULT_DATA);
    saveState();
    renderAll();
    showToast("Demo data reset.");
  });

  renderAll();
});
