const express = require("express");
const router = express.Router();
const pokemonCtrl = require("../controller/pokemoncontroller");
const protect = require("../middleware/authmiddleware");
const upload = require("../middleware/uploadmiddleware");


router.get("/get/products", pokemonCtrl.getAllPokemon);
router.get("/get/products/:id", pokemonCtrl.getPokemonById);


router.post("/add/products", protect, upload.single("image"), pokemonCtrl.createPokemon);
router.put("/update/products/:id", protect, upload.single("image"), pokemonCtrl.updatePokemon);
router.delete("/del/products/:id", protect, pokemonCtrl.deletePokemon);

module.exports = router;