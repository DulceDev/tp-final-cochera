import { useState, useEffect } from "react";
import { getSessions, checkOut } from "../services/api";
import Table from "../components/Table";
import StatusBadge from "../components/StatusBadge";
import Button from "../components/Button";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

export default function SessionsPage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadSessions();
  }, []);

  async function loadSessions() {
    try {
      setLoading(true);
      setError("");
      const data = await getSessions();
      setSessions(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckOut(session) {
    try {
      setError("");
      await checkOut(session.id);
      await loadSessions();
    } catch (err) {
      setError(err.message);
    }
  }

  const columns = [
    { key: "id", label: "ID" },
    {
      key: "vehicle",
      label: "Vehículo",
      render: (s) => (s.vehicle ? s.vehicle.licensePlate : "—"),
    },
    {
      key: "spot",
      label: "Espacio",
      render: (s) => (s.spot ? s.spot.number : "—"),
    },
    {
      key: "type",
      label: "Tipo",
      render: (s) => (s.subscription ? "Abonado" : "Ocasional"),
    },
    {
      key: "entryTime",
      label: "Ingreso",
      render: (s) => formatDateTime(s.entryTime),
    },
    {
      key: "exitTime",
      label: "Egreso",
      render: (s) => formatDateTime(s.exitTime),
    },
    {
      key: "amountDue",
      label: "Monto",
      render: (s) =>
        s.amountDue === null || s.amountDue === undefined
          ? "—"
          : `$${Number(s.amountDue).toLocaleString("es-AR")}`,
    },
    {
      key: "status",
      label: "Estado",
      render: (s) => <StatusBadge status={s.status} />,
    },
    {
      key: "actions",
      label: "Acciones",
      render: (s) =>
        s.status === "ACTIVE" ? (
          <Button variant="danger" onClick={() => handleCheckOut(s)}>
            Registrar egreso
          </Button>
        ) : (
          "—"
        ),
    },
  ];

  return (
    <div>
      <h1>Sesiones</h1>
      <p className="subtitle">Registro de entradas y salidas de la cochera</p>

      <ErrorMessage message={error} />

      {loading ? (
        <Loading />
      ) : (
        <Table
          columns={columns}
          rows={sessions}
          emptyMessage="No hay sesiones registradas"
        />
      )}
    </div>
  );
}

function formatDateTime(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  return date.toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}