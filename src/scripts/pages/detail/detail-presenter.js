import StoryAPI from "../../data/api";

class DetailPresenter {
  #view = null;
  #model = null;
  #storyId = null;

  constructor({ view, model = StoryAPI, params }) {
    this.#view = view;
    this.#model = model;
    this.#storyId = params?.id;

    if (!this.#storyId) {
      console.error("Story ID not found in params!");
      this.#view.showError("ID Cerita tidak ditemukan.");
      return;
    }

    this.#loadStoryDetail();
  }

  async #loadStoryDetail() {
    this.#view.showLoading();
    try {
      const story = await this.#model.ambilDetailCerita(this.#storyId);
      this.#view.displayStoryDetail(story);
    } catch (error) {
      console.error(`Failed to load story ${this.#storyId}:`, error);
      this.#view.showError(error.message || "Gagal memuat detail cerita.");
    } finally {
      this.#view.hideLoading();
    }
  }
}

export default DetailPresenter;
