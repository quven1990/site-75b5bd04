CREATE TABLE shipsite_contact_messages (
  id TEXT NOT NULL PRIMARY KEY,
  message TEXT NOT NULL CHECK (length(message) BETWEEN 1 AND 2000),
  email TEXT CHECK (email IS NULL OR length(email) BETWEEN 1 AND 254),
  created_at INTEGER NOT NULL
);
CREATE INDEX shipsite_contact_messages_created_at_idx ON shipsite_contact_messages (created_at DESC, id DESC);
CREATE TABLE shipsite_contact_rate_limits (
  bucket_key TEXT NOT NULL PRIMARY KEY,
  count INTEGER NOT NULL CHECK (count BETWEEN 1 AND 5),
  expires_at INTEGER NOT NULL
);
CREATE INDEX shipsite_contact_rate_limits_expires_at_idx ON shipsite_contact_rate_limits (expires_at);
