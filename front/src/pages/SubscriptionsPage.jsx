import { useState, useEffect } from "react";
import {
  getSubscriptions,
  createSubscription,
  completeSubscription,
  getVehicles,
  getSpots,
} from "../services/api";
import Table from "../components/Table";
import StatusBadge from "../components/StatusBadge";
import Button from "../components/Button";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

const EMPTY_FORM = { vehicleId: "", spotId: "" };

export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [spots, setSpots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    try {
      setLoading(true);
      setError("");
      // Cargamos las tres listas en paralelo
      const [subsData, vehiclesData, spotsData] = await Promise.all([
        getSubscriptions(),
        getVehicles(),
        getSpots(),
      ]);
      setSubscriptions(subsData);
      setVehicles(vehiclesData);
      setSpots(spotsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleCreate() {
    if (!form.vehicleId || !form.spotId) {
      setError("Seleccioná un vehículo y un espacio");
      return;
    }
    try {
      setError("");
      await createSubscription({
        vehicleId: Number(form.vehicleId),
        spotId: Number(form.spotId),
      });
      setForm(EMPTY_FORM);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleComplete(sub) {
    try {
      setError("");
      await completeSubscription(sub.id);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  // --- Opciones para los selects (filtradas) ---

  // Vehículos activos (los bloqueados no pueden tener abono)
  const availableVehicles = vehicles.filter((v) => v.status === "ACTIVE");

  // IDs de espacios ya reservados por un abono ACTIVE
  const reservedSpotIds = subscriptions
    .filter((s) => s.status === "ACTIVE" && s.spot)
    .map((s) => s.spot.id);

  // Espacios disponibles y no reservados
  const availableSpots = spots.filter(
    (spot) => spot.status === "AVAILABLE" && !reservedSpotIds.includes(spot.id)
  );

  const columns = [
    { key: "id", label: "ID" },
    {
      key: "vehicle",
      label: "Vehiculo",
      render: (sub) =>
        sub.vehicle
          ? `${sub.vehicle.licensePlate} (${sub.vehicle.ownerName})`
          : "—",
    },
    {
      key: "spot",
      label: "Espacio",
      render: (sub) => (sub.spot ? sub.spot.number : "—"),
    },
    {
      key: "startDate",
      label: "Inicio",
      render: (sub) => formatDate(sub.startDate),
    },
    {
      key: "endDate",
      label: "Vencimiento",
      render: (sub) => formatDate(sub.endDate),
    },
    {
      key: "amountDue",
      label: "Monto",
      render: (sub) => `$${Number(sub.amountDue).toLocaleString("es-AR")}`,
    },
    {
      key: "status",
      label: "Estado",
      render: (sub) => <StatusBadge status={sub.status} />,
    },
    {
      key: "actions",
      label: "Acciones",
      render: (sub) =>
        sub.status === "ACTIVE" ? (
          <Button variant="danger" onClick={() => handleComplete(sub)}>
            Cortar
          </Button>
        ) : (
          "—"
        ),
    },
  ];

  if (loading) return <Loading />;

  return (
    <div>
      <h1>Abonos</h1>

      <ErrorMessage message={error} />

      <div className="section form">
        <h2>Nuevo abono</h2>

        <div className="form-group">
          <label>Vehiculo</label>
          <select name="vehicleId" value={form.vehicleId} onChange={handleChange}>
            <option value="">— Selecciona un vehiculo —</option>
            {availableVehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.licensePlate} — {v.ownerName}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Espacio</label>
          <select name="spotId" value={form.spotId} onChange={handleChange}>
            <option value="">— Selecciona un espacio —</option>
            {availableSpots.map((spot) => (
              <option key={spot.id} value={spot.id}>
                Espacio {spot.number}
              </option>
            ))}
          </select>
        </div>

        <Button onClick={handleCreate}>Crear abono</Button>

        {availableSpots.length === 0 && (
          <p className="empty">No hay espacios disponibles para reservar.</p>
        )}
      </div>

      <Table
        columns={columns}
        rows={subscriptions}
        emptyMessage="No hay abonos cargados"
      />
    </div>
  );
}

function formatDate(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  return date.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}