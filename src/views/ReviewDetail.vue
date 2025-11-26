<template>
  <main class="page">
    <!-- TOP BAR -->
    <header class="top-bar">
      <h1 class="brand">
        Horror <span>Review</span> Hub
      </h1>

      <nav class="nav">
        <router-link to="/" class="nav-btn">Home</router-link>
      </nav>
    </header>

    <!-- ESTADO: LOADING -->
    <section v-if="loading" class="content">
      <p class="status-text">Loading review…</p>
    </section>

    <!-- ESTADO: ERRO -->
    <section v-else-if="error" class="content">
      <p class="status-text status-error">
        Could not load this review. {{ error }}
      </p>
      <router-link to="/" class="back-link">← Back to all reviews</router-link>
    </section>

    <!-- DETALHE DA REVIEW -->
    <section v-else-if="review" class="content">
      <!-- BOTÃO VOLTAR -->
      <router-link to="/" class="back-link">← Back to all reviews</router-link>

      <article class="detail-card">
        <div class="detail-layout">
          <!-- POSTER -->
          <div v-if="review.coverUrl" class="detail-media">
            <img
              :src="review.coverUrl"
              :alt="`Poster of ${review.title}`"
              loading="lazy"
            />
          </div>

          <!-- INFO PRINCIPAL -->
          <div class="detail-main">
            <p class="detail-kicker">{{ review.category }}</p>

            <h2 class="detail-title">{{ review.title }}</h2>

            <div class="detail-meta-row">
              <span class="rating-pill">{{ review.rating }}/10</span>
              <span class="meta-dot">•</span>
              <span class="meta-text">
                {{ formatDate(review.releaseDate) }}
              </span>
            </div>

            <p class="detail-short">
              {{ review.shortDescription }}
            </p>
          </div>
        </div>

        <!-- REVIEW COMPLETA -->
        <section class="full-review">
          <h3 class="section-heading">Review</h3>
          <p
            v-for="(paragraph, idx) in fullReviewParagraphs"
            :key="idx"
            class="full-review-paragraph"
          >
            {{ paragraph }}
          </p>
        </section>
      </article>
    </section>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const slug = route.params.slug;

const loading = ref(true);
const error = ref('');
const review = ref(null);

// helper para achatar o Rich Text do Strapi em texto simples
function extractTextFromRichText(node) {
  if (!node) return '';

  if (typeof node === 'string') return node;

  if (Array.isArray(node)) {
    return node.map(extractTextFromRichText).join(' ');
  }

  // objeto com children
  if (node.children && Array.isArray(node.children)) {
    return node.children.map(extractTextFromRichText).join(' ');
  }

  if (typeof node.text === 'string') return node.text;

  return '';
}

