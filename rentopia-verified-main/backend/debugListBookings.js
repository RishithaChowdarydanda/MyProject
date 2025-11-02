const mongoose = require('mongoose');
// Ensure Car model is registered before populating
const Car = require('./models/Car');
const Booking = require('./models/Booking');
require('dotenv').config();

async function list() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const bookings = await Booking.find().populate('carId').limit(50);
    console.log('Bookings found:', bookings.length);
    bookings.forEach(b => {
      console.log('---');
      console.log('id:', b._id.toString());
      console.log('contactNumber:', b.contactNumber);
      console.log('customerName:', b.customerName);
      console.log('car:', b.carId && b.carId.name);
      console.log('pickupDate:', b.pickupDate);
      console.log('dropDate:', b.dropDate);
      console.log('totalAmount:', b.totalAmount);
    });
    await mongoose.connection.close();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

list();
