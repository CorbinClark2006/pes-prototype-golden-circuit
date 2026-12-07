export interface RenderQuality {
  mobile: boolean;
  pixelRatio: number;
  particleCount: number;
  routeSegments: number;
}

export function renderQuality(width: number, devicePixelRatio: number): RenderQuality {
  const mobile = width <= 680;
  return {
    mobile,
    pixelRatio: Math.min(devicePixelRatio, mobile ? 1.25 : 1.75),
    particleCount: mobile ? 10 : 22,
    routeSegments: mobile ? 1000 : 2000,
  };
}
