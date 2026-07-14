import { useState, useEffect } from "react";
import { getVehicles, createVehicle, updateVehicleStatus } from "../services/api";
import Table from "../components/Table";
import StatusBadge from "../components/StatusBadge";
import Button from "../components/Button";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

const EMPTY_FORM = { licensePlate: "", ownerName: "", type: "CAR" };

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    loadVehicles();
  }, []);

  async function loadVehicles() {
    try {
      setLoading(true);
      setError("");
      const data = await getVehicles();
      setVehicles(data);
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
    if (!form.licensePlate.trim() || !form.ownerName.trim()) {
      setError("Patente y dueño son requeridos");
      return;
    }
    try {
      setError("");
      await createVehicle(form);
      setForm(EMPTY_FORM);
      await loadVehicles();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggleStatus(vehicle) {
    const newStatus = vehicle.status === "ACTIVE" ? "BLOCKED" : "ACTIVE";
    try {
      setError("");
      await updateVehicleStatus(vehicle.id, newStatus);
      await loadVehicles();
    } catch (err) {
      setError(err.message);
    }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "licensePlate", label: "Patente" },
    { key: "ownerName", label: "Dueño" },
    { key: "type", label: "Tipo" },
    {
      key: "status",
      label: "Estado",
      render: (v) => <StatusBadge status={v.status} />,
    },
    {
      key: "actions",
      label: "Acciones",
      render: (v) => (
        <Button
          variant={v.status === "ACTIVE" ? "danger" : "secondary"}
          onClick={() => handleToggleStatus(v)}
        >
          {v.status === "ACTIVE" ? "Bloquear" : "Desbloquear"}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <h1>Vehiculos</h1>

      <ErrorMessage message={error} />

      <div className="section form">
        <h2>Nuevo vehiculo</h2>

        <div className="form-group">
          <label>Patente</label>
          <input
            name="licensePlate"
            value={form.licensePlate}
            onChange={handleChange}
            placeholder="Ej: AB123CD"
          />
        </div>

        <div className="form-group">
          <label>Dueño</label>
          <input
            name="ownerName"
            value={form.ownerName}
            onChange={handleChange}
            placeholder="Ej: Juan Pérez"
          />
        </div>

        <div className="form-group">
          <label>Tipo</label>
          <select name="type" value={form.type} onChange={handleChange}>
            <option value="CAR">Auto</option>
            <option value="MOTORCYCLE">Moto</option>
            <option value="PICKUP">Pickup</option>
          </select>
        </div>

        <Button onClick={handleCreate}>Crear vehiculo</Button>
      </div>

      {loading ? (
        <Loading />
      ) : (
        <Table
          columns={columns}
          rows={vehicles}
          emptyMessage="No hay vehículos cargados"
        />
      )}
    </div>
  );
}