require("dotenv").config();

const { MongoClient } = require("mongodb");

async function main() {
    const client = new MongoClient(process.env.MONGODB_URI);

    try {
        await client.connect();
        console.log("MongoDB connected successfully!");

        const count = await client
            .db("aitu_ticketing")
            .collection("orders")
            .countDocuments();

        console.log("Orders:", count);
    } finally {
        await client.close();
    }
}

main().catch(error => console.log(error.message));