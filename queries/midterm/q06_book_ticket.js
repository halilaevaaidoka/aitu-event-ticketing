// Midterm workload query: book
require("dotenv").config({ quiet: true });

const { MongoClient, ObjectId, Int32 } = require("mongodb");

const client = new MongoClient(process.env.MONGODB_URI);
const ref = new ObjectId("67f100000000000000000010");

async function main() {
    await client.connect();

    const db = client.db("aitu_ticketing");
    const action = "book";

    try {
// CREATE: Book a ticket
        if (action === "book") {
            await client.withSession(async session => {
                await session.withTransaction(async () => {
                    const existing = await db.collection("orders")
                        .findOne({ bookingRef: ref }, { session });

                    if (existing) {
                        console.log("Booking already exists");
                        return;
                    }

                    const attendee = await db.collection("attendees")
                        .findOne({}, { session });

                    const event = await db.collection("events")
                        .findOne({
                            status: "published",
                            ticketTiers: {
                                $elemMatch: { available: { $gt: 0 } }
                            }
                        }, { session });

                    if (!event || !attendee) {
                        throw Error("Booking unavailable");
                    }

                    const tier = event.ticketTiers.find(
                        t => Number(t.available) > 0
                    );

                    const updated = await db.collection("events")
                        .updateOne({
                            _id: event._id,
                            ticketTiers: {
                                $elemMatch: {
                                    _id: tier._id,
                                    available: { $gt: 0 }
                                }
                            }
                        }, {
                            $inc: {
                                "ticketTiers.$.available": new Int32(-1),
                                availableTotal: new Int32(-1)
                            }
                        }, { session });

                    if (updated.modifiedCount !== 1) {
                        throw Error("No tickets available");
                    }

                    await db.collection("orders").insertOne({
                        bookingRef: ref,
                        eventId: event._id,
                        tierId: tier._id,
                        attendeeId: attendee._id,
                        quantity: new Int32(1),
                        unitPrice: tier.price,
                        totalPrice: tier.price,
                        status: "confirmed",
                        createdAt: new Date()
                    }, { session });
                });
            });

            console.log("Booking transaction completed");
        }

        
    } finally {
        await client.close();
    }
}

main().catch(console.error);
