/* BMGI shared script: data, icons, header, footer, forms. Har page par include hota hai. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const slug=s=>s.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const ic=(n,c="")=>`<svg class="i ${c}"><use href="#i-${n}"/></svg>`;

/* ===== SVG sprite (ek baar, reuse) ===== */
const P=(id,d,v="0 0 24 24")=>`<symbol id="i-${id}" viewBox="${v}">${d}</symbol>`;
document.body.insertAdjacentHTML("afterbegin",`<svg width="0" height="0" style="position:absolute" aria-hidden="true">${[
P("cpu",'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'),
P("hardhat",'<path d="M2 19h20M4 19v-3a8 8 0 0 1 16 0v3M10 8.3V5h4v3.3M10 8.3V13M14 8.3V13"/>'),
P("med",'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 7.5v9M7.5 12h9"/>'),
P("teach",'<path d="M3 4h18v12H3zM12 16v5M8 21h8M7 8.5h7M7 12h4"/>'),
P("tw",'<path d="M4 3h4.6l11.4 18h-4.6zM4 21l6.6-7.3M20 3l-6.6 7.3"/>'),
P("mail",'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
P("phone",'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>'),
P("pin",'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>'),
P("menu",'<path d="M4 6h16M4 12h16M4 18h16"/>'),P("x",'<path d="M18 6 6 18M6 6l12 12"/>'),
P("check",'<path d="M20 6 9 17l-5-5"/>'),P("chev",'<path d="m6 9 6 6 6-6"/>'),P("up",'<path d="m18 15-6-6-6 6"/>'),P("l",'<path d="m15 18-6-6 6-6"/>'),P("r",'<path d="m9 18 6-6-6-6"/>'),
P("arrow",'<path d="M5 12h14M13 6l6 6-6 6"/>'),P("cal",'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
P("cog",'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>'),
P("pill",'<path d="m10.5 20.5-7-7a4.9 4.9 0 0 1 7-7l7 7a4.9 4.9 0 0 1-7 7z"/><path d="m8.5 8.5 7 7"/>'),
P("cap",'<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>'),
P("tool",'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>'),
P("bank",'<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10l10-7 10 7z"/>'),
P("book",'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5V22h16v-2.5"/>'),
P("users",'<circle cx="9" cy="8" r="3.5"/><path d="M2 21a7 7 0 0 1 14 0M17 4.5a3.5 3.5 0 0 1 0 7M22 21a7 7 0 0 0-4-6.3"/>'),
P("shield",'<path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/>'),
P("brief",'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
P("heart",'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>'),
P("dl",'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'),
P("file",'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>'),
P("filecheck",'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 15l2 2 4-4"/>'),
P("userplus",'<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/>'),
P("wallet",'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M16 15h2"/>'),
P("gift",'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>'),
P("award",'<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>'),
P("trend",'<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),P("clock",'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
P("home",'<path d="M3 11 12 3l9 8M5 10v11h14V10"/>'),
P("trophy",'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'),
P("mic",'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>'),
P("spark",'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>'),
P("chat",'<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l1.9-5.4A8.4 8.4 0 1 1 21 11.5z"/>'),
P("ig",'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>'),
P("yt",'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>'),
P("in",'<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/>'),
P("fb",'<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z"/>'),
P("eye",'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),P("upload",'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>'),
P("user",'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),P("lock",'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),P("alert",'<path d="M12 3 2 20h20z"/><path d="M12 10v5M12 18h.01"/>'),P("bell",'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
P("play",'<path d="M8 5v14l11-7z"/>'),
P("star",'<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L8 14.2 3 9.3l6.9-1z"/>'),
P("g",'<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>',"0 0 48 48")
].join("")}</svg>`);
/* filled icons */
document.head.insertAdjacentHTML("beforeend","<style>#i-fb,#i-star,#i-play{fill:currentColor;stroke:none}#i-in{fill:currentColor}#i-g path{stroke:none}</style>");

