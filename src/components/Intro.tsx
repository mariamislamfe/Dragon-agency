import { dragon } from "@/lib/dragon";
import "./intro.css";

/** The dragon wakes, opens its wings, and one beat of them clears the dark. */
export default function Intro() {
  return (
    <>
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
            <path className="intro-body" fillRule="evenodd" d={dragon.body} />
          </svg>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="intro-word" src="/brand/dragon-name-2.svg" alt="" width={1259} height={340} />
      </div>
    </>
  );
}
