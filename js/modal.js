const modal = document.querySelector(".modal");
const closeModalButtons = document.querySelectorAll("[data-close]");

  addButton.addEventListener("click", () => {
    modal.classList.add("modal--open");
  });

  closeModalButtons.forEach((button) => {
    button.addEventListener("click", () => {
      modal.classList.remove("modal--open");
    });
  });