/* ===== Menu (data comes from data.js) ===== */
const sub=a=>"<ul class='sub'>"+a.map(([t,u,ch])=>ch?`<li class="has"><a href="${u||"#"}" data-t>${t}</a>${sub(ch)}</li>`:`<li><a href="${u}">${t}</a></li>`).join("")+"</ul>";
/* Colleges mega menu: har college ka card, courses list mein; B.Tech/M.Tech click par khulte hain */
/* college ke naam ke hisaab se icon */
const MGI={msit:"cpu",bmcem:"hardhat",bmims:"med",bmce:"cap",vce:"teach",bmip:"tool",vmcem:"cpu"};
const megaCard=k=>{const row=COL.find(x=>x[4]===k);if(!row)return"";const[c,ps]=row,icn=MGI[k],items=[],grp={};
 const li=(p,t)=>`<li><a href="${cu(c,p)}">${t}</a></li>`;
 ps.forEach(p=>{const m=p.match(/^(.+?) \((.+)\)$/);if(!m){items.push(li(p,p));return}
  if(!grp[m[1]]){grp[m[1]]=[];items.push(m[1])}grp[m[1]].push(li(p,m[2]))});
 const rows=items.map(x=>grp[x]?`<li class="mdd"><button type="button" class="mdb" aria-expanded="false">${x}${ic("chev")}</button><ul>${grp[x].join("")}</ul></li>`:x).join("");
 return `<div class="mc"><a class="mch" href="${cl(c)}"><span class="ib">${ic(icn)}</span><b>${c}</b>${ic("r","go")}</a><ul class="ml">${rows}</ul></div>`};
const megaHTML=()=>["msit","bmcem","bmims","bmce","vce","bmip","vmcem"].map(megaCard).join("");
const menuHTML=`<li><a href="index.html">Home</a></li>`+MENU.map(([t,u,ch],i)=>{const r=i>=6?" r":"";
 if(ch==="mega")return `<li class="has mega"><a href="${u}" data-t>${t}</a><div class="sub mega-box">${megaHTML()}</div></li>`;
 return `<li class="has${r}"><a href="${u||"#"}" data-t>${t}</a>${sub(ch)}</li>`}).join("")+`<li class="mx"><a href="tel:${CFG.phones[0]}">${ic("phone")} Call</a><a href="https://wa.me/${CFG.whatsapp}">${ic("chat")} WhatsApp</a></li>`;

const soc=[["facebook-f","Facebook"],["instagram","Instagram"],["youtube","YouTube"],["linkedin-in","LinkedIn"],["x-twitter","Twitter (X)"]].map(([i,n])=>`<a href="index.html#social" aria-label="${n}"><i class="fab fa-${i}" aria-hidden="true"></i></a>`).join("");
document.head.insertAdjacentHTML("beforeend",'<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/brands.min.css"><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/fontawesome.min.css">');
/* Approvals & Affiliations row: [logo, naam, status, kin programmes ke liye, official site] */
const affHTML=[["aicte.jpg","AICTE","Approved","Applicable Programmes","https://www.aicte-india.org/"],["pci.jpg","PCI","Approved","Pharmacy Programmes","https://pci.nic.in/"],["ncte.jpg","NCTE","Recognised","Teacher Education Programmes","https://ncte.gov.in/"],["mdu.png","MDU Rohtak","Affiliated","","https://mdu.ac.in/"],["hsbte.png","HSBTE","Affiliated","Polytechnic Programmes","https://hsbte.org.in/"],["uhs.png","Pt. BDS UHS","Affiliated","","https://uhsr.ac.in/"]].map(([f,n,st,pg,u])=>`<li><a href="${u}" target="_blank" rel="noopener"><img src="assets/img/${f}" alt="${n} logo" width="52" height="52"><span><b>${n}</b><em>${st}</em>${pg?`<small>(${pg})</small>`:""}</span></a></li>`).join("");

