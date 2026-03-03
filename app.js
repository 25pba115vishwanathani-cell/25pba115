const STORAGE_KEY = "smartCleanErp_v1";
const SESSION_KEY = "smartCleanErp_session_v1";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const storage = {
  _mem: Object.create(null),
  getItem(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return Object.prototype.hasOwnProperty.call(this._mem, key) ? this._mem[key] : null;
    }
  },
  setItem(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch {
      this._mem[key] = val;
    }
  },
  removeItem(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      delete this._mem[key];
    }
  },
};

function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (el.hidden = true), 2200);
}

function openModal({ title, bodyNode, footerNode }) {
  const modal = $("#modal");
  $("#modal-title").textContent = title;

  const body = $("#modal-body");
  body.innerHTML = "";
  body.appendChild(bodyNode);

  const footer = $("#modal-footer");
  footer.innerHTML = "";
  if (footerNode) footer.appendChild(footerNode);

  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  const modal = $("#modal");
  modal.hidden = true;
  modal.setAttribute("aria-hidden", "true");
}

function loadDB() {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw) return JSON.parse(raw);

  const users = [
    {
      id: "u_admin_vishwa",
      role: "admin",
      username: "vishwa",
      password: "1234",
      name: "Vishwa",
      contact: "9000000000",
      joiningDate: "2025-01-01",
      photo: "2.jpg",
    },
    {
      id: "u_member_praveen",
      role: "member",
      username: "praveen",
      password: "1234",
      name: "Praveen",
      contact: "9000000001",
      joiningDate: "2025-02-01",
      photo: "3.jpg",
    },
    {
      id: "u_member_sanjeev",
      role: "member",
      username: "sanjeev",
      password: "1234",
      name: "Sanjeev",
      contact: "9000000002",
      joiningDate: "2025-02-05",
      photo: "4.jpg",
    },
    {
      id: "u_member_darwin",
      role: "member",
      username: "darwin",
      password: "1234",
      name: "Darwin",
      contact: "9000000003",
      joiningDate: "2025-02-10",
      photo: "1.jpg",
    },
    {
      id: "u_member_jason",
      role: "member",
      username: "jason",
      password: "1234",
      name: "Jason",
      contact: "9000000004",
      joiningDate: "2025-02-12",
      photo: "5.jpg",
    },
    {
      id: "u_member_jawan",
      role: "member",
      username: "jawan",
      password: "1234",
      name: "Jawan",
      contact: "9000000005",
      joiningDate: "2025-02-15",
      photo: "6.jpg",
    },
  ];

  const schedules = [
    {
      id: uid("sch"),
      area: "Room Cleaning",
      assignedTo: "u_member_praveen",
      date: "2026-03-04",
      time: "09:00",
      status: "Not Started",
      notes: "",
    },
    {
      id: uid("sch"),
      area: "Bathroom Cleaning",
      assignedTo: "u_member_sanjeev",
      date: "2026-03-04",
      time: "10:30",
      status: "Not Started",
      notes: "",
    },
    {
      id: uid("sch"),
      area: "Corridor Cleaning",
      assignedTo: "u_member_darwin",
      date: "2026-03-05",
      time: "09:30",
      status: "Not Started",
      notes: "",
    },
    {
      id: uid("sch"),
      area: "Terrace Cleaning",
      assignedTo: "u_member_jason",
      date: "2026-03-06",
      time: "11:00",
      status: "Not Started",
      notes: "",
    },
  ];

  const db = { users, schedules, leaveRequests: [], files: [] };
  storage.setItem(STORAGE_KEY, JSON.stringify(db));
  return db;
}

