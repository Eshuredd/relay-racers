CREATE TABLE rooms (
  code TEXT PRIMARY KEY,
  expires INTEGER NOT NULL,
  revision INTEGER NOT NULL DEFAULT 0,
  roster TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX rooms_expiry ON rooms(expires);
--> statement-breakpoint
CREATE TABLE transmissions (
  code TEXT NOT NULL REFERENCES rooms(code) ON DELETE CASCADE,
  member TEXT NOT NULL,
  seen INTEGER NOT NULL,
  serial INTEGER NOT NULL,
  payload TEXT NOT NULL,
  PRIMARY KEY (code, member)
);