document.body.insertAdjacentHTML("afterbegin",`<div class="topbar"><div class="wrap"><div class="l"><a href="mailto:${CFG.emails[0]}">${ic("mail")} ${CFG.emails[0]}</a><a href="tel:${CFG.phones[0]}">${ic("phone")} ${CFG.phones[0]}</a></div><div class="soc">${soc}</div></div></div>
<div class="hd"><div class="wrap"><a class="hd-emb" href="index.html" aria-label="BMGI Home"><img src="assets/img/emblem.png" alt="Bhagwan Mahavir Group of Institutions emblem" width="135" height="154"></a><div class="hd-name"><h1>Bhagwan Mahavir Group of Institutions</h1><div class="hd-loc">Jagdishpur, Sonipat, Delhi NCR</div><div class="hd-tag"><span>A Group of Jain Minority Institutions</span></div><div class="hd-appr">Approved by Ministry of Education &amp; Ministry of Health and Family Welfare, Govt. of India</div></div><div class="hd-side"><b class="hd-da">Direct Admission 2027</b><a class="hd-apply" href="admission-registration.html">${ic("cap")} Direct Admission</a></div></div></div>
<div class="aff"><div class="wrap"><div class="aff-t">Approvals &amp; Affiliations</div><ul>${affHTML}</ul></div></div>
<nav class="navbar" aria-label="Main"><div class="wrap"><a class="mtitle" href="index.html">BMGI</a><button class="burger" id="burger" aria-label="Open menu" aria-expanded="false">${ic("menu")}</button><ul id="menu">${menuHTML}</ul></div></nav>`);
/* header (menu) ko body ke start mein hi rakhna hai; page content uske baad aata hai */
const mq=matchMedia("(max-width:1000px)"),menu=$("#menu"),nav=$(".navbar");
menu.addEventListener("click",e=>{const a=e.target.closest("[data-t]");if(!a)return;if(a.getAttribute("href")==="#"||mq.matches||a.parentElement.classList.contains("mega")){e.preventDefault();a.focus();if(mq.matches)a.parentElement.classList.toggle("open")}});
$("#burger").onclick=function(){const o=menu.classList.toggle("on");menu.style.top=nav.getBoundingClientRect().bottom+"px";document.body.classList.toggle("lock",o);this.setAttribute("aria-expanded",o);this.innerHTML=ic(o?"x":"menu")};

/* B.Tech / M.Tech dropdown; mega box screen ke andar hi rahe */
menu.addEventListener("click",e=>{const b=e.target.closest(".mdb");if(!b)return;const o=b.parentElement.classList.toggle("on");b.setAttribute("aria-expanded",o);b.focus()});
const mg=$("#menu li.mega");if(mg){const fit=()=>{const x=$(".mega-box",mg);x.style.maxHeight=mq.matches?"":Math.max(360,innerHeight-nav.getBoundingClientRect().bottom-8)+"px"};mg.addEventListener("mouseenter",fit);mg.addEventListener("focusin",fit)}