function saveDB(db) {
  storage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function getSession() {
  const raw = storage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function setSession(session) {
  storage.setItem(SESSION_KEY, JSON.stringify(session));
}

function clearSession() {
  storage.removeItem(SESSION_KEY);
}

function findUserByUsername(db, username) {
  const u = (username || "").trim().toLowerCase();
  return db.users.find((x) => x.username.toLowerCase() === u) || null;
}

function findUser(db, userId) {
  return db.users.find((u) => u.id === userId) || null;
}

function requireSession() {
  const db = loadDB();
  const s = getSession();
  if (!s?.userId) return null;
  const user = findUser(db, s.userId);
  if (!user) return null;
  return { db, user };
}

function setActiveNav(view) {
  $$(".nav__item").forEach((b) => b.classList.toggle("is-active", b.dataset.view === view));
}

function badgeFor(status) {
  const s = (status || "").toLowerCase();
  if (s === "approved") return ["Approved", "badge badge--approved"];
  if (s === "rejected") return ["Rejected", "badge badge--rejected"];
  return ["Pending", "badge badge--pending"];
}

function scheduleStatusBadge(status) {
  const map = {
    "Not Started": ["Not Started", "badge"],
    "In Progress": ["In Progress", "badge"],
    Completed: ["Completed", "badge"],
    Leave: ["Leave", "badge badge--rejected"],
  };
  return map[status] || [status || "—", "badge"];
}

function renderProfile(user) {
  $("#profile-photo").src = user.photo || "3.jpg";
  $("#profile-name").textContent = user.name;
  $("#pill-role").textContent = user.role === "admin" ? "Admin" : "Member";
  $("#pill-role").classList.toggle("is-admin", user.role === "admin");

  $("#side-photo").src = user.photo || "3.jpg";
  $("#side-name").textContent = user.name;
  $("#side-role").textContent = user.role === "admin" ? "Admin" : "Member";
  $("#side-contact").textContent = user.contact || "—";
  $("#side-join").textContent = user.joiningDate || "—";
  $("#side-username").textContent = user.username;
}

function renderView(view) {
  const s = requireSession();
  if (!s) return;
  const { db, user } = s;

  $("#view-tools").innerHTML = "";
  $("#view-root").innerHTML = "";

  if (view === "cleaning") {
    $("#view-title").textContent = "Cleaning Process";
    renderCleaning({ db, user });
  } else if (view === "leave") {
    $("#view-title").textContent = "Leave";
    renderLeave({ db, user });
  } else if (view === "files") {
    $("#view-title").textContent = "File Upload";
    renderFiles({ db, user });
  }
}

function renderCleaning({ db, user }) {
  const root = $("#view-root");

  const hint = document.createElement("div");
  hint.className = "hint";
  hint.innerHTML =
    user.role === "admin"
      ? "<strong>Admin:</strong> Create/edit schedules, assign staff, update status."
      : "<strong>Member:</strong> View your schedule (not editable).";
  root.appendChild(hint);

  if (user.role === "admin") {
    const toolWrap = $("#view-tools");
    const addBtn = document.createElement("button");
    addBtn.className = "btn btn--primary";
    addBtn.type = "button";
    addBtn.textContent = "Create Schedule";
    addBtn.addEventListener("click", () => openScheduleEditor({ db, user, mode: "create" }));
    toolWrap.appendChild(addBtn);
  }

  const list = user.role === "admin" ? db.schedules : db.schedules.filter((x) => x.assignedTo === user.id);

  const tableWrap = document.createElement("div");
  tableWrap.className = "table-wrap";
  const table = document.createElement("table");
  table.className = "table";
  table.innerHTML = `
    <thead>
      <tr>
        <th>Date</th>
        <th>Time</th>
        <th>Area</th>
        <th>Assignee</th>
        <th>Status</th>
        <th>Notes</th>
        ${user.role === "admin" ? '<th class="actions">Actions</th>' : ""}
      </tr>
    </thead>
    <tbody></tbody>
  `;
  const tbody = $("tbody", table);
  if (list.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="${user.role === "admin" ? 7 : 6}" class="muted">No schedules found.</td>`;
    tbody.appendChild(tr);
  } else {
    list
      .slice()
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
      .forEach((s) => {
        const assignee = findUser(db, s.assignedTo);
        const [label, cls] = scheduleStatusBadge(s.status);
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${s.date || "—"}</td>
          <td>${s.time || "—"}</td>
          <td><strong>${escapeHtml(s.area || "—")}</strong></td>
          <td>${escapeHtml(assignee?.name || "—")}</td>
          <td><span class="${cls}">${escapeHtml(label)}</span></td>
          <td>${escapeHtml(s.notes || "")}</td>
          ${user.role === "admin" ? `<td class="actions"></td>` : ""}
        `;
        if (user.role === "admin") {
          const actions = $(".actions", tr);
          const edit = document.createElement("button");
          edit.className = "btn btn--ghost";
          edit.type = "button";
          edit.textContent = "Edit";
          edit.addEventListener("click", () => openScheduleEditor({ db, user, mode: "edit", scheduleId: s.id }));

          const del = document.createElement("button");
          del.className = "btn btn--danger";
          del.type = "button";
          del.textContent = "Delete";
          del.addEventListener("click", () => {
            if (!confirm("Delete this schedule?")) return;
            const next = loadDB();
            next.schedules = next.schedules.filter((x) => x.id !== s.id);
            saveDB(next);
            toast("Schedule deleted");
            renderView("cleaning");
          });

          actions.appendChild(edit);
          actions.appendChild(del);
        }
        tbody.appendChild(tr);
      });
  }
  tableWrap.appendChild(table);
  root.appendChild(document.createElement("div")).style.height = "10px";
  root.appendChild(tableWrap);
}

