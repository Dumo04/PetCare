import React from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  act,
} from "@testing-library/react";
import App from "../src/App";
import { key, readData, initialData, nextDay } from "../src/model";

const button = (name) => screen.getByRole("button", { name });
const click = (name) => fireEvent.click(button(name));
const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const see = (text) =>
  expect(screen.getAllByText(text).length).toBeGreaterThan(0);
const login = () => click("Ingresar como propietario");
function manage(name = "ana") {
  click("Proveedor");
  type("Perfil de demostración", name);
  click("Ingresar como proveedor");
}
function start() {
  login();
  click("Perros");
  click("Ver ficha de Ana Rivera");
  click("Solicitar cita para Paseo acompañado");
}
function send() {
  start();
  type("Nombre de tu mascota", "Luna");
  click("08:00");
  click("Enviar solicitud");
}
beforeEach(() => {
  localStorage.clear();
  render(<App />);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("P01 permite cambiar de rol y crear un perfil local", () => {
  click("Proveedor");
  click("Propietario");
  click("Crear un perfil local");
  click("Volver al ingreso");
  click("Crear un perfil local");
  type("Nombre del perfil", "Ana Rivera");
  click("Crear perfil e ingresar");
  see(/Ya hay/);
  type("Nombre del perfil", "Pablo");
  click("Crear perfil e ingresar");
  see("Pablo");
  click("Mis solicitudes");
  click("Buscar servicios");
  see("Proveedores de cuidado");
});
it("P03 y P04 permiten limpiar una búsqueda vacía y volver de una ficha sin oferta", () => {
  login();
  click("Gatos");
  see("Sin servicios para gatos");
  click("Limpiar filtro");
  click("Ver ficha de Elena Castro");
  see("Sin servicios publicados.");
  click("Volver a proveedores");
});
it("P05 conserva la mascota al corregir el día y elegir hora", () => {
  start();
  click("Ana Rivera");
  click("Solicitar cita para Paseo acompañado");
  type("Nombre de tu mascota", "Roko");
  type("Fecha de la cita", "2099-01-03");
  see(/Sin turnos/);
  expect(button("Enviar solicitud").disabled).toBe(true);
  type("Fecha de la cita", nextDay());
  click("Enviar solicitud");
  see(/Elige un horario/);
  click("08:00");
  click("Enviar solicitud");
  see(/Roko/);
});
it("P02 publica una oferta que se puede reservar en P03–P05", () => {
  manage("elena");
  click("Publicar mi servicio");
  see("Precio por definir");
  type("Nombre del servicio", "Visita felina");
  see("Visita felina");
  type("Descripción", "Atención para gatos");
  type("Precio por turno (COP)", "21000");
  type("Especie", "Gatos");
  type("Hasta", "08:15");
  click("Publicar servicio");
  see(/al menos 45/);
  type("Hasta", "12:00");
  click("Publicar servicio");
  see(/se publicó/);
  click("Salir");
  login();
  click("Gatos");
  click("Ver ficha de Elena Castro");
  see("Visita felina");
  click("Solicitar cita para Visita felina");
  type("Nombre de tu mascota", "Nube");
  click("08:45");
  click("Enviar solicitud");
  see("Pendiente");
  expect(readData().requests[0].provider).toBe("elena");
});
it("P05–P08 aísla agendas y conserva una confirmación tras remontar la aplicación", () => {
  send();
  see("Pendiente");
  click("Salir");
  manage("diego");
  see("Tu agenda está libre");
  click("Salir");
  manage();
  click("Responder solicitud");
  click("Confirmar solicitud");
  see("Confirmada");
  cleanup();
  render(<App />);
  login();
  click("Mis solicitudes");
  see("Confirmada");
  see(/Luna/);
  expect(screen.queryByText("Pendiente")).toBeNull();
});
it("P07 y P08 muestran el motivo al propietario", () => {
  send();
  click("Salir");
  manage();
  click("Responder solicitud");
  click("Rechazar");
  click("Cancelar");
  click("Rechazar");
  type("Motivo del rechazo", "   ");
  click("Enviar rechazo");
  see(/Indica el motivo/);
  type("Motivo del rechazo", "Fuera de la ciudad");
  click("Enviar rechazo");
  click("Salir");
  login();
  click("Mis solicitudes");
  see("Rechazada");
  see(/Fuera de la ciudad/);
});
it("P06 actualiza la agenda abierta en otra pestaña", () => {
  manage();
  const data = initialData();
  data.requests.push(
    {
      id: "2",
      owner: "maria",
      pet: "Leo",
      provider: "ana",
      service: "paseo",
      time: "10:15",
      date: nextDay(),
      status: "Pendiente",
    },
    {
      id: "1",
      owner: "maria",
      pet: "Lola",
      provider: "ana",
      service: "paseo",
      time: "08:00",
      date: nextDay(),
      status: "Pendiente",
    },
  );
  localStorage.setItem(key, JSON.stringify(data));
  act(() => window.dispatchEvent(new StorageEvent("storage", { key: "otro" })));
  see("Tu agenda está libre");
  act(() => window.dispatchEvent(new StorageEvent("storage", { key })));
  expect(screen.getAllByRole("article")[0].textContent).toContain("Lola");
});
it("avisa cuando los datos locales no se pueden leer ni guardar", () => {
  cleanup();
  localStorage.setItem(key, "{");
  render(<App />);
  see(/No se pudo leer/);
  start();
  type("Nombre de tu mascota", "Max");
  click("08:00");
  click("Enviar solicitud");
  see(/No se pudo guardar/);
  expect(localStorage.getItem(key)).toBe("{");
});
it("un fallo de almacenamiento no produce una confirmación falsa", () => {
  start();
  type("Nombre de tu mascota", "Kira");
  click("08:00");
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("QuotaExceededError");
  });
  click("Enviar solicitud");
  see(/No se pudo guardar/);
  expect(readData().requests).toHaveLength(0);
});
