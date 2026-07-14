import { useState } from "react";
import { checkIn } from "../services/api";
import Button from "../components/Button";
import ErrorMessage from "../components/ErrorMessage";

const EMPTY_FORM = { licensePlate: "", ownerName: "", type: "CAR" };

export default function SessionFormPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [showNewVehicleFields, setShowNewVehicleFields] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleCheckIn() {
    if (!form.licensePlate.trim()) {
      setError("La patente es requerida");
      return;
    }

    const body = { licensePlate: form.licensePlate.trim() };
    if (showNewVehicleFields) {
      if (!form.ownerName.trim()) {
        setError("Para un vehículo nuevo, el dueño es requerido");
        return;
      }
      body.ownerName = form.ownerName.trim();
      body.type = form.type;
    }

    try {
      setSubmitting(true)
      setError("");
      setResult(null);
      const session = await checkIn(body);
      setResult(session);
      setForm(EMPTY_FORM);
      setShowNewVehicleFields(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1>Ingreso de porton</h1>
      <p className="subtitle">Registrar el ingreso de un vehiculo</p>

      <ErrorMessage message={error} />

      {result && (
        <div className="success-box">
          ✅ Ingreso registrado — Sesion #{result.id}, espacio{" "}
          {result.spot?.number}
          {result.subscription ? " (abonado)" : " (ocasional)"}
        </div>
      )}

      <div className="section form">
        <div className="form-group">
          <label>Patente</label>
          <input
            name="licensePlate"
            value={form.licensePlate}
            onChange={handleChange}
            placeholder="Ej: AB123CD"
          />
        </div>

        <div className="form-group checkbox-group">
          <label>
            <input
              type="checkbox"
              checked={showNewVehicleFields}
              onChange={(e) => setShowNewVehicleFields(e.target.checked)}
            />
            {" "}Es un vehiculo nuevo (no registrado)
          </label>
        </div>

        {showNewVehicleFields && (
          <>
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
          </>
        )}

        <Button onClick={handleCheckIn} disabled={submitting}>
          {submitting ? "Registrando..." : "Registrar ingreso"}
        </Button>
      </div>
    </div>
  );
}