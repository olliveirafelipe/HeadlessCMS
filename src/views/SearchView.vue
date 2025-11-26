<template>
  <main class="page-shell">
    <!-- TOP BAR -->
    <header class="top-bar">
      <h1 class="site-logo">
        Horror <span>Review</span> Hub
      </h1>

      <nav class="top-nav">
        <router-link to="/" class="nav-pill">
          Home
        </router-link>
        <router-link to="/categories" class="nav-pill">
          Categories
        </router-link>
        <router-link to="/search" class="nav-pill">
          Search
        </router-link>
      </nav>
    </header>

    <!-- HERO -->
    <section class="hero">
      <div class="hero-card">
        <p class="eyebrow">FIND YOUR NEXT NIGHTMARE</p>
        <h2 class="hero-title">Search Reviews</h2>
        <p class="hero-subtitle">
          Look up horror titles by name, category, or keywords from the review.
          All results are live from Strapi.
        </p>
      </div>
    </section>

    <!-- SEARCH AREA -->
    <section class="search-shell">
      <div class="search-bar">
        <input
          v-model="searchTerm"
          type="search"
          class="search-input"
          placeholder="Search by title, category, or description..."
        />
      </div>

      <p
        v-if="!loading && !error && normalizedReviews.length"
        class="results-meta"
      >
        Showing
        <span>{{ filteredReviews.length }}</span>
        of
        <span>{{ normalizedReviews.length }}</span>
        reviews
      </p>
    </section>

    <!-- STATES / GRID -->
    <section class="content-shell">
      <!-- LOADING -->
      <p v-if="loading" class="state-text">Loading...</p>

      <!-- ERROR -->
      <p v-else-if="error" class="state-text state-text--error">
        Could not load reviews. {{ error }}
      </p>

      <!-- NO RESULTS -->
      <p
        v-else-if="!filteredReviews.length"
        class="state-text"
      >
        No reviews match your search yet.
      </p>

      <!-- GRID -->
      <div v-else class="grid">
        <article
          v-for="item in filteredReviews"
          :key="item.id"
          class="card"
        >
          <router-link
            :to="{ name: 'review-detail', params: { slug: item.slug } }"
            class="card-link"
          >
            <div v-if="item.coverUrl" class="card-image">
              <img :src="item.coverUrl" :alt="item.title" />
            </div>

            <div class="card-body">
              <header class="card-header-row">
                <h3 class="card-title">{{ item.title }}</h3>
                <span class="rating-pill">{{ item.rating }}/10</span>
              </header>

              <p class="card-meta">
                <span class="pill">{{ item.category }}</span>
                <span class="dot">•</span>
                <span>{{ formatDate(item.releaseDate) }}</span>
              </p>

              <p class="card-description">
                {{ item.shortDescription }}
              </p>

              <p class="card-cta">Read full review →</p>
            </div>
          </router-link>
        </article>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';

const loading = ref(true);
const error = ref('');
const reviews = ref([]);
const searchTerm = ref('');

// normaliza Strapi -> objeto simples
const normalizedReviews = computed(() =>
  reviews.value.map((item) => {
    const a = item.attributes ?? item;

    const coverData = a.CoverImage?.data;
    const coverAttrs = coverData?.attributes ?? coverData;

    return {
      id: item.id ?? a.id,
      title: a.Title,
      slug: a.Slug,
      rating: a.Rating,
      category: a.Category || 'Movie',
      shortDescription: a.ShortDescription,
      releaseDate: a.ReleaseDate,
      coverUrl: coverAttrs?.url
        ? `http://localhost:1337${coverAttrs.url}`
        : '',
    };
  })
);

