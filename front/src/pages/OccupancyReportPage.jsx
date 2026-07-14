import { useState, useEffect } from "react";
import { getOccupancyReport } from "../services/api";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

export default function OccupancyReportPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadReport();
  }, []);

  async function loadReport() {
    try {
      setLoading(true);
      setError("");
      const data = await getOccupancyReport();
      setReport(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;
  if (!report) return null;

  const outOfService =
    report.totalSpots - report.occupiedSpots - report.availableSpots;

  const pct = (n) =>
    report.totalSpots === 0 ? 0 : (n / report.totalSpots) * 100;

  return (
    <div>
      <div className="report-header">
        <h1>Reporte de ocupacion</h1>
      </div>

      <div className="report-grid">
        <div className="panel">
          <h2>Ocupacion actual</h2>
          <div className="occupancy-big">{report.occupancyPercentage}%</div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${report.occupancyPercentage}%` }}
            />
          </div>
          <p className="panel-note">
            {report.occupiedSpots} de {report.totalSpots} espacios ocupados
          </p>
        </div>

        <div className="panel panel-revenue">
          <h2>Recaudacion de hoy</h2>
          <div className="revenue-big">
            ${Number(report.revenueToday).toLocaleString("es-AR")}
          </div>
          <p className="panel-note">Sesiones ocasionales + abonos del dia</p>
        </div>
      </div>

      <div className="panel">
        <h2>Composicion de espacios</h2>
        <div className="seg-bar">
          {report.occupiedSpots > 0 && (
            <div
              className="seg seg-occupied"
              style={{ width: `${pct(report.occupiedSpots)}%` }}
            />
          )}
          {report.availableSpots > 0 && (
            <div
              className="seg seg-available"
              style={{ width: `${pct(report.availableSpots)}%` }}
            />
          )}
          {outOfService > 0 && (
            <div
              className="seg seg-oos"
              style={{ width: `${pct(outOfService)}%` }}
            />
          )}
        </div>

        <div className="legend">
          <div className="legend-item">
            <span className="dot dot-occupied" />
            Ocupados ({report.occupiedSpots})
          </div>
          <div className="legend-item">
            <span className="dot dot-available" />
            Disponibles ({report.availableSpots})
          </div>
          <div className="legend-item">
            <span className="dot dot-oos" />
            Fuera de servicio ({outOfService})
          </div>
        </div>
      </div>
    </div>
  );
}