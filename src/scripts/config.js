const CONFIG = {
  BASE_URL: process.env.API_BASE_URL || "default_api_url_if_not_set",
  MAP_API_KEY: process.env.MAP_API_KEY || "default_map_key_if_not_set",
  VAPID_PUBLIC_KEY:
    "BCCs2eonMI-6H2ctvFaWg-UYdDv387Vno_bzUzALpB442r2lCnsHmtrx8biyPi_E-1fSGABK_Qs_GlvPoJJqxbk",
  DATABASE_NAME: "liter-nia-db",
  DATABASE_VERSION: 2,
  OBJECT_STORE_NAME: "offline-story-queue",
  BOOKMARK_STORE_NAME: "story-bookmarks",
};

export default CONFIG;