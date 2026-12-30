{
    const d = db.getSiblingDB("aitu_ticketing");

    const oid = { bsonType: "objectId" };
    const str = { bsonType: "string", minLength: 1 };
    const int = { bsonType: "int", minimum: 0 };
    const positive = { bsonType: "int", minimum: 1 };
    const money = { bsonType: "decimal", minimum: 0 };
    const date = { bsonType: "date" };

    const schema = properties => ({
        bsonType: "object",
        required: Object.keys(properties),
        additionalProperties: false,
        properties
    });

    const schemas = {
        venues: schema({
            _id: oid,
            name: { ...str, maxLength: 120 },
            address: str,
            capacity: { ...positive, maximum: 5000 }
        }),

        attendees: schema({
            _id: oid,
            name: { ...str, maxLength: 100 },
            email: {
                ...str,
                pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$"
            },
            group: { ...str, pattern: "^SE-[0-9]{4}$" }
        }),

        events: schema({
            _id: oid,
            title: { ...str, maxLength: 120 },
            category: {
                enum: ["lecture", "workshop", "hackathon", "sport", "concert"]
            },
            startDate: date,
            status: {
                enum: ["draft", "published", "cancelled"]
            },
            venueId: oid,
            venueName: str,
            ticketTiers: {
                bsonType: "array",
                minItems: 1,
                maxItems: 5,
                items: schema({
                    _id: oid,
                    name: { ...str, maxLength: 40 },
                    price: money,
                    capacity: positive,
                    available: int
                })
            },
            availableTotal: int
        }),

        orders: schema({
            _id: oid,
            bookingRef: oid,
            eventId: oid,
            tierId: oid,
            attendeeId: oid,
            quantity: { ...positive, maximum: 2 },
            unitPrice: money,
            totalPrice: money,
            status: { enum: ["confirmed", "cancelled"] },
            createdAt: date
        })
    };

    for (const [name, definition] of Object.entries(schemas)) {
        const options = {
            validator: { $jsonSchema: definition },
            validationLevel: "strict",
            validationAction: "error"
        };

        if (d.getCollectionNames().includes(name)) {
            printjson(d.runCommand({
                collMod: name,
                ...options
            }));
        } else {
            d.createCollection(name, options);
        }
    }

    d.attendees.createIndex({ email: 1 }, { unique: true });
    d.orders.createIndex({ bookingRef: 1 }, { unique: true });

    print("Schema updated!");
}