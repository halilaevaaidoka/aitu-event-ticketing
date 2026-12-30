// Q10 (Operation 7): Delete draft events
require("dotenv").config({ quiet: true });

const { MongoClient, ObjectId } = require("mongodb");

async function main() {
    const client = new MongoClient(process.env.MONGODB_URI);

    try {
        await client.connect();
        const db = client.db("aitu_ticketing");

        // Q10: Delete unused draft events
        const ids = [
            new ObjectId("67f100000000000000000001"),
            new ObjectId("67f100000000000000000002")
        ];

        if (await db.collection("orders").countDocuments({
            eventId: { $in: ids }
        }) === 0) {
            const result = await db.collection("events").deleteMany({
                _id: { $in: ids },
                status: "draft"
            });

            console.log("Q10 - Deleted:", result.deletedCount);
        }

        
    } finally {
        await client.close();
    }
}

main().catch(console.error);