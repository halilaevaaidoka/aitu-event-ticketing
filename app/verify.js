require("dotenv").config({ quiet: true });

const { MongoClient } = require("mongodb");

async function main() {
    const client = new MongoClient(process.env.MONGODB_URI);

    try {
        await client.connect();

        const db = client.db("aitu_ticketing");

        const events = await db.collection("events").find().toArray();
        const venues = await db.collection("venues").find().toArray();
        const attendees = await db.collection("attendees").find().toArray();
        const orders = await db.collection("orders").find().toArray();

        const orphaned = orders.filter(o => {
            const event = events.find(e => e._id.equals(o.eventId));

            return !event ||
                !event.ticketTiers.some(t => t._id.equals(o.tierId)) ||
                !attendees.some(a => a._id.equals(o.attendeeId));
        });

        const inconsistent = events.filter(e => {
            const venue = venues.find(v => v._id.equals(e.venueId));

            return !venue ||
                venue.name !== e.venueName ||
                Number(e.availableTotal) !== e.ticketTiers.reduce(
                    (sum, t) => sum + Number(t.available), 0
                ) ||
                e.ticketTiers.some(t =>
                    Number(t.available) < 0 ||
                    Number(t.available) > Number(t.capacity)
                );
        });

        console.log("Events:", events.length);
        console.log("Venues:", venues.length);
        console.log("Attendees:", attendees.length);
        console.log("Orders:", orders.length);
        console.log("Broken references:", orphaned.length);
        console.log("Inconsistent events:", inconsistent.length);

        console.log("Event months:",
            [...new Set(events.map(e =>
                e.startDate.toISOString().slice(0, 7)
            ))]
        );

    } finally {
        await client.close();
    }
}

main().catch(console.error);
