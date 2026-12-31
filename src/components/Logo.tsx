import Svg, { Circle } from "react-native-svg";

const DOTS: { cx: number; cy: number; r: number; fill: string }[] = [
  { cx: 36, cy: 30, r: 17, fill: "#2A61F2" },
  { cx: 60, cy: 19, r: 15, fill: "#265FE2" },
  { cx: 95, cy: 26, r: 18, fill: "#7140CF" },
  { cx: 130, cy: 26, r: 14, fill: "#A248AC" },
  { cx: 23, cy: 67, r: 15, fill: "#306CE8" },
  { cx: 60, cy: 57, r: 16, fill: "#295CD9" },
  { cx: 99, cy: 54, r: 11, fill: "#773DB8" },
  { cx: 142, cy: 56, r: 15, fill: "#DB5049" },
  { cx: 170, cy: 56, r: 16, fill: "#ED654B" },
  { cx: 23, cy: 96, r: 19, fill: "#3B7AE4" },
  { cx: 60, cy: 98, r: 18, fill: "#5D3EC8" },
  { cx: 102, cy: 107, r: 11, fill: "#DD5442" },
  { cx: 138, cy: 106, r: 16, fill: "#E36F4A" },
  { cx: 183, cy: 92, r: 15, fill: "#EC7A55" },
  { cx: 23, cy: 140, r: 15, fill: "#5456D1" },
  { cx: 60, cy: 140, r: 14, fill: "#E4723C" },
  { cx: 98, cy: 151, r: 16, fill: "#E75D39" },
  { cx: 130, cy: 144, r: 15, fill: "#DD7649" },
  { cx: 35, cy: 188, r: 16, fill: "#FA9835" },
  { cx: 66, cy: 174, r: 15, fill: "#ED8B32" },
  { cx: 32, cy: 226, r: 18, fill: "#EF9131" },
  { cx: 60, cy: 216, r: 19, fill: "#E88832" },
];

export function Logo({ size = 36 }: { size?: number }) {
  const height = size * (248 / 202);
  return (
    <Svg width={size} height={height} viewBox="0 0 202 248" accessibilityLabel="poppattern logo">
      {DOTS.map((dot, index) => (
        <Circle key={index} cx={dot.cx} cy={dot.cy} r={dot.r} fill={dot.fill} />
      ))}
    </Svg>
  );
}
