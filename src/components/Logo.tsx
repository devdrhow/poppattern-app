import Svg, { Circle } from "react-native-svg";

import { LOGO_DOTS, LOGO_VIEWBOX } from "@/constants/logoDots";

export function Logo({ size = 36 }: { size?: number }) {
  const height = size * (LOGO_VIEWBOX.height / LOGO_VIEWBOX.width);
  return (
    <Svg width={size} height={height} viewBox={`0 0 ${LOGO_VIEWBOX.width} ${LOGO_VIEWBOX.height}`} accessibilityLabel="poppattern logo">
      {LOGO_DOTS.map((dot, index) => (
        <Circle key={index} cx={dot.cx} cy={dot.cy} r={dot.r} fill={dot.fill} />
      ))}
    </Svg>
  );
}
