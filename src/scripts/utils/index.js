export function showFormattedDate(date, locale = "id-ID", options = {}) {
  const defaultOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return new Date(date).toLocaleDateString(locale, {
    ...defaultOptions,
    ...options,
  });
}

export function transitionHelper({
  skipTransition = false,
  classNames = "",
  updateDOM,
}) {
  if (skipTransition || !document.startViewTransition) {
    const updateCallbackDone = Promise.resolve(updateDOM()).then(
      () => undefined,
    );

    return {
      ready: Promise.reject(Error("View transitions unsupported")),
      domUpdated: updateCallbackDone,
      updateCallbackDone: updateCallbackDone,
      finished: updateCallbackDone,
    };
  }

  if (classNames) {
    document.documentElement.classList.add(...classNames.split(" "));
  }

  const transition = document.startViewTransition(updateDOM);

  transition.finished.finally(() => {
    if (classNames) {
      document.documentElement.classList.remove(...classNames.split(" "));
    }
  });

  return transition;
}