/* unique programmes (duplicates ek baar) */
const UQ=(()=>{const seen=new Set(),o=[];COL.forEach(([c,ps])=>ps.forEach(p=>{if(seen.has(p)||COL.some(x=>x[1].some(q=>q.startsWith(p+" (")))) return;seen.add(p);o.push([c,p])}));return o})();
const progHTML=()=>{const br=pre=>UQ.filter(([,p])=>p.startsWith(pre+" (")).map(([c,p])=>`<a href="${cu(c,p)}">${p.replace(pre+" (","").replace(/\)$/,"")}</a>`).join("");
 const oth=UQ.filter(([,p])=>!/^(B|M)\.Tech \(/.test(p)).map(([c,p])=>`<a href="${cu(c,p)}">${p}</a>`).join("<i>/</i>");
 return `<div class="pg"><b>B.Tech</b><div class="bu">${br("B.Tech")}</div></div><div class="pg"><b>M.Tech</b><div class="bu">${br("M.Tech")}</div></div><div class="pg"><b>Others</b><div class="sl">${oth}</div></div>`};
/* ===== Footer, floating, modal ===== */
const EXPLORE=[["About Us","about.html"],["Academics","academics.html"],["Admission","admission.html"],["Placements","placements-about-placements.html"],["Facilities","facilities.html"],["Alumni Connect","alumni.html"],["Publications","publications.html"],["Media","facilities-media.html"],["Contact Us","contact.html"],["Careers","careers.html"]];
const POLICY=[["Mandatory Disclosure","mandatory-disclosure-aicte.html"],["Student Support","student-support.html"],["Anti-Ragging","anti-ragging.html"],["Grievance Redressal","mandatory-disclosure-grievance-redressal.html"],["Internal Complaints Committee","mandatory-disclosure-icc.html"],["NIRF","nirf.html"],["Fee Refund Policy","admission-fee-refund-policy.html"],["Privacy Policy","privacy-policy.html"],["Terms & Conditions","terms-and-conditions.html"],["Disclaimer","disclaimer.html"],["Sitemap","sitemap.html"]];
const FL=(t,l)=>`<li><a href="${l}">${t}</a></li>`;
document.body.insertAdjacentHTML("beforeend",`<footer><div class="wrap">
<div class="fb"><a class="logo" href="index.html">BMGI</a><div><h2>Bhagwan Mahavir Group of Institutions</h2><p>Jagdishpur, Sonipat, Delhi NCR • A Group of Jain Minority Institutions • Affiliated to MDU Rohtak (Haryana)</p><p>Approved by Ministry of Education &amp; Ministry of Health and Family Welfare, Govt. of India</p></div><div class="soc">${soc}</div></div>
<div class="fcta"><div><h3>Direct Admission 2027 is Open</h3><p>Direct admission on document verification – start with a quick registration.</p></div><div><a class="btn yel lg pulse" href="admission-registration.html">Registration ${ic("arrow")}</a><a class="btn out lg" href="index.html#enquiry">Contact Us</a></div></div>
<div class="fg">
<div><h4>Our Institutions</h4><ul class="bl">${COL.map(([c])=>FL(c,cl(c))).join("")}</ul></div>
<div><h4>Explore</h4><ul class="bl">${EXPLORE.map(x=>FL(...x)).join("")}</ul></div>
<div><h4>Disclosure &amp; Policies</h4><ul class="bl">${POLICY.map(x=>FL(...x)).join("")}</ul></div>
<div><h4>Contact Us</h4><ul class="fci"><li>${ic("pin")}<span><b>Campus</b>${CFG.campus}</span></li><li>${ic("pin")}<span><b>Corporate Office</b>${CFG.corp}</span></li><li>${ic("phone")}<span>${CFG.phones.map(p=>`<a href="tel:${p}">${p}</a>`).join("<br>")}</span></li><li>${ic("mail")}<span>${CFG.emails.map(p=>`<a href="mailto:${p}">${p}</a>`).join("<br>")}</span></li><li>${ic("clock")}<span>${CFG.hours}</span></li></ul></div>
</div>
<div class="fc"><h4>Our Programmes</h4>${progHTML()}</div>
<div class="copy">© ${new Date().getFullYear()} Bhagwan Mahavir Group of Institutions. All rights reserved.</div></div></footer>
<div class="ft"><a style="background:var(--red)" data-enq>${ic("file")}Enquire Now</a><a href="https://wa.me/${CFG.whatsapp}" style="background:#25A244" target="_blank" rel="noopener">${ic("chat")}WhatsApp</a></div>
<div class="mb"><a href="tel:${CFG.phones[0]}" style="background:var(--navy)">${ic("phone")}Call</a><a href="https://wa.me/${CFG.whatsapp}" style="background:#25A244">${ic("chat")}WhatsApp</a><a href="admission-registration.html" style="background:var(--red)">Registration</a></div>
<button id="top" aria-label="Back to top">${ic("up")}</button>
<div id="modal"><div class="card"><button class="x" aria-label="Close">${ic("x")}</button><div id="fm"></div></div></div>`);
addEventListener("scroll",()=>$("#top").classList.toggle("on",scrollY>500),{passive:true});$("#top").onclick=()=>scrollTo({top:0,behavior:"smooth"});

/* Scroll reveal (halka motion) */
(()=>{const w=$$("main section .wrap,body>section .wrap");if(!("IntersectionObserver" in window)){return}
 const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");o.unobserve(e.target)}}),{threshold:.04});
 w.forEach(x=>{x.classList.add("rv");o.observe(x)});setTimeout(()=>w.forEach(x=>x.classList.add("in")),3000)})();

/* ===== Enquiry form + custom course dropdown ===== */
/* courses bina duplicate; "B.Tech" tabhi jab uski branches list mein na hon */
const courses=col=>{const a=[...new Set((col?COL.filter(c=>c[0]===col):COL).flatMap(c=>c[1]))];return a.filter(p=>!a.some(q=>q.startsWith(p+" (")))};
const opts=(first,a)=>`<option value="">${first}</option>`+a.map(p=>`<option>${p}</option>`).join("");
const mk=(src,col)=>{return `<form class="enq" data-src="${src}">${col?`<div class="ctx full"><b>College:</b> ${col}</div><input type="hidden" name="college" value="${col}">`:`<div class="full"><label>Select College</label><select name="college" required>${opts("Select college",COL.map(c=>c[0]))}</select></div>`}
 <div><label>Name</label><input name="name" required autocomplete="name"></div>
 <div><label>Phone Number</label><input name="phone" type="tel" required pattern="[0-9+\\- ]{10,15}" autocomplete="tel"></div>
 <div><label>Email</label><input name="email" type="email" required autocomplete="email"></div>
 <div><label>City</label><input name="city" required autocomplete="address-level2"></div>
 <div class="full"><label>Course</label><select name="course" required>${opts("Select course",courses(col))}</select></div>
 <label class="tc2 full"><input type="checkbox" name="terms" required><span>I accept the <a href="terms-and-conditions.html" target="_blank">Terms &amp; Conditions</a> and <a href="privacy-policy.html" target="_blank">Privacy Policy</a>.</span></label>
 <button class="btn full" type="submit">Submit ${ic("arrow")}</button><div class="ok full">Thank you! (Demo – backend connect hona baaki hai)</div></form>`};
document.addEventListener("change",e=>{const c=e.target.closest('form.enq select[name="college"]');if(c)$('select[name="course"]',c.form).innerHTML=opts("Select course",courses(c.value))});
document.addEventListener("click",e=>{
 if(e.target.closest("[data-enq]"))openEnq();
 if(e.target.id==="modal"||e.target.closest("#modal .x"))$("#modal").classList.remove("on");
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("#modal").classList.remove("on")});
document.addEventListener("submit",e=>{const f=e.target.closest("form.enq:not(.nolead)");if(!f)return;e.preventDefault();
 const data=Object.fromEntries(new FormData(f));data.source=f.dataset.src;console.log("Lead (demo):",data); // TODO: backend POST
 $(".ok",f).style.display="block";f.reset();const c=$('select[name="college"]',f);if(c)$('select[name="course"]',f).innerHTML=opts("Select course",courses())});
function openEnq(col){$("#fm").innerHTML=`<div class="fh"><span class="ib">${ic("file")}</span><div><h3 style="font-size:18px">${col?"College Enquiry":"Admission Enquiry Form"}</h3><small>${col||"Direct Admission 2027 – we'll call you back"}</small></div></div>`+mk(col?"College Card Enquiry":"Floating Enquiry",col);$("#modal").classList.add("on")}

/* ===== Fixed sidebar (har detail page par same widgets) + favicon ===== */
function sideHTML(col){
 const why=[["brief","100% Placement Assistance"],["wallet","Scholarship assistance"],["wallet","Affordable fee structure"],["spark","Free Wi-Fi"],["filecheck","Direct admission – no counselling"],["home","Hostel & campus facilities"],["users","Experienced faculty, practical labs"],["shield","Safe, disciplined campus"]];
 return `<div class="card sw-reg"><span class="tg">Direct Admission 2027</span><h3>Secure Your Future Today</h3><p>Direct admission • Scholarships • Placement support</p><a class="btn yel lg pulse" href="admission-registration.html">Registration ${ic("arrow")}</a></div>
<div class="card"><h3>Quick Enquiry</h3>${mk("Detail Page – Sidebar",col)}</div>
<div class="card"><h3>Why Students Choose BMGI</h3><ul class="chk">${why.map(([i,t])=>`<li>${ic(i)}<span>${t}</span></li>`).join("")}</ul></div>
<div class="card"><h3>Downloads</h3><div class="dls">${CFG.downloads.map(([t,u])=>`<a href="${u}" download>${ic("dl")}${t}</a>`).join("")}</div></div>
<div class="card"><h3>Follow Us</h3><div class="socl">${soc}</div></div>`}
document.head.insertAdjacentHTML("beforeend",`<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%230B2559' stroke='%23FFB800' stroke-width='4'/%3E%3Ctext x='32' y='42' font-size='26' font-weight='700' text-anchor='middle' fill='%23FFB800' font-family='Arial'%3EB%3C/text%3E%3C/svg%3E">`);

/* ===== Shared helpers: contact block, map, active menu item ===== */
const contactHTML=()=>`<div>${ic("pin")}<span><b>Campus</b>${CFG.campus}</span></div><div>${ic("pin")}<span><b>Corporate Office</b>${CFG.corp}</span></div><div>${ic("phone")}<span><b>Phone</b>${CFG.phones.map(p=>`<a href="tel:${p}">${p}</a>`).join(" / ")}</span></div><div>${ic("mail")}<span><b>Email</b>${CFG.emails.map(p=>`<a href="mailto:${p}">${p}</a>`).join("<br>")}</span></div><div>${ic("clock")}<span><b>Timing</b>${CFG.hours}</span></div>`;
const mapSrc=()=>"https://www.google.com/maps?q="+encodeURIComponent(CFG.mapQ)+"&output=embed";
(()=>{const cur=location.pathname.split("/").pop()||"index.html";$$("#menu a").forEach(a=>{if(a.getAttribute("href")===cur){a.setAttribute("aria-current","page");const t=a.closest("#menu>li");if(t)t.classList.add("act")}})})();
