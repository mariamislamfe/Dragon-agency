import { dragon } from "@/lib/dragon";
import "./intro.css";

/**
 * Runs while the page is still being read, before anything is painted: turns
 * the intro on for the first visit of the session, tells the dragon where its
 * small place in the hero is, and clears everything when it lands. Any touch,
 * key or scroll skips it.
 */
const script = `(function(){
var r=document.documentElement,k="dragon-intro";
try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,"1")}catch(e){return}
if(location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
r.setAttribute("data-intro","");
var ev=["pointerdown","keydown","wheel","touchmove"];
function end(){r.removeAttribute("data-intro");ev.forEach(function(e){removeEventListener(e,end)})}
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

/** The dragon wakes, opens its wings, and one beat of them clears the dark. */
export default function Intro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <div className="intro" aria-hidden="true">
        <div className="intro-dark" />
        <div className="intro-dragon">
          <svg viewBox={dragon.viewBox} fill="#fff">
            <g className="intro-wing intro-left">
              {dragon.left.map((d, i) => (
                <path key={i} d={d} style={{ animationDelay: `${0.3 + i * 0.07}s` }} />
              ))}
            </g>
            <g className="intro-wing intro-right">
              {dragon.right.map((d, i) => (
                <path key={i} d={d} style={{ animationDelay: `${0.37 + i * 0.07}s` }} />
              ))}
            </g>
            <path className="intro-body" d={dragon.body} />
          </svg>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="intro-word" src="/brand/dragon-wordmark.svg" alt="" width={1259} height={174} />
      </div>
    </>
  );
}
