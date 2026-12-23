// iOS 헤더 바 버튼 아이콘을 Lucide 에서 PNG 로 굽는다. 바 버튼은 React 뷰를 못 받고 그림만 받는다 (docs/ai/plan/120.md)
// 쓰는 법: node scripts/build-header-icons.mjs  (macOS 의 swift 가 SVG 를 그린다)
// 아이콘을 더하면 NAMES 와 src/shared/ui/header/headerItems.ts 의 HEADER_ICONS 에 같이 넣는다
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const NAMES = ["search", "menu", "panel-right", "x", "chevron-left"];
// Glass 항목의 Icon 기본값과 같다: 24pt, ICON_STROKE.regular (src/shared/ui/icon/Icon.tsx)
const SIZE = 24;
const STROKE = 1.5;
const SCALES = [1, 2, 3];
const OUT = "src/shared/ui/header/icons";

// 바 버튼이 칠할 모양만 남긴다. template 이미지라 색은 알파만 쓰인다
const SWIFT = `
import AppKit
let a = Array(CommandLine.arguments.dropFirst())
for i in stride(from: 0, to: a.count, by: 3) {
  let px = Int(a[i + 2])!
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: px, pixelsHigh: px, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
  NSImage(contentsOfFile: a[i])!.draw(in: NSRect(x: 0, y: 0, width: px, height: px))
  NSGraphicsContext.restoreGraphicsState()
  try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: a[i + 1]))
}
`;

// lucide-react-native 의 아이콘 모듈은 react-native-svg 를 불러 Node 에서 import 할 수 없다. 모양 표만 읽는다
function iconNode(name) {
  const src = readFileSync(`node_modules/lucide-react-native/dist/esm/icons/${name}.mjs`, "utf8");
  const literal = src.match(/const __iconData = (\{[\s\S]*?\n\});/)?.[1];
  if (!literal) throw new Error(`${name}: lucide 아이콘 모양 표를 못 찾았다`);
  return Function(`return (${literal})`)().node;
}

function toSvg(node) {
  const children = node
    .map(([tag, { key: _key, ...attrs }]) => {
      const list = Object.entries(attrs).map(([k, v]) => `${k}="${v}"`);
      return `<${tag} ${list.join(" ")}/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round">${children}</svg>`;
}

mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "header-icons-"));
const args = NAMES.flatMap((name) => {
  const svg = join(tmp, `${name}.svg`);
  writeFileSync(svg, toSvg(iconNode(name)));
  return SCALES.flatMap((s) => [
    svg,
    join(OUT, s === 1 ? `${name}.png` : `${name}@${s}x.png`),
    String(SIZE * s),
  ]);
});
execFileSync("swift", ["-", ...args], { input: SWIFT, stdio: ["pipe", "inherit", "inherit"] });
console.log(`${args.length / 3} 장을 ${OUT} 에 썼다`);
