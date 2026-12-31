import { act, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Revelacio } from "../src/components/Revelacio.tsx";
import { LAMINA_INICIAL } from "../src/lib/lamina.ts";

test("l’animació pinta els brillis que queden i avisa quan acaba", () => {
  vi.useFakeTimers();
  const drawImage = vi.fn();
  const pinzell: Record<string, unknown> = { drawImage };
  for (const accio of ["clearRect", "save", "restore", "translate", "rotate", "scale"])
    pinzell[accio] = vi.fn();
  for (const accio of ["beginPath", "lineTo", "arc", "fill"]) pinzell[accio] = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(pinzell as unknown as null);
  const alFinal = vi.fn();
  const { unmount } = render(
    <Revelacio color="blau" lamines={[LAMINA_INICIAL]} alFinal={alFinal} />,
  );
  expect(screen.getByRole("status").textContent).toContain("Buscant el teu brilli");
  act(() => void vi.advanceTimersByTime(500));
  expect(drawImage.mock.calls.length).toBeGreaterThan(20);
  expect(alFinal).not.toHaveBeenCalled();
  act(() => void vi.advanceTimersByTime(2500));
  expect(alFinal).toHaveBeenCalledOnce();
  unmount();
});
