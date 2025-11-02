const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const Car = require('./models/Car');
const Booking = require('./models/Booking');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files
app.use('/images', express.static(path.join(__dirname, '../public/images'), {
    setHeaders: (res, filePath) => {
        console.log('Serving file:', filePath);
        if (filePath.endsWith('.jpg')) {
            res.set('Content-Type', 'image/jpeg');
        } else if (filePath.endsWith('.svg')) {
            res.set('Content-Type', 'image/svg+xml');
        }
        res.set('Cache-Control', 'no-cache');
        res.set('Access-Control-Allow-Origin', '*');
    }
}));

// Routes
app.get('/api/cars', async (req, res) => {
    try {
        const cars = await Car.find().sort({ created_at: -1 });
        res.json(cars);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/api/cars/:id', async (req, res) => {
    try {
        console.log('Fetching car with ID:', req.params.id); // Debug log
        const car = await Car.findById(req.params.id);
        if (!car) {
            console.log('Car not found for ID:', req.params.id); // Debug log
            return res.status(404).json({ message: 'Car not found' });
        }
        console.log('Found car:', car); // Debug log
        res.json(car);
    } catch (error) {
        console.error('Error fetching car:', error); // Debug log
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid car ID format' });
        }
        res.status(500).json({ message: error.message });
    }
});

app.post('/api/cars', async (req, res) => {
    try {
        const car = new Car(req.body);
        const savedCar = await car.save();
        res.status(201).json(savedCar);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Booking routes
app.post('/api/bookings', async (req, res) => {
    try {
        console.log('Received booking request:', req.body);
        
        const {
            carId,
            customerName,
            contactNumber,
            governmentProof,
            governmentProofNumber,
            pickupDate,
            dropDate,
            pickupLocation,
            dropLocation,
            totalAmount
        } = req.body;

        // Input validation - make government proof optional
        if (!carId || !customerName || !contactNumber || !pickupDate || !dropDate || !pickupLocation || !dropLocation) {
            return res.status(400).json({ message: 'All required fields are required' });
        }

        // If government proof is provided, validate it; otherwise mark as not verified
        let isProofValid = false;
        if (governmentProof && governmentProofNumber) {
            isProofValid = await validateGovernmentProof(governmentProofNumber, governmentProof);
            if (!isProofValid) {
                return res.status(400).json({ message: 'Invalid government proof' });
            }
        }

        // Verify car exists and is available
        const car = await Car.findById(carId);
        if (!car) {
            return res.status(404).json({ message: 'Car not found' });
        }
        
        if (!car.available) {
            return res.status(400).json({ message: 'Car is not available for booking' });
        }

        try {
            const booking = new Booking({
                carId,
                customerName,
                contactNumber,
                governmentProof,
                governmentProofNumber,
                governmentProofVerified: !!isProofValid,
                pickupDate,
                dropDate,
                pickupLocation,
                dropLocation,
                totalAmount,
                status: 'confirmed'
            });

            console.log('Creating booking:', booking);

            const savedBooking = await booking.save();
            console.log('Booking saved:', savedBooking);

            // Update car availability
            car.available = false;
            await car.save();
            console.log('Car availability updated');

            res.status(201).json(savedBooking);
        } catch (error) {
            console.error('Error saving booking:', error);
            throw error;
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Get user bookings
app.get('/api/bookings/:contactNumber', async (req, res) => {
    try {
        const bookings = await Booking.find({ contactNumber: req.params.contactNumber })
            .populate('carId')
            .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Government proof validation function (mock implementation)
async function validateGovernmentProof(proofNumber, proofType) {
    // Mock validation - in a real app, this would call an external API
    if (!proofNumber) return false;
    
    switch (proofType.toLowerCase()) {
        case 'aadhar':
            return proofNumber.length === 12;
        case 'passport':
            return proofNumber.length === 8;
        case 'driving license':
            return proofNumber.length >= 8;
        default:
            return false;
    }
}

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});