function openScheduleEditor({ db, user, mode, scheduleId }) {
  if (user.role !== "admin") return;

  const current = mode === "edit" ? db.schedules.find((s) => s.id === scheduleId) : null;
  const body = document.createElement("div");

  const form = document.createElement("form");
  form.className = "form";
  form.innerHTML = `
    <label class="field">
      <span class="field__label">Area</span>
      <input class="field__input" name="area" required placeholder="e.g., Room Cleaning" />
    </label>
    <div class="inline">
      <label class="field" style="min-width: 180px; flex: 1;">
        <span class="field__label">Date</span>
        <input class="field__input" name="date" type="date" required />
      </label>
      <label class="field" style="min-width: 180px; flex: 1;">
        <span class="field__label">Time</span>
        <input class="field__input" name="time" type="time" required />
      </label>
    </div>
    <div class="inline">
      <label class="field" style="min-width: 220px; flex: 1;">
        <span class="field__label">Assign Staff</span>
        <select class="field__input" name="assignedTo" required></select>
      </label>
      <label class="field" style="min-width: 220px; flex: 1;">
        <span class="field__label">Status</span>
        <select class="field__input" name="status" required>
          <option>Not Started</option>
          <option>In Progress</option>
          <option>Completed</option>
          <option>Leave</option>
        </select>
      </label>
    </div>
    <label class="field">
      <span class="field__label">Notes</span>
      <input class="field__input" name="notes" placeholder="Optional" />
    </label>
    <div class="hint">Security rule: Members can view schedules but cannot edit.</div>
  `;

  const staffSel = $('[name="assignedTo"]', form);
  db.users
    .filter((u) => u.role === "member")
    .forEach((u) => {
      const opt = document.createElement("option");
      opt.value = u.id;
      opt.textContent = `${u.name} (${u.username})`;
      staffSel.appendChild(opt);
    });

  if (current) {
    $('[name="area"]', form).value = current.area || "";
    $('[name="date"]', form).value = current.date || "";
    $('[name="time"]', form).value = current.time || "";
    $('[name="assignedTo"]', form).value = current.assignedTo || staffSel.value;
    $('[name="status"]', form).value = current.status || "Not Started";
    $('[name="notes"]', form).value = current.notes || "";
  }

  body.appendChild(form);

  const footer = document.createElement("div");
  const cancel = document.createElement("button");
  cancel.className = "btn btn--ghost";
  cancel.type = "button";
  cancel.textContent = "Cancel";
  cancel.addEventListener("click", closeModal);

  const save = document.createElement("button");
  save.className = "btn btn--primary";
  save.type = "button";
  save.textContent = mode === "edit" ? "Save Changes" : "Create";
  save.addEventListener("click", () => {
    const fd = new FormData(form);
    const area = (fd.get("area") || "").toString().trim();
    const date = (fd.get("date") || "").toString();
    const time = (fd.get("time") || "").toString();
    const assignedTo = (fd.get("assignedTo") || "").toString();
    const status = (fd.get("status") || "").toString();
    const notes = (fd.get("notes") || "").toString().trim();

    if (!area || !date || !time || !assignedTo) {
      toast("Please fill all required fields");
      return;
    }

    const next = loadDB();
    if (mode === "edit") {
      const idx = next.schedules.findIndex((s) => s.id === scheduleId);
      if (idx >= 0) {
        next.schedules[idx] = { ...next.schedules[idx], area, date, time, assignedTo, status, notes };
      }
      saveDB(next);
      toast("Schedule updated");
    } else {
      next.schedules.push({ id: uid("sch"), area, date, time, assignedTo, status, notes });
      saveDB(next);
      toast("Schedule created");
    }
    closeModal();
    renderView("cleaning");
  });

  footer.appendChild(cancel);
  footer.appendChild(save);

  openModal({ title: mode === "edit" ? "Edit Schedule" : "Create Schedule", bodyNode: body, footerNode: footer });
}

