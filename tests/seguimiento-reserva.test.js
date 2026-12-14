import { describe, expect, it } from "vitest";
import { book, initialData, nextDay, respond, slots } from "../src/model";

describe("Decisiones de la agenda y disponibilidad de Luna", () => {
  function escenario() {
    const data = initialData();
    const date = nextDay();
    const servicio = data.services.find((s) => s.id === "paseo");
    const consulta = (state) => slots(servicio, date, state.requests);
    const solicitud = {
      id: "luna",
      service: servicio.id,
      date,
      time: "09:30",
      owner: "maria",
      pet: "Luna",
    };
    const pendiente = book(data, solicitud);
    return { consulta, pendiente, solicitud };
  }

  it("conserva el horario ocupado y la identidad de la reserva tras confirmar", () => {
    const { consulta, pendiente, solicitud } = escenario();
    expect(pendiente.requests[0].status).toBe("Pendiente");
    expect(consulta(pendiente)).not.toContain(solicitud.time);
    const final = respond(pendiente, "ana", solicitud.id, "Confirmada");
    expect(final.requests[0]).toMatchObject({ ...solicitud, status: "Confirmada" });
    expect(consulta(final)).not.toContain(solicitud.time);
    expect(consulta(final)).toContain("10:15");
  });

  it("exige motivo de rechazo y permite volver a reservar el horario liberado", () => {
    const { consulta, pendiente, solicitud } = escenario();
    expect(() => respond(pendiente, "ana", solicitud.id, "Rechazada", "  "))
      .toThrow(/motivo/i);
    const motivo = "Debo ausentarme durante la mañana.";
    const final = respond(pendiente, "ana", solicitud.id, "Rechazada", motivo);
    expect(final.requests[0]).toMatchObject({ status: "Rechazada", reason: motivo });
    expect(consulta(final)).toContain(solicitud.time);
    const nueva = book(final, { ...solicitud, id: "segunda" });
    expect(nueva.requests.map((r) => r.status)).toEqual(["Pendiente", "Rechazada"]);
    expect(consulta(nueva)).not.toContain(solicitud.time);
  });
});
