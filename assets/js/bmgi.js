/* Frontend only: forms abhi backend se jude nahi hain */
document.addEventListener("submit",e=>{const f=e.target;e.preventDefault();let m=f.querySelector(".bm-ok");
 if(!m){m=document.createElement("div");m.className="bm-ok";m.textContent="Thank you! (Demo – backend connect hona baaki hai)";f.append(m)}f.reset()});

/* website khulte hi enquiry popup (ek session mein ek baar) */
(()=>{if(sessionStorage.getItem("bmPop"))return;
const inst=['Mahavir Swami Institute of Technology', 'Bhagwan Mahaveer College of Engineering and Management', 'Bhagwan Mahaveer Institute of Medical Sciences', 'Bhagwan Mahaveer College of Education', 'Vardhman College of Education', 'Bhagwan Mahaveer Institute of Polytechnic', 'Veer Mahaveer College of Engineering and Management'],course=[...document.querySelectorAll('.student-enquiry-form select[name=course] option')].slice(1).map(o=>o.textContent);
const opt=(f,a)=>`<option value="">${f}</option>`+a.map(x=>`<option>${x.replace(/&/g,"&amp;")}</option>`).join("");
document.body.insertAdjacentHTML("beforeend",`<div class="bm-pop" role="dialog" aria-modal="true" aria-label="Admission enquiry"><div class="bm-box">
<button type="button" class="bm-close" aria-label="Close popup">&times;</button>
<div class="bm-pop-h"><h3>Direct Admission Open 2027–28</h3><p>Without Entrance Examination</p></div>
<form><input name="name" placeholder="Name" required aria-label="Name"><input name="mobile" type="tel" pattern="[0-9]{10}" maxlength="10" placeholder="Mobile Number" required aria-label="Mobile Number"><input name="email" type="email" placeholder="Email" required aria-label="Email">
<select name="institution" required aria-label="Institution">${opt("Select Institution",inst)}</select><select name="course" required aria-label="Course">${opt("Select Course",course)}</select><input name="city" placeholder="City" required aria-label="City">
<button type="submit" class="bm-sub">Submit</button><div class="bm-row"><button type="button" data-x>Skip</button><button type="button" data-x>Close</button></div></form></div></div>`);
const p=document.querySelector(".bm-pop"),close=()=>{p.remove();sessionStorage.setItem("bmPop","1");removeEventListener("keydown",esc)},esc=e=>{if(e.key==="Escape")close()};
p.addEventListener("click",e=>{if(e.target===p||e.target.closest(".bm-close,[data-x]"))close()});addEventListener("keydown",esc);
p.querySelector("form").addEventListener("submit",()=>setTimeout(close,1500))})();
