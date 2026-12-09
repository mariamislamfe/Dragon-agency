import type { ReactNode } from "react";
import DragonCanvas from "./DragonCanvas";
import s from "./DragonStage.module.css";

/**
 * The big dragon sits on a sticky layer that spans the hero and the work
 * panels: it stays with you as you scroll, and the brands slide over it.
 */
export default function DragonStage({ children }: { children: ReactNode }) {
  return (
    <div className={s.run}>
      <div className={s.layer}>
        <DragonCanvas className={s.dragon} />
      </div>
      {children}
    </div>
  );
}
