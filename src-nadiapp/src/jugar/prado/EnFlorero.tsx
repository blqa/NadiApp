import { useMemo } from "react";
import { svgRamo, type F } from "./florero";
import "./florero.css";

/** El ramo en su florero, nada más para verlo */
export const Florero = ({ v, f, abre }: { v: number; f: F[]; abre?: boolean }) => <svg className={`florero ${abre ? "abre" : ""}`} viewBox="30 0 340 512" role="img" aria-label={`Un florero con ${f.length} flores`} dangerouslySetInnerHTML={{ __html: useMemo(() => svgRamo(f, v), [f, v]) }} />;
