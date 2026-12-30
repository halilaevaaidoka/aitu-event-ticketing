// Q9 (Operation 8): Sales statistics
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

        
    } finally {
        await client.close();
    }
}

main().catch(console.error);