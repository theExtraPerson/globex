declare module '@mapbox/point-geometry' {
  export class Point {
    constructor(x: number, y: number);
    x: number;
    y: number;
    clone(): Point;
    add(p: Point): Point;
    sub(p: Point): Point;
    mult(k: number): Point;
    div(k: number): Point;
    rotate(a: number): Point;
    matMult(m: number[]): Point;
    unit(): Point;
    perp(): Point;
    round(): Point;
    mag(): number;
    equals(p: Point): boolean;
    dist(p: Point): number;
    distSqr(p: Point): number;
    angle(): number;
    angleTo(p: Point): number;
    angleWith(b: Point): number;
    angleFromOrigin(): number;
    dx(p: Point): number;
    dy(p: Point): number;
    cross(o: Point, a: Point): number;
  }
}
