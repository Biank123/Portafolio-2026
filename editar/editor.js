(function () {
  const menu = document.querySelectorAll(".menu button");
  const panels = document.querySelectorAll("main > .panel");

  menu.forEach((button) => {
    button.addEventListener("click", () => {
      menu.forEach((item) => item.classList.toggle("is-active", item === button));
      panels.forEach((panel) => {
        const open = panel.id === button.dataset.panel;
        panel.hidden = !open;
        panel.classList.toggle("is-active", open);
      });
    });
  });

  const projectList = document.querySelector(".project-list");
  projectList.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || !projectList.contains(button)) return;
    projectList.querySelectorAll("button").forEach((item) => {
      item.classList.toggle("is-active", item === button);
    });
    const name = document.querySelector(".project-fields input");
    if (name) name.value = button.textContent;
  });

  document.getElementById("add-project").addEventListener("click", () => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Nuevo proyecto";
    item.append(button);
    projectList.append(item);
    button.click();
  });

  document.querySelectorAll("[data-add]").forEach((button) => {
    button.addEventListener("click", () => {
      const kind = button.dataset.add;
      if (kind === "label") {
        const label = document.createElement("label");
        label.innerHTML = 'Tecnología <input value="">';
        button.before(label);
        return;
      }
      if (kind === "group") {
        const fieldset = document.createElement("fieldset");
        fieldset.innerHTML = '<legend>nuevo grupo</legend><label>Tecnología <input value=""></label>';
        button.before(fieldset);
        return;
      }
      const block = button.previousElementSibling;
      if (!block) return;
      const copy = block.cloneNode(true);
      copy.querySelectorAll("input, textarea").forEach((field) => { field.value = ""; });
      button.before(copy);
    });
  });

  const status = document.getElementById("save-status");
  document.getElementById("save").addEventListener("click", () => {
    status.textContent = "Todavía no está conectado. La landing no cambia.";
  });
})();
