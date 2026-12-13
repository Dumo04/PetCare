import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  PawPrint,
  ArrowRight,
  ClipboardCopy,
  Download,
  Share2,
} from "lucide-react";
import { initialData, book, respond, nextDay } from "../src/model";
import App from "../src/App";
import "../src/inter.css";
import "../src/styles.css";
import "./prueba.css";

const goals = [
  [
    "María Pérez",
    "Tu perra Luna necesita un paseo con Ana Rivera el próximo día hábil. Elige una hora y solicita la cita.",
    "¿Qué debe ocurrir ahora para poder contar con el paseo?",
  ],
  [
    "María Pérez",
    "El prestador ya respondió a la solicitud de Luna. Averigua si puedes contar con esa cita.",
    "¿En qué estado está la cita y cómo lo sabes?",
  ],
  [
    "Elena Castro",
    "Ofrece visitas para gatos por $26.000 por turno, de lunes a viernes de 8 a. m. a 5 p. m. Incluye una descripción ficticia y publica el servicio.",
    "¿Dónde esperarías que alguien encontrara tu oferta?",
  ],
  [
    "Ana Rivera",
    "Tienes una petición en tu agenda. Identifica la mascota y responde según tu disponibilidad.",
    "¿Qué respuesta verá el propietario?",
  ],
];
const version = "A3 · ronda 1";
const cache = "petcare.prueba.a3.borrador";
function store(s) {
  try {
    sessionStorage.setItem(cache, JSON.stringify(s));
  } catch {}
}
function restore() {
  try {
    return JSON.parse(sessionStorage.getItem(cache));
  } catch {
    return null;
  }
}
function prepare(i, last) {
  let data = initialData();
  const profile = data.profiles.find((p) => p.name === goals[i][0]);
  if (i === 1 || i === 3) {
    data = book(data, {
      owner: "maria",
      pet: "Luna",
      id: "ejemplo",
      service: "paseo",
      time: i === 1 && last ? last : "09:30",
      date: nextDay(),
    });
    if (i === 1) data = respond(data, "ana", "ejemplo", "Confirmada");
  }
  const log = {
    route: [],
    end: 0,
    hour: "",
    start: performance.now(),
    outcome: "",
  };
  const exercise = {
    data,
    profile,
    view: i < 2 ? "catalog" : "agenda",
    observe(view, state, user) {
      if (log.end) return;
      if (log.route.at(-1) !== view) log.route.push(view);
      if (user?.id !== profile.id) return;
      const r = state.requests[0];
      if (
        i === 0 &&
        view === "requests" &&
        r?.service === "paseo" &&
        r.pet.trim().toLowerCase() === "luna" &&
        r.date === dataDate &&
        r.status === "Pendiente"
      ) {
        log.hour = r.time;
        log.outcome = "Solicitud pendiente";
      }
      if (
        i === 1 &&
        view === "requests" &&
        r?.id === "ejemplo" &&
        r.status === "Confirmada"
      )
        log.outcome = "Consulta abierta";
      if (
        i === 2 &&
        state.services.some(
          (s) =>
            s.provider === "elena" &&
            s.species === "Gatos" &&
            s.price === 26000 &&
            s.start === "08:00" &&
            s.end === "17:00",
        )
      )
        log.outcome = "Oferta publicada";
      if (i === 3 && r?.id === "ejemplo" && r.status !== "Pendiente")
        log.outcome = r.status;
      if (log.outcome) log.end = performance.now();
    },
  };
  const dataDate = nextDay();
  return { log, exercise };
}
function Panel({ children }) {
  return (
    <main className="survey">
      <div className="brand">
        <PawPrint size={28} />
        PetCare
      </div>
      <section className="panel">{children}</section>
    </main>
  );
}
function Results({ rows }) {
  const [msg, setMsg] = useState("");
  const text = JSON.stringify(rows, null, 2);
  const file = new File([text], "PetCare-" + rows[0].codigo + ".json", {
    type: "application/json",
  });
  function save() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    setMsg("Adjunta el archivo en el chat de la invitación.");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMsg("Pega el texto en el chat de la invitación.");
    } catch {
      setMsg("Abre el resumen y copia su contenido manualmente.");
    }
  }
  async function share() {
    try {
      await navigator.share(
        navigator.canShare?.({ files: [file] }) ? { files: [file] } : { text },
      );
    } catch {
      setMsg("También puedes copiar el texto o descargar el archivo.");
    }
  }
  return (
    <Panel>
      <small>
        Sesión {rows[0].codigo} · {rows.length} de 2 tareas registradas
      </small>
      <h1>Gracias por probar PetCare</h1>
      <p>
        <strong>Falta compartir tus respuestas.</strong> Envíalas a quien te
        invitó por el mismo chat. Se guardan en esta pestaña y no se envían
        automáticamente.
      </p>
      {navigator.share && (
        <button className="primary" onClick={share}>
          <Share2 /> Compartir resultados
        </button>
      )}
      <button className={navigator.share ? "" : "primary"} onClick={copy}>
        <ClipboardCopy /> Copiar resultados
      </button>
      <button onClick={save}>
        <Download /> Descargar JSON
      </button>
      <strong role="status">{msg}</strong>
      <details>
        <summary>Ver respuestas antes de enviar</summary>
        <textarea readOnly rows="10" aria-label="Resultados" value={text} />
      </details>
      <button
        className="link"
        onClick={() => {
          if (
            confirm("¿Ya guardaste las respuestas? Se borrará esta sesión.")
          ) {
            store(null);
            location.reload();
          }
        }}
      >
        Borrar esta sesión
      </button>
    </Panel>
  );
}
function Study() {
  const [session, set] = useState(restore);
  const [run, start] = useState(null);
  const [record, finish] = useState(null);
  useEffect(() => {
    document.documentElement.scrollTop = 0;
  }, [session, run, record]);
  function update(s) {
    set(s);
    store(s);
  }
  function join(event) {
    event.preventDefault();
    const f = new FormData(event.target);
    update({
      codigo: crypto.randomUUID().slice(0, 8),
      perfil: f.get("perfil"),
      ronda: f.get("ronda"),
      equipo: f.get("equipo"),
      rows: [],
    });
  }
  if (!session)
    return (
      <Panel>
        <small>Estudio de usabilidad · 5 a 10 minutos</small>
        <h1>¿Nos ayudas a probar PetCare?</h1>
        <p>
          Elige el perfil que más se parezca al tuyo. Harás dos tareas en el
          sitio con ejemplos ficticios. Puedes detenerte cuando quieras.
        </p>
        <p>
          Registraremos tiempos, pantallas visitadas y tus comentarios. Usa solo
          datos ficticios. No incluyas nombres reales ni datos de contacto. Tú
          decides si compartes el resumen al final.
        </p>
        <form onSubmit={join}>
          <label>
            Mi perfil
            <select name="perfil" required defaultValue="">
              <option value="" disabled>
                Selecciona un perfil
              </option>
              <option>Propietario de mascota</option>
              <option>Prestador de servicios</option>
              <option>Responsable de agenda</option>
            </select>
          </label>
          <label>
            Experiencia con este sitio
            <select name="ronda" required defaultValue="">
              <option value="" disabled>
                Elige una opción
              </option>
              <option>Primera exposición</option>
              <option>Uso previo</option>
              <option>Reprueba tras mejora</option>
            </select>
          </label>
          <label>
            Dispositivo
            <select name="equipo" required defaultValue="">
              <option value="" disabled>
                Selecciona tu dispositivo
              </option>
              <option>Celular</option>
              <option>Computador</option>
              <option>Tableta</option>
            </select>
          </label>
          <label className="agree">
            <input type="checkbox" required /> Acepto participar voluntariamente
            en este ejercicio académico.
          </label>
          <button className="primary">
            Ver mi tarea <ArrowRight />
          </button>
        </form>
      </Panel>
    );
  const { rows, codigo, perfil, ronda, equipo } = session;
  if (session.done) return <Results rows={rows} />;
  const i = (perfil === "Propietario de mascota" ? 0 : 2) + rows.length;
  const [actor, task, question] = goals[i];
  function begin() {
    const state = prepare(i, session.hour);
    state.reopened = !!session.attempt;
    if (!session.attempt) update({ ...session, attempt: true });
    start(state);
  }
  function stop(blocked) {
    const { log } = run;
    const duration =
      Math.round(((log.end || performance.now()) - log.start) * 100) / 100;
    finish({
      codigo,
      perfil,
      ronda,
      equipo,
      version: location.origin + location.pathname + " · " + version,
      fecha: new Date().toISOString(),
      mision: "M" + (i + 1),
      segundos: duration,
      ruta: log.route,
      evento: log.outcome || "Objetivo sin verificar",
      resultado: blocked
        ? "No completada"
        : log.end
          ? "Objetivo observado"
          : "Sin verificar",
      reinicio: !!run.reopened,
    });
  }
  function feedback(event) {
    event.preventDefault();
    const f = Object.fromEntries(new FormData(event.target));
    const updated = [...rows, { ...record, ...f }];
    update({
      ...session,
      rows: updated,
      hour: run.log.hour,
      attempt: false,
      done:
        updated.length === 2 || event.nativeEvent.submitter?.value === "exit",
    });
    start(null);
    finish(null);
  }
  if (record)
    return (
      <Panel>
        <small>Tu experiencia · {rows.length + 1} de 2</small>
        <h1>¿Cómo te fue?</h1>
        <form onSubmit={feedback}>
          <label>
            {question}
            <textarea
              name="observacion"
              maxLength={400}
              required
              placeholder="Si no lo lograste, cuéntanos dónde te quedaste."
            />
          </label>
          <label>
            ¿Cómo llegaste al resultado?
            <select name="recorrido" defaultValue="" required>
              <option value="" disabled>
                Selecciona una opción
              </option>
              <option>Éxito directo</option>
              <option>Éxito con desvíos</option>
              <option>Abandono</option>
              <option>Bloqueo técnico</option>
            </select>
          </label>
          <label>
            ¿Recibiste ayuda?
            <select name="ayuda" defaultValue="" required>
              <option value="" disabled>
                Selecciona una opción
              </option>
              <option>Ninguna</option>
              <option>Pista verbal</option>
              <option>Intervención directa</option>
            </select>
          </label>
          <label>
            ¿Qué cambiarías? (opcional)
            <textarea
              name="comentario"
              maxLength={400}
              placeholder="Evita datos personales."
            />
          </label>
          <button className="primary">
            {rows.length ? "Ver resultados" : "Continuar"} <ArrowRight />
          </button>
          {!rows.length && <button value="exit">Terminar con una tarea</button>}
        </form>
      </Panel>
    );
  if (!run)
    return (
      <Panel>
        <small>
          Tarea {rows.length + 1} de 2 · {actor}
        </small>
        <h1>{task}</h1>
        {session.attempt && (
          <p>
            La tarea fue interrumpida. El nuevo intento se marcará como
            repetición.
          </p>
        )}
        <p>
          Entrarás con el perfil ficticio de {actor}. El tiempo comienza al
          pulsar Empezar. Cuando termines, pulsa «Terminé» en la parte superior.
          Si te atascas, puedes indicarlo ahí mismo.
        </p>
        <button className="primary" onClick={begin}>
          Empezar <ArrowRight />
        </button>
        {rows.length > 0 && (
          <button onClick={() => update({ ...session, done: true })}>
            Terminar ahora
          </button>
        )}
      </Panel>
    );
  return (
    <>
      <div className="studybar">
        <details>
          <summary>Tarea {rows.length + 1} de 2</summary>
          {task}
        </details>
        <button onClick={() => stop(true)}>No pude</button>
        <button onClick={() => stop(false)}>Terminé</button>
      </div>
      <App exercise={run.exercise} />
    </>
  );
}
createRoot(document.getElementById("root")).render(<Study />);
