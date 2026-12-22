const styleData={
 tailored:{label:"TAILORED CURTAINS / FABRIC FINISH",image:"./tailored.jpg",alt:"Tailored curtains by Paschal Curtains",treatment:"Curtains"},
 blackout:{label:"BLACKOUT CURTAINS / PRIVACY & SHADE",image:"./blackout.jpg",alt:"Blackout curtains by Paschal Curtains",treatment:"Curtains"},
 zebra:{label:"DAY & NIGHT / ZEBRA BLINDS",image:"./zebra.jpg",alt:"Zebra blinds by Paschal Curtains",treatment:"Zebra Blinds"},
 wooden:{label:"EXECUTIVE WOOD / WARM BLINDS",image:"./wooden.jpg",alt:"Wooden blinds by Paschal Curtains",treatment:"Wooden Blinds"}
};
const studioImage=document.querySelector("#studio-image");
const treatmentField=document.querySelector("#treatment");
const quoteLink=document.querySelector("#style-quote");
function selectStyle(key){
 const item=styleData[key];if(!item||!studioImage)return;
 studioImage.src=item.image;studioImage.alt=item.alt;
 document.querySelector("#style-caption").textContent=item.label;
 document.querySelector("#photo-index").textContent=(Object.keys(styleData).indexOf(key)+1).toString().padStart(2,"0")+" / 04";
 treatmentField.value=item.treatment;
 quoteLink.dataset.treatment=item.treatment;
 document.querySelectorAll("[data-style]").forEach(button=>{
  const selected=button.dataset.style===key;
  button.classList.toggle("active",selected);button.setAttribute("aria-pressed",String(selected));
 });
}
document.querySelectorAll("[data-style]").forEach(button=>button.addEventListener("click",()=>selectStyle(button.dataset.style)));
selectStyle("tailored");

const menu=document.querySelector(".menu"),nav=document.querySelector(".nav-left");
menu?.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open))});
nav?.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>nav.classList.remove("open")));

const spaces=[
 {label:"01 / HOMES",copy:"Soft layers and warm textures for a welcoming home.",treatment:"Curtains",image:"./tailored.jpg",alt:"Tailored curtains for a home"},
 {label:"02 / CORPORATE OFFICES",copy:"Clean lines and controlled daylight for a composed working environment.",treatment:"Wooden Blinds",image:"./wooden.jpg",alt:"Wooden blinds for an office"},
 {label:"03 / BOUTIQUE HOTELS",copy:"A restful, layered finish for guest rooms and hospitality spaces.",treatment:"Curtains",image:"./blackout.jpg",alt:"Curtains for a hotel room"}
];
let spaceIndex=0;
document.querySelector("#next-space")?.addEventListener("click",()=>{
 spaceIndex=(spaceIndex+1)%spaces.length;const item=spaces[spaceIndex];
 document.querySelector("#space-label").textContent=item.label;
 document.querySelector("#space-copy").textContent=item.copy;
 const photo=document.querySelector("#space-photo");photo.src=item.image;photo.alt=item.alt;
 document.querySelector("#space-link").dataset.treatment=item.treatment;
 document.querySelectorAll(".space-pagination span").forEach((dot,i)=>dot.classList.toggle("active",i===spaceIndex));
});
document.querySelectorAll("[data-treatment]").forEach(link=>link.addEventListener("click",()=>{
 const value=link.dataset.treatment;if(value)treatmentField.value=value;
}));

// Subtle pointer and scroll-linked perspective; no canvas or generated product art.
const tiltFrames=[...document.querySelectorAll("[data-tilt]")];
const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if(!reducedMotion){
 tiltFrames.forEach(frame=>{
  frame.addEventListener("pointermove",event=>{
   const r=frame.getBoundingClientRect(),x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5;
   frame.style.setProperty("--mouse-x",(x*4).toFixed(2)+"deg");
   frame.style.setProperty("--mouse-y",(-y*4).toFixed(2)+"deg");
  });
  frame.addEventListener("pointerleave",()=>{frame.style.setProperty("--mouse-x","0deg");frame.style.setProperty("--mouse-y","0deg")});
 });
 let ticking=false;
 const updateScrollTilt=()=>{
  if(ticking)return;ticking=true;
  requestAnimationFrame(()=>{
   tiltFrames.forEach(frame=>{
    const r=frame.getBoundingClientRect(),mid=r.top+r.height/2,delta=(mid-innerHeight/2)/innerHeight;
    frame.style.setProperty("--scroll-tilt",(Math.max(-1,Math.min(1,delta))*1.2).toFixed(2)+"deg");
   });ticking=false;
  });
 };
 addEventListener("scroll",updateScrollTilt,{passive:true});updateScrollTilt();
}

document.querySelectorAll("[data-clear]").forEach(button=>button.addEventListener("click",()=>{
 const input=document.getElementById(button.dataset.clear);input.value="";input.focus();
 const error=input.closest(".line-input")?.nextElementSibling;if(error?.classList.contains("error"))error.textContent="";
 input.classList.remove("invalid");
}));
const form=document.querySelector("#quoteForm");
form?.addEventListener("submit",event=>{
 event.preventDefault();let valid=true;
 form.querySelectorAll("[required]").forEach(input=>{
  const error=input.closest(".line-input")?.nextElementSibling;
  const invalid=!input.value.trim();input.classList.toggle("invalid",invalid);
  if(error?.classList.contains("error"))error.textContent=invalid?"Please complete this field.":"";
  if(invalid)valid=false;
 });
 if(!valid){form.querySelector(".invalid")?.focus();return}
 const data=new FormData(form);
 const message=[
  "Hello Paschal Curtains, I would like to book a measurement.",
  `Name: ${data.get("name")}`,
  `Phone / WhatsApp: ${data.get("phone")}`,
  `Space type: ${data.get("space")}`,
  `Treatment style: ${data.get("treatment")}`,
  `Window measurements / notes: ${data.get("notes")?.trim()||"Not provided"}`
 ].join("\n");
 document.querySelector("#success").classList.add("show");
 window.open("https://wa.me/2349165160865?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
});
document.querySelector("#year").textContent=new Date().getFullYear();
