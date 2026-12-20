// WebXR is a progressive enhancement: offered only when the browser reports real support.
import { createXRStore } from "@react-three/xr";
import { useEffect, useState } from "react";

export const xrStore = createXRStore({ emulate: false, offerSession: false });

export type XRSupport = { checked: boolean; vr: boolean; ar: boolean };

export function useXRSupport(): XRSupport {
  const [s, setS] = useState<XRSupport>({ checked: false, vr: false, ar: false });
  useEffect(() => {
    let alive = true;
    const xr = navigator.xr;
    if (!xr) {
      setS({ checked: true, vr: false, ar: false });
      return;
    }
    const ask = (mode: XRSessionMode) => xr.isSessionSupported(mode).catch(() => false);
    void Promise.all([ask("immersive-vr"), ask("immersive-ar")]).then(([vr, ar]) => {
      if (alive) setS({ checked: true, vr, ar });
    });
    return () => {
      alive = false;
    };
  }, []);
  return s;
}
