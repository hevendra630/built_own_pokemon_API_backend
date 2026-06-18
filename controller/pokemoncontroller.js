const Pokemon = require("../models/Pokimon");


exports.createPokemon = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "arey upload an image" });

        const pokemon = await Pokemon.create({
            name: req.body.name,
            type: req.body.type,
            hp: Number(req.body.hp),
            attack: Number(req.body.attack),
            defense: Number(req.body.defense),
            speed: Number(req.body.speed),
            description: req.body.description,
            image: req.file.path 
        });
        res.status(201).json({ message: "Pokémon added!", pokemon });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


exports.getAllPokemon = async (req, res) => {
    try {
        const pokemons = await Pokemon.find();
        res.status(200).json(pokemons);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


exports.getPokemonById = async (req, res) => {
    try {
        const pokemon = await Pokemon.findById(req.params.id);
        if (!pokemon) return res.status(404).json({ message: "Pokémon not found" });
        res.status(200).json(pokemon);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


exports.updatePokemon = async (req, res) => {
    try {
        const updateData = { ...req.body };
        
        if (updateData.hp !== undefined) updateData.hp = Number(updateData.hp);
        if (updateData.attack !== undefined) updateData.attack = Number(updateData.attack);
        if (updateData.defense !== undefined) updateData.defense = Number(updateData.defense);
        if (updateData.speed !== undefined) updateData.speed = Number(updateData.speed);

        if (req.file) {
            updateData.image = req.file.path;
        }

        const pokemon = await Pokemon.findByIdAndUpdate(req.params.id, updateData, { new: true });
        if (!pokemon) return res.status(404).json({ message: "Pokémon not found" });

        res.status(200).json({ message: "Pokémon updated successfully", pokemon });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


exports.deletePokemon = async (req, res) => {
    try {
        const pokemon = await Pokemon.findByIdAndDelete(req.params.id);
        if (!pokemon) return res.status(404).json({ message: "Pokémon not found" });
        res.status(200).json({ message: "Pokémon successfully deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};