// filtra por título, categoria ou shortDescription
const filteredReviews = computed(() => {
  const term = searchTerm.value.trim().toLowerCase();
  if (!term) return normalizedReviews.value;

  return normalizedReviews.value.filter((r) => {
    const haystack = [
      r.title,
      r.category,
      r.shortDescription,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return haystack.includes(term);
  });
});

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-CA', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

onMounted(async () => {
  try {
    const res = await fetch(
      'http://localhost:1337/api/reviews?populate=CoverImage'
    );
    if (!res.ok) throw new Error('HTTP ' + res.status);

    const json = await res.json();
    reviews.value = json.data || [];
  } catch (err) {
    console.error('Error fetching reviews (search):', err);
    error.value = 'Error loading data.';
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.page-shell {
  min-height: 100vh;
  background:
    radial-gradient(circle at top, #1b1030 0, #050409 55%),
    #050409;
  color: #f7f7ff;
  padding: 2.25rem 1.5rem 3.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* Top bar */

.top-bar {
  width: 100%;
  max-width: 1200px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2.25rem;
}

.site-logo {
  font-size: clamp(1.8rem, 2.4vw + 1rem, 2.6rem);
  font-weight: 800;
  letter-spacing: 0.08em;
}
.site-logo span {
  color: #ff5c1c;
}

.top-nav {
  display: flex;
  gap: 0.75rem;
}

.nav-pill {
  padding: 0.55rem 1.3rem;
  border-radius: 999px;
  border: 1px solid rgba(121, 134, 255, 0.35);
  background: radial-gradient(circle at top left, #313bff 0, #111324 60%);
  color: #dde3ff;
  font-size: 0.9rem;
  text-decoration: none;
  font-weight: 500;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.6);
  transition: transform 0.18s ease, box-shadow 0.18s ease,
    background 0.18s ease, border-color 0.18s ease;
}

.nav-pill:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.75);
  border-color: rgba(255, 255, 255, 0.55);
}

.nav-pill.router-link-exact-active {
  background: radial-gradient(circle at top, #ff6b2f 0, #d14511 60%);
  border-color: rgba(255, 148, 94, 0.9);
}

/* Hero */

.hero {
  width: 100%;
  max-width: 1200px;
  margin-bottom: 2.2rem;
}

.hero-card {
  background: radial-gradient(circle at top left, #24153f 0, #12091a 60%);
  border-radius: 22px;
  padding: 2.1rem 2.5rem 2.3rem;
  box-shadow: 0 26px 60px rgba(0, 0, 0, 0.85);
  border: 1px solid rgba(142, 108, 255, 0.4);
  text-align: center;
}

.eyebrow {
  font-size: 0.72rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: #c4b1ff;
  margin-bottom: 0.9rem;
}

.hero-title {
  font-size: clamp(1.9rem, 2.2vw + 1rem, 2.4rem);
  margin-bottom: 0.8rem;
}

.hero-subtitle {
  max-width: 640px;
  margin: 0 auto;
  font-size: 0.95rem;
  color: #d2c9f3;
  line-height: 1.6;
}

/* Search section */

.search-shell {
  width: 100%;
  max-width: 1200px;
  margin-bottom: 1.6rem;
}

.search-bar {
  background: #0c0c18;
  border-radius: 999px;
  padding: 0.25rem;
  border: 1px solid rgba(120, 120, 176, 0.8);
  box-shadow: 0 16px 30px rgba(0, 0, 0, 0.7);
}

.search-input {
  width: 100%;
  border: none;
  background: transparent;
  color: #f6f6ff;
  font-size: 0.95rem;
  padding: 0.7rem 1.2rem;
  outline: none;
}

.search-input::placeholder {
  color: #8c8cad;
}

.results-meta {
  margin-top: 0.45rem;
  font-size: 0.85rem;
  color: #b7b7e6;
}
.results-meta span {
  color: #ff8a3a;
  font-weight: 600;
}

/* Content shell */

.content-shell {
  width: 100%;
  max-width: 1200px;
}

.state-text {
  text-align: center;
  padding: 2rem 0;
  color: #e5e5ff;
}
.state-text--error {
  color: #ff6b7a;
}

/* Grid & cards */

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.75rem;
}

.card {
  background: radial-gradient(circle at top left, #171722 0, #080811 70%);
  border-radius: 20px;
  border: 1px solid rgba(71, 71, 112, 0.7);
  overflow: hidden;
  box-shadow: 0 24px 50px rgba(0, 0, 0, 0.9);
  transition: transform 0.2s ease, box-shadow 0.2s ease,
    border-color 0.2s ease, background 0.2s ease;
}

.card-link {
  display: flex;
  flex-direction: column;
  height: 100%;
  text-decoration: none;
  color: inherit;
}

.card:hover {
  transform: translateY(-5px);
  border-color: rgba(255, 92, 28, 0.85);
  box-shadow: 0 28px 60px rgba(0, 0, 0, 0.95);
}

.card-image img {
  display: block;
  width: 100%;
  height: 220px;
  object-fit: cover;
}

.card-body {
  padding: 1.2rem 1.4rem 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.card-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.card-title {
  font-size: 1.05rem;
  font-weight: 700;
}

.rating-pill {
  padding: 0.25rem 0.7rem;
  border-radius: 999px;
  background: radial-gradient(circle at top, #ffb347 0, #ff7b00 65%);
  color: #2b1200;
  font-size: 0.8rem;
  font-weight: 700;
}

.card-meta {
  font-size: 0.8rem;
  color: #a4a4c7;
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.pill {
  padding: 0.18rem 0.6rem;
  border-radius: 999px;
  background: #19192a;
  border: 1px solid rgba(104, 104, 166, 0.8);
}

.dot {
  font-size: 0.9rem;
  opacity: 0.7;
}

.card-description {
  font-size: 0.88rem;
  color: #d4d4eb;
  line-height: 1.55;
  margin-top: 0.2rem;
}

.card-cta {
  margin-top: 0.6rem;
  font-size: 0.82rem;
  color: #ff8a3a;
  font-weight: 600;
}

/* Responsivo */

@media (max-width: 768px) {
  .page-shell {
    padding-inline: 1rem;
  }

  .top-bar {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.8rem;
  }

  .hero-card {
    padding-inline: 1.4rem;
  }

  .search-bar {
    border-radius: 16px;
  }
}
</style>
