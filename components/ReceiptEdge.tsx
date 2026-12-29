type ReceiptEdgeProps = {
  position: "top" | "bottom";
};

const WIDTH = 560;
const STEP = 10;

function buildZigzag(position: "top" | "bottom") {
  const points: string[] = [];

  for (let x = 0; x <= WIDTH; x += STEP) {
    const peak = Math.round(x / STEP) % 2 === 1;
    const y = position === "top" ? (peak ? 0 : 8) : peak ? 8 : 0;
    points.push(`${x === 0 ? "M" : "L"}${x} ${y}`);
  }

  return points.join(" ");
}

const topPath = buildZigzag("top");
const bottomPath = buildZigzag("bottom");

export function ReceiptEdge({ position }: ReceiptEdgeProps) {
  const line = position === "top" ? topPath : bottomPath;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} 8`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="block h-2 w-full"
    >
      <path d={`${line} Z`} fill="#FFFDF6" />
      <path
        d={line}
        fill="none"
        stroke="#E7DFCF"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
