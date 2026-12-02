(function(root,factory){
    'use strict';
    const api=factory();
    if(typeof module==='object'&&module.exports)module.exports=api;
    else root.NOVPetsEnquiries=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
    'use strict';
    const productNames={seat:'Dog Car Seat Covers',boot:'Dog Boot Liners',grooming:'Pet Grooming Brushes',feeding:'Pet Bowls & Water Dispensers',sourcing:'Other Products / Sourcing',travel:'Dog Travel',walking:'Collars, Harnesses & Leads',toys:'Toys & Enrichment'};
    // Browsers may autofill an off-screen spam trap despite autocomplete="off".
       // Ignore only browser-marked autofill; keep rejecting other populated traps.
       function readHoneypot(input){
                if(!input)return '';
                for(const selector of [':autofill',':-webkit-autofill']){
                             try{if(input.matches(selector))return '';}catch(_){}
                }
                return input.value;
       }
    function prepare(values){
           const clean=value=>String(value||'').trim();
           const products=(values.products||[]).map(key=>productNames[key]).filter(Boolean);
           const email=clean(values.email);
           const payload={
                      name:clean(values.name)||'Not provided',email,
                      'Phone / WhatsApp':clean(values.phone)||'Not provided',
                      Products:products.join(', ')||'To discuss',
                      'Destination country':clean(values.country)||'To discuss',
                      'Estimated quantity':clean(values.quantity)||'To discuss',
                      'Budget (USD)':clean(values.budget)||'Not provided',
                      'Custom branding':clean(values.branding)||'Not sure',
                      'Range selection':clean(values.context)||'Not selected',
                      message:clean(values.message)||'Please share product and quotation options.',
                      'Page':clean(values.page),'Request ID':clean(values.requestId),
                      _replyto:email,_subject:'NOV PETS — New quote enquiry',_template:'table',_honey:clean(values.honey)
           };
           return {payload};
    }
    async function send(endpoint,payload,options={}){
           // Only a provider-issued opaque form ID belongs in the public site.
     if(!/^https:\/\/formsubmit\.co\/ajax\/[a-zA-Z0-9_-]{16,128}$/.test(endpoint||''))return {kind:'unavailable'};
           if(payload._honey)return {kind:'error'};
           const controller=new AbortController();
           const timer=setTimeout(()=>controller.abort(),options.timeoutMs||25000);
           try{
                      const response=await (options.fetchImpl||fetch)(endpoint,{
                                      // Form encoding avoids a separate CORS preflight round trip.
                                                                                    method:'POST',headers:{'Accept':'application/json'},
                                      body:new URLSearchParams(payload),signal:controller.signal,credentials:'omit',referrerPolicy:'strict-origin-when-cross-origin'
                      });
                      if(!response.ok)return {kind:'error'};
                      const result=await response.json();
                      if(result.success===true||result.success==='true')return {kind:'sent'};
                      if(/activat/i.test(String(result.message||'')))return {kind:'activation'};
                      return {kind:'error'};
           }catch(error){return {kind:error.name==='AbortError'?'timeout':'error'};}
           finally{clearTimeout(timer);}
    }
    return {prepare,send,readHoneypot};
});
