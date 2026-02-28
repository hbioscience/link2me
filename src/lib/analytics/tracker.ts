/**
 * Lightweight analytics tracker (<1KB when minified).
 * Generates an inline JS string for page_view + link_click tracking.
 */

export function generateTrackingScript(profileId: string): string {
  // This script is designed to be as small as possible.
  // It fires page_view on DOMContentLoaded and uses event delegation
  // on the document for [data-link-id] clicks.
  return `(function(){var p="${profileId}";var e="/api/analytics/track";function s(d){try{if(navigator.sendBeacon){navigator.sendBeacon(e,JSON.stringify(d))}else{fetch(e,{method:"POST",body:JSON.stringify(d),headers:{"Content-Type":"application/json"},keepalive:true})}}catch(x){}}function g(){return window.innerWidth<768?"mobile":window.innerWidth<1024?"tablet":"desktop"}document.addEventListener("DOMContentLoaded",function(){s({profile_id:p,event_type:"page_view",referrer:document.referrer||null,device_hint:g(),screen_width:window.innerWidth})});document.addEventListener("click",function(ev){var t=ev.target;while(t&&t!==document){if(t.getAttribute&&t.getAttribute("data-link-id")){s({profile_id:p,event_type:"link_click",link_id:t.getAttribute("data-link-id"),referrer:document.referrer||null,device_hint:g(),screen_width:window.innerWidth});return}t=t.parentElement}})})();`;
}
