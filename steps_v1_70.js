// OBSIDA scroll. VERSION 1.3: says so when the scroll waits for a film. 1.2: the prices are a step too; below the last step the page scrolls freely, to the footer. 1.1: one more step, the order; keys typed into a field do not scroll. 1.0: from the second screen on, one turn of the wheel (swipe, key) is one step; the next one waits until the film of this step has played to its end. Nothing is locked on the first screen
{const how=document.querySelector("#how"),volc=document.querySelector(".volc"),SHARE=[0,.156,.359,.59],LAST=10; // steps 0..3: second and third screen (SHARE as in the page), 4..8: fourth, 9: the prices, 10: the order
const top=e=>e.getBoundingClientRect().top+scrollY,at=i=>Math.round(i<4?top(how)+(i&&SHARE[i]+.03)*(how.offsetHeight-1.8*innerHeight):top(volc)+((i-4)/6.55+.04)*(volc.offsetHeight-innerHeight));
const where=()=>{if(scrollY<at(0)-2)return -1;let i=0;while(i<LAST&&scrollY>=(at(i)+at(i+1))/2)i++;return i};
let free=0,k=-1,since=0,last=0,force=0,y0=0,used=false;
const busy=()=>{const t=performance.now()-since;return t<600||t<30000&&(k<4?howBusy():volcBusy())||k===3&&t<60000&&!volcReady()}; // the limits: a film that never comes must not hold the visitor
// a finished step stands for a moment before it may be left
const wait=document.querySelector(".wait");
setInterval(()=>{if(busy())free=0;else free||=performance.now();const n=k<0?0:k<4&&!howReady()?"flow10":k>2&&!volcReady()&&!(k===3&&howBusy())?"fly4":0;wait.classList.toggle("on",!!n);if(n)wait.textContent="Loading the scene "+Math.round(got[n]*100)+"%"},100);
const go=i=>{free=0;k=i;since=performance.now();scrollTo({top:i<0?Math.max(0,at(0)-innerHeight):at(i),behavior:i<=0?"smooth":"instant"})};
const below=()=>k===LAST&&scrollY>at(LAST)+4;
function move(d){ // answers whether the browser must not scroll by itself
  if(k<0)return d>0&&scrollY>at(0)-innerHeight*.75?(go(0),true):false;
  if(k===LAST&&(d>0?free&&performance.now()-free>700:scrollY>at(LAST)+4))return d<0&&scrollY<at(LAST)+innerHeight*.4?(go(LAST),true):false; // the footer: free, on the way back the order is caught again
  if(d>0?free&&performance.now()-free>700:performance.now()-since>600)go(k+d);return true}
if(!matchMedia("(prefers-reduced-motion:reduce)").matches){
  addEventListener("wheel",e=>{if(e.ctrlKey||!e.deltaY)return;const n=performance.now(),a=Math.abs(e.deltaY)*(e.deltaMode?33:1),fresh=n-last>140||a>=30&&a>=force;last=n;force=a; // the run-out of a touchpad only gets weaker: it is not a new turn
    if(k<0||fresh||below()?move(Math.sign(e.deltaY)):true)e.preventDefault()},{passive:false});
  addEventListener("keydown",e=>{const d={ArrowDown:1,PageDown:1," ":e.shiftKey?-1:1,ArrowUp:-1,PageUp:-1}[e.key];if(d&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest("input,label")&&!(e.key===" "&&e.target.closest("button,a"))&&move(d))e.preventDefault()});
  addEventListener("touchstart",e=>{y0=e.touches[0].clientY;used=false},{passive:true});
  addEventListener("touchmove",e=>{if(e.touches.length>1)return;const d=y0-e.touches[0].clientY;if(k<0)return;if(k===LAST&&(below()||d>0&&free))return;e.preventDefault();if(!used&&Math.abs(d)>36){used=true;move(Math.sign(d))}},{passive:false});
  // links, the scroll bar and the run-out of a swipe from the first screen: take the nearest step
  let rest=0;addEventListener("scroll",()=>{clearTimeout(rest);rest=setTimeout(()=>{const w=where();if(w===k)return;if(k<0&&w>=0&&w<3)go(w?0:w);else{k=w;since=performance.now()}},160)},{passive:true})}
}
