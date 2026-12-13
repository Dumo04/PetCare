import React, { useEffect, useState } from "react";
import {
  PawPrint,
  ArrowRight,
  ArrowLeft,
  CalendarDays,
  CircleCheck,
  Clock3,
  Plus,
  LogOut,
  Dog,
  Cat,
  Bird,
  UserRound,
  BriefcaseBusiness,
  LayoutGrid,
  ChevronRight,
  CalendarCheck,
  AlertCircle,
} from "lucide-react";
import photo from "../paseo.jpg";
import {
  key,
  initialData,
  readData,
  addProfile,
  book,
  publish,
  respond,
  money,
  dayLabel,
  nextDay,
  slots,
  species,
} from "./model";

const animals = { Perros: Dog, Gatos: Cat, Aves: Bird };
const owner = "Propietario";
const provider = "Proveedor";
const formValues = (event) => {
  event.preventDefault();
  return Object.fromEntries(
    [...new FormData(event.currentTarget)].map(([name, value]) => [
      name,
      value.trim(),
    ]),
  );
};

function Access({ data, enter, save, error }) {
  const [role, setRole] = useState(owner);
  const [register, setRegister] = useState(false);
  function submit(event) {
    const { name, account } = formValues(event);
    if (!register) return enter(data.profiles.find((p) => p.id === account));
    const profile = { id: crypto.randomUUID(), name, role };
    if (save((d) => addProfile(d, profile))) enter(profile);
  }
  return (
    <section className="welcome">
      <div className="access">
        <h1>{register ? "Crea un perfil" : "Bienvenido a PetCare"}</h1>
        <p>
          {role === owner
            ? "Encuentra quién cuide de tu mascota y consulta tus citas."
            : "Publica tus servicios y gestiona tu agenda."}
        </p>
        <form onSubmit={submit}>
          <fieldset>
            <legend>Tipo de cuenta</legend>
            <div className="roles">
              {[owner, provider].map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={r === role}
                  onClick={() => setRole(r)}
                >
                  {r === owner ? <UserRound /> : <BriefcaseBusiness />}
                  {r}
                </button>
              ))}
            </div>
          </fieldset>
          {register ? (
            <label>
              Nombre del perfil
              <input
                name="name"
                maxLength="45"
                required
                placeholder="Usa un alias"
              />
            </label>
          ) : (
            <label>
              Perfil de demostración
              <select name="account" key={role}>
                {data.profiles
                  .filter((p) => p.role === role)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </label>
          )}
          <ErrorMessage error={error} />
          <button className="primary">
            {register
              ? "Crear perfil e ingresar"
              : "Ingresar como " + role.toLowerCase()}
            <ArrowRight />
          </button>
          <button
            type="button"
            className="link"
            onClick={() => setRegister(!register)}
          >
            {register ? "Volver al ingreso" : "Crear un perfil local"}
          </button>
        </form>
      </div>
      <img src={photo} alt="Perro durante un paseo al aire libre" />
    </section>
  );
}

function ErrorMessage({ error }) {
  return (
    error && (
      <p role="alert" className="alert">
        <AlertCircle />
        {error}
      </p>
    )
  );
}

function Service({ service }) {
  return (
    <>
      <h2>{service.name}</h2>
      <p>{service.description}</p>
      <div className="meta">
        <span>
          <Clock3 />
          {service.start} – {service.end}
        </span>
        <span>{service.species}</span>
        <span>45 min</span>
      </div>
      <strong>{money(service.price)}</strong>
    </>
  );
}

