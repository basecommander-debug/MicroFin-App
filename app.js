const DBKEY="microfin_app_v2";
let db=JSON.parse(localStorage.getItem(DBKEY)||'null');
let session=null;

function seed(){
 if(db)return;
 db={customers:[],applications:[],loans:[],payments:[],activity:[]};
 save();
}
seed();

const users={admin:{pin:"1234",role:"Administrator"},officer:{pin:"1111",role:"Loan Officer"},cashier:{pin:"2222",role:"Cashier"}};

function save(){localStorage.setItem(DBKEY,JSON.stringify(db));}
function money(n){return new Intl.NumberFormat("en-JM",{style:"currency",currency:"JMD",maximumFractionDigits:0}).format(n||0)}
function id(prefix){return prefix+"-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,7)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function today(){return new Date().toISOString().slice(0,10)}
function login(){
 const u=username.value.trim().toLowerCase(), p=pin.value;
 if(!users[u]||users[u].pin!==p)return alert("Invalid username or PIN.");
 session={username:u,role:users[u].role};
 document.getElementById("login").classList.add("hidden");document.getElementById("app").classList.remove("hidden");
 welcome.textContent="Welcome, "+u;roleText.textContent=session.role;renderAll();
}
function logout(){session=null;app.classList.add("hidden");login.classList.remove("hidden");}
function toggleNav(){document.getElementById("nav").classList.toggle("open")}
function openPage(page){
 document.querySelectorAll(".page").forEach(x=>x.classList.remove("active"));
 document.getElementById(page).classList.add("active");
 pageTitle.textContent=page[0].toUpperCase()+page.slice(1);
 document.getElementById("nav").classList.remove("open");
 renderAll();
}
document.querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>openPage(b.dataset.page));

function openModal(html){modalBody.innerHTML=html;modal.classList.remove("hidden")}
function closeModal(){modal.classList.add("hidden")}

function openCustomer(){
 openModal(`<h2>New Customer</h2>
 <form onsubmit="addCustomer(event)">
 <label>Full Name<input id="cname" required></label>
 <label>Phone<input id="cphone" required inputmode="tel"></label>
 <label>National ID / Customer ID<input id="cid"></label>
 <label>Address<input id="caddress"></label>
 <label>Employment / Business<input id="cbusiness"></label>
 <label>Monthly Income (JMD)<input id="cincome" type="number" min="0"></label>
 <div class="formactions"><button type="button" onclick="closeModal()">Cancel</button><button class="primary">Save Customer</button></div>
 </form>`);
}
function addCustomer(e){
 e.preventDefault();
 db.customers.push({id:id("CUS"),name:cname.value.trim(),phone:cphone.value.trim(),nationalId:cid.value.trim(),address:caddress.value.trim(),business:cbusiness.value.trim(),income:+cincome.value||0,created:today()});
 db.activity.unshift({date:today(),text:"New customer: "+cname.value.trim()});save();closeModal();renderAll();
}

function openApplication(){
 if(!db.customers.length){alert("Add a customer first.");openPage("customers");return}
 openModal(`<h2>Loan Application</h2><form onsubmit="addApplication(event)">
 <label>Customer<select id="acustomer">${db.customers.map(c=>`<option value="${c.id}">${esc(c.name)} — ${esc(c.phone)}</option>`).join("")}</select></label>
 <label>Amount (JMD)<input id="aamount" type="number" min="1" required></label>
 <label>Term (weeks)<input id="aterm" type="number" min="1" value="12" required></label>
 <label>Interest / Service Fee (%)<input id="arate" type="number" min="0" step=".01" value="10"></label>
 <label>Purpose<textarea id="apurpose"></textarea></label>
 <div class="formactions"><button type="button" onclick="closeModal()">Cancel</button><button class="primary">Submit Application</button></div></form>`);
}
function addApplication(e){
 e.preventDefault();
 const c=db.customers.find(x=>x.id===acustomer.value);
 db.applications.push({id:id("APP"),customerId:c.id,amount:+aamount.value,term:+aterm.value,rate:+arate.value,purpose:apurpose.value.trim(),status:"Pending",date:today()});
 db.activity.unshift({date:today(),text:"Loan application: "+c.name+" / "+money(+aamount.value)});save();closeModal();renderAll();
}
function approve(appId){
 const a=db.applications.find(x=>x.id===appId);if(!a)return;
 a.status="Approved";save();renderAll();
}
function reject(appId){
 const a=db.applications.find(x=>x.id===appId);if(!a)return;
 a.status="Rejected";save();renderAll();
}
function disburse(appId){
 const a=db.applications.find(x=>x.id===appId);if(!a||a.status!=="Approved")return;
 const loan={id:id("LOAN"),applicationId:a.id,customerId:a.customerId,principal:a.amount,rate:a.rate,term:a.term,balance:a.amount*(1+a.rate/100),disbursed:today(),status:"Active",nextDue:today()};
 db.loans.push(loan);a.status="Disbursed";
 db.activity.unshift({date:today(),text:"Loan disbursed: "+money(a.amount)});save();renderAll();
}