const fullReviewParagraphs = computed(() => {
  if (!review.value) return [];
  const full = review.value.fullReview;

  if (!full) return [];

  // se já for string, vira um único parágrafo
  if (typeof full === 'string') {
    return full.split('\n').map((p) => p.trim()).filter(Boolean);
  }

  // se vier como rich text (array/obj), vira um parágrafo único
  const text = extractTextFromRichText(full);
  return text
    .split('\n')
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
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
    const url = `http://localhost:1337/api/reviews?filters[Slug][$eq]=${encodeURIComponent(
      slug
    )}&populate=CoverImage`;

    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);

    const json = await res.json();
    const item = json.data?.[0];
    if (!item) {
      throw new Error('Review not found.');
    }

    const a = item.attributes ?? item;

    // Normaliza CoverImage (igual na listagem)
    let coverUrl = '';
    const coverData = a.CoverImage?.data ?? a.CoverImage;

    if (Array.isArray(coverData)) {
      const first = coverData[0];
      const attrs = first?.attributes ?? first;
      if (attrs?.url) coverUrl = attrs.url;
    } else if (coverData?.attributes?.url) {
      coverUrl = coverData.attributes.url;
    } else if (coverData?.url) {
      coverUrl = coverData.url;
    }

    if (coverUrl && !coverUrl.startsWith('http')) {
      coverUrl = `http://localhost:1337${coverUrl}`;
    }

    review.value = {
      id: item.id ?? a.id,
      title: a.Title,
      slug: a.Slug,
      rating: a.Rating,
      category: a.Category || 'Movie',
      shortDescription: a.ShortDescription,
      releaseDate: a.ReleaseDate,
      coverUrl,
      fullReview: a.FullReview,
    };
  } catch (err) {
    console.error('Error fetching review detail:', err);
    error.value = err.message || 'Error loading review.';
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.page {
  min-height: 100vh;
  margin: 0;
  padding: 2.5rem 2rem 4rem;
  background: radial-gradient(circle at top, #1b1329 0, #05040a 55%, #020207 100%);
  color: #f7f7f7;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.top-bar,
.content {
  width: 100%;
  max-width: 1340px;
}

/* TOP BAR */
.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 1.25rem;
}

.brand {
  font-size: clamp(1.8rem, 2.2vw + 1.4rem, 2.4rem);
  font-weight: 800;
  letter-spacing: 0.08em;
}
.brand span {
  color: #ff5c1c;
}

/* BOTÃO HOME */
.nav-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.45rem 1.4rem;
  border-radius: 999px;
  border: 1px solid #3b458d;
  background: radial-gradient(circle at top left, #2837ff 0, #151934 60%, #0b0c1a 100%);
  color: #f2f5ff;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
  transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}

.nav-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.75);
  background: radial-gradient(circle at top left, #3b58ff 0, #181f42 70%, #0b0c1a 100%);
}

/* CONTENT WRAPPER */
.content {
  margin-top: 0.5rem;
}

/* STATUS TEXTS */
.status-text {
  text-align: center;
  padding: 2.5rem 0;
  font-size: 0.98rem;
  color: #d7d3f3;
}
.status-error {
  color: #ff6b6b;
}

/* LINK VOLTAR */
.back-link {
  display: inline-flex;
  align-items: center;
  margin-bottom: 1rem;
  font-size: 0.9rem;
  color: #ff8b3d;
  text-decoration: none;
  font-weight: 600;
}
.back-link:hover {
  text-decoration: underline;
}

/* CARD DE DETALHE */
.detail-card {
  background: radial-gradient(circle at top, #181728 0, #070712 70%);
  border-radius: 22px;
  border: 1px solid #201f33;
  box-shadow: 0 22px 45px rgba(0, 0, 0, 0.85);
  padding: 1.8rem 2.1rem 2.3rem;
}

/* LAYOUT */
.detail-layout {
  display: grid;
  grid-template-columns: minmax(260px, 340px) minmax(0, 1.5fr);
  gap: 1.8rem;
  align-items: flex-start;
}

/* POSTER */
.detail-media img {
  display: block;
  width: 100%;
  border-radius: 18px;
  object-fit: cover;
  max-height: 480px;
}

/* INFO PRINCIPAL */
.detail-main {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.detail-kicker {
  font-size: 0.8rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #9c87ff;
}

.detail-title {
  font-size: clamp(1.8rem, 2vw + 1.5rem, 2.4rem);
  font-weight: 800;
}

.detail-meta-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.rating-pill {
  font-size: 0.78rem;
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
  background: radial-gradient(circle at top, #ffb347 0, #ff7b1c 60%, #c24a00 100%);
  color: #140806;
  font-weight: 700;
}

.meta-dot {
  opacity: 0.7;
}

.meta-text {
  font-size: 0.9rem;
  color: #c6c3ea;
}

.detail-short {
  font-size: 0.98rem;
  color: #e0def9;
  margin-top: 0.4rem;
  line-height: 1.55;
}

/* FULL REVIEW */
.full-review {
  margin-top: 1.9rem;
  border-top: 1px solid #26243e;
  padding-top: 1.5rem;
}

.section-heading {
  font-size: 1rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #9c87ff;
  margin-bottom: 0.9rem;
}

.full-review-paragraph {
  font-size: 0.98rem;
  color: #f1efff;
  line-height: 1.7;
  margin-bottom: 0.9rem;
}

/* RESPONSIVO */
@media (max-width: 900px) {
  .page {
    padding: 2rem 1.2rem 3.2rem;
  }

  .detail-card {
    padding: 1.6rem 1.5rem 2rem;
  }

  .detail-layout {
    grid-template-columns: 1fr;
  }

  .detail-media img {
    max-height: none;
  }
}
</style>
