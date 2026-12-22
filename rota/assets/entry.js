// The same tasks appear in the full interactive round on the Examples page.
(function () {
  "use strict";
  const stages = [
    ["Assign one issue per worker", "Queued", "Queued", "Queued"],
    ["Build in separate worktrees", "Working", "Working", "Working"],
    ["Review and test each PR", "Review", "Passed", "Working"],
    ["Merge checked changes into main", "Merged", "Merged", "Merged"]
  ];
  const controls = document.querySelector(".step-controls");
  const jobs = document.querySelectorAll(".job span");
  const caption = document.querySelector(".network figcaption > span");
  const graph = document.querySelector(".graph");
  let stage = 2;
  function showStage(delta) {
    stage = (stage + delta + stages.length) % stages.length;
    const [label, ...states] = stages[stage];
    caption.textContent = "0" + (stage + 1) + " / 04   " + label;
    graph.dataset.stage = stage;
    jobs.forEach((job, i) => {
      job.textContent = states[i];
      job.dataset.state = states[i];
    });
  }
  showStage(0);
  controls.hidden = false;
  controls.querySelectorAll("button").forEach((button, i) => {
    button.addEventListener("click", () => showStage(i ? 1 : -1));
  });

  const text = document.getElementById("install-prompt-text");
  const methods = document.querySelector(".methods");
  const copy = document.querySelector(".prompt-copy");
  const options = [
    text.textContent,
    "brew install l4ci/tap/rota\nrota skills install",
    "curl -fsSL https://raw.githubusercontent.com/l4ci/rota/main/install.sh | sh\nrota skills install"
  ];
  const buttons = methods.querySelectorAll("button");
  methods.hidden = false;
  buttons.forEach((button, i) => {
    button.addEventListener("click", () => {
      buttons.forEach(item => item.setAttribute("aria-pressed", item === button));
      text.textContent = options[i];
      copy.textContent = "Copy";
      delete copy.dataset.done;
      document.querySelector(".install-bottom span").textContent =
        i ? "Run in a terminal, then use /rota-init" : "Paste into your agent";
    });
  });
}());
