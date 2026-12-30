// Q4 (Operation 5): Show an attendee's confirmed order history.

{
    const attendee = db.orders.findOne().attendeeId;

    printjson(db.orders.find(
        {
            attendeeId: attendee,
            $nor: [
                { status: "cancelled" },
                { quantity: { $lte: 0 } }
            ]
        },
        {
            _id: 0,
            eventId: 1,
            quantity: 1,
            totalPrice: 1,
            status: 1
        }
    ).sort({ createdAt: -1 }).limit(5).toArray());
}