import { expect, it } from "vitest";
import { screen } from "@testing-library/react";

it("monta el acceso de PetCare en la página inicial", async () => {
  document.body.innerHTML = '<div id="root"></div>';
  await import("../src/main");
  expect(
    await screen.findByRole("heading", { name: "Bienvenido a PetCare" }),
  ).toBeTruthy();
});
