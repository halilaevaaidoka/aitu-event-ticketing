# AITU Event Ticketing
Advanced Databases (NoSQL) | Assignment 3 | SE-2531
Team: Khalila Aida and Yesmagambet Assiya.
This repository contains a draft data model for a campus ticketing application.
- docs/a3/: ERD and CRD PNG images and editable Graphviz DOT sources.
- data/samples/: one synthetic sample document per MongoDB collection (Extended JSON).
No database connection strings or credentials are included.
The model assumes a verified campus venue, 1–5 ticket tiers per event and one ticket tier per order. Review these assumptions and the workload estimates with both team members before submission.
## Business Rule

Each order can contain a maximum of 2 tickets
of the same ticket tier to reduce bulk purchases.

## Midterm Project

Team: Khalila Aida and Yesmagambet Assiya
Group: SE-2531

### Database

Database name: aitu_ticketing

Collections:
- events
- venues
- attendees
- orders

### Requirements

- Node.js 26.14.0
- MongoDB Shell 2.14.4
- MongoDB Database Tools 100.20.1
- Git
- MongoDB Atlas 8.0

### Installation

```powershell
npm.cmd ci
Copy-Item .env.example .env
```

Replace the placeholders in .env with your own
MongoDB connection details.

### Create collections

Connect using mongosh with a database user that
can create collections and indexes.

```javascript
load("schema/create_collections.js")
```

### Generate data

Run from the repository root:

```powershell
node data/generate.js
node data/refine-data.js
```

The repository also includes generated JSON files.
Use them directly to rebuild the same base dataset.

### Import using mongoimport

```powershell
mongoimport --uri "mongodb+srv://HOST/aitu_ticketing" --username USERNAME --authenticationDatabase admin --collection venues --file data/generated/venues.json --jsonArray

mongoimport --uri "mongodb+srv://HOST/aitu_ticketing" --username USERNAME --authenticationDatabase admin --collection attendees --file data/generated/attendees.json --jsonArray
```

Replace HOST and USERNAME with your own values.

### Import using insertMany

Connect to aitu_ticketing using standalone mongosh.

```javascript
db.events.insertMany(EJSON.parse(require("fs").readFileSync("data/generated/events.json", "utf8"), {relaxed:false}))

db.orders.insertMany(EJSON.parse(require("fs").readFileSync("data/generated/orders.json", "utf8"), {relaxed:false}))
```

Import into empty collections only.

Initial dataset:
- venues: 10
- events: 24
- attendees: 120
- orders: 150

### CRUD Operations

Query files are stored in queries/midterm/.

Q1–Q5 demonstrate browsing, event details,
availability, order history and draft creation.

Run them in mongosh before the following commands.

### Node.js Driver

```powershell
node app/check-connection.js
node app/ticketing.js read
node app/ticketing.js book
node app/ticketing.js cancel
node app/ticketing.js rename
node app/finish-queries.js
node app/verify.js
```

These commands demonstrate read, booking,
cancellation, venue synchronization, sales
statistics and safe draft deletion.

Expected final document count: 305.

### Security

The connection string is stored in .env.
Credentials and node_modules are excluded from Git.
All generated attendee data is synthetic.

### AI Usage

ChatGPT assisted with code preparation, debugging,
schema validation, data generation and documentation.
The team must verify the implementation, explain its
design decisions and demonstrate it during the defense.
