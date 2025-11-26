const API_URL = 'http://localhost:1337/api/reviews';

export async function fetchReviews(search = '') {
  const url = search
    ? `${API_URL}?populate=*&filters[title][$containsi]=${encodeURIComponent(search)}`
    : `${API_URL}?populate=*`;

  const res = await fetch(url);
  const json = await res.json();
  return json.data; // Strapi joga os dados em data[]
}

export async function fetchReview(id) {
  const res = await fetch(`${API_URL}/${id}?populate=*`);
  const json = await res.json();
  return json.data;
}