function renderLeave({ db, user }) {
  const root = $("#view-root");
  const tools = $("#view-tools");

  const hint = document.createElement("div");
  hint.className = "hint";
  hint.innerHTML =
    user.role === "admin"
      ? "<strong>Admin:</strong> Review leave requests and approve/reject."
      : "<strong>Member:</strong> Apply leave (sent to admin) and track status.";
  root.appendChild(hint);

  if (user.role === "member") {
    const form = document.createElement("form");
    form.className = "form";
    form.style.marginTop = "12px";
    form.innerHTML = `
      <div class="inline">
        <label class="field" style="min-width: 220px; flex: 1;">
          <span class="field__label">Name</span>
          <input class="field__input" name="name" required />
        </label>
        <label class="field" style="min-width: 220px; flex: 1;">
          <span class="field__label">Date</span>
          <input class="field__input" name="date" type="date" required />
        </label>
      </div>
      <label class="field">
        <span class="field__label">Reason</span>
        <input class="field__input" name="reason" required placeholder="e.g., Medical / Personal" />
      </label>
      <button class="btn btn--primary" type="submit">Submit Leave</button>
    `;

    $('[name="name"]', form).value = user.name;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = (fd.get("name") || "").toString().trim();
      const date = (fd.get("date") || "").toString();
      const reason = (fd.get("reason") || "").toString().trim();
      if (!name || !date || !reason) {
        toast("Please fill all required fields");
        return;
      }

      const next = loadDB();
      next.leaveRequests.push({
        id: uid("lv"),
        userId: user.id,
        name,
        date,
        reason,
        status: "Pending",
        createdAt: new Date().toISOString(),
        reviewedAt: null,
        reviewedBy: null,
      });
      saveDB(next);
      toast("Leave request sent to admin");
      form.reset();
      $('[name="name"]', form).value = user.name;
      renderView("leave");
    });

    root.appendChild(form);
  } else {
    const exportBtn = document.createElement("button");
    exportBtn.className = "btn btn--ghost";
    exportBtn.type = "button";
    exportBtn.textContent = "Export Requests (JSON)";
    exportBtn.addEventListener("click", () => {
      const data = JSON.stringify(loadDB().leaveRequests, null, 2);
      downloadTextFile("leave-requests.json", data);
    });
    tools.appendChild(exportBtn);
  }

  const list = user.role === "admin" ? db.leaveRequests : db.leaveRequests.filter((x) => x.userId === user.id);
  const tableWrap = document.createElement("div");
  tableWrap.className = "table-wrap";
  tableWrap.style.marginTop = "14px";

  const table = document.createElement("table");
  table.className = "table";
  table.innerHTML = `
    <thead>
      <tr>
        <th>Employee</th>
        <th>Date</th>
        <th>Reason</th>
        <th>Status</th>
        <th>Requested</th>
        ${user.role === "admin" ? '<th class="actions">Actions</th>' : ""}
      </tr>
    </thead>
    <tbody></tbody>
  `;

  const tbody = $("tbody", table);
  if (list.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="${user.role === "admin" ? 6 : 5}" class="muted">No leave requests.</td>`;
    tbody.appendChild(tr);
  } else {
    list
      .slice()
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
      .forEach((r) => {
        const [label, cls] = badgeFor(r.status);
        const u = findUser(db, r.userId);
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><strong>${escapeHtml(r.name || u?.name || "—")}</strong></td>
          <td>${escapeHtml(r.date || "—")}</td>
          <td>${escapeHtml(r.reason || "")}</td>
          <td><span class="${cls}">${escapeHtml(label)}</span></td>
          <td>${escapeHtml(formatDateTime(r.createdAt || ""))}</td>
          ${user.role === "admin" ? `<td class="actions"></td>` : ""}
        `;

        if (user.role === "admin") {
          const actions = $(".actions", tr);
          const approve = document.createElement("button");
          approve.className = "btn btn--primary";
          approve.type = "button";
          approve.textContent = "Approve";
          approve.disabled = (r.status || "").toLowerCase() === "approved";
          approve.addEventListener("click", () => updateLeaveStatus(r.id, "Approved", user.id));

          const reject = document.createElement("button");
          reject.className = "btn btn--danger";
          reject.type = "button";
          reject.textContent = "Reject";
          reject.disabled = (r.status || "").toLowerCase() === "rejected";
          reject.addEventListener("click", () => updateLeaveStatus(r.id, "Rejected", user.id));

          actions.appendChild(approve);
          actions.appendChild(reject);
        }

        tbody.appendChild(tr);
      });
  }

  tableWrap.appendChild(table);
  root.appendChild(tableWrap);
}

