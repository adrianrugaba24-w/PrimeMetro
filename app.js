/* Set this to your Formspree endpoint (https://formspree.io/f/xxxxxxxx) */
const FORM_ENDPOINT="https://formspree.io/f/YOUR_FORM_ID";
const $=(s,r=document)=>r.querySelector(s);
const fmt=n=>"UGX "+n.toLocaleString("en-UG");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function chrome(){
  const p=location.pathname.split("/").pop()||"index.html";
  const nav=[["index.html","Home"],["properties.html","Properties"],["contact.html","Contact"]]
    .map(([h,t])=>`<a href="${h}"${h===p?' aria-current="page"':''}>${t}</a>`).join("");
  $("header.site").innerHTML=`<div class="wrap"><a class="logo" href="index.html">PrimeMetro<span>.</span></a><nav aria-label="Main">${nav}</nav></div>`;
  $("footer.site").innerHTML=`<div class="wrap"><strong>PrimeMetro Properties</strong><br>Residential and commercial rentals in Kampala, Wakiso and Mukono.<br><a href="contact.html">Send an inquiry</a></div>`;
}
function card(l,i){
  const hue=[170,200,35,150,260,10][i%6];
  const meta=l.type==="commercial"?`${l.size} m² · ${l.baths} washroom${l.baths>1?"s":""}`:`${l.beds} bed · ${l.baths} bath · ${l.size} m²`;
  return `<article class="card"><div class="ph" style="background:linear-gradient(135deg,hsl(${hue} 45% 28%),hsl(${hue+30} 40% 45%))" role="img" aria-label="Photo placeholder for ${esc(l.title)}"><b>${l.type==="commercial"?"Commercial":"Residential"}</b></div>
  <div class="body"><h3>${esc(l.title)}</h3><p class="loc">${esc(l.area)}</p><div class="price">${fmt(l.price)} <small>/ month</small></div><p class="meta">${meta}</p>
  <ul class="tags">${l.tags.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>
  <a class="btn" href="contact.html?ref=${l.id}">Inquire about this property</a></div></article>`;
}
function featured(){
  const el=$("#featured");if(el)el.innerHTML=LISTINGS.slice(0,3).map(card).join("");
}
function properties(){
  const g=$("#list");if(!g)return;
  const q=new URLSearchParams(location.search);
  const f={type:$("#f-type"),beds:$("#f-beds"),max:$("#f-max")};
  if(q.get("type"))f.type.value=q.get("type");if(q.get("max"))f.max.value=q.get("max");
  const run=()=>{
    const r=LISTINGS.filter(l=>(!f.type.value||l.type===f.type.value)&&l.beds>=+f.beds.value&&(!f.max.value||l.price<=+f.max.value));
    g.innerHTML=r.length?r.map(card).join(""):`<div class="empty" style="grid-column:1/-1">No properties match these filters. Widen the budget or choose "Any" to see more.</div>`;
    $("#count").textContent=`${r.length} of ${LISTINGS.length} properties shown`;
  };
  Object.values(f).forEach(e=>e.addEventListener("change",run));run();
}
function contact(){
  const form=$("#inquiry");if(!form)return;
  const sel=$("#property");
  sel.innerHTML=`<option value="General inquiry">General inquiry (no specific property)</option>`+LISTINGS.map(l=>`<option value="${l.id}">${l.id}: ${esc(l.title)}, ${esc(l.area)}</option>`).join("");
  const ref=new URLSearchParams(location.search).get("ref");if(ref)sel.value=ref;
  const st=$("#status");
  form.addEventListener("submit",async e=>{
    e.preventDefault();st.className="status";st.textContent="";
    if(form._gotcha.value)return;
    const btn=$("button",form);btn.disabled=true;btn.textContent="Sending...";
    try{
      const r=await fetch(FORM_ENDPOINT,{method:"POST",body:new FormData(form),headers:{Accept:"application/json"}});
      if(!r.ok)throw new Error(r.status);
      form.reset();st.className="status ok";st.textContent="Thank you. Your inquiry was sent and an agent will contact you soon.";
    }catch(err){
      st.className="status err";st.textContent="Your inquiry was not sent. Check your connection and try again, or call the agency directly.";
    }
    btn.disabled=false;btn.textContent="Send inquiry";
  });
}
document.addEventListener("DOMContentLoaded",()=>{chrome();featured();properties();contact();});
