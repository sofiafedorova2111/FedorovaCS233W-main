const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    itemName: {type:String, required:true, trim:true},
    section: {type:String, required:true},
    price: { type: Number, required: true, min: 0 },
    coupon: { type: Boolean, default: false },
    dateAdded: { type: Date, default: Date.now }
  
})
console.log("Using MongoDB route");
module.exports = mongoose.model('Item', itemSchema);