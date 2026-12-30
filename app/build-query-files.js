const fs = require("fs");

const dir = "queries/midterm/";

const src = fs.readFileSync("app/ticketing.js", "utf8");

const start = src.indexOf("        // READ:");
const footer = src.slice(src.lastIndexOf("\n    } finally {"));

for (const [name, action, first, next] of [
    ["q06_book_ticket.js", "book", "// CREATE:", "// UPDATE: Cancel"],
    ["q07_cancel_order.js", "cancel", "// UPDATE: Cancel", "// UPDATE: Synchronize"],
    ["q08_update_venue.js", "rename", "// UPDATE: Synchronize", null]
]) {
    const from = src.indexOf(first);
    const to = next
        ? src.indexOf(next)
        : src.lastIndexOf("\n    } finally {");

    if (start < 0 || from < 0 || to < from) {
        throw Error("Cannot locate query");
    }

    const header = src.slice(0, start)
        .replace("process.argv[2]", JSON.stringify(action));

    fs.writeFileSync(
        dir + name,
        "// Midterm workload query: " + action + "\n" +
        header + src.slice(from, to) + footer
    );

    console.log("Created:", name);
}

const finish = fs.readFileSync("app/finish-queries.js", "utf8");

const q9 = finish.indexOf("// Q9:");
const q10 = finish.indexOf("// Q10:");
const end = finish.indexOf("// Final counts");
const tail = finish.slice(finish.lastIndexOf("\n    } finally {"));

if (q9 < 0 || q10 < 0 || end < 0) {
    throw Error("Cannot locate final queries");
}

fs.writeFileSync(
    dir + "q09_sales.js",
    "// Q9 (Operation 8): Sales statistics\n" +
    finish.slice(0, q9) + finish.slice(q9, q10) + tail
);

fs.writeFileSync(
    dir + "q10_delete_drafts.js",
    "// Q10 (Operation 7): Delete draft events\n" +
    finish.slice(0, q9) + finish.slice(q10, end) + tail
);

console.log("Created Q9 and Q10");