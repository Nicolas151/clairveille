"use strict";
document.querySelectorAll("[data-year]").forEach(el=>{el.textContent=String(new Date().getFullYear());});
const form=document.getElementById("contact-form");
if(form){
 const field=name=>form.elements.namedItem(name);
 const message=document.getElementById("form-message");
 const button=document.getElementById("submit-btn");
 const selected=new URLSearchParams(location.search).get("expertise");
 if(selected && Array.from(field("expertise").options).some(option=>option.value===selected)){field("expertise").value=selected;}
 const setStatus=(text,state)=>{message.textContent=text;message.className="small "+state;};
 form.addEventListener("submit",async event=>{
  event.preventDefault();
  if(!form.reportValidity())return;
  if(field("website").value){setStatus("Merci. Votre demande a été enregistrée.","success");form.reset();return;}
  const expertise=field("expertise").selectedOptions[0];
  const body=field("message").value.trim();
  if(!body){setStatus("Merci de préciser votre besoin.","error");field("message").focus();return;}
  // Keep the existing n8n payload keys. Include the selected expertise in the message.
  const payload={name:field("name").value.trim(),company:field("company").value.trim(),email:field("email").value.trim(),sector:field("sector").value.trim(),message:(expertise.value?"Expertise : "+expertise.textContent+"\n\n":"")+body,consent:field("consent").checked,page:location.href,submittedAt:new Date().toISOString()};
  button.disabled=true;button.textContent="Envoi en cours…";
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),15000);
  try{
   const response=await fetch("https://n8n.capozzi.fr/webhook/672fe6fe-3391-426f-9eea-626fe8a8fc83",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),signal:controller.signal});
   if(!response.ok)throw new Error("HTTP "+response.status);
   setStatus("Merci ! Votre demande a bien été envoyée.","success");form.reset();
  }catch(error){setStatus("L’envoi n’a pas pu être confirmé. Réessayez ou écrivez à contact@clairveille.fr.","error");}
  finally{clearTimeout(timeout);button.disabled=false;button.textContent="Envoyer ma demande ↗";}
 });
}
