import { Link } from "react-router-dom";

export default function NotFoundPage() {
    return (
        <div>
            <h1>404 - Pagina no encontrada</h1>
            <p className="subtitle">La ruta que buscas no existe</p>
            <Link to="/">Volver al inicio</Link>
        </div>
    );
}