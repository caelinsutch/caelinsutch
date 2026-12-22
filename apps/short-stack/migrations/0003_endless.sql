CREATE TABLE endless_scores (
 id INTEGER PRIMARY KEY,
 submission TEXT UNIQUE NOT NULL,
 name TEXT NOT NULL CHECK(name GLOB '[A-Z][A-Z][A-Z]'),
 plates INTEGER NOT NULL CHECK(plates > 0)
);
INSERT INTO endless_scores(id,submission,name,plates) SELECT id,submission,name,plates FROM scores;
DROP TABLE scores;
ALTER TABLE endless_scores RENAME TO scores;
CREATE INDEX tallest_stacks ON scores(plates DESC,id);