function recordPayment(){
 if(!paymentLoan.value)return alert("No active loan selected.");
 const n=+paymentAmount.value;if(!(n>0))return alert("Enter a valid amount.");
 const l=db.loans.find(x=>x.id===paymentLoan.value);
 const actual=Math.min(n,l.balance);
 l.balance=Math.max(0,l.balance-actual);
 if(l.balance===0)l.status="Paid";
 db.payments.unshift({id:id("PAY"),loanId:l.id,amount:actual,method:paymentMethod.value,date:today()});
 db.activity.unshift({date:today(),text:"Payment received: "+money(actual)});
 paymentAmount.value="";save();renderAll();alert("Payment recorded.");
}

function renderAll(){
 renderDashboard();renderCustomers();renderApplications();renderLoans();renderPayments();renderCollections();
}
function renderDashboard(){
 const portfolio=db.loans.filter(l=>l.status==="Active").reduce((s,l)=>s+l.balance,0);
 const arrears=0;
 sPortfolio.textContent=money(portfolio);sLoans.textContent=db.loans.filter(l=>l.status==="Active").length;sCustomers.textContent=db.customers.length;sArrears.textContent=money(arrears);
 todayActivity.innerHTML=db.activity.slice(0,8).map(a=>`<div class="item"><strong>${esc(a.text)}</strong><div class="meta">${a.date}</div></div>`).join("")||'<p class="meta">No activity yet.</p>';
}
function renderCustomers(q=""){
 const term=(q||"").toLowerCase();
 const list=db.customers.filter(c=>(c.name+" "+c.phone+" "+c.nationalId).toLowerCase().includes(term));
 customerList.innerHTML=list.map(c=>`<div class="item"><strong>${esc(c.name)}</strong><div class="meta">${esc(c.phone)} · ${esc(c.business||"No business")} · ID: ${esc(c.nationalId||"Not supplied")}</div><button onclick="openCustomerLoan('${c.id}')">New Loan</button><button class="alt" onclick="customerInfo('${c.id}')">View</button></div>`).join("")||'<p class="meta">No customers found.</p>';
}
function openCustomerLoan(cid){
 openPage("applications");openModal(`<h2>Loan Application</h2><form onsubmit="addApplication(event)">
 <label>Customer<select id="acustomer"><option value="${cid}">${esc(db.customers.find(c=>c.id===cid).name)}</option></select></label>
 <label>Amount (JMD)<input id="aamount" type="number" min="1" required></label><label>Term (weeks)<input id="aterm" type="number" value="12" min="1" required></label>
 <label>Interest / Fee (%)<input id="arate" type="number" value="10" min="0" step=".01"></label><label>Purpose<textarea id="apurpose"></textarea></label>
 <div class="formactions"><button type="button" onclick="closeModal()">Cancel</button><button class="primary">Submit</button></div></form>`);
}
function customerInfo(cid){
 const c=db.customers.find(x=>x.id===cid), loans=db.loans.filter(l=>l.customerId===cid);
 openModal(`<h2>${esc(c.name)}</h2><p><b>Phone:</b> ${esc(c.phone)}</p><p><b>ID:</b> ${esc(c.nationalId||"—")}</p><p><b>Address:</b> ${esc(c.address||"—")}</p><p><b>Business:</b> ${esc(c.business||"—")}</p><hr><h3>Loans</h3>${loans.map(l=>`<p>${money(l.principal)} · Balance ${money(l.balance)} · ${l.status}</p>`).join("")||"<p>No loans.</p>"}`);
}
function renderApplications(){
 applicationList.innerHTML=db.applications.slice().reverse().map(a=>{
 const c=db.customers.find(x=>x.id===a.customerId);return `<div class="item"><strong>${esc(c?.name||"Unknown")} — ${money(a.amount)}</strong><div class="meta">${a.id} · ${a.term} weeks · Fee ${a.rate}% · ${a.status} · ${a.date}</div><div>${a.status==="Pending"?`<button onclick="approve('${a.id}')">Approve</button><button class="alt" onclick="reject('${a.id}')">Reject</button>`:""}${a.status==="Approved"?`<button onclick="disburse('${a.id}')">Disburse</button>`:""}</div></div>`}).join("")||'<p class="meta">No applications.</p>';
}
function renderLoans(){
 loanList.innerHTML=db.loans.map(l=>{const c=db.customers.find(x=>x.id===l.customerId);return `<div class="item"><strong>${esc(c?.name||"Unknown")}</strong><div class="meta">${l.id} · Principal ${money(l.principal)} · Balance ${money(l.balance)} · ${l.term} weeks · ${l.status}</div><button onclick="selectPayment('${l.id}')">Record Payment</button></div>`}).join("")||'<p class="meta">No active loans.</p>';
}
function selectPayment(id){openPage("payments");paymentLoan.value=id}
function renderPayments(){
 paymentLoan.innerHTML=db.loans.filter(l=>l.status==="Active").map(l=>{const c=db.customers.find(x=>x.id===l.customerId);return `<option value="${l.id}">${esc(c?.name||"Unknown")} — ${money(l.balance)}</option>`}).join("");
 paymentHistory.innerHTML=db.payments.slice(0,20).map(p=>{const l=db.loans.find(x=>x.id===p.loanId);const c=db.customers.find(x=>x.id===l?.customerId);return `<div class="item"><strong>${money(p.amount)} — ${esc(c?.name||"Unknown")}</strong><div class="meta">${p.date} · ${esc(p.method)} · ${p.id}</div></div>`}).join("")||'<p class="meta">No payments yet.</p>';
}
function renderCollections(){
 const active=db.loans.filter(l=>l.status==="Active");
 dueToday.textContent=money(active.reduce((s,l)=>s+l.balance/Math.max(l.term,1),0));overdue.textContent=money(0);
 collectionList.innerHTML=active.map(l=>{const c=db.customers.find(x=>x.id===l.customerId);return `<div class="item"><strong>${esc(c?.name||"Unknown")}</strong><div class="meta">Balance ${money(l.balance)} · Next due ${l.nextDue}</div><button onclick="selectPayment('${l.id}')">Collect</button></div>`}).join("")||'<p class="meta">No active loans.</p>';
}
function report(type){
 let html="";
 if(type==="portfolio"){const total=db.loans.reduce((s,l)=>s+l.principal,0),bal=db.loans.reduce((s,l)=>s+l.balance,0);html=`<h3>Portfolio Report</h3><p>Total disbursed: <b>${money(total)}</b></p><p>Outstanding: <b>${money(bal)}</b></p><p>Loans: <b>${db.loans.length}</b></p>`}
 if(type==="collections"){html=`<h3>Collections Report</h3><p>Total payments: <b>${money(db.payments.reduce((s,p)=>s+p.amount,0))}</b></p><p>Transactions: <b>${db.payments.length}</b></p>`}
 if(type==="arrears"){html=`<h3>Arrears Report</h3><p>Prototype arrears engine is ready for connection to repayment schedules in the production backend.</p>`}
 if(type==="disbursement"){html=`<h3>Disbursement Report</h3><p>Total applications: <b>${db.applications.length}</b></p><p>Disbursed loans: <b>${db.loans.length}</b></p>`}
 reportOutput.innerHTML=html;
}
function resetDemo(){if(confirm("Delete all local demo records?")){localStorage.removeItem(DBKEY);location.reload()}}
