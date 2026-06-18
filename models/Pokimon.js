const mongoose = require("mongoose");

const pokemonSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    type: {
        type: String,  
        required: true
    },

    hp: {
        type: Number,
        required: true
    },

    attack: {
        type: Number,
        required: true
    },

    defense: {
        type: Number,
        required: true
    },

    speed: {
        type: Number,
        required: true
    },

    image: {
        type: String
    },

    description: {
        type: String
    }
},
{
    timestamps: true
});

module.exports = mongoose.model("Pokemon", pokemonSchema);