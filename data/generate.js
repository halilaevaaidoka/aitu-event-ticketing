const fs = require("node:fs");
const { BSON, ObjectId, Decimal128, Int32 } = require("mongodb");

const { EJSON } = BSON;

const venues = [];
const events = [];
const attendees = [];
const orders = [];

const id = () => new ObjectId();
const int = (n) => new Int32(n);
const money = (n) => Decimal128.fromString(n.toFixed(2));

// Venues
for (let i = 0; i < 10; i++) {
    venues.push({
        _id: id(),
        name: `AITU Hall ${i + 1}`,
        address: `Astana IT University, Room ${101 + i}`,
        capacity: int(150 + i * 10)
    });
}

// Attendees
const names = [
    "Aida", "Assiya", "Dana", "Alina",
    "Aruzhan", "Dias", "Alikhan", "Arman"
];

const surnames = [
    "Serikov", "Omarov", "Akhmetov",
    "Sultanov", "Askarov"
];

for (let i = 0; i < 120; i++) {
    const name = names[i % names.length];
    const surname = surnames[Math.floor(i / 8) % 5];

    attendees.push({
        _id: id(),
        name: `${name} ${surname}`,
        email: `student${i + 1}@example.com`,
        group: `SE-25${String(i % 10 + 1).padStart(2, "0")}`
    });
}

// Events
const categories = [
    "lecture", "workshop", "concert",
    "hackathon", "sport"
];

const titles = [
    "Robotics Conference",
    "AI Workshop",
    "Music Festival",
    "Coding Hackathon",
    "Sports Tournament"
];

for (let i = 0; i < 24; i++) {
    const venue = venues[i % venues.length];

    events.push({
        _id: id(),
        title: `${titles[i % 5]} ${i + 1}`,
        category: categories[i % 5],
        startDate: new Date(Date.UTC(2027, 0, i + 5, 10)),
        status: "published",
        venueId: venue._id,
        venueName: venue.name,
        ticketTiers: [
            {
                _id: id(),
                name: "Standard",
                price: money(2000),
                capacity: int(100),
                available: int(100)
            },
            {
                _id: id(),
                name: "Premium",
                price: money(3500),
                capacity: int(30),
                available: int(30)
            }
        ],
        availableTotal: int(130)
    });
}

// Orders
for (let i = 0; i < 150; i++) {
    const event = events[i % events.length];
    const attendee = attendees[i % attendees.length];
    const tier = event.ticketTiers[Math.floor(i / events.length) % 2];

    const quantity = i % 3 === 0 ? 2 : 1;
    const price = Number(tier.price.toString());

    orders.push({
        _id: id(),
        bookingRef: id(),
        eventId: event._id,
        tierId: tier._id,
        attendeeId: attendee._id,
        quantity: int(quantity),
        unitPrice: money(price),
        totalPrice: money(quantity * price),
        status: "confirmed",
        createdAt: new Date(Date.UTC(2026, 11, 30))
    });

    tier.available = int(Number(tier.available.valueOf()) - quantity);

    event.availableTotal = int(
        Number(event.availableTotal.valueOf()) - quantity
    );
}

// Export Extended JSON
fs.mkdirSync("data/generated", { recursive: true });

const collections = {
    venues,
    events,
    attendees,
    orders
};

for (const [name, documents] of Object.entries(collections)) {
    fs.writeFileSync(
        `data/generated/${name}.json`,
        EJSON.stringify(documents, null, 2, { relaxed: false })
    );

    console.log(`${name}: ${documents.length}`);
}