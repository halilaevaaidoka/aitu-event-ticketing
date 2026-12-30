// Midterm workload query: rename
require("dotenv").config({ quiet: true });

const { MongoClient, ObjectId, Int32 } = require("mongodb");

const client = new MongoClient(process.env.MONGODB_URI);
const ref = new ObjectId("67f100000000000000000010");

async function main() {
    await client.connect();

    const db = client.db("aitu_ticketing");
    const action = "rename";

    try {
// UPDATE: Synchronize copied venue names
        if (action === "rename") {
            await client.withSession(async session => {
                await session.withTransaction(async () => {
                    const venue = await db.collection("venues")
                        .findOne({ name: "AITU Hall 1" }, { session });

                    if (!venue) {
                        console.log("Venue already renamed or not found");
                        return;
                    }

                    const name = "AITU Main Conference Hall";

                    await db.collection("venues").updateOne(
                        { _id: venue._id },
                        { $set: { name } },
                        { session }
                    );

                    await db.collection("events").updateMany(
                        { venueId: venue._id },
                        { $set: { venueName: name } },
                        { session }
                    );
                });
            });

            console.log("Venue synchronization completed");
        }
    } finally {
        await client.close();
    }
}

main().catch(console.error);
