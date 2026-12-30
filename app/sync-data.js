require("dotenv").config();

const fs = require("node:fs");
const { MongoClient, BSON } = require("mongodb");

async function main() {
    const client = new MongoClient(process.env.MONGODB_URI);

    try {
        await client.connect();

        const db = client.db("aitu_ticketing");

        await client.withSession(async session => {
            await session.withTransaction(async () => {
                for (const name of ["events", "orders"]) {

                    const docs = BSON.EJSON.parse(
                        fs.readFileSync(
                            `data/generated/${name}.json`,
                            "utf8"
                        ),
                        { relaxed: false }
                    );

                    if (name === "events") {
    const venues = await db.collection("venues")
        .find({}, { session }).toArray();

    const names = new Map(
        venues.map(v => [v._id.toString(), v.name])
    );

    for (const doc of docs) {
        doc.venueName = names.get(doc.venueId.toString());
    }
}

                    const result = await db.collection(name).bulkWrite(
                        docs.map(doc => ({
                            replaceOne: {
                                filter: { _id: doc._id },
                                replacement: doc
                            }
                        })),
                        { session }
                    );

                    if (result.matchedCount !== docs.length) {
                        throw new Error("Document IDs do not match");
                    }

                    console.log(name, result.matchedCount);
                }
            });
        });

        console.log("Synchronization completed!");
    } finally {
        await client.close();
    }
}

main().catch(console.error);