import { useState, useEffect } from "react";
import { getRates, updateRate } from "../services/api";
import Button from "../components/Button";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

const TYPE_LABELS = {
  CAR: "Auto",
  MOTORCYCLE: "Moto",
  PICKUP: "Pickup",
};

export default function RatesPage() {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [edits, setEdits] = useState({});

  useEffect(() => {
    loadRates();
  }, []);

  async function loadRates() {
    try {
      setLoading(true);
      setError("");
      const data = await getRates();
      setRates(data);
      const initialEdits = {};
      data.forEach((rate) => {
        initialEdits[rate.id] = {
          hourlyRate: rate.hourlyRate,
          monthlyRate: rate.monthlyRate,
        };
      });
      setEdits(initialEdits);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleEditChange(id, field, value) {
    setEdits((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  }

  async function handleSave(id) {
    const edit = edits[id];
    try {
      setError("");
      await updateRate(id, {
        hourlyRate: Number(edit.hourlyRate),
        monthlyRate: Number(edit.monthlyRate),
      });
      await loadRates();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <Loading />;

  return (
    <div>
      <h1>Tarifas</h1>

      <ErrorMessage message={error} />

      <table className="table">
        <thead>
          <tr>
            <th>Tipo</th>
            <th>Tarifa por hora</th>
            <th>Tarifa mensual</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {rates.map((rate) => (
            <tr key={rate.id}>
              <td>{TYPE_LABELS[rate.vehicleType] || rate.vehicleType}</td>
              <td>
                <input
                  type="number"
                  className="inline-input"
                  value={edits[rate.id]?.hourlyRate ?? ""}
                  onChange={(e) =>
                    handleEditChange(rate.id, "hourlyRate", e.target.value)
                  }
                />
              </td>
              <td>
                <input
                  type="number"
                  className="inline-input"
                  value={edits[rate.id]?.monthlyRate ?? ""}
                  onChange={(e) =>
                    handleEditChange(rate.id, "monthlyRate", e.target.value)
                  }
                />
              </td>
              <td>
                <Button onClick={() => handleSave(rate.id)}>Guardar</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}