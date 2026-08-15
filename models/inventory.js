import mongoose from "mongoose";
const Schema = mongoose.Schema;

const inventorySchema = new Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    category: {
        type: String,
        enum: ['BASE', 'SAUCE', 'CHEESE', 'VEGETABLE'],
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    stock: {
        type: Number,
        required: true,
        default: 0,
        min: 0,
    },
    reserved: {
        type: Number,
        default: 0,
        min: 0,
    },
    threshold: {
        type: Number,
        default: 20,
        min: 0,
    },
    price: {
        type: Number,
        required: true,
    },
    costPrice: {
        type: Number,
        required: true,
    },
    isAvailable: {
        type: Boolean,
        default: true,
    },
    lowStockNotified: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true,
});

export default mongoose.model('Inventory', inventorySchema);