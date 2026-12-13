export const key = "petcare.a3.1";
export const species = ["Perros", "Gatos", "Aves"];
export const duration = 45;
export const money = (amount) => "$" + amount.toLocaleString("es-CO") + " COP";
export const dayLabel = (date) =>
  new Date(date + "T12:00:00").toLocaleDateString("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export function nextDay(from = new Date()) {
  const day = new Date(from);
  do {
    day.setDate(day.getDate() + 1);
  } while ([0, 6].includes(day.getDay()));
  return [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, "0"),
    String(day.getDate()).padStart(2, "0"),
  ].join("-");
}

export function initialData() {
  return {
    profiles: [
      { id: "maria", name: "María Pérez", role: "Propietario" },
      {
        id: "ana",
        name: "Ana Rivera",
        role: "Proveedor",
        about: "Paseos individuales y compañía en casa para tu mascota.",
      },
      {
        id: "diego",
        name: "Diego Torres",
        role: "Proveedor",
        about:
          "Atención de aves de compañía con las indicaciones de su familia.",
      },
      {
        id: "elena",
        name: "Elena Castro",
        role: "Proveedor",
        about: "Preparando mi primera oferta de cuidado para gatos.",
      },
    ],
    services: [
      {
        id: "paseo",
        provider: "ana",
        name: "Paseo acompañado",
        description:
          "Un paseo individual por tu barrio. Acordamos el recorrido al confirmar.",
        price: 25000,
        species: "Perros",
        start: "08:00",
        end: "17:00",
      },
      {
        id: "casa",
        provider: "ana",
        name: "Compañía en casa",
        description:
          "Visita a domicilio para acompañar a tu perro y jugar con él.",
        price: 30000,
        species: "Perros",
        start: "09:00",
        end: "16:00",
      },
      {
        id: "aves",
        provider: "diego",
        name: "Cuidado de aves",
        description:
          "Visita para renovar el agua y la comida de tu ave y revisar su entorno.",
        price: 20000,
        species: "Aves",
        start: "08:00",
        end: "15:00",
      },
    ],
    requests: [],
  };
}

export function readData() {
  const raw = localStorage.getItem(key);
  if (!raw) return initialData();
  const data = JSON.parse(raw);
  if (
    !data.profiles?.length ||
    !Array.isArray(data.services) ||
    !Array.isArray(data.requests)
  ) {
    throw new Error("Datos locales incompletos");
  }
  return data;
}

function minutes(time) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

export function slots(service, date, requests) {
  const day = new Date(date + "T12:00:00");
  if (!date || date < nextDay() || ![1, 2, 3, 4, 5].includes(day.getDay()))
    return [];
  const reserved = requests.filter(
    (r) =>
      r.provider === service.provider &&
      r.date === date &&
      r.status !== "Rechazada",
  );
  const result = [];
  for (
    let t = minutes(service.start);
    t + duration <= minutes(service.end);
    t += duration
  ) {
    if (reserved.some((r) => Math.abs(minutes(r.time) - t) < duration))
      continue;
    result.push(
      String(Math.floor(t / 60)).padStart(2, "0") +
        ":" +
        String(t % 60).padStart(2, "0"),
    );
  }
  return result;
}

export function addProfile(data, profile) {
  if (!profile.name) throw new Error("Escribe un nombre para el perfil.");
  if (
    data.profiles.some(
      (p) => p.name.toLowerCase() === profile.name.toLowerCase(),
    )
  )
    throw new Error("Ya hay un perfil con ese nombre.");
  return { ...data, profiles: [...data.profiles, profile] };
}

export function publish(data, service) {
  if (!service.name || !service.description)
    throw new Error("Completa el nombre y la descripción del servicio.");
  if (!Number.isSafeInteger(service.price) || service.price < 1)
    throw new Error("Escribe el precio en pesos enteros, mayor que cero.");
  if (minutes(service.end) - minutes(service.start) < duration)
    throw new Error(
      "El horario debe permitir al menos 45 minutos de atención.",
    );
  return { ...data, services: [service, ...data.services] };
}

export function book(data, request) {
  if (!request.pet) throw new Error("Escribe el nombre de tu mascota.");
  const service = data.services.find((s) => s.id === request.service);
  if (!slots(service, request.date, data.requests).includes(request.time))
    throw new Error("Elige un horario disponible.");
  const entry = { ...request, provider: service.provider, status: "Pendiente" };
  return { ...data, requests: [entry, ...data.requests] };
}

export function respond(data, provider, id, status, reason = "") {
  const request = data.requests.find(
    (r) => r.id === id && r.provider === provider,
  );
  if (request?.status !== "Pendiente")
    throw new Error("La solicitud ya no está pendiente en tu agenda.");
  if (status === "Rechazada" && !reason.trim())
    throw new Error("Indica el motivo del rechazo.");
  return {
    ...data,
    requests: data.requests.map((r) =>
      r.id === id ? { ...r, status, reason: reason.trim() } : r,
    ),
  };
}
