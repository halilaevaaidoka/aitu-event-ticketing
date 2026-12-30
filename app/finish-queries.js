require("dotenv").config({ quiet: true });

const { MongoClient, ObjectId } = require("mongodb");

async function main() {
    const client = new MongoClient(process.env.MONGODB_URI);

    try {
        await client.connect();
        const db = client.db("aitu_ticketing");

        // Q9: Sales statistics
        const sales = await db.collection("orders").aggregate([
            { $match: { status: { $not: { $eq: "cancelled" } } } },
            {
                $group: {
                    _id: "$eventId",
                    ticketsSold: { $sum: "$quantity" },
                    revenue: { $sum: "$totalPrice" }
                }
            },
            { $sort: { revenue: -1 } },
            { $limit: 5 }
        ]).toArray();

        console.log("Q9 - Sales:");
        console.log(sales);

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

        // Final counts
        for (const name of ["events", "venues", "attendees", "orders"]) {
            console.log(name, await db.collection(name).countDocuments());
        }
    } finally {
        await client.close();
    }
}

main().catch(console.error);