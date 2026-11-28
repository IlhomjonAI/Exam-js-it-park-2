import { getData, postFeedback, deleteFeedback, updateFeedback } from "./api.js";
const addButton = document.querySelector(".header__add");
const modal = document.querySelector(".modal");
const closeModalButtons = document.querySelectorAll("[data-close]");
const count = document.querySelector(".list-head__count");
const listContainer = document.querySelector(".list");
const template = document.querySelector("#feedback-template");
const replyTemplate = document.querySelector("#reply-template");
const feedbackForm = document.querySelector(".feedback-form");
const submitButton = document.querySelector(".feedback-form__submit");
const formTitle = document.querySelector(".feedback-form__title");
let feedbacks = [];
let editingId = null;
function renderData(feedback) {
  const clone = template.content.cloneNode(true);
  const item = clone.querySelector(".item");
  const avatar = clone.querySelector(".avatar");
  const username = clone.querySelector(".item__user");
  const time = clone.querySelector(".item__time");
  const body = clone.querySelector(".item__body");
  const replies = clone.querySelector(".replies");
  const likeButton = clone.querySelector(".item__like");
  const likeCount = likeButton.querySelector(".like-btn__count");
  const name = feedback.username ;
  avatar.textContent = name.charAt(0).toUpperCase();
  username.textContent = `@${name}`;
  time.textContent = feedback.time;
  body.textContent = feedback.body;
  likeButton.dataset.id = `feedback-${feedback.id}`;
  likeCount.textContent = localStorage.getItem(likeButton.dataset.id) ?? feedback.isliked ?? feedback.likes ?? 0;
  likeButton.classList.toggle("like-btn--active", localStorage.getItem(`${likeButton.dataset.id}-status`) === "true");
  item.dataset.id = feedback.id;
  clone.querySelector(".reply-form").dataset.id = feedback.id;
  clone.querySelectorAll(".item__delete, .item__edit").forEach((button) => {
    button.dataset.id = feedback.id;
  });
  (feedback.replies ).forEach((reply, index) => renderReply(replies, reply, feedback.id, index));
  listContainer.append(clone);
}
function renderReply(container, reply, feedbackId, index) {
  const clone = replyTemplate.content.cloneNode(true);
  const avatar = clone.querySelector(".avatar");
  const username = clone.querySelector(".reply__user");
  const time = clone.querySelector(".reply__time");
  const body = clone.querySelector(".reply__body");
  const likeButton = clone.querySelector(".reply__like");
  const likeCount = likeButton.querySelector(".like-btn__count");
  const name = reply.username;
  avatar.textContent = name.charAt(0).toUpperCase();
  username.textContent = `@${name}`.toLowerCase();
  time.textContent = reply.time;
  body.textContent = reply.body;
  likeButton.dataset.id = `reply-${feedbackId}-${reply.repliesId ?? index}`;
  likeCount.textContent = localStorage.getItem(likeButton.dataset.id) ?? reply.isliked ?? reply.likes ?? 0;
  likeButton.classList.toggle("like-btn--active", localStorage.getItem(`${likeButton.dataset.id}-status`) === "true");
  container.append(clone);
}
async function loadFeedbacks() {
  feedbacks = await getData("feedbacks");
  feedbacks.forEach(renderData);
  count.textContent = feedbacks.length;
}
loadFeedbacks();
addButton.addEventListener("click", () => {
  editingId = null;
  feedbackForm.reset();
  formTitle.textContent = "Yangi fikr qoldirish";
  submitButton.textContent = "Yuborish";
  modal.classList.add("modal--open");
});
closeModalButtons.forEach((button) => {
  button.addEventListener("click", () => {
    modal.classList.remove("modal--open");
  });
});
listContainer.addEventListener("click", async (evt) => {
  if (evt.target.matches(".like-btn") || evt.target.matches(".like-btn__count")) {
    const button = evt.target.matches(".like-btn") ? evt.target : evt.target.parentElement;
    const liked = button.classList.toggle("like-btn--active");
    const likeCount = button.querySelector(".like-btn__count");
    likeCount.textContent = Number(likeCount.textContent) + (liked ? 1 : -1);
    localStorage.setItem(button.dataset.id, likeCount.textContent);
    localStorage.setItem(`${button.dataset.id}-status`, liked);
  } else if (evt.target.matches(".item__delete")) {
    const deleteButton = evt.target;
    const id = deleteButton.dataset.id;
    const feedbackIndex = feedbacks.findIndex((feedback) => String(feedback.id) === id);
    const item = Array.from(listContainer.children).find((element) => element.dataset.id === id);
    await deleteFeedback("feedbacks", id);
    feedbacks.splice(feedbackIndex, 1);
    item.remove();
    count.textContent = feedbacks.length;
  } else if (evt.target.matches(".item__edit")) {
    const id = evt.target.dataset.id;
    const feedback = feedbacks.find((item) => String(item.id) === id);
    editingId = id;
    feedbackForm.querySelector(".username").value = feedback.username;
    feedbackForm.querySelector(".usertext").value = feedback.body;
    formTitle.textContent = "Fikrni tahrirlash";
    submitButton.textContent = "Saqlash";
    modal.classList.add("modal--open");
  }
});
listContainer.addEventListener("submit", async (evt) => {
  if (!evt.target.matches(".reply-form")) return;
  evt.preventDefault();
  const id = evt.target.dataset.id;
  const feedbackIndex = feedbacks.findIndex((feedback) => String(feedback.id) === id);
  const formData = new FormData(evt.target);
  const reply = {
    username: formData.get("username").trim(),
    body: formData.get("body").trim(),
    time: new Date(),
    isliked: 0,
  };
  const updatedFeedback = {
    ...feedbacks[feedbackIndex],
    replies: [...(feedbacks[feedbackIndex].replies), reply],
  };
  const savedFeedback = await updateFeedback("feedbacks", id, updatedFeedback);
  feedbacks[feedbackIndex] = { ...updatedFeedback, ...(savedFeedback ) };
  const item = Array.from(listContainer.children).find((element) => element.dataset.id === id);
  renderReply(item.querySelector(".replies"), reply, id, updatedFeedback.replies.length - 1);
  evt.target.reset();
});
feedbackForm.addEventListener("submit", async (evt) => {
  evt.preventDefault();
  const formData = new FormData(feedbackForm);
  const username = formData.get("username").trim();
  const body = formData.get("body").trim();
  if (editingId !== null) {
    const feedbackIndex = feedbacks.findIndex((feedback) => String(feedback.id) === editingId);
    const updatedFeedback = { ...feedbacks[feedbackIndex], username, body };
    const savedFeedback = await updateFeedback("feedbacks", editingId, updatedFeedback);
    feedbacks[feedbackIndex] = { ...updatedFeedback, ...(savedFeedback) };
    const item = Array.from(listContainer.children).find((element) => element.dataset.id === editingId);
    item.querySelector(".avatar").textContent = username.charAt(0).toUpperCase();
    item.querySelector(".item__user").textContent = `@${username}`;
    item.querySelector(".item__body").textContent = body;
  } else {
    const feedback = {
      username,
      body,
      time: new Date(),
      isliked: 0,
      replies: [],
    };
    const createdFeedback = await postFeedback("feedbacks", feedback);
    const newFeedback = { ...feedback, ...(createdFeedback) };
    feedbacks.push(newFeedback);
    renderData(newFeedback);
  }
  count.textContent = feedbacks.length;
  feedbackForm.reset();
  editingId = null;
  formTitle.textContent = "Yangi fikr qoldirish";
  submitButton.textContent = "Yuborish";
  modal.classList.remove("modal--open");
});
