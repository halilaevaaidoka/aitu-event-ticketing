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
