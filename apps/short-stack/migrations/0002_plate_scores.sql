ALTER TABLE scores RENAME TO legacy_times;
CREATE TABLE scores (
 id INTEGER PRIMARY KEY,
 submission TEXT UNIQUE NOT NULL,
 name TEXT NOT NULL CHECK(name GLOB '[A-Z][A-Z][A-Z]'),
 plates INTEGER NOT NULL CHECK(plates BETWEEN 1 AND 12)
);
CREATE INDEX tallest_stacks ON scores(plates DESC,id);
