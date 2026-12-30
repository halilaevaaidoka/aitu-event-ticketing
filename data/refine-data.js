const fs = require("node:fs");

const path = "data/generated/";

const events = JSON.parse(
    fs.readFileSync(path + "events.json")
);

const orders = JSON.parse(
    fs.readFileSync(path + "orders.json")
);

const int = n => ({ $numberInt: String(n) });
const money = n => ({ $numberDecimal: n.toFixed(2) });

events.forEach((event, i) => {
    event.startDate = {
        $date: new Date(Date.UTC(2027, 0, 5 + i * 5, 10)).toISOString()
    };

    let total = 0;

    for (const tier of event.ticketTiers) {
        const capacity = Number(tier.capacity.$numberInt);
        tier.available = int(capacity);
        total += capacity;
    }

    event.availableTotal = int(total);
});

orders.forEach((order, i) => {
    const index = i < 75
        ? i % 5
        : 5 + (i - 75) % 19;

    const event = events[index];
    const tier = event.ticketTiers[i % 3 === 0 ? 1 : 0];

    const quantity = Number(order.quantity.$numberInt);
    const price = Number(tier.price.$numberDecimal);

    order.eventId = event._id;
    order.tierId = tier._id;
    order.unitPrice = money(price);
    order.totalPrice = money(price * quantity);

    order.createdAt = {
        $date: new Date(
            Date.UTC(2026, 8, 1 + i % 120)
        ).toISOString()
    };

    tier.available = int(
        Number(tier.available.$numberInt) - quantity
    );

    event.availableTotal = int(
        Number(event.availableTotal.$numberInt) - quantity
    );
});

fs.writeFileSync(
    path + "events.json",
    JSON.stringify(events, null, 2)
);

fs.writeFileSync(
    path + "orders.json",
    JSON.stringify(orders, null, 2)
);

console.log("Data distribution improved!");