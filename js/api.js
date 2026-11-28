const BASE_URL = "https://feedback-api-ylr4.onrender.com";
export const getData = async (endpoint) => {
  const response = await fetch(`${BASE_URL}/${endpoint}`);
  if (!response.ok) {
    throw new Error(`Ma'lumotni olishda xatolik: ${response.status}`);
  }

  return response.json();
};
export const postFeedback = async (endpoint, feedbackData) => {
  const response = await fetch(`${BASE_URL}/${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(feedbackData),
  });
  const responseText = await response.text();
  return responseText ;
};
export const deleteFeedback = async (endpoint, id) => {
  const response = await fetch(`${BASE_URL}/${endpoint}/${id}`, {
    method: "DELETE",
  });
};
export const updateFeedback = async (endpoint, id, feedbackData) => {
  const response = await fetch(`${BASE_URL}/${endpoint}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(feedbackData),
  });
  const responseText = await response.text();
  return responseText ;
};
