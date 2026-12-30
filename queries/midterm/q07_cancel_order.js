// Midterm workload query: cancel
require("dotenv").config({ quiet: true });

const { MongoClient, ObjectId, Int32 } = require("mongodb");

const client = new MongoClient(process.env.MONGODB_URI);
const ref = new ObjectId("67f100000000000000000010");

async function main() {
    await client.connect();

    const db = client.db("aitu_ticketing");
    const action = "cancel";

    try {
// UPDATE: Cancel order
        if (action === "cancel") {
            await client.withSession(async session => {
                await session.withTransaction(async () => {
                    const order = await db.collection("orders")
                        .findOne({
                            bookingRef: ref,
                            status: "confirmed"
                        }, { session });

                    if (!order) {
                        console.log("No confirmed order found");
                        return;
                    }

                    await db.collection("orders").updateOne(
                        { _id: order._id },
                        { $set: { status: "cancelled" } },
                        { session }
                    );

                    const quantity = new Int32(Number(order.quantity));

                    const result = await db.collection("events")
                        .updateOne(
                            {
                                _id: order.eventId,
                                "ticketTiers._id": order.tierId
                            },
                            {
                                $inc: {
                                    "ticketTiers.$.available": quantity,
                                    availableTotal: quantity
                                }
                            },
                            { session }
                        );

                    if (result.matchedCount !== 1) {
                        throw Error("Ticket tier not found");
                    }
                });
            });

            console.log("Cancellation transaction completed");
        }

        
    } finally {
        await client.close();
    }
}

main().catch(console.error);
