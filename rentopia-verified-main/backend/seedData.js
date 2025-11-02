const mongoose = require('mongoose');
const Car = require('./models/Car');
require('dotenv').config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');
        return true;
    } catch (error) {
        console.error('MongoDB connection error:', error);
        return false;
    }
};

const sampleCars = [
    {
        name: "Toyota Camry",
        image_url: "toyota-camry.jpg",
        price_per_day: 2500,
        car_type: "Sedan",
        fuel_type: "Petrol",
        transmission: "Automatic",
        seats: 5,
        available: true
    },
    {
        name: "Honda CR-V",
        image_url: "honda-crv.jpg",
        price_per_day: 3000,
        car_type: "SUV",
        fuel_type: "Petrol",
        transmission: "Automatic",
        seats: 7,
        available: true
    },
    {
        name: "Mercedes-Benz E-Class",
        image_url: "mercedes-e-class.jpg",
        price_per_day: 5000,
        car_type: "Luxury",
        fuel_type: "Diesel",
        transmission: "Automatic",
        seats: 5,
        available: true
    },
    {
        name: "Hyundai i20",
        image_url: "hyundai-i20.jpg",
        price_per_day: 1800,
        car_type: "Hatchback",
        fuel_type: "Petrol",
        transmission: "Manual",
        seats: 5,
        available: true
    },
    {
        name: "BMW 3 Series",
        image_url: "bmw-3-series.jpg",
        price_per_day: 6000,
        car_type: "Luxury",
        fuel_type: "Petrol",
        transmission: "Automatic",
        seats: 5,
        available: true
    },
    {
        name: "Toyota Fortuner",
        image_url: "toyota-fortuner.jpg",
        price_per_day: 4500,
        car_type: "SUV",
        fuel_type: "Diesel",
        transmission: "Automatic",
        seats: 7,
        available: true
    },
    {
        name: "Audi Q7",
        image_url: "audi-q7.jpg",
        price_per_day: 8000,
        car_type: "Luxury SUV",
        fuel_type: "Diesel",
        transmission: "Automatic",
        seats: 7,
        available: true
    },
    {
        name: "Renault Duster",
        image_url: "renault-duster.jpg",
        price_per_day: 2200,
        car_type: "SUV",
        fuel_type: "Diesel",
        transmission: "Manual",
        seats: 5,
        available: true
    },
    {
        name: "Skoda Octavia",
        image_url: "skoda-octavia.jpg",
        price_per_day: 3600,
        car_type: "Sedan",
        fuel_type: "Diesel",
        transmission: "Automatic",
        seats: 5,
        available: true
    }
];

const seedDatabase = async () => {
    try {
        const connected = await connectDB();
        if (!connected) {
            throw new Error('Failed to connect to MongoDB');
        }

        // Clear existing cars
        await Car.deleteMany({});
        console.log('Cleared existing cars');

        // Add new cars
        const result = await Car.insertMany(sampleCars);
        console.log('Sample cars added successfully:', result.length, 'cars');

        await mongoose.connection.close();
        console.log('Database connection closed');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
