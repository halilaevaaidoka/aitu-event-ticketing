// Q2 (Operation 2): View event details and venue information.

db.events.aggregate([
    {
        $match: {
            status: { $ne: "cancelled" },
            $or: [
                { category: "lecture" },
                { category: "workshop" }
            ]
        }
    },
    { $sort: { startDate: 1 } },
    { $limit: 1 },
    {
        $lookup: {
            from: "venues",
            localField: "venueId",
            foreignField: "_id",
            as: "venue"
        }
    },
    {
        $project: {
            _id: 0,
            title: 1,
            ticketTiers: 1,
            "venue.name": 1,
            "venue.address": 1
        }
    }
]).toArray()