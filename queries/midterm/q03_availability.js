// Q3 (Operation 4): Find available affordable tickets.

db.events.find(
    {
        status: "published",
        ticketTiers: {
            $elemMatch: {
                price: { $lte: NumberDecimal("2500") },
                available: { $gt: 0 }
            }
        }
    },
    {
        _id: 0,
        title: 1,
        venueName: 1,
        availableTotal: 1
    }
).limit(5).toArray()
