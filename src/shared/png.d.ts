// Metro 는 그림 import 를 에셋 번호로 바꾼다 (Image source 로 그대로 쓴다)
declare module "*.png" {
  const source: number;
  export default source;
}
