/**
 * Runs while the page is still being read, before anything is painted: turns
 * the intro on each time the home page is opened or refreshed, tells the dragon where its
 * small place in the header is, and clears everything when it lands. Any touch,
 * key or scroll skips it. A link to a section (/#ads) goes straight there;
 * refreshing one starts again from the top.
 */
export const introScript = `(function(){
var r=document.documentElement,n=performance.getEntriesByType("navigation")[0],h=history;
if(location.pathname!=="/"||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
if(location.hash){if(!n||n.type!=="reload")return;h.replaceState(h.state,"",location.pathname+location.search)}
h.scrollRestoration="manual";
r.setAttribute("data-intro","");
var ev=["pointerdown","keydown","wheel","touchmove"];
function end(){h.scrollRestoration="auto";r.removeAttribute("data-intro");ev.forEach(function(e){removeEventListener(e,end)})}
ev.forEach(function(e){addEventListener(e,end,{passive:true})});
function aim(){
var d=document.querySelector(".intro-dragon"),m=document.querySelector("[data-dragon-mark]");
if(!d||!m)return;
var b=m.getBoundingClientRect(),w=d.offsetWidth,h=d.offsetHeight;
d.style.setProperty("--dx",b.left+b.width/2-innerWidth/2+"px");
d.style.setProperty("--dy",b.top+b.height/2-(d.offsetTop+h/2)+"px");
d.style.setProperty("--k",b.width/w);
}
document.addEventListener("DOMContentLoaded",function(){
aim();
var d=document.querySelector(".intro-dragon");
if(d)d.addEventListener("animationend",function(e){if(e.target===d)end()});
});
setTimeout(aim,1500);
setTimeout(end,4000);
})()`;
