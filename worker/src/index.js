// Static portfolio Worker. Serves files from the assets binding.
export default {
  fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
