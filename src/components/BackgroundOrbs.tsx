import { lazy, Suspense, useEffect, useState } from "react";

const Portfolio3DScene = lazy(() => import("@/components/Portfolio3DScene"));

const BackgroundOrbs = () => {
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSceneReady(true), 300);
    return () => window.clearTimeout(timer);
  }, []);

  if (!sceneReady) return null;

  return (
    <Suspense fallback={null}>
      <Portfolio3DScene />
    </Suspense>
  );
};

export default BackgroundOrbs;
