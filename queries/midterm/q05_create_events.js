// Q5 (Operation 7): Create two draft events before publication.

{
    const venue = db.venues.findOne();

    printjson(db.events.insertMany(
        [1, 2].map(i => ({
            _id: ObjectId("67f10000000000000000000" + i),
            title: "New Campus Workshop " + i,
            category: "workshop",
            startDate: ISODate("2027-05-20"),
            status: "draft",
            venueId: venue._id,
            venueName: venue.name,
            ticketTiers: [{
                _id: ObjectId(),
                name: "Standard",
                price: NumberDecimal("1500"),
                capacity: NumberInt(50),
                available: NumberInt(50)
            }],
            availableTotal: NumberInt(50)
        }))
    ));
}