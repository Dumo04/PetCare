import React from "react";
import { render, fireEvent, screen, cleanup } from "@testing-library/react";
import { it, expect, vi } from "vitest";
import App from "../src/App";
import { initialData, key } from "../src/model";
it("La prueba guiada registra una solicitud sin modificar los datos del sitio", () => {
  const data = initialData(),
    observe = vi.fn();
  localStorage.setItem(key, "original");
  try {
    render(
      <App
        exercise={{ data, profile: data.profiles[0], view: "catalog", observe }}
      />,
    );
    const click = (name) =>
      fireEvent.click(screen.getByRole("button", { name }));
    click("Ver ficha de Ana Rivera");
    click("Solicitar cita para Paseo acompañado");
    fireEvent.change(screen.getByLabelText("Nombre de tu mascota"), {
      target: { value: "Luna" },
    });
    click("09:30");
    click("Enviar solicitud");
    expect(observe.mock.lastCall[0]).toBe("requests");
    expect(observe.mock.lastCall[1].requests[0].pet).toBe("Luna");
    expect(localStorage.getItem(key)).toBe("original");
  } finally {
    cleanup();
    localStorage.removeItem(key);
  }
});
