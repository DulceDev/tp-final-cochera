import "reflect-metadata";
import express from "express";
import cors from "cors";
import * as dotenv from "dotenv";
import { AppDataSource } from "./config/data-source";
import spotRoutes from "./routes/spot.routes";
import vehicleRoutes from "./routes/vehicle.routes";
import rateRoutes from "./routes/rate.routes";
import subscriptionRoutes from "./routes/subscription.routes";
import sessionRoutes from "./routes/session.routes";
import reportRoutes from "./routes/report.routes";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/spots", spotRoutes);
app.use("/vehicles", vehicleRoutes);
app.use("/rates", rateRoutes);
app.use("/subscriptions", subscriptionRoutes);
app.use("/sessions", sessionRoutes);
app.use("/reports", reportRoutes);

const PORT = process.env.PORT || 3000;

AppDataSource.initialize()
    .then(() => {
        console.log("Base de datos conectada");
        app.listen(PORT, () => {
            console.log(`Servidor correindo en http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Error al conectar la base de datos:", error);
    });
