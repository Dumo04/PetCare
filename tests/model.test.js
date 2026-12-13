import { beforeEach, expect, it } from "vitest";
import {
  initialData,
  readData,
  key,
  nextDay,
  slots,
  publish,
  book,
  respond,
  addProfile,
} from "../src/model";

let data, request, service;
beforeEach(() => {
  localStorage.clear();
  data = initialData();
  service = data.services[0];
  request = {
    id: "1",
    pet: "Luna",
    owner: "maria",
    service: service.id,
    date: nextDay(),
    time: "09:30",
  };
});
it("recupera perfiles sin cambiar los datos iniciales", () => {
  const updated = addProfile(data, {
    id: "x",
    name: "Mar",
    role: "Propietario",
  });
  localStorage.setItem(key, JSON.stringify(updated));
  expect(readData()).toEqual(updated);
  expect(data.profiles).toHaveLength(4);
});
it("detecta datos incompletos", () => {
  localStorage.setItem(key, "{}");
  expect(() => readData()).toThrow(/incompletos/);
});
it("evita un alias vacío o repetido", () => {
  expect(() => addProfile(data, { name: "" })).toThrow(/nombre/);
  expect(() => addProfile(data, { name: "ANA RIVERA" })).toThrow(/Ya hay/);
});
it("salta el fin de semana y cambia de año", () => {
  expect(nextDay(new Date(2027, 11, 31))).toBe("2028-01-03");
});
it("excluye fines de semana y fechas pasadas", () => {
  expect(slots(service, "2099-01-03", [])).toEqual([]);
  expect(slots(service, "2020-01-01", [])).toEqual([]);
});
it("respeta apertura, duración y hora de cierre", () => {
  const times = slots(service, request.date, []);
  expect(times).toHaveLength(12);
  expect(times.at(-1)).toBe("16:15");
});
it("impide enviar sin mascota", () =>
  expect(() => book(data, { ...request, pet: "" })).toThrow(/mascota/));
it("impide un doble envío y cruces entre servicios del mismo proveedor", () => {
  const updated = book(data, request);
  expect(() => book(updated, request)).toThrow(/horario/);
  const times = slots(data.services[1], request.date, updated.requests);
  expect(times).not.toContain("09:00");
  expect(times).not.toContain("09:45");
  expect(times).toContain("10:30");
  expect(slots(data.services[2], request.date, updated.requests)).toContain(
    "09:30",
  );
});
it("un rechazo libera la franja y conserva el motivo", () => {
  const result = respond(
    book(data, request),
    "ana",
    "1",
    "Rechazada",
    " Viaje ",
  );
  expect(result.requests[0].reason).toBe("Viaje");
  expect(slots(service, request.date, result.requests)).toContain(request.time);
});
it("conserva las otras solicitudes al confirmar una cita", () => {
  const two = book(book(data, request), { ...request, id: "2", time: "11:00" });
  const result = respond(two, "ana", "1", "Confirmada");
  expect(result.requests.map((r) => r.status)).toEqual([
    "Pendiente",
    "Confirmada",
  ]);
});
it("impide un rechazo sin justificación", () => {
  expect(() =>
    respond(book(data, request), "ana", "1", "Rechazada", " "),
  ).toThrow(/motivo/);
});
it("limita la decisión al prestador correspondiente y a una sola vez", () => {
  const pending = book(data, request);
  expect(() => respond(pending, "diego", "1", "Confirmada")).toThrow(/agenda/);
  const done = respond(pending, "ana", "1", "Confirmada");
  expect(() => respond(done, "ana", "1", "Rechazada", "Sin cupo")).toThrow(
    /agenda/,
  );
  expect(slots(service, request.date, done.requests)).not.toContain("09:30");
});
it.each([
  { price: 0 },
  { price: 5.1 },
  { description: "" },
  { name: "" },
  { end: "08:44" },
])("rechaza datos incorrectos al publicar %o", (fields) => {
  expect(() => publish(data, { ...service, ...fields })).toThrow();
});
