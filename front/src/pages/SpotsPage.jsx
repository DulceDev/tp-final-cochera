import { useState, useEffect } from "react";
import { getSpots, createSpot, updateSpotStatus } from "../services/api";
import Table from "../components/Table";
import StatusBadge from "../components/StatusBadge";
import Button from "../components/Button";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

export default function SpotsPage() {
  const [spots, setSpots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newNumber, setNewNumber] = useState("");

  useEffect(() => {
    loadSpots();
  }, []);

  async function loadSpots() {
    try {
      setLoading(true);
      setError("");
      const data = await getSpots();
      setSpots(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    if (!newNumber) {
      setError("Ingresá un número de espacio");
      return;
    }
    try {
      setError("");
      await createSpot({ number: Number(newNumber) });
      setNewNumber("");
      await loadSpots();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggleStatus(spot) {
    const newStatus =
      spot.status === "AVAILABLE" ? "OUT_OF_SERVICE" : "AVAILABLE";
    try {
      setError("");
      await updateSpotStatus(spot.id, newStatus);
      await loadSpots();
    } catch (err) {
      setError(err.message);
    }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "number", label: "Número" },
    {
      key: "status",
      label: "Estado",
      render: (spot) => <StatusBadge status={spot.status} />,
    },
    {
      key: "actions",
      label: "Acciones",
      render: (spot) => (
        <Button
          variant={spot.status === "AVAILABLE" ? "danger" : "secondary"}
          onClick={() => handleToggleStatus(spot)}
        >
          {spot.status === "AVAILABLE" ? "Dar de baja" : "Reactivar"}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <h1>Espacios</h1>

      <ErrorMessage message={error} />

      <div className="section form">
        <h2>Nuevo espacio</h2>
        <div className="form-group">
          <label>Número</label>
          <input
            type="number"
            value={newNumber}
            onChange={(e) => setNewNumber(e.target.value)}
            placeholder="Ej: 6"
          />
        </div>
        <Button onClick={handleCreate}>Crear espacio</Button>
      </div>

      {loading ? (
        <Loading />
      ) : (
        <Table
          columns={columns}
          rows={spots}
          emptyMessage="No hay espacios cargados"
        />
      )}
    </div>
  );
}