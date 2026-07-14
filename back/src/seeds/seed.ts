import "reflect-metadata";
import { AppDataSource } from "../config/data-source";
import { Rate } from "../entities/Rate";
import { ParkingSpot, ParkingSpotStatus } from "../entities/ParkingSpot";
import { Vehicle, VehicleType, VehicleStatus } from "../entities/Vehicle";
import { Subscription, SubscriptionStatus } from "../entities/Subscription";
import { ParkingSession, ParkingSessionStatus } from "../entities/ParkingSession";

async function seed() {
    await AppDataSource.initialize();
    console.log("Iniciando seed...");

    const rateRepo = AppDataSource.getRepository(Rate);
    const spotRepo = AppDataSource.getRepository(ParkingSpot);
    const vehicleRepo = AppDataSource.getRepository(Vehicle);
    const subRepo = AppDataSource.getRepository(Subscription);
    const sessionRepo = AppDataSource.getRepository(ParkingSession);

    // TARIFAS ( 1 por tipo )
    const ratesData = [
        { vehicleType: VehicleType.CAR, hourlyRate: 500, monthlyRate: 80000 },
        { vehicleType: VehicleType.MOTORCYCLE, hourlyRate: 300, monthlyRate: 50000 },
        { vehicleType: VehicleType.PICKUP, hourlyRate: 700, monthlyRate: 110000 },
    ];
    for (const data of ratesData) {
        let rate = await rateRepo.findOneBy({ vehicleType: data.vehicleType });
        if (!rate) {
            rate = rateRepo.create(data);
            await rateRepo.save(rate);
        }
    }
    console.log("Tarifas listas");


    // ESPACIOS ( 5 y 1 OUT_OF_SERVICE )
    const spotsData = [
        { number: 1, status: ParkingSpotStatus.AVAILABLE },
        { number: 2, status: ParkingSpotStatus.AVAILABLE },
        { number: 3, status: ParkingSpotStatus.AVAILABLE },
        { number: 4, status: ParkingSpotStatus.AVAILABLE },
        { number: 5, status: ParkingSpotStatus.OUT_OF_SERVICE },
    ];
    for (const data of spotsData) {
        let spot = await spotRepo.findOneBy({ number: data.number });
        if (!spot) {
            spot = spotRepo.create(data);
            await spotRepo.save(spot);
        }
    }
    console.log("Espacios listos");

    // VEHICULOS ( 4 y 1 BLOCKED )
    const vehiclesData = [
        { licensePlate: "AA123BB", ownerName: "Juan Perez", type: VehicleType.CAR, status: VehicleStatus.ACTIVE },
        { licensePlate: "CC456DD", ownerName: "Maria Lopez", type: VehicleType.MOTORCYCLE, status: VehicleStatus.ACTIVE },
        { licensePlate: "EE789FF", ownerName: "Carlos Ruiz", type: VehicleType.PICKUP, status: VehicleStatus.ACTIVE },
        { licensePlate: "GG012HH", ownerName: "Ana Torres", type: VehicleType.CAR, status: VehicleStatus.BLOCKED },
    ];
    for (const data of vehiclesData) {
        let vehicle = await vehicleRepo.findOneBy({ licensePlate: data.licensePlate });
        if (!vehicle) {
            vehicle = vehicleRepo.create(data);
            await vehicleRepo.save(vehicle);
        }
    }
    console.log("Vehiculos listos");

    // ABONO (1 ACTIVE desde principios de mes )
    const now = new Date();
    const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const endOfSubscription = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));

    const subscribedVehicle = await vehicleRepo.findOneBy({ licensePlate: "AA123BB" });
    const subscribedSpot = await spotRepo.findOneBy({ number: 1 });
    const carRate = await rateRepo.findOneBy({ vehicleType: VehicleType.CAR });

    if (!subscribedVehicle || !subscribedSpot || !carRate) {
        throw new Error("Faltan datos base para crear el abono");
    }

    let subscription = await subRepo.findOne({
        where: { 
            vehicle: { id: subscribedVehicle.id }, 
            status: SubscriptionStatus.ACTIVE }, 
            relations: { vehicle: true },
    });
    if (!subscription) {
        subscription = subRepo.create({
            startDate: startOfMonth,
            endDate: endOfSubscription,
            amountDue: Number(carRate.monthlyRate),
            status: SubscriptionStatus.ACTIVE,
            vehicle: subscribedVehicle,
            spot: subscribedSpot,
        });
        await subRepo.save(subscription);
    }
    console.log("Abono listo");

    // SESIONES (4)
    const occasionalVehicle = await vehicleRepo.findOneBy({ licensePlate: "CC456DD" });
    const occasionalSpot = await spotRepo.findOneBy({ number: 2 });
    const motoRate = await rateRepo.findOneBy({ vehicleType: VehicleType.MOTORCYCLE });

    if (!occasionalVehicle || !occasionalSpot || !motoRate) {
        throw new Error("Faltan datos base para crear las sesiones");
    }

    const HOUR = 60 * 60 * 1000;
    const DAY = 24 * HOUR;

    // idempotencia de sesiones, si ya hay sesiones asumimos que el bloque ya corrio
    const existingSessions = await sessionRepo.count();
    if (existingSessions === 0) {
        // ocasional ACTIVE (entro hace 2h y sigue adentro)
        const s1 = sessionRepo.create({
            entryTime: new Date(Date.now() - 2 * HOUR),
            exitTime: null,
            status: ParkingSessionStatus.ACTIVE,
            vehicle: occasionalVehicle,
            spot: occasionalSpot,
            subscription: null,
        });

        // ocasional COMPLETED (entro hace 3h y salio recien)
        const entry2 = new Date(Date.now() - 3 * HOUR);
        const exit2 = new Date();
        const s2 = sessionRepo.create({
            entryTime: entry2,
            exitTime: exit2,
            amountDue: 3 * Number(motoRate.hourlyRate),
            status: ParkingSessionStatus.COMPLETED,
            vehicle: occasionalVehicle,
            spot: occasionalSpot,
            subscription: null,
        });

        // abonado COMPLETED de ayer
        const s3 = sessionRepo.create({
            entryTime: new Date(Date.now() - 1 * DAY - 4 * HOUR),
            exitTime: new Date(Date.now() - 1 * DAY - 1 * HOUR),
            amountDue: 0,
            status: ParkingSessionStatus.COMPLETED,
            vehicle: subscribedVehicle,
            spot: subscribedSpot,
            subscription: subscription,
        });

        // abonado COMPLETED de hoy ya finalizado
        const s4 = sessionRepo.create({
            entryTime: new Date(Date.now() - 5 * HOUR),
            exitTime: new Date(Date.now() - 2 * HOUR),
            amountDue: 0,
            status: ParkingSessionStatus.COMPLETED,
            vehicle: subscribedVehicle,
            spot: subscribedSpot,
            subscription: subscription,
        });

        await sessionRepo.save([s1, s2, s3, s4]);
    }
    console.log("Sesiones listas");

    await AppDataSource.destroy();
    console.log("Seed compleatdo");
}

seed().catch((error) => {
        console.error("Error en el seed: ", error);
        process.exit(1);
    });