const request = require("supertest");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const app = require("../index");
const User = require("../models/User");
const Pokemon = require("../models/Pokimon");

// Set environment to test
process.env.NODE_ENV = "test";
jest.setTimeout(30000);

describe("Pokemon Management API Integration Tests", () => {
    let token;
    let pokemonId;
    let testUsername = `testuser_${Date.now()}`;
    const testPassword = "testpassword123";
    const uploadedFiles = [];

    beforeAll(async () => {
        // Ensure connection is open
        if (mongoose.connection.readyState === 0) {
            const uri = process.env.MONGO_URI || "mongodb+srv://mulubage_db_user:Tp0EuEKRBK7vrBv9@batch4.5yb1q2z.mongodb.net/?appName=batch4";
            await mongoose.connect(uri);
        }
        // Clean up test users and pokemons from previous runs if any
        await User.deleteMany({ username: { $regex: /^testuser_/ } });
    });

    afterAll(async () => {
        // Clean up database entries created during this run
        await User.deleteMany({ username: testUsername });
        if (pokemonId) {
            await Pokemon.findByIdAndDelete(pokemonId);
        }

        // Close connection
        await mongoose.connection.close();

        // Clean up uploaded files
        uploadedFiles.forEach(file => {
            if (fs.existsSync(file)) {
                try {
                    fs.unlinkSync(file);
                } catch (e) {
                    console.error("Failed to delete test file:", file, e.message);
                }
            }
        });
    });

    describe("Auth Endpoints", () => {
        it("should register a new user successfully", async () => {
            const res = await request(app)
                .post("/api/auth/register")
                .send({ username: testUsername, password: testPassword });

            expect(res.status).toBe(201);
            expect(res.body).toHaveProperty("message", "User registered successfully");
            expect(res.body).toHaveProperty("userId");
        });

        it("should not register a user with a duplicate username", async () => {
            const res = await request(app)
                .post("/api/auth/register")
                .send({ username: testUsername, password: testPassword });

            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty("message", "Username already taken");
        });

        it("should login the registered user and return a JWT token", async () => {
            const res = await request(app)
                .post("/api/auth/login")
                .send({ username: testUsername, password: testPassword });

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty("message", "Login successful");
            expect(res.body).toHaveProperty("token");
            token = res.body.token;
        });

        it("should reject login with incorrect credentials", async () => {
            const res = await request(app)
                .post("/api/auth/login")
                .send({ username: testUsername, password: "wrongpassword" });

            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty("message", "Invalid credentials");
        });
    });

    describe("Pokemon Endpoints", () => {
        it("should list all pokemon (even if empty or populated)", async () => {
            const res = await request(app)
                .get("/api/pokemon/get/products");

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
        });

        it("should prevent adding a pokemon without authorization", async () => {
            const res = await request(app)
                .post("/api/pokemon/add/products")
                .send({ name: "Pikachu", type: "Electric", hp: 35, attack: 55, defense: 40, speed: 90 });

            expect(res.status).toBe(401);
        });

        it("should fail to add a pokemon if image file is missing", async () => {
            const res = await request(app)
                .post("/api/pokemon/add/products")
                .set("Authorization", `Bearer ${token}`)
                .send({ name: "Pikachu", type: "Electric", hp: 35, attack: 55, defense: 40, speed: 90 });

            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty("message", "arey upload an image");
        });

        it("should add a pokemon successfully when authenticated and correct parameters are sent", async () => {
            const res = await request(app)
                .post("/api/pokemon/add/products")
                .set("Authorization", `Bearer ${token}`)
                .attach("image", Buffer.from("dummy content"), "pikachu.png")
                .field("name", "Pikachu")
                .field("type", "Electric")
                .field("hp", 35)
                .field("attack", 55)
                .field("defense", 40)
                .field("speed", 90)
                .field("description", "An electric-type Pokemon");

            expect(res.status).toBe(201);
            expect(res.body).toHaveProperty("message", "Pokémon added!");
            expect(res.body).toHaveProperty("pokemon");
            expect(res.body.pokemon).toHaveProperty("_id");
            expect(res.body.pokemon.name).toBe("Pikachu");
            expect(res.body.pokemon.hp).toBe(35);
            expect(res.body.pokemon.image).toBeDefined();

            pokemonId = res.body.pokemon._id;
            uploadedFiles.push(res.body.pokemon.image);
        });

        it("should get a specific pokemon by ID", async () => {
            const res = await request(app)
                .get(`/api/pokemon/get/products/${pokemonId}`);

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty("_id", pokemonId);
            expect(res.body.name).toBe("Pikachu");
        });

        it("should return 404 for a non-existent pokemon ID", async () => {
            const fakeId = new mongoose.Types.ObjectId().toString();
            const res = await request(app)
                .get(`/api/pokemon/get/products/${fakeId}`);

            expect(res.status).toBe(404);
            expect(res.body).toHaveProperty("message", "Pokémon not found");
        });

        it("should update pokemon text fields and image", async () => {
            const res = await request(app)
                .put(`/api/pokemon/update/products/${pokemonId}`)
                .set("Authorization", `Bearer ${token}`)
                .attach("image", Buffer.from("updated dummy content"), "raichu.png")
                .field("name", "Raichu")
                .field("hp", 60);

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty("message", "Pokémon updated successfully");
            expect(res.body.pokemon.name).toBe("Raichu");
            expect(res.body.pokemon.hp).toBe(60);
            
            if (res.body.pokemon.image) {
                uploadedFiles.push(res.body.pokemon.image);
            }
        });

        it("should prevent updating pokemon without authorization", async () => {
            const res = await request(app)
                .put(`/api/pokemon/update/products/${pokemonId}`)
                .send({ name: "Pikachu" });

            expect(res.status).toBe(401);
        });

        it("should prevent deleting pokemon without authorization", async () => {
            const res = await request(app)
                .delete(`/api/pokemon/del/products/${pokemonId}`);

            expect(res.status).toBe(401);
        });

        it("should delete pokemon successfully when authorized", async () => {
            const res = await request(app)
                .delete(`/api/pokemon/del/products/${pokemonId}`)
                .set("Authorization", `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty("message", "Pokémon successfully deleted");

            // Verify it was deleted
            const checkRes = await request(app)
                .get(`/api/pokemon/get/products/${pokemonId}`);
            expect(checkRes.status).toBe(404);
        });
    });
});