function Catalog({ data, filter, setFilter, open }) {
  const people = data.profiles
    .filter((p) => p.role === provider)
    .map((p) => ({
      ...p,
      offers: data.services.filter(
        (s) => s.provider === p.id && (!filter || s.species === filter),
      ),
    }))
    .filter((p) => !filter || p.offers.length);
  return (
    <>
      <h1>Proveedores de cuidado</h1>
      <p>
        Elige la especie de tu mascota para encontrar servicios disponibles.
      </p>
      <div className="toolbar">
        {["", ...species].map((x) => {
          const Icon = animals[x] || LayoutGrid;
          return (
            <button
              key={x}
              aria-pressed={filter === x}
              onClick={() => setFilter(x)}
            >
              <Icon />
              {x || "Todas"}
            </button>
          );
        })}
      </div>
      <div className="grid">
        {people.map((p) => (
          <article key={p.id}>
            <div className="line">
              <div className="avatar">{p.name[0]}</div>
              <div>
                <h2>{p.name}</h2>
                <p>
                  {p.offers.length === 1
                    ? "1 servicio"
                    : p.offers.length + " servicios"}
                </p>
              </div>
            </div>
            <p>{p.about}</p>
            {p.offers.length > 0 ? (
              <strong>
                {[...new Set(p.offers.map((s) => s.species))].join(" · ")} ·
                Desde {money(Math.min(...p.offers.map((s) => s.price)))}
              </strong>
            ) : (
              <p>Sin servicios publicados</p>
            )}
            <button
              className="secondary"
              aria-label={"Ver ficha de " + p.name}
              onClick={() => open(p)}
            >
              Ver ficha
              <ChevronRight />
            </button>
          </article>
        ))}
      </div>
      {!people.length && (
        <article>
          <h2>Sin servicios para {filter.toLowerCase()}</h2>
          <p>Prueba con otra especie o consulta todos los proveedores.</p>
          <button className="secondary" onClick={() => setFilter("")}>
            Limpiar filtro
          </button>
        </article>
      )}
    </>
  );
}

function Profile({ person, services, choose, back }) {
  return (
    <>
      <Back onClick={back}>Volver a proveedores</Back>
      <h1>{person.name}</h1>
      <p>{person.about}</p>
      <div className="grid">
        {services.map((s) => (
          <article key={s.id}>
            <Service service={s} />
            <button
              className="primary"
              aria-label={"Solicitar cita para " + s.name}
              onClick={() => choose(s)}
            >
              Solicitar cita
              <ArrowRight />
            </button>
          </article>
        ))}
      </div>
      {!services.length && <p>Sin servicios publicados.</p>}
    </>
  );
}

function Back({ children, onClick }) {
  return (
    <button className="link" onClick={onClick}>
      <ArrowLeft />
      {children}
    </button>
  );
}

