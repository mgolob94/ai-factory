CREATE TABLE subscriber (
  id    TEXT NOT NULL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE
        CHECK (email = lower(trim(email)) AND length(email) BETWEEN 3 AND 254)
) STRICT;

CREATE TABLE access_link (
  id             TEXT    NOT NULL PRIMARY KEY,
  subscriber_id  TEXT    NOT NULL REFERENCES subscriber(id) ON DELETE CASCADE,
  token_hash     BLOB    NOT NULL UNIQUE CHECK (length(token_hash) = 32),
  issued_at      INTEGER NOT NULL DEFAULT (unixepoch()), -- UTC, seconds
  notice_version TEXT    NOT NULL CHECK (notice_version <> '')
) STRICT;

-- Serves the cascade on subscriber delete and the retention query (min(issued_at) per subscriber).
CREATE INDEX access_link_subscriber_issued ON access_link (subscriber_id, issued_at);
