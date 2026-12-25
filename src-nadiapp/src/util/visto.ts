import { useEffect, useRef, useState } from "react";
/** true cuando el elemento ya se asomó a la pantalla */
export function useVisto<T extends Element>(margen = "-12%") {
  const ref = useRef<T>(null), [v, setV] = useState(false);
  useEffect(() => {
    const e = ref.current; if (!e || v) return;
    const o = new IntersectionObserver(x => { if (x.some(y => y.isIntersecting)) { setV(true); o.disconnect(); } }, { rootMargin: `0px 0px ${margen} 0px` });
    o.observe(e); return () => o.disconnect();
  }, [v, margen]);
  return [ref, v] as const;
}