function Booking({ data, service, person, onBook, back, error }) {
  const [date, setDate] = useState(nextDay);
  const [time, setTime] = useState("");
  const times = slots(service, date, data.requests);
  return (
    <>
      <Back onClick={back}>{person.name}</Back>
      <h1>Solicitar cita</h1>
      <div className="split">
        <form
          className="panel"
          onSubmit={(e) =>
            onBook({ ...formValues(e), time, service: service.id })
          }
        >
          <label>
            Nombre de tu mascota
            <input name="pet" required maxLength="45" placeholder="Ej. Luna" />
          </label>
          <label>
            Fecha de la cita
            <input
              type="date"
              name="date"
              required
              min={nextDay()}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setTime("");
              }}
            />
          </label>
          <fieldset>
            <legend>Horas disponibles de lunes a viernes</legend>
            <div className="times">
              {times.map((t) => (
                <button
                  type="button"
                  key={t}
                  aria-pressed={t === time}
                  onClick={() => setTime(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            {!times.length && (
              <p role="status">
                Sin turnos para esta fecha. Elige otro día de lunes a viernes.
              </p>
            )}
          </fieldset>
          <ErrorMessage error={error} />
          {time && times.includes(time) && (
            <strong role="status">Turno elegido · {time}</strong>
          )}
          <button className="primary" disabled={!times.length}>
            Enviar solicitud
            <ArrowRight />
          </button>
        </form>
        <aside className="panel">
          <small>{person.name}</small>
          <Service service={service} />
          <hr />
          {times.includes(time) && (
            <strong>
              {dayLabel(date)} · {time}
            </strong>
          )}
          <p>
            La cita quedará pendiente hasta que {person.name} responda. Consulta
            el resultado en Mis solicitudes.
          </p>
        </aside>
      </div>
    </>
  );
}

function Publish({ onPublish, error }) {
  const [preview, setPreview] = useState({
    species: "Perros",
    start: "08:00",
    end: "17:00",
  });
  return (
    <>
      <h1>Publicar servicio</h1>
      <p>Los turnos duran 45 minutos y se ofrecen de lunes a viernes.</p>
      <form
        className="panel publish"
        onChange={(event) =>
          setPreview(Object.fromEntries(new FormData(event.currentTarget)))
        }
        onSubmit={(e) => {
          const fields = formValues(e);
          onPublish({ ...fields, price: Number(fields.price) });
        }}
      >
        <label>
          Nombre del servicio
          <input
            required
            name="name"
            maxLength="65"
            placeholder="Ej. Visita para gatos"
          />
        </label>
        <label>
          Descripción
          <textarea
            name="description"
            required
            maxLength="280"
            placeholder="Describe qué incluye la atención"
          />
        </label>
        <div className="pair">
          <label>
            Especie
            <select name="species">
              {species.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Precio por turno (COP)
            <input
              name="price"
              required
              type="number"
              step="1"
              min="1"
              max="99999999"
              placeholder="25000"
            />
          </label>
        </div>
        <div className="pair">
          <label>
            Desde
            <input type="time" name="start" required defaultValue="08:00" />
          </label>
          <label>
            Hasta
            <input type="time" name="end" required defaultValue="17:00" />
          </label>
        </div>
        <div className="preview">
          <small>Vista previa del servicio</small>
          <h2>{preview.name || "Nombre por definir"}</h2>
          <p>{preview.description}</p>
          <p>
            {preview.species} · {preview.start} – {preview.end}
          </p>
          <strong>
            {Number(preview.price) > 0
              ? money(Number(preview.price))
              : "Precio por definir"}
          </strong>
        </div>
        <ErrorMessage error={error} />
        <button className="primary">
          Publicar servicio
          <Plus />
        </button>
      </form>
    </>
  );
}

function Decision({ decide, error }) {
  const [reject, setReject] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        const { reason } = formValues(e);
        decide(reject ? "Rechazada" : "Confirmada", reason);
      }}
    >
      {reject && (
        <label>
          Motivo del rechazo
          <textarea required name="reason" maxLength="220" />
        </label>
      )}
      <ErrorMessage error={error} />
      <div className="actions">
        <button className={reject ? "danger" : "primary"}>
          {reject ? "Enviar rechazo" : "Confirmar solicitud"}
        </button>
        <button
          className="secondary"
          type="button"
          onClick={() => setReject(!reject)}
        >
          {reject ? "Cancelar" : "Rechazar"}
        </button>
      </div>
    </form>
  );
}

function Requests({ data, user, go, decide, error }) {
  const managing = user.role === provider;
  const requests = data.requests.filter(
    (r) => (managing ? r.provider : r.owner) === user.id,
  );
  if (managing)
    requests.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const [active, setActive] = useState("");
  return (
    <>
      <h1>{managing ? "Agenda" : "Mis solicitudes"}</h1>
      {!requests.length && (
        <article>
          <CalendarDays size={32} />
          <h2>
            {managing ? "Tu agenda está libre" : "Aún no tienes solicitudes"}
          </h2>
          <button
            className="primary"
            onClick={() => go(managing ? "publish" : "catalog")}
          >
            {managing ? "Publicar mi servicio" : "Buscar servicios"}
            <ArrowRight />
          </button>
        </article>
      )}
      <div className="list">
        {requests.map((r) => {
          const s = data.services.find((s) => s.id === r.service);
          const contact = data.profiles.find(
            (p) => p.id === (managing ? r.owner : r.provider),
          );
          return (
            <article key={r.id}>
              <div className="spread">
                <h2>
                  {r.pet} · {s.name}
                </h2>
                <span className={"status " + r.status}>{r.status}</span>
              </div>
              <div className="meta">
                <span>
                  <CalendarDays />
                  {dayLabel(r.date)} · {r.time}
                </span>
                <span>
                  <UserRound />
                  {contact.name}
                </span>
                <span>{money(s.price)}</span>
              </div>
              {r.reason && <p>Motivo del rechazo: {r.reason}</p>}
              {r.status === "Pendiente" &&
                (managing ? (
                  active === r.id ? (
                    <Decision
                      error={error}
                      decide={(status, reason) => decide(r.id, status, reason)}
                    />
                  ) : (
                    <button className="primary" onClick={() => setActive(r.id)}>
                      Responder solicitud
                      <ChevronRight />
                    </button>
                  )
                ) : (
                  <p>{contact.name} debe confirmar tu cita.</p>
                ))}
            </article>
          );
        })}
      </div>
    </>
  );
}

function load() {
  try {
    return { data: readData() };
  } catch {
    return {
      data: initialData(),
      warning:
        "No se pudo leer el almacenamiento local. Revisa los permisos de este navegador.",
    };
  }
}

export default function App({ exercise }) {
  const [{ data, warning }, setStore] = useState(exercise || load);
  const [user, setUser] = useState(exercise?.profile || null);
  const [view, setView] = useState(exercise?.view || "access");
  const [filter, setFilter] = useState("");
  const [person, setPerson] = useState(null);
  const [service, setService] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (exercise) return;
    function sync(event) {
      if (event.key === key) setStore(load());
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [exercise]);
  useEffect(() => {
    exercise?.observe(view, data, user);
  }, [exercise, view, data, user]);
  useEffect(() => {
    document.querySelector("main").focus({ preventScroll: true });
    document.documentElement.scrollTop = 0;
  }, [view]);
  function go(page, message = "") {
    setView(page);
    setError("");
    setNotice(message);
  }
  function save(transform) {
    try {
      const updated = transform(exercise ? data : readData());
      if (!exercise) localStorage.setItem(key, JSON.stringify(updated));
      setStore({ data: updated });
      return true;
    } catch (err) {
      setError(
        err instanceof DOMException || err instanceof SyntaxError
          ? "No se pudo guardar. Comprueba el almacenamiento del navegador."
          : err.message,
      );
      return false;
    }
  }
  function enter(profile) {
    setUser(profile);
    setFilter("");
    go(profile.role === owner ? "catalog" : "agenda");
  }
  const managing = user?.role === provider;
  const pages = managing
    ? [
        ["agenda", "Agenda", CalendarDays],
        ["publish", "Nuevo servicio", Plus],
      ]
    : [
        ["catalog", "Proveedores", LayoutGrid],
        ["requests", "Mis solicitudes", CalendarCheck],
      ];
  return (
    <>
      <header>
        <div className="bar">
          <div className="brand">
            <PawPrint size={28} strokeWidth={2.6} />
            PetCare
          </div>
          {user && (
            <>
              <nav aria-label="Principal">
                {pages.map(([page, label, Icon]) => (
                  <button
                    key={page}
                    aria-current={page === view ? "page" : undefined}
                    onClick={() => go(page)}
                  >
                    <Icon />
                    {label}
                  </button>
                ))}
              </nav>
              <div className="account">
                <span>{user.name}</span>
                <button
                  className="link"
                  onClick={() => {
                    setUser(null);
                    go("access");
                  }}
                >
                  Salir
                  <LogOut />
                </button>
              </div>
            </>
          )}
        </div>
      </header>
      <main tabIndex="-1">
        {warning && <ErrorMessage error={warning} />}
        {notice && (
          <div className="notice" role="status">
            <CircleCheck />
            {notice}
          </div>
        )}
        {view === "access" && <Access {...{ data, enter, save, error }} />}
        {view === "catalog" && (
          <Catalog
            {...{ data, filter, setFilter }}
            open={(p) => {
              setPerson(p);
              go("profile");
            }}
          />
        )}
        {view === "profile" && (
          <Profile
            person={person}
            services={data.services.filter(
              (s) =>
                s.provider === person.id && (!filter || s.species === filter),
            )}
            choose={(s) => {
              setService(s);
              go("booking");
            }}
            back={() => go("catalog")}
          />
        )}
        {view === "booking" && (
          <Booking
            {...{ data, service, person, error }}
            back={() => go("profile")}
            onBook={(r) => {
              if (
                save((d) =>
                  book(d, { ...r, id: crypto.randomUUID(), owner: user.id }),
                )
              )
                go(
                  "requests",
                  "Solicitud enviada. Tu cita está pendiente de confirmación.",
                );
            }}
          />
        )}
        {view === "publish" && (
          <Publish
            error={error}
            onPublish={(s) => {
              if (
                save((d) =>
                  publish(d, {
                    ...s,
                    id: crypto.randomUUID(),
                    provider: user.id,
                  }),
                )
              )
                go(
                  "agenda",
                  s.name +
                    " se publicó en el catálogo para " +
                    s.species.toLowerCase() +
                    ".",
                );
            }}
          />
        )}
        {(view === "requests" || view === "agenda") && (
          <Requests
            {...{ data, user, go, error }}
            decide={(id, status, reason) => {
              if (save((d) => respond(d, user.id, id, status, reason)))
                go(
                  "agenda",
                  "Respuesta guardada. El propietario puede consultarla en Mis solicitudes.",
                );
            }}
          />
        )}
      </main>
      <footer>
        {exercise
          ? "Prueba con datos ficticios · Los cambios se descartan al terminar la tarea."
          : "Demostración académica · Usa datos de ejemplo. Los perfiles y las citas se guardan en este navegador."}
      </footer>
    </>
  );
}
