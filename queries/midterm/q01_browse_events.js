// Q1 (Operation 1): Browse upcoming published events.

db.events.find(
    {
        $and: [
            { status: "published" },
            { startDate: { $gt: ISODate("2026-12-30") } },
            { category: {
                $in: ["lecture", "workshop", "hackathon"]
            }}
        ]
    },
    {
        _id: 0,
        title: 1,
        category: 1,
        venueName: 1,
        availableTotal: 1
    }
).sort({ startDate: 1 }).limit(5).toArray()