function updateLeaveStatus(requestId, status, adminId) {
  const next = loadDB();
  const idx = next.leaveRequests.findIndex((r) => r.id === requestId);
  if (idx < 0) return;
  next.leaveRequests[idx] = {
    ...next.leaveRequests[idx],
    status,
    reviewedAt: new Date().toISOString(),
    reviewedBy: adminId,
  };
  saveDB(next);
  toast(`Leave ${status.toLowerCase()}`);
  renderView("leave");
}

function renderFiles({ db, user }) {
  const root = $("#view-root");
  const tools = $("#view-tools");

  const hint = document.createElement("div");
  hint.className = "hint";
  hint.innerHTML =
    user.role === "admin"
      ? "<strong>Admin:</strong> View/download all members’ files."
      : "<strong>Member:</strong> Upload and view your files only (others are hidden).";
  root.appendChild(hint);

  if (user.role === "member") {
    const uploadBox = document.createElement("div");
    uploadBox.style.marginTop = "12px";
    uploadBox.className = "panel";
    uploadBox.style.boxShadow = "none";
    uploadBox.style.borderRadius = "14px";

    const inner = document.createElement("div");
    inner.className = "panel__body";
    inner.innerHTML = `
      <div class="inline">
        <label class="field" style="min-width: 220px; flex: 1;">
          <span class="field__label">Document Type</span>
          <select class="field__input" id="file-type">
            <option value="Education Certificate">Education Certificate</option>
            <option value="ID Proof">ID Proof</option>
            <option value="Experience Certificate">Experience Certificate</option>
          </select>
        </label>
        <label class="field" style="min-width: 220px; flex: 2;">
          <span class="field__label">Choose File (PDF/Image)</span>
          <input class="field__input" id="file-input" type="file" accept="application/pdf,image/*" />
          <span class="hint">Tip: Keep file size under 2MB for best performance.</span>
        </label>
      </div>
      <button class="btn btn--primary" type="button" id="btn-upload">Upload</button>
    `;

    uploadBox.appendChild(inner);
    root.appendChild(uploadBox);

    $("#btn-upload", inner).addEventListener("click", async () => {
      const type = $("#file-type", inner).value;
      const input = $("#file-input", inner);
      const file = input.files?.[0];
      if (!file) {
        toast("Please choose a file");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        toast("File too large (max 2MB)");
        return;
      }
      const dataUrl = await readFileAsDataUrl(file);
      const next = loadDB();
      next.files.push({
        id: uid("f"),
        userId: user.id,
        type,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        dataUrl,
        uploadedAt: new Date().toISOString(),
      });
      saveDB(next);
      input.value = "";
      toast("File uploaded");
      renderView("files");
    });
  } else {
    const exportBtn = document.createElement("button");
    exportBtn.className = "btn btn--ghost";
    exportBtn.type = "button";
    exportBtn.textContent = "Export File Index (JSON)";
    exportBtn.addEventListener("click", () => {
      const minimal = loadDB().files.map((f) => ({
        id: f.id,
        userId: f.userId,
        type: f.type,
        fileName: f.fileName,
        mimeType: f.mimeType,
        uploadedAt: f.uploadedAt,
      }));
      downloadTextFile("file-index.json", JSON.stringify(minimal, null, 2));
    });
    tools.appendChild(exportBtn);
  }

  const list = user.role === "admin" ? db.files : db.files.filter((f) => f.userId === user.id);

  const tableWrap = document.createElement("div");
  tableWrap.className = "table-wrap";
  tableWrap.style.marginTop = "14px";

  const table = document.createElement("table");
  table.className = "table";
  table.innerHTML = `
    <thead>
      <tr>
        ${user.role === "admin" ? "<th>Member</th>" : ""}
        <th>Type</th>
        <th>File</th>
        <th>Uploaded</th>
        <th class="actions">Actions</th>
      </tr>
    </thead>
    <tbody></tbody>
  `;
  const tbody = $("tbody", table);

  if (list.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="${user.role === "admin" ? 5 : 4}" class="muted">No files uploaded.</td>`;
    tbody.appendChild(tr);
  } else {
    list
      .slice()
      .sort((a, b) => (b.uploadedAt || "").localeCompare(a.uploadedAt || ""))
      .forEach((f) => {
        const u = findUser(db, f.userId);
        const tr = document.createElement("tr");
        tr.innerHTML = `
          ${user.role === "admin" ? `<td><strong>${escapeHtml(u?.name || "—")}</strong></td>` : ""}
          <td>${escapeHtml(f.type || "—")}</td>
          <td>${escapeHtml(f.fileName || "—")}</td>
          <td>${escapeHtml(formatDateTime(f.uploadedAt || ""))}</td>
          <td class="actions"></td>
        `;

        const actions = $(".actions", tr);
        const download = document.createElement("button");
        download.className = "btn btn--primary";
        download.type = "button";
        download.textContent = "Download";
        download.addEventListener("click", () => downloadDataUrl(f.fileName || "document", f.dataUrl));

        const remove = document.createElement("button");
        remove.className = "btn btn--danger";
        remove.type = "button";
        remove.textContent = "Remove";
        remove.addEventListener("click", () => {
          if (!confirm("Remove this file?")) return;
          const next = loadDB();
          const isAdmin = requireSession()?.user.role === "admin";
          next.files = next.files.filter((x) => {
            if (x.id !== f.id) return true;
            if (isAdmin) return false;
            return x.userId !== user.id;
          });
          saveDB(next);
          toast("File removed");
          renderView("files");
        });

        actions.appendChild(download);
        actions.appendChild(remove);

        tbody.appendChild(tr);
      });
  }

  tableWrap.appendChild(table);
  root.appendChild(tableWrap);
}

function escapeHtml(str) {
  return (str || "").toString().replace(/[&<>"']/g, (m) => {
    if (m === "&") return "&amp;";
    if (m === "<") return "&lt;";
    if (m === ">") return "&gt;";
    if (m === '"') return "&quot;";
    return "&#39;";
  });
}

function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function downloadDataUrl(filename, dataUrl) {
  if (!dataUrl) return toast("File data missing");
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename || "download";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(file);
  });
}

function showHelpModal() {
  const body = document.createElement("div");
  body.innerHTML = `
    <div class="hint"><strong>Demo Login Users</strong></div>
    <div class="table-wrap" style="margin-top: 10px;">
      <table class="table">
        <thead>
          <tr><th>Role</th><th>Username</th><th>Password</th></tr>
        </thead>
        <tbody>
          <tr><td>Member</td><td>praveen</td><td>1234</td></tr>
          <tr><td>Member</td><td>sanjeev</td><td>1234</td></tr>
          <tr><td>Member</td><td>darwin</td><td>1234</td></tr>
          <tr><td>Member</td><td>jason</td><td>1234</td></tr>
          <tr><td>Member</td><td>jawan</td><td>1234</td></tr>
          <tr><td>Admin</td><td>vishwa</td><td>1234</td></tr>
        </tbody>
      </table>
    </div>
    <div class="hint" style="margin-top: 12px;">
      Security rules: Members cannot edit schedule and cannot see other members’ files. Admin has full control.
    </div>
  `;

  const footer = document.createElement("div");
  const ok = document.createElement("button");
  ok.className = "btn btn--primary";
  ok.type = "button";
  ok.textContent = "OK";
  ok.addEventListener("click", closeModal);
  footer.appendChild(ok);

  openModal({ title: "Help", bodyNode: body, footerNode: footer });
}

function showForgotModal() {
  const body = document.createElement("div");
  body.innerHTML = `
    <div class="hint">
      If you forgot your password, please contact the admin (<strong>vishwa</strong>) to reset it.
    </div>
    <div class="hint" style="margin-top: 10px;">
      For demo, use password <strong>1234</strong>.
    </div>
  `;
  const footer = document.createElement("div");
  const ok = document.createElement("button");
  ok.className = "btn btn--primary";
  ok.type = "button";
  ok.textContent = "Close";
  ok.addEventListener("click", closeModal);
  footer.appendChild(ok);
  openModal({ title: "Forget Password", bodyNode: body, footerNode: footer });
}

function showChangePasswordModal() {
  const s = requireSession();
  if (!s) return;
  const { user } = s;
  const body = document.createElement("div");
  const form = document.createElement("form");
  form.className = "form";
  form.innerHTML = `
    <label class="field">
      <span class="field__label">Current Password</span>
      <input class="field__input" name="old" type="password" required />
    </label>
    <label class="field">
      <span class="field__label">New Password</span>
      <input class="field__input" name="new" type="password" required minlength="4" />
      <span class="hint">Minimum 4 characters.</span>
    </label>
  `;
  body.appendChild(form);

  const footer = document.createElement("div");
  const cancel = document.createElement("button");
  cancel.className = "btn btn--ghost";
  cancel.type = "button";
  cancel.textContent = "Cancel";
  cancel.addEventListener("click", closeModal);

  const save = document.createElement("button");
  save.className = "btn btn--primary";
  save.type = "button";
  save.textContent = "Update Password";
  save.addEventListener("click", () => {
    const fd = new FormData(form);
    const oldPw = (fd.get("old") || "").toString();
    const newPw = (fd.get("new") || "").toString();
    if (!oldPw || !newPw) return toast("Please fill both fields");

    const next = loadDB();
    const idx = next.users.findIndex((u) => u.id === user.id);
    if (idx < 0) return toast("User not found");
    if (next.users[idx].password !== oldPw) return toast("Current password is incorrect");
    next.users[idx].password = newPw;
    saveDB(next);
    toast("Password updated");
    closeModal();
  });

  footer.appendChild(cancel);
  footer.appendChild(save);

  openModal({ title: "Change Password", bodyNode: body, footerNode: footer });
}

function showProfileModal() {
  const s = requireSession();
  if (!s) return;
  const { db, user } = s;
  const body = document.createElement("div");
  const isAdmin = user.role === "admin";

  const wrap = document.createElement("div");
  wrap.className = "form";
  wrap.innerHTML = `
    <div class="hint"><strong>${escapeHtml(user.name)}</strong> (${escapeHtml(user.role)})</div>
    <div class="hint">Username: <strong>${escapeHtml(user.username)}</strong></div>
    <div class="hint">Contact: <strong>${escapeHtml(user.contact || "—")}</strong></div>
    <div class="hint">Joining Date: <strong>${escapeHtml(user.joiningDate || "—")}</strong></div>
    ${isAdmin ? '<div class="hint" style="margin-top:10px;"><strong>Admin Highlight:</strong> You have full control.</div>' : ""}
  `;

  const imgRow = document.createElement("div");
  imgRow.className = "inline";
  imgRow.style.marginTop = "10px";
  imgRow.innerHTML = `
    <label class="field" style="min-width: 220px; flex: 1;">
      <span class="field__label">Profile Image ${isAdmin ? "(admin can change any member)" : "(change your image)"}</span>
      <select class="field__input" id="profile-user-select" ${isAdmin ? "" : "disabled"}></select>
    </label>
    <label class="field" style="min-width: 220px; flex: 2;">
      <span class="field__label">Choose new photo (JPG/PNG)</span>
      <input class="field__input" id="profile-photo-input" type="file" accept="image/*" />
    </label>
  `;

  const sel = $("#profile-user-select", imgRow);
  db.users.forEach((u) => {
    const opt = document.createElement("option");
    opt.value = u.id;
    opt.textContent = `${u.name} (${u.role})`;
    sel.appendChild(opt);
  });
  sel.value = user.id;
  if (!isAdmin) {
    sel.value = user.id;
  }

  wrap.appendChild(imgRow);
  body.appendChild(wrap);

  const footer = document.createElement("div");
  const close = document.createElement("button");
  close.className = "btn btn--ghost";
  close.type = "button";
  close.textContent = "Close";
  close.addEventListener("click", closeModal);

  const save = document.createElement("button");
  save.className = "btn btn--primary";
  save.type = "button";
  save.textContent = "Update Photo";
  save.addEventListener("click", async () => {
    const file = $("#profile-photo-input", imgRow).files?.[0];
    if (!file) return toast("Please choose an image");
    if (file.size > 2 * 1024 * 1024) return toast("Image too large (max 2MB)");

    const dataUrl = await readFileAsDataUrl(file);
    const targetUserId = isAdmin ? sel.value : user.id;
    const next = loadDB();
    const idx = next.users.findIndex((u) => u.id === targetUserId);
    if (idx < 0) return toast("User not found");
    next.users[idx].photo = dataUrl;
    saveDB(next);

    const session = getSession();
    if (session?.userId === targetUserId) {
      renderProfile(next.users[idx]);
    } else {
      const currentCtx = requireSession();
      if (currentCtx?.user) {
        const cur = findUser(next, currentCtx.user.id);
        if (cur) renderProfile(cur);
      }
    }

    toast("Photo updated");
    closeModal();
  });

  footer.appendChild(close);
  footer.appendChild(save);

  openModal({ title: "Profile", bodyNode: body, footerNode: footer });
}

function showApp() {
  $("#login").hidden = true;
  $("#app").hidden = false;
  const s = requireSession();
  if (!s) return;
  renderProfile(s.user);
  setActiveNav("cleaning");
  renderView("cleaning");
}

function showLogin() {
  $("#app").hidden = true;
  $("#login").hidden = false;
  $("#login-password").value = "";
}

function initHandlers() {
  $("#login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const db = loadDB();
    const username = $("#login-username").value;
    const password = $("#login-password").value;
    const u = findUserByUsername(db, username);
    const err = $("#login-error");
    err.textContent = "";

    if (!u || u.password !== password) {
      err.textContent = "Invalid Username or Password";
      return;
    }

    setSession({ userId: u.id, at: new Date().toISOString() });
    toast(`Welcome, ${u.name}`);
    showApp();
  });

  $("#btn-forgot").addEventListener("click", showForgotModal);
  $("#btn-help").addEventListener("click", showHelpModal);

  $$(".nav__item").forEach((b) => {
    b.addEventListener("click", () => {
      const view = b.dataset.view;
      setActiveNav(view);
      renderView(view);
    });
  });

  $$(".corner-tabs__btn").forEach((b) => {
    b.addEventListener("click", () => {
      const view = b.dataset.view;
      setActiveNav(view);
      renderView(view);
    });
  });

  $("#btn-logout").addEventListener("click", () => {
    clearSession();
    toast("Logged out");
    showLogin();
  });

  $("#btn-change-password").addEventListener("click", showChangePasswordModal);
  $("#btn-profile").addEventListener("click", showProfileModal);

  $("#modal").addEventListener("click", (e) => {
    const t = e.target;
    if (t?.dataset?.close === "true") closeModal();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

// Boot
if ($("#login-form") && $("#login") && $("#app") && $("#toast")) {
  initHandlers();
  const s = requireSession();
  if (s) showApp();
  else showLogin();
}

