const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    image_url: {
        type: String,
        required: true
    },
    price_per_day: {
        type: Number,
        required: true
    },
    car_type: {
        type: String,
        required: true
    },
    fuel_type: {
        type: String,
        required: true
    },
    transmission: {
        type: String,
        required: true
    },
    seats: {
        type: Number,
        required: true
    },
    available: {
        type: Boolean,
        default: true
    },
    created_at: {
        type: Date,
        default: Date.now
    }
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

module.exports = mongoose.model('Car', carSchema);