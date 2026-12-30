require("dotenv").config({ quiet: true });

const { MongoClient, ObjectId, Int32 } = require("mongodb");

const client = new MongoClient(process.env.MONGODB_URI);
const ref = new ObjectId("67f100000000000000000010");

async function main() {
    await client.connect();

    const db = client.db("aitu_ticketing");
    const action = process.argv[2];

    try {
        // READ: Browse published events
        if (action === "read") {
            const events = await db.collection("events")
                .find({ status: "published" })
                .sort({ startDate: 1 })
                .limit(5)
                .toArray();

            console.log(events.map(e => e.title));
        }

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
