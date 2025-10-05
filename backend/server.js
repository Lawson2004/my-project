require("dotenv").config({ debug: true });

const express = require("express");
const mongoose = require("mongoose");
const { ApolloServer } = require("apollo-server-express");
const jwt = require("jsonwebtoken");
const { typeDefs, resolvers } = require("./graphql");

async function startServer() {
    const app = express();

    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    const server = new ApolloServer({
        typeDefs,
        resolvers,
        context: ({ req }) => {
            const token = req.headers.authorization || "";
            if (token) {
                try {
                    const user = jwt.verify(token, process.env.JWT_SECRET);
                    return { user };
                } catch (err) {
                    console.error("JWT error:", err.message);
                }
            }
            return {};
        },
    });

    await server.start();
    server.applyMiddleware({ app });

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () =>
        console.log(`🚀 Server ready at http://localhost:${PORT}${server.graphqlPath}`)
    );
}

startServer();