/* Candidate portal: sign-in → instructions + documents → sign-up → application (4 short steps) → preview → payment → thank-you → dashboard.
   UI DEMO: data lives in this browser's localStorage. A real backend must hash passwords, verify OTP/email, send e-mails and process payments (see docs/BACKEND-TODO.md). */
(() => {
  const root = $("#portal");
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ls = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
               set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } } };
  const users = () => ls.get("bmgi_users") || {};
  const me = () => users()[ls.get("bmgi_session")] || null;
  const save = u => { const all = users(); all[u.email] = u; ls.set("bmgi_users", all); };
  const go = r => { location.hash = "#/" + r; };
  const pin = { v: "" }, FILES = {};
  const newPin = () => { pin.v = String(Math.floor(100000 + Math.random() * 900000)); const el = $("#pin"); if (el) el.textContent = pin.v; };
  const DUR = p => (/^(B\.Tech|B\.Pharm)/.test(p) ? 4 : /^(BCA|BBA|Polytechnic)/.test(p) ? 3 : 2);
  const toast = t => { let e = $("#toast"); if (!e) { e = document.createElement("div"); e.id = "toast"; document.body.appendChild(e); } e.textContent = t; e.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove("on"), 3200); };
  const modal = h => { $("#fm").innerHTML = h; $("#modal").classList.add("on"); };
  const printHTML = h => { let p = $("#prt"); if (!p) { p = document.createElement("div"); p.id = "prt"; document.body.appendChild(p); } p.innerHTML = h; print(); };
  const now = () => new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  const fee = () => esc(CFG.applicationFee);

  /* ---------- reference data ---------- */
  const GEO = Object.fromEntries(Object.entries({
    "Andhra Pradesh": "Visakhapatnam|Vijayawada|Guntur|Tirupati|Nellore", "Arunachal Pradesh": "Itanagar|Naharlagun|Pasighat", "Assam": "Guwahati|Silchar|Dibrugarh|Jorhat",
    "Bihar": "Patna|Gaya|Bhagalpur|Muzaffarpur|Darbhanga", "Chhattisgarh": "Raipur|Bhilai|Bilaspur|Korba", "Goa": "Panaji|Margao|Vasco da Gama",
    "Gujarat": "Ahmedabad|Surat|Vadodara|Rajkot|Gandhinagar", "Haryana": "Sonipat|Gurugram|Faridabad|Panipat|Rohtak|Ambala|Karnal|Hisar|Kurukshetra|Yamunanagar",
    "Himachal Pradesh": "Shimla|Dharamshala|Solan|Mandi", "Jharkhand": "Ranchi|Jamshedpur|Dhanbad|Bokaro", "Karnataka": "Bengaluru|Mysuru|Mangaluru|Hubballi|Belagavi",
    "Kerala": "Thiruvananthapuram|Kochi|Kozhikode|Thrissur", "Madhya Pradesh": "Bhopal|Indore|Gwalior|Jabalpur|Ujjain", "Maharashtra": "Mumbai|Pune|Nagpur|Nashik|Thane|Aurangabad",
    "Manipur": "Imphal|Thoubal", "Meghalaya": "Shillong|Tura", "Mizoram": "Aizawl|Lunglei", "Nagaland": "Kohima|Dimapur", "Odisha": "Bhubaneswar|Cuttack|Rourkela|Puri",
    "Punjab": "Ludhiana|Amritsar|Jalandhar|Patiala|Bathinda|Mohali", "Rajasthan": "Jaipur|Jodhpur|Udaipur|Kota|Ajmer|Bikaner", "Sikkim": "Gangtok|Namchi",
    "Tamil Nadu": "Chennai|Coimbatore|Madurai|Tiruchirappalli|Salem", "Telangana": "Hyderabad|Warangal|Nizamabad|Karimnagar", "Tripura": "Agartala|Dharmanagar",
    "Uttar Pradesh": "Lucknow|Kanpur|Noida|Ghaziabad|Agra|Varanasi|Meerut|Prayagraj|Bareilly|Aligarh", "Uttarakhand": "Dehradun|Haridwar|Roorkee|Haldwani",
    "West Bengal": "Kolkata|Howrah|Durgapur|Siliguri|Asansol", "Delhi (NCT)": "New Delhi|North Delhi|South Delhi|East Delhi|West Delhi", "Chandigarh": "Chandigarh",
    "Jammu & Kashmir": "Srinagar|Jammu|Anantnag|Baramulla", "Ladakh": "Leh|Kargil", "Puducherry": "Puducherry|Karaikal", "Andaman & Nicobar Islands": "Port Blair",
    "Dadra & Nagar Haveli and Daman & Diu": "Daman|Silvassa", "Lakshadweep": "Kavaratti"
  }).map(([s, c]) => [s, [...c.split("|"), "Other"]]));
  const BOARDS = ["CBSE", "CISCE (ICSE/ISC)", "NIOS", "Board of School Education Haryana (BSEH)", "UP Board (UPMSP)", "Bihar School Examination Board (BSEB)", "Rajasthan Board (RBSE)", "MP Board (MPBSE)",
    "Maharashtra State Board", "Gujarat Board (GSEB)", "Punjab School Education Board (PSEB)", "West Bengal Board (WBBSE/WBCHSE)", "Tamil Nadu State Board", "Karnataka Board (KSEAB)", "Kerala Board",
    "Andhra Pradesh Board", "Telangana Board", "Odisha Board (BSE/CHSE)", "Jharkhand Board (JAC)", "Uttarakhand Board (UBSE)", "Himachal Pradesh Board (HPBOSE)", "J&K Board (JKBOSE)",
    "Assam Board (SEBA/AHSEC)", "Chhattisgarh Board (CGBSE)", "Other"];
  const YEARS = [...Array(31)].map((_, i) => String(new Date().getFullYear() - i));
  const BANKS = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Punjab National Bank", "Axis Bank", "Bank of Baroda", "Kotak Mahindra Bank", "Canara Bank", "Union Bank of India", "Other Bank"];
  const INFO = ["Read all instructions carefully before filling in the application.",
    "Check the programme-wise eligibility criteria before applying. Eligibility depends on the programme and the applicable University, Government and regulatory rules.",
    "Keep your documents ready (see the list below). Fields marked * are compulsory.",
    "Provide a correct mobile number and email address. All communication will be sent to them.",
    "Admissions are made according to the applicable University, Government and regulatory guidelines.",
    "Candidates applying under any reserved or minority provision must submit the relevant certificate.",
    "The application fee must be paid through the authorised payment process to complete the application.",
    "Any incorrect or false information may lead to cancellation of the application or admission.",
    "I have read and agree to the Terms & Conditions and Privacy Policy."];
  /* level: r = required, c = required only if applicable, o = optional */
  const DOCS = [["c10", "Class 10 Marksheet & Certificate", "r"], ["c12", "Class 12 Marksheet & Certificate", "r"], ["aadhaar", "Aadhaar Card (or other accepted ID)", "r"],
    ["photo", "Passport-size Photograph", "r"], ["sign", "Signature", "r"],
    ["certificate", "Category Certificate", "c", "Needed only if you apply under a reserved category"],
    ["minority", "Minority Certificate", "o", "Only if applying under a minority provision"],
    ["grad", "Graduation Marksheets & Degree", "o", "For postgraduate programmes (MBA, MCA, M.Tech, M.Ed)"],
    ["tc", "Transfer / Migration / Character Certificate", "o", "If required by the University"],
    ["score", "Entrance Examination Scorecard", "o", "Where applicable"]];
  const BADGE = { r: '<em class="bd r">Required</em>', c: '<em class="bd c">If applicable</em>', o: '<em class="bd o">Optional</em>' };
  const docList = () => `<ul class="rd">${DOCS.map(([, t, l, n]) => `<li>${ic(l === "r" ? "check" : "file")}<span><b>${t}</b>${n ? `<small>${n}</small>` : ""}</span>${BADGE[l]}</li>`).join("")}</ul>`;
  const docsModal = () => modal(`<div class="fh"><span class="ib">${ic("filecheck")}</span><div><h3 style="font-size:18px">Required Documents</h3><small>Keep these ready before you apply</small></div></div>${docList()}<a class="btn full" href="#/instructions" data-close style="margin-top:12px">Start Registration</a>`);
  document.addEventListener("click", e => { if (e.target.closest("[data-close]")) $("#modal").classList.remove("on"); });
  const docStrip = () => `<div class="strip s-blue pt-strip"><span class="ib">${ic("filecheck")}</span><div><b>Required Documents</b><span>Know which documents you need before you apply.</span></div><button class="btn yel" id="rdb" type="button">View List</button></div>`;

  /* ---------- form helpers ---------- */
  const fld = (f, v = {}) => {
    const r = f.opt ? "" : " required";
    const c = f.t === "select" ? `<select name="${f.n}"${r}><option value="">Select</option>${f.o.map(o => `<option${o === v[f.n] ? " selected" : ""}>${esc(o)}</option>`).join("")}</select>`
      : f.t === "textarea" ? `<textarea name="${f.n}"${r}>${esc(v[f.n])}</textarea>`
      : `<input name="${f.n}" type="${f.t || "text"}" value="${esc(v[f.n])}"${r}${f.ph ? ` placeholder="${f.ph}"` : ""}${f.p ? ` pattern="${f.p}"` : ""}${f.dl ? ` list="${f.dl}"` : ""}${f.ro ? " readonly" : ""}${f.a || ""}>`;
    return `<div class="${f.t === "textarea" || f.full ? "full" : ""}"><label>${f.l}${f.opt || f.ro ? "" : " <i>*</i>"}</label>${f.i ? `<div class="ico">${ic(f.i)}${c}</div>` : c}</div>`;
  };
  const bind = (sel, cb) => { const f = $(sel); f.addEventListener("submit", e => { e.preventDefault(); cb(Object.fromEntries(new FormData(f)), f); }); };
  const msg = (id, t) => { const el = $(id); el.textContent = t; el.style.display = t ? "block" : "none"; };
  const head = (icon, title, extra = "") => `<div class="pt-h"><span class="ib">${ic(icon)}</span><h2>${title}</h2>${extra}</div>`;
  const pinBox = () => `<div class="full"><label>Security Pin <i>*</i></label><div class="pin"><b id="pin"></b><button type="button" id="rp" aria-label="Refresh pin">${ic("trend")}</button>
    <div class="ico">${ic("lock")}<input name="pin" placeholder="Enter Security Pin" required autocomplete="off"></div></div></div>`;
  const pwdFields = (ids = ["pw", "pw2"]) => fld({ n: ids[0], l: "New Password", t: "password", ph: "Minimum 8 characters", a: ' minlength="8"', i: "lock" }) + fld({ n: ids[1], l: "Confirm Password", t: "password", i: "lock" });
  const mask = e => e.replace(/^(.).*(@.*)$/, (m, a, b) => a + "***" + b);

  /* ---------- printable documents (application form, fee slip) ---------- */
  const qr = seed => { let s = 7; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; const bit = () => { s = (s * 1664525 + 1013904223) >>> 0; return (s >>> 24) & 1; };
    const n = 25, f = (x, y) => { const q = [[0, 0], [18, 0], [0, 18]].find(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7); if (!q) return null; const d = Math.max(Math.abs(x - q[0] - 3), Math.abs(y - q[1] - 3)); return d === 3 || d <= 1; };
    let r = ""; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = f(x, y); if (v === null ? bit() : v) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }
    return `<svg viewBox="0 0 25 25" width="96" height="96" shape-rendering="crispEdges" aria-label="QR code">${r}</svg>`; };
  const pr = items => { let h = ""; for (let i = 0; i < items.length; i += 2) { const [l1, v1] = items[i], [l2, v2] = items[i + 1] || ["", ""]; h += `<tr><th>${l1}</th><td>${esc(v1) || "—"}</td><th>${l2}</th><td>${l2 ? esc(v2) || "—" : ""}</td></tr>`; } return h; };
  const one = (l, v) => `<tr><th>${l}</th><td colspan="3">${esc(v) || "—"}</td></tr>`;
  const secT = (t, body, step, edit) => `<div class="af-s"><h3>${t}${edit ? ` <a href="#/apply/${step}">Edit</a>` : ""}</h3><table class="af-tb"><tbody>${body}</tbody></table>${edit ? '<label class="tc2"><input type="checkbox" class="sec-ck"><span>I confirm that the above details are correct.</span></label>' : ""}</div>`;
  const afHead = (a, title, photo = true) => `<table class="af-t"><tr><td class="af-lg"><span class="logo">BMGI</span></td><td class="af-tt"><b>Bhagwan Mahavir Group of Institutions</b><span>A Group of Jain Minority Institutions · Affiliated to MDU Rohtak (Haryana)</span><span>${esc(CFG.campus)}</span><strong>${title}</strong></td>
    ${photo ? `<td class="af-ph">${a.docs?.photo?.url ? `<img src="${a.docs.photo.url}" alt="Photograph">` : "Affix<br>passport-size<br>photograph"}</td>` : ""}</tr>
    <tr><td colspan="${photo ? 3 : 2}" class="af-meta">Application No.: <b>${a.appNo || "Generated after payment"}</b> &nbsp;|&nbsp; Date: <b>${a.date || now()}</b></td></tr></table>`;
  const docRows = a => DOCS.map(([k, l, lv]) => `<tr><th colspan="2">${l}</th><td>${esc(a.docs?.[k]?.name) || (lv === "r" ? "Not uploaded" : "—")}</td><td>${a.docs?.[k]?.ok ? "✓ Checked" : "—"}</td></tr>`).join("");
  const classRows = (a, x) => pr([["Board", a["b" + x]], ["Roll Number", a["r" + x]], ["School", a["s" + x]], ["Passing Year", a["y" + x]], ...(x === 12 ? [["Stream", a.st12], ["", ""]] : []), ["Marks Obtained / Total", `${a["m" + x] || ""} / ${a["t" + x] || ""}`], ["Percentage", a["p" + x] ? a["p" + x] + " %" : ""]]) + one("School Address", a["sa" + x]);
  function appForm(u, edit) {
    const a = u.app;
    return `<div class="af">${afHead(a, "APPLICATION FORM – ADMISSION 2027")}
      ${secT("1. Candidate Details", pr([["Candidate Name", u.name], ["Date of Birth", u.dob], ["Father's Name", u.father], ["Gender", u.gender], ["Mother's Name", u.mother], ["Category", a.cat], ["Mobile No.", u.mobile], ["Email Id", u.email]]), 1, edit)}
      ${secT("2. Address Details", pr([["State", a.state], ["City", a.city]]) + pr([["Pincode", a.pincode], ["", ""]]) + one("Full Address", a.addr), 1, edit)}
      ${secT("3. Class 10th Details", classRows(a, 10), 2, edit)}
      ${secT("4. Class 12th Details", classRows(a, 12), 2, edit)}
      ${secT("5. Course Preference", one("Institution", a.inst) + one("Course", a.course), 3, edit)}
      ${secT("6. Documents", `<tr><th colspan="2">Document</th><th>File</th><th>Status</th></tr>${docRows(a)}`, 4, edit)}
      <div class="af-dc"><p>I hereby declare that the information given above is true and correct to the best of my knowledge and belief. I understand that any false information may lead to cancellation of my application/admission.</p>
      <div class="af-sg"><span>Date: ${a.date ? a.date.split(",")[0] : "__________"}</span><span>Place: __________</span><span class="af-sn">${a.docs?.sign?.url ? `<img src="${a.docs.sign.url}" alt="Signature">` : ""}Signature of Candidate</span></div></div>
      <p class="af-ft">${esc(CFG.campus)}<br>${CFG.emails[0]} · ${CFG.phones[0]}<br><em>This is a system-generated application form.</em></p></div>`;
  }
  function slip(u) {
    const a = u.app, r = (l, v) => [l, v];
    return `<div class="af">${afHead(a, "FEE PAYMENT RECEIPT", false)}
      ${secT("Candidate", pr([r("Candidate Name", u.name), r("Application No.", a.appNo), r("Course", a.course), r("Institution", a.inst), r("Mobile No.", u.mobile), r("Email Id", u.email)]))}
      ${secT("Payment Details", pr([r("Transaction Id", a.txn), r("Payment Date", a.date), r("Payment Mode", a.method), r("Details", a.payInfo), r("Status", "PAID"), r("Academic Session", "2027 – 28")]))}
      ${secT("Fee Details", `<tr><th colspan="2">Application Fee</th><td colspan="2">₹ ${fee()}</td></tr><tr><th colspan="2">Total Paid</th><td colspan="2"><b>₹ ${fee()}</b></td></tr>`)}
      <div class="af-qr">${qr(a.txn || "x")}<span>Scan to verify receipt<br><small>(demo QR – connect verification service)</small></span></div>
      <p class="af-ft">${esc(CFG.campus)}<br><em>This is a computer-generated receipt and does not require a signature.</em></p></div>`;
  }
  const actions = (kind, label) => `<div class="pt-dl"><button class="btn" data-dl="${kind}">${ic("dl")} Download ${label}</button><button class="btn ghost" data-mail="${kind}">${ic("mail")} Email ${label}</button></div>`;
  const wireActions = u => {
    $$("[data-dl]").forEach(b => b.onclick = () => printHTML(b.dataset.dl === "slip" ? slip(u) : appForm(u, false)));
    $$("[data-mail]").forEach(b => b.onclick = () => toast(`Demo: ${b.dataset.mail === "slip" ? "fee receipt" : "application form"} sent to ${u.email}`));
  };

  /* ---------- views ---------- */
  const views = {
    login() {
      root.innerHTML = `<div class="pt-grid"><div class="card pt-card">${head("lock", "Registered Candidates Sign-In", '<span class="pt-tag">Secure Login</span>')}
        <form class="enq nolead" id="lf">${fld({ n: "email", l: "Email Id", t: "email", i: "mail", full: 1, a: ' autocomplete="username"' })}${fld({ n: "pw", l: "Password", t: "password", i: "lock", full: 1, a: ' autocomplete="current-password"' })}
        ${pinBox()}<div class="full pt-links"><a href="#/forgot">Forgot Password?</a><i></i><a href="#/forgotid">Forgot Login Id?</a></div>
        <button class="btn full" type="submit">Sign In</button><p class="pt-err" id="le"></p></form>
        <div class="pt-new"><span class="ib">${ic("userplus")}</span><div><b>New Candidate Registration</b><span>Apply for the first time</span></div><a class="btn pulse" href="#/instructions">New Registration ${ic("arrow")}</a></div></div>
        <aside class="card pt-side"><h3>${ic("shield")} Important Instructions</h3><ul class="pt-ul">
        <li>${ic("lock")}<span><b>Password Confidentiality</b>Keeping your password safe is your responsibility.</span></li>
        <li>${ic("shield")}<span><b>Beware of Phishing</b>Never share your password or OTP with anyone.</span></li>
        <li>${ic("users")}<span><b>Session Security</b>After finishing, click Logout and close the window.</span></li></ul>
        <p class="caution"><b>Note:</b> Use the email id and password you created while registering.</p></aside></div>${docStrip()}`;
      newPin(); $("#rp").onclick = newPin; $("#rdb").onclick = docsModal;
      if (ls.get("bmgi_flash")) { msg("#le", ""); toast(ls.get("bmgi_flash")); ls.set("bmgi_flash", null); }
      bind("#lf", d => {
        const u = users()[d.email.trim().toLowerCase()];
        if (d.pin !== pin.v) { msg("#le", "Security Pin is incorrect."); newPin(); return; }
        if (!u || u.pw !== d.pw) { msg("#le", "Invalid email id or password."); return; }
        ls.set("bmgi_session", u.email); go(u.app && u.app.paid ? "dashboard" : "apply/" + (u.app?.step || 1));
      });
    },

    forgot() {
      root.innerHTML = `<div class="card pt-card pt-wide pt-narrow">${head("lock", "Forgot Password")}
        <form class="enq nolead" id="ff">${fld({ n: "email", l: "Registered Email Id", t: "email", i: "mail", full: 1 })}${fld({ n: "mobile", l: "Registered Mobile No.", t: "tel", p: "[0-9]{10}", i: "phone", full: 1 })}${pinBox()}
        <button class="btn full" type="submit">Send OTP</button><p class="pt-err" id="fe"></p><a class="pt-back full" href="#/login">← Back to Sign-In</a></form></div>`;
      newPin(); $("#rp").onclick = newPin;
      bind("#ff", d => {
        const u = users()[d.email.trim().toLowerCase()];
        if (d.pin !== pin.v) { msg("#fe", "Security Pin is incorrect."); newPin(); return; }
        if (!u || u.mobile !== d.mobile) return msg("#fe", "No candidate found with these details.");
        root.innerHTML = `<div class="card pt-card pt-wide pt-narrow">${head("lock", "Reset Password")}<form class="enq nolead" id="rf2">
          <p class="caution full">An OTP has been sent to ${esc(u.mobile.replace(/^(\d{2}).*(\d{2})$/, "$1******$2"))}. <b>Demo OTP: 123456</b></p>
          ${fld({ n: "otp", l: "Enter OTP", p: "[0-9]{6}", full: 1, ph: "6-digit OTP" })}${pwdFields()}<button class="btn full" type="submit">Reset Password</button><p class="pt-err" id="fe2"></p></form></div>`;
        bind("#rf2", x => {
          if (x.otp !== "123456") return msg("#fe2", "Incorrect OTP.");
          if (x.pw !== x.pw2) return msg("#fe2", "Passwords do not match.");
          u.pw = x.pw; save(u); ls.set("bmgi_flash", "Password reset successful. Please sign in."); go("login");
        });
      });
    },

    forgotid() {
      root.innerHTML = `<div class="card pt-card pt-wide pt-narrow">${head("user", "Forgot Login Id")}
        <form class="enq nolead" id="fi">${fld({ n: "mobile", l: "Registered Mobile No.", t: "tel", p: "[0-9]{10}", i: "phone", full: 1 })}${pinBox()}
        <button class="btn full" type="submit">Find My Login Id</button><p class="pt-err" id="fe"></p><a class="pt-back full" href="#/login">← Back to Sign-In</a></form></div>`;
      newPin(); $("#rp").onclick = newPin;
      bind("#fi", d => {
        const u = Object.values(users()).find(x => x.mobile === d.mobile);
        if (d.pin !== pin.v) { msg("#fe", "Security Pin is incorrect."); newPin(); return; }
        if (!u) return msg("#fe", "No candidate found with this mobile number.");
        msg("#fe", ""); $("#fi").insertAdjacentHTML("beforeend", `<p class="caution full">Your login id is <b>${esc(mask(u.email))}</b>. (Demo – a real system will send this to your mobile.)</p>`);
      });
    },

    instructions() {
      root.innerHTML = `<div class="card pt-card pt-wide">${head("file", "Instructions")}
        <label class="tc2 all"><input type="checkbox" id="all"><span><b>Select all</b></span></label>
        <ol class="ins">${INFO.map(t => `<li><label class="tc2"><input type="checkbox" class="ck"><span>${t}</span></label></li>`).join("")}</ol>
        <div class="pt-docs"><h3>${ic("filecheck")} Documents You Will Need</h3><p class="pt-leg">${BADGE.r} must be uploaded &nbsp; ${BADGE.c} only for reserved category &nbsp; ${BADGE.o} upload if you have it</p>${docList()}</div>
        <div class="pt-act"><button class="btn ghost" id="dis">Disagree</button><button class="btn" id="agr" disabled>I Agree &amp; Continue</button></div></div>`;
      const ck = $$(".ck"), sync = () => { $("#agr").disabled = !ck.every(c => c.checked); $("#all").checked = ck.every(c => c.checked); };
      $("#all").onchange = e => { ck.forEach(c => c.checked = e.target.checked); sync(); };
      ck.forEach(c => c.onchange = sync);
      $("#dis").onclick = () => go("login");
      $("#agr").onclick = () => { ls.set("bmgi_agreed", 1); go("signup"); };
    },

    signup() {
      if (!ls.get("bmgi_agreed")) return go("instructions");
      root.innerHTML = `<div class="card pt-card pt-wide">${head("userplus", "Sign Up Form")}
        <form class="enq nolead" id="sf">
        ${[{ n: "name", l: "Candidate Name", i: "user" }, { n: "father", l: "Father Name", i: "user" }, { n: "mother", l: "Mother Name", i: "user" },
           { n: "dob", l: "Date of Birth", t: "date" }, { n: "gender", l: "Gender", t: "select", o: ["Male", "Female", "Other"] },
           { n: "mobile", l: "Mobile No (+91)", t: "tel", p: "[0-9]{10}", ph: "10-digit mobile number", i: "phone" }, { n: "email", l: "Email Id (your login id)", t: "email", i: "mail" },
           { n: "pw", l: "Choose Password", t: "password", ph: "Minimum 8 characters", a: ' minlength="8"', i: "lock" }, { n: "pw2", l: "Confirm Password", t: "password", i: "lock" }].map(f => fld(f)).join("")}
        ${pinBox()}<button class="btn full" type="submit">Submit</button><p class="pt-err" id="se"></p>
        <p class="caution full">Please enter a valid mobile number and email address – all updates will be sent there.</p></form></div>`;
      newPin(); $("#rp").onclick = newPin;
      bind("#sf", d => {
        const email = d.email.trim().toLowerCase();
        if (d.pin !== pin.v) { msg("#se", "Security Pin is incorrect."); newPin(); return; }
        if (d.pw !== d.pw2) return msg("#se", "Passwords do not match.");
        if (users()[email]) return msg("#se", "This email id is already registered. Please sign in.");
        const { pw2, pin: _p, ...rest } = d;
        save({ ...rest, email, app: { step: 1 } }); ls.set("bmgi_session", email); go("apply/1");
      });
    },

    apply(n) {
      const u = me(); n = +n || 1;
      if (u.app.paid) return go("dashboard");
      const a = u.app, T = STEPS.length, S = STEPS[n - 1];
      root.innerHTML = `<div class="card pt-card pt-wide"><div class="pt-bar" aria-label="Progress"><i style="width:${Math.round(n / T * 100)}%"></i></div>${head(S.icon, S.title, `<em>${n} / ${T}</em>`)}
        <form class="enq nolead" id="af">${S.html(a)}<div class="sbar full">${n > 1 ? '<button type="button" class="btn ghost" id="bk">Back</button>' : "<span></span>"}<button class="btn" type="submit">${n < T ? "Save &amp; Continue" : "Save &amp; Preview"}</button></div><p class="pt-err" id="ae"></p></form></div>`;
      if (S.after) S.after(a);
      if ($("#bk")) $("#bk").onclick = () => go("apply/" + (n - 1));
      bind("#af", (d, f) => { const err = S.save(a, d, f); if (err) return msg("#ae", err); a.step = Math.max(a.step || 1, n + 1); save(u); go(n < T ? "apply/" + (n + 1) : "preview"); });
    },

    preview() {
      const u = me(), a = u.app;
      if (a.paid) return go("dashboard");
      root.innerHTML = `<div class="card pt-card pt-wide"><div class="pt-note-h">${ic("filecheck")} Please review your application. Tick each section to confirm.</div><div class="af-w">${appForm(u, true)}</div>
        <div class="pt-final"><label class="tc2"><input type="checkbox" id="fin"><span>I declare that all the information given above is true and correct to the best of my knowledge.</span></label>
        <div class="pt-act"><a class="btn ghost" href="#/apply/1">Edit Details</a><button class="btn pulse" id="pay" disabled>Proceed to Payment ${ic("arrow")}</button></div></div></div>`;
      const all = () => [...$$(".sec-ck"), $("#fin")], sync = () => { $("#pay").disabled = !all().every(c => c.checked); };
      all().forEach(c => c.onchange = sync);
      $("#pay").onclick = () => { a.confirmed = 1; save(u); go("payment"); };
    },

    payment() {
      const u = me(); if (!u.app.confirmed) return go("preview");
      const a = u.app, tabs = [["upi", "UPI"], ["card", "Credit / Debit Card"], ["nb", "Net Banking"]];
      root.innerHTML = `<div class="pt-pgrid"><div class="card pt-card"><div class="pt-h"><span class="ib">${ic("wallet")}</span><h2>Payment Summary</h2></div>
        <div class="pt-sum"><table class="af-tb"><tbody>${pr([["Candidate", u.name], ["Mobile", u.mobile]])}${one("Course", `${a.course} – ${a.inst}`)}${one("Email", u.email)}</tbody></table>
        <table class="af-tb" style="margin-top:12px"><tbody><tr><th>Application Fee</th><td>₹ ${fee()}</td></tr><tr><th>Total Payable</th><td><b>₹ ${fee()}</b></td></tr></tbody></table>
        <p class="pt-secure">${ic("shield")} 256-bit secure payment (demo)</p></div></div>
        <div class="card pt-card"><div class="pt-h"><span class="ib">${ic("lock")}</span><h2>Choose Payment Method</h2></div>
        <div class="pt-tabs">${tabs.map(([k, t], i) => `<button type="button" data-t="${k}" class="${i ? "" : "on"}">${t}</button>`).join("")}</div>
        <form class="enq nolead" id="pf"><input type="hidden" name="m" value="upi">
        <div class="pp" data-p="upi"><div class="pt-upi"><div class="qrb">${qr("upi" + u.email)}<small>Scan with any UPI app</small></div><div class="pt-or"><span>or</span></div>
          <div>${fld({ n: "upi", l: "UPI Id", ph: "yourname@bank", p: "[\\w.\\-]{2,}@[a-zA-Z]{2,}", full: 1 })}<p class="pt-apps"><b>UPI</b> Google Pay · PhonePe · Paytm · BHIM</p></div></div></div>
        <div class="pp" data-p="card" hidden><p class="pt-cards"><span class="cb visa">VISA</span><span class="cb mc"><i></i><i></i></span><span class="cb rupay">RuPay</span></p>
          ${fld({ n: "cn", l: "Card Number", ph: "1234 5678 9012 3456", a: ' inputmode="numeric" maxlength="19" autocomplete="cc-number"', full: 1 })}${fld({ n: "ch", l: "Name on Card", full: 1 })}
          ${fld({ n: "ce", l: "Expiry (MM/YY)", ph: "MM/YY", p: "(0[1-9]|1[0-2])\\/[0-9]{2}", a: ' maxlength="5"' })}${fld({ n: "cv", l: "CVV", t: "password", p: "[0-9]{3,4}", a: ' maxlength="4" inputmode="numeric"' })}</div>
        <div class="pp" data-p="nb" hidden>${fld({ n: "bank", l: "Select Your Bank", t: "select", o: BANKS, full: 1 })}<p class="pt-note full">You will be redirected to your bank's secure page (demo).</p></div>
        <button class="btn full pulse" type="submit">Pay ₹ ${fee()} ${ic("arrow")}</button><p class="pt-err" id="pe"></p>
        <a class="pt-back full" href="#/preview">← Back to Preview</a></form></div></div>`;
      const REQ = { upi: ["upi"], card: ["cn", "ch", "ce", "cv"], nb: ["bank"] };
      const set = k => { $$(".pt-tabs button").forEach(b => b.classList.toggle("on", b.dataset.t === k)); $$(".pp").forEach(x => { x.hidden = x.dataset.p !== k; });
        Object.entries(REQ).forEach(([m, ns]) => ns.forEach(n => { $("[name=" + n + "]").required = m === k; })); $("[name=m]").value = k; };
      $$(".pt-tabs button").forEach(b => b.onclick = () => set(b.dataset.t));
      set("upi");
      $("[name=cn]").addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim(); });
      $("[name=ce]").addEventListener("input", e => { let v = e.target.value.replace(/\D/g, "").slice(0, 4); e.target.value = v.length > 2 ? v.slice(0, 2) + "/" + v.slice(2) : v; });
      bind("#pf", d => {
        let info;
        if (d.m === "upi") info = "UPI: " + d.upi; else if (d.m === "card") { if (d.cn.replace(/\s/g, "").length < 15) return msg("#pe", "Enter a valid card number."); info = "Card ending " + d.cn.slice(-4); } else info = "Net Banking: " + d.bank;
        const btn = $("#pf .btn.pulse"); btn.disabled = true; btn.textContent = "Processing payment…"; msg("#pe", "");
        setTimeout(() => { a.paid = 1; a.method = { upi: "UPI", card: "Credit / Debit Card", nb: "Net Banking" }[d.m]; a.payInfo = info; a.txn = "TXN" + Math.floor(1e9 + Math.random() * 9e9);
          a.appNo = a.appNo || "BMGI27" + Math.floor(1e7 + Math.random() * 9e7); a.date = now(); a.mailed = 1; save(u); go("thanks"); }, 1400);
      });
    },

    thanks() {
      const u = me(); if (!u.app.paid) return go("payment"); const a = u.app;
      root.innerHTML = `<div class="card pt-card pt-wide pt-thanks"><span class="ib big">${ic("check")}</span><h2>Payment Successful – Thank You, ${esc(u.name)}!</h2>
        <p>Your application has been submitted successfully.</p>
        <div class="pt-ids"><div><span>Application No.</span><b>${a.appNo}</b></div><div><span>Transaction Id</span><b>${a.txn}</b></div><div><span>Amount Paid</span><b>₹ ${fee()}</b></div></div>
        <p class="pt-mailed">${ic("mail")} A confirmation email with your application form and fee receipt has been sent to <b>${esc(u.email)}</b>. <small>(demo)</small></p>
        ${actions("form", "Application")}${actions("slip", "Fee Receipt")}
        <div class="pt-act c"><a class="btn" href="#/dashboard">Go to Dashboard ${ic("arrow")}</a></div></div>`;
      wireActions(u);
    },

    dashboard(tab = "home") {
      const u = me(), a = u.app, adm = !!a.admitted, c = a.course || "", yrs = DUR(c), docs = Object.keys(a.docs || {}).length;
      const tag = '<span class="pt-sample">Sample data</span>';
      const tb = (h, r) => `<div class="tbw"><table class="tbl rt"><thead><tr>${h.map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${r.map(x => `<tr>${x.map((y, i) => `<td data-label="${h[i]}">${y}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      const st = s => `<em class="bd ${s === "Paid" || s === "Declared" ? "ok" : "o"}">${s}</em>`;
      const feeRows = [...Array(yrs)].map((_, i) => [`Year ${i + 1} Tuition & Fees`, "₹ XXX", i ? "Next session" : "At admission", i ? st("Due") : st("Paid"), i ? '<button class="btn pt-sm" data-pay>Pay Now</button>' : "—"]);
      const notices = [["Orientation schedule for new students", "Notice", "Today"], ["Fee payment reminder for the next session", "Fees", "2 days ago"], ["Examination date sheet released", "Exam", "1 week ago"]];
      const dueN = feeRows.filter(r => r[4] !== "—").length;
      const NAV = adm ? [["home", "Dashboard", "home"], ["profile", "Candidate Profile", "user"], ["course", "Course & Enrolment", "cap"], ["fees", "Fee Payment", "wallet"], ["results", "Results", "award"], ["fines", "Fines & Dues", "alert"], ["notice", "Notices", "bell"], ["docs", "Documents", "filecheck"], ["pwd", "Change Password", "lock"]]
        : [["home", "Dashboard", "home"], ["profile", "Candidate Profile", "user"], ["docs", "Uploaded Documents", "filecheck"], ["fee", "Fee Payment Details", "wallet"], ["pwd", "Change Password", "lock"]];
      const title = t => `<div class="pt-h"><h2>${t}</h2>${adm ? tag : ""}</div>`;
      const sec = h => `<div class="pt-pad">${h}</div>`;
      const main = {
        home: () => adm ? `${title("Student Dashboard")}<div class="tiles"><div class="tile t1"><span>Enrolment No.</span><b>${a.enrol}</b></div><div class="tile t2"><span>Fee Due</span><b>${dueN} item${dueN === 1 ? "" : "s"}</b></div>
            <div class="tile t3"><span>Course Year</span><b>1 of ${yrs}</b></div><div class="tile t4"><span>New Notices</span><b>${notices.length}</b></div></div>${sec(`<div class="card pt-msg"><h3>Important Message</h3><p>${notices[0][0]}.</p></div>`)}`
          : `${title("Application Status")}<div class="tiles"><div class="tile t1"><span>Application</span><b>${a.paid ? "Submitted" : "Incomplete"}</b></div><div class="tile t2"><span>Fee Payment</span><b>${a.paid ? "Paid" : "Pending"}</b></div>
            <div class="tile t3"><span>Documents</span><b>${docs}</b></div><div class="tile t4"><span>Application No.</span><b>${a.appNo || "—"}</b></div></div>
            ${sec(`<div class="card pt-msg"><h3>Important Message</h3><p>${a.paid ? "Your application has been received. Updates will be sent to your registered email and mobile." : "Your application is incomplete. Please complete it to submit."}</p>${a.paid ? "" : `<a class="btn" href="#/apply/${a.step || 1}">Complete Application</a>`}</div>`)}`,
        profile: () => `${title("Candidate Profile")}${sec(actions("form", "Profile") + `<div class="af-w">${appForm(u, false)}</div>`)}`,
        docs: () => `${title(adm ? "Documents" : "Uploaded Documents")}${tb(["Document", "File", "Status", ""], DOCS.map(([k, l, lv]) => { const d = a.docs?.[k]; return [`${l} ${BADGE[lv]}`, esc(d?.name) || "—", d ? '<em class="bd ok">Uploaded</em>' : "—", d ? `<button class="btn ghost pt-sm" data-pv="${k}">${ic("eye")} Preview</button>` : ""]; }))}`,
        fee: () => `${title("Fee Payment Details")}${sec(a.paid ? `${actions("slip", "Fee Receipt")}<div class="af-w">${slip(u)}</div>` : "<p>No payment made yet.</p>")}`,
        pwd: () => `${title("Change Password")}${sec(`<form class="enq nolead" id="cp" style="max-width:420px">${fld({ n: "old", l: "Current Password", t: "password", i: "lock", full: 1 })}${pwdFields(["pw", "pw2"]).replace(/<div class="">/g, '<div class="full">')}<button class="btn full" type="submit">Update Password</button><p class="pt-err" id="ce"></p></form>`)}`,
        notice: () => `${title("Notices")}${sec(`<ul class="pt-nl">${notices.map(([t, k, d], i) => `<li>${ic("bell")}<span><b>${t}</b><small>${d}</small></span><em class="bd ${k === "Fees" ? "r" : k === "Exam" ? "c" : "o"}">${k}</em><button class="btn ghost pt-sm" data-nv="${i}">View</button></li>`).join("")}</ul>`)}`,
        course: () => `${title("Course & Enrolment")}${sec(`<table class="af-tb"><tbody>${pr([["Enrolment No.", a.enrol], ["Course", c], ["Institution", a.inst], ["Duration", yrs + " Years"], ["Session", `2027 – ${2027 + yrs}`], ["Current Year", "Year 1"]])}</tbody></table>`)}`,
        fees: () => `${title("Fee Payment")}${tb(["Fee", "Amount", "Due", "Status", ""], feeRows)}${sec('<p class="pt-note">Fee for each year and any other course-related payments will appear here.</p>' + (a.paid ? actions("slip", "Admission Fee Receipt") : ""))}`,
        results: () => `${title("Results")}${tb(["Semester", "Examination", "Status", "Result"], [...Array(yrs * 2)].map((_, i) => [`Semester ${i + 1}`, i ? "Upcoming" : "Regular", i ? st("Awaited") : st("Declared"), i ? "—" : `<button class="btn ghost pt-sm">View Result</button>`]))}`,
        fines: () => `${title("Fines & Dues")}${tb(["Description", "Amount", "Status", ""], [["Library fine (sample)", "₹ XXX", st("Due"), '<button class="btn pt-sm" data-pay>Pay Now</button>'], ["Late fee – Year 2 (sample)", "₹ XXX", st("Due"), '<button class="btn pt-sm" data-pay>Pay Now</button>']])}${sec('<p class="pt-note">Any fine or due raised against the student will be listed here.</p>')}`
      };
      root.innerHTML = `<div class="pt-top"><span>${ic("user")} <b>${esc(u.name)}</b></span><span><b>${adm ? "Enrolment No." : "Application No."}</b> ${adm ? a.enrol : a.appNo || "—"}</span><button class="btn ghost" id="lo">Logout</button></div>
        <div class="pt-demo"><b>Demo view:</b><button data-m="0" class="${adm ? "" : "on"}">Before admission confirmation</button><button data-m="1" class="${adm ? "on" : ""}">After admission confirmed</button></div>
        <div class="dash"><aside><div class="card pt-nav"><h3>Available Services</h3>${NAV.map(([k, t, i]) => `<a href="#/dashboard/${k}" class="${k === tab ? "on" : ""}">${ic(i)} ${t}</a>`).join("")}</div>
        <div class="card pt-nav"><h3>Verify Mobile No. &amp; Email Id</h3><p>${ic("check")} Mobile Number Registered</p><p>${ic("check")} Email Id Registered</p></div>
        <div class="card pt-nav"><h3>Contact Us</h3><p>${ic("mail")} ${CFG.emails[0]}</p><p>${ic("phone")} ${CFG.phones[0]}</p><p>${ic("pin")} Jagdishpur, Sonipat, Haryana</p></div></aside>
        <section class="card pt-main">${(main[tab] || main.home)()}</section></div>`;
      $("#lo").onclick = () => { ls.set("bmgi_session", null); go("login"); };
      $$(".pt-demo button").forEach(b => b.onclick = () => { a.admitted = b.dataset.m === "1"; if (a.admitted && !a.enrol) a.enrol = "BMGI27E" + Math.floor(1e5 + Math.random() * 9e5); save(u); views.dashboard("home"); });
      $$("[data-pay]").forEach(b => b.onclick = () => toast("Demo – payment gateway not connected."));
      $$("[data-pv]").forEach(b => b.onclick = () => previewDoc(a, b.dataset.pv));
      $$("[data-nv]").forEach(b => b.onclick = () => { const n = notices[b.dataset.nv]; modal(`<div class="fh"><span class="ib">${ic("bell")}</span><div><h3 style="font-size:18px">${n[0]}</h3><small>${n[2]} · ${n[1]}</small></div></div><p>Notice details will appear here once the notice system is connected.</p>`); });
      wireActions(u);
      if ($("#cp")) bind("#cp", d => { if (d.old !== u.pw) return msg("#ce", "Current password is incorrect."); if (d.pw !== d.pw2) return msg("#ce", "Passwords do not match."); u.pw = d.pw; save(u); toast("Password updated."); $("#cp").reset(); });
    }
  };

  /* ---------- document preview ---------- */
  function previewDoc(a, k) {
    const d = a.docs?.[k], f = FILES[k]; let h = "";
    const label = DOCS.find(x => x[0] === k)[1];
    if (f) { const url = URL.createObjectURL(f); h = f.type === "application/pdf" ? `<iframe src="${url}" class="pv"></iframe>` : `<img src="${url}" class="pv" alt="${esc(label)}">`; }
    else if (d?.url) h = `<img src="${d.url}" class="pv" alt="${esc(label)}">`;
    else h = `<p class="caution">Preview is available only in the session where the file was chosen. Please re-upload to preview.</p>`;
    modal(`<div class="fh"><span class="ib">${ic("eye")}</span><div><h3 style="font-size:18px">${label}</h3><small>${esc(d?.name)}</small></div></div>${h}`);
  }

  /* ---------- application steps ---------- */
  const cls = (x, a) => `<div class="full pt-grp"><h3>Class ${x}th Details</h3><div class="enq">${[
    { n: "b" + x, l: "Board Name", dl: "boards", ph: "Type to search" }, { n: "s" + x, l: "School Name" }, { n: "sa" + x, l: "School Address", full: 1 }, { n: "r" + x, l: "Roll Number" },
    ...(x === 12 ? [{ n: "st12", l: "Stream", t: "select", o: ["Science (PCM)", "Science (PCB)", "Science (PCMB)", "Commerce", "Arts / Humanities", "Vocational", "Other"] }] : []),
    { n: "y" + x, l: "Passing Year", t: "select", o: YEARS }, { n: "m" + x, l: "Marks Obtained", t: "number", a: ' min="0" step="0.01"' },
    { n: "t" + x, l: "Total Marks (out of)", t: "number", a: ' min="1" step="1" placeholder="e.g. 500"' }, { n: "p" + x, l: "Percentage (auto)", ro: 1 }].map(f => fld(f, a)).join("")}</div></div>`;
  const STEPS = [
    { title: "Address Details", icon: "pin",
      html: a => `${fld({ n: "state", l: "State / UT", t: "select", o: Object.keys(GEO) }, a)}<div><label>City <i>*</i></label><select name="city" id="ct" required></select></div>
        <div class="full" id="cow" hidden><label>Your City <i>*</i></label><input name="cityOther" value="${esc(a.cityOther)}"></div>${fld({ n: "pincode", l: "Pincode", p: "[0-9]{6}", ph: "6-digit pincode" }, a)}${fld({ n: "addr", l: "Full Address", t: "textarea" }, a)}`,
      after: a => {
        const st = $("[name=state]"), ct = $("#ct"), ow = $("#cow"), oi = $("[name=cityOther]");
        const fill = () => { const l = GEO[st.value] || []; ct.innerHTML = '<option value="">Select city</option>' + l.map(x => `<option>${x}</option>`).join(""); if (a.city && st.value === a.state) { ct.value = l.includes(a.city) ? a.city : "Other"; } tog(); };
        const tog = () => { ow.hidden = ct.value !== "Other"; oi.required = !ow.hidden; if (ct.value === "Other" && !oi.value && a.city && !(GEO[st.value] || []).includes(a.city)) oi.value = a.city; };
        st.onchange = () => { a.city = ""; fill(); }; ct.onchange = tog; fill();
      },
      save: (a, d) => { Object.assign(a, d); a.city = d.city === "Other" ? d.cityOther.trim() : d.city; a.cityOther = d.cityOther; } },
    { title: "Academic Details", icon: "book",
      html: a => `<datalist id="boards">${BOARDS.map(b => `<option value="${esc(b)}">`).join("")}</datalist>${cls(10, a)}${cls(12, a)}${fld({ n: "cat", l: "Category", t: "select", o: ["General", "SC", "ST", "OBC", "EWS", "Other"], full: 1 }, a)}`,
      after: () => [10, 12].forEach(x => { const m = $(`[name=m${x}]`), t = $(`[name=t${x}]`), p = $(`[name=p${x}]`), calc = () => { p.value = m.value && t.value ? (m.value / t.value * 100).toFixed(2) : ""; }; m.oninput = t.oninput = calc; calc(); }),
      save: (a, d) => { for (const x of [10, 12]) if (+d["m" + x] > +d["t" + x]) return `Class ${x}th: marks obtained cannot be more than total marks.`; Object.assign(a, d); } },
    { title: "Course Preference", icon: "cap",
      html: a => fld({ n: "inst", l: "Institution", t: "select", o: COL.map(c => c[0]), full: 1 }, a) + `<div class="full"><label>Course <i>*</i></label><select name="course" id="cs" required></select></div>`,
      after: a => {
        const inst = $("[name=inst]"), cs = $("#cs"), fill = () => { const c = COL.find(x => x[0] === inst.value); cs.innerHTML = '<option value="">Select</option>' + (c ? c[1].map(p => `<option${p === a.course ? " selected" : ""}>${esc(p)}</option>`).join("") : ""); };
        inst.onchange = fill; fill();
      },
      save: (a, d) => { Object.assign(a, d); } },
    { title: "Upload Documents", icon: "filecheck",
      html: a => `<p class="full pt-note">PDF, JPG or PNG, max 2 MB each. ${BADGE.r} ${BADGE.c} ${BADGE.o}</p>` + DOCS.map(([k, l, lv, n]) => { const d = a.docs?.[k];
        return `<div class="full pt-up" data-k="${k}"><div class="up-h"><b>${l}</b> ${BADGE[lv]}${n ? `<small>${n}</small>` : ""}</div>
          <div class="up-b"><label class="btn ghost pt-sm up-pick">${ic("upload")} Choose File<input type="file" hidden accept=".pdf,.jpg,.jpeg,.png"></label><span class="up-n">${d ? esc(d.name) : "No file chosen"}</span>
          <button type="button" class="btn ghost pt-sm" data-pv ${d ? "" : "hidden"}>${ic("eye")} Preview</button><button type="button" class="up-x" data-rm aria-label="Remove" ${d ? "" : "hidden"}>${ic("x")}</button></div>
          <label class="tc2 up-ck" ${d ? "" : "hidden"}><input type="checkbox" ${d?.ok ? "checked" : ""}><span>I have checked this document (preview) and it is correct.</span></label></div>`; }).join(""),
      after: a => $$(".pt-up").forEach(row => {
        const k = row.dataset.k, inp = $("input[type=file]", row), ck = $(".up-ck input", row), show = on => { $("[data-pv]", row).hidden = $("[data-rm]", row).hidden = $(".up-ck", row).hidden = !on; };
        inp.onchange = () => {
          const f = inp.files[0]; if (!f) return;
          if (f.size > 2097152) { inp.value = ""; toast("File is larger than 2 MB."); return; }
          FILES[k] = f; (a.docs = a.docs || {})[k] = { name: f.name, ok: false }; ck.checked = false; $(".up-n", row).textContent = f.name; show(true);
          if ((k === "photo" || k === "sign") && f.size < 300000 && f.type.startsWith("image/")) { const r = new FileReader(); r.onload = () => { a.docs[k].url = r.result; }; r.readAsDataURL(f); }
        };
        ck.onchange = () => { a.docs[k].ok = ck.checked; };
        $("[data-pv]", row).onclick = () => previewDoc(a, k);
        $("[data-rm]", row).onclick = () => { delete a.docs[k]; delete FILES[k]; inp.value = ""; $(".up-n", row).textContent = "No file chosen"; show(false); };
      }),
      save: a => { const need = DOCS.filter(([k, , lv]) => (lv === "r" || (lv === "c" && a.cat !== "General")) && !a.docs?.[k]); if (need.length) return "Please upload: " + need.map(x => x[1]).join(", ");
        const un = DOCS.filter(([k]) => a.docs?.[k] && !a.docs[k].ok); return un.length ? "Please preview and tick the check box for: " + un.map(x => x[1]).join(", ") : ""; } }
  ];

  /* ---------- router ---------- */
  function render() {
    const [r, p] = (location.hash.slice(2) || "login").split("/");
    const guarded = ["apply", "preview", "payment", "thanks", "dashboard"].includes(r);
    if (guarded && !me()) return go("login");
    if (r === "login" && me()) return go(me().app.paid ? "dashboard" : "apply/" + (me().app.step || 1));
    (views[r] || views.login)(p);
    scrollTo({ top: root.getBoundingClientRect().top + scrollY - 110, behavior: "smooth" });
  }
  addEventListener("hashchange", render);
  render();
})();
