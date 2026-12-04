import { View } from 'react-native';
import Svg, { Circle, G, Line, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { colors, fonts } from '@/constants/theme';
import { TRACKING } from '@/data/wateenData';
import { pointAlong, toPoints } from '@/utils/route';

const W = 640;
const H = 420;
const STREETS_X = [60, 150, 230, 330, 420, 500, 560];
const STREETS_Y = [40, 90, 140, 200, 250, 310, 365];
const BLOCKS: [number, number, number, number][] = [
  [75, 265, 60, 85], [165, 160, 50, 75], [245, 210, 70, 30], [345, 155, 60, 85],
  [435, 100, 50, 30], [515, 160, 110, 70], [75, 105, 60, 120], [250, 50, 155, 75],
  [345, 265, 140, 85], [515, 260, 110, 90],
];

/** خريطة مبسّطة (SVG) لمسار الممارس من مركز وتين إلى منزل المريض */
export function RouteMap({ progress, arrived }: { progress: number; arrived: boolean }) {
  const pts = TRACKING.ROUTE;
  const { at, traveled } = pointAlong(pts, progress);
  const home = pts[pts.length - 1];
  const start = pts[0];

  return (
    <View
      className="overflow-hidden rounded-3xl bg-[#EEF2F7]"
      style={{ aspectRatio: W / H }}
      accessible
      accessibilityRole="image"
      accessibilityLabel={arrived ? 'الممارس وصل إلى موقعك' : `خريطة مسار الممارس، قُطع ${Math.round(progress * 100)} بالمئة من الطريق`}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
        <Rect x={0} y={0} width={W} height={H} fill="#EEF2F7" />
        {/* حديقة */}
        <Rect x={430} y={330} width={80} height={60} rx={14} fill="#D1FAE5" />
        {BLOCKS.map(([x, y, w, h], i) => (
          <Rect key={i} x={x} y={y} width={w} height={h} rx={10} fill="#E2E8F0" />
        ))}
        {STREETS_X.map((x) => (
          <Line key={`x${x}`} x1={x} y1={0} x2={x} y2={H} stroke="#FFFFFF" strokeWidth={12} />
        ))}
        {STREETS_Y.map((y) => (
          <Line key={`y${y}`} x1={0} y1={y} x2={W} y2={y} stroke="#FFFFFF" strokeWidth={12} />
        ))}
        {/* المسار الكامل والجزء المقطوع */}
        <Polyline points={toPoints(pts)} fill="none" stroke={colors.brand[200]} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 14" />
        <Polyline points={toPoints(traveled)} fill="none" stroke={colors.mint[500]} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />

        {/* مركز وتين */}
        <G>
          <Circle cx={start[0]} cy={start[1]} r={13} fill={colors.navy[900]} />
          <Circle cx={start[0]} cy={start[1]} r={4} fill={colors.white} />
          <SvgText x={start[0] + 4} y={start[1] + 40} fontSize={17} fill={colors.navy[800]} fontFamily={fonts.semibold} textAnchor="middle">
            مركز وتين
          </SvgText>
        </G>

        {/* المنزل */}
        <G>
          <Circle cx={home[0]} cy={home[1]} r={arrived ? 30 : 24} fill={colors.mint[500]} opacity={0.18} />
          <Circle cx={home[0]} cy={home[1]} r={15} fill={colors.mint[600]} />
          <Rect x={home[0] - 6} y={home[1] - 3} width={12} height={9} fill={colors.white} />
          <Polyline points={toPoints([[home[0] - 8, home[1] - 2], [home[0], home[1] - 9], [home[0] + 8, home[1] - 2]])} fill={colors.white} />
          <SvgText x={home[0]} y={home[1] + 40} fontSize={17} fill={colors.navy[800]} fontFamily={fonts.semibold} textAnchor="middle">
            منزلك
          </SvgText>
        </G>

        {/* الممارس */}
        {!arrived && (
          <G>
            <Circle cx={at[0]} cy={at[1]} r={22} fill={colors.brand[500]} opacity={0.2} />
            <Circle cx={at[0]} cy={at[1]} r={13} fill={colors.brand[600]} stroke={colors.white} strokeWidth={4} />
          </G>
        )}
      </Svg>
    </View>
  );
}
