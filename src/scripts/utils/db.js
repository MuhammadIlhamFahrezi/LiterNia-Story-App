import { openDB } from "idb";
import CONFIG from "../config";

const { DATABASE_NAME, DATABASE_VERSION, OBJECT_STORE_NAME, BOOKMARK_STORE_NAME } =
  CONFIG;

const dbPromise = openDB(DATABASE_NAME, DATABASE_VERSION, {
  upgrade(database) {
    if (!database.objectStoreNames.contains(OBJECT_STORE_NAME)) {
      database.createObjectStore(OBJECT_STORE_NAME, { keyPath: "id" });
    }

    if (!database.objectStoreNames.contains(BOOKMARK_STORE_NAME)) {
      database.createObjectStore(BOOKMARK_STORE_NAME, { keyPath: "id" });
    }
  },
});

const DatabaseHelper = {
  async getAllQueuedStories() {
    const db = await dbPromise;
    return db.getAll(OBJECT_STORE_NAME);
  },

  async addStoryToQueue(story) {
    const db = await dbPromise;
    return db.put(OBJECT_STORE_NAME, story);
  },

  async deleteQueuedStory(id) {
    const db = await dbPromise;
    return db.delete(OBJECT_STORE_NAME, id);
  },

  async getAllBookmarks() {
    const db = await dbPromise;
    return db.getAll(BOOKMARK_STORE_NAME);
  },

  async getBookmarkById(id) {
    const db = await dbPromise;
    return db.get(BOOKMARK_STORE_NAME, id);
  },

  async addBookmark(story) {
    const db = await dbPromise;
    return db.put(BOOKMARK_STORE_NAME, story);
  },

  async deleteBookmark(id) {
    const db = await dbPromise;
    return db.delete(BOOKMARK_STORE_NAME, id);
  },
};

export default DatabaseHelper;