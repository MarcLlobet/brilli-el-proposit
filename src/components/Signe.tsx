import { HANZI } from "@/lib/hanzi";

/** Caràcter xinès d’un animal o d’un element. */
export const Signe = ({ de, className }: { de: keyof typeof HANZI; className?: string }) => (
  <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
    <path fill="currentColor" d={HANZI[de]} />
  </svg>
);
