<template>
  <!-- App só entrega a página atual -->
  <router-view />
</template>

<script setup>
// sem lógica aqui por enquanto :)
</script>

<style>
:root {
  --bg-main: #050507;
  --bg-panel: #0a0a11;
  --bg-card: #14141f;
  --border-soft: #26263b;
  --accent: #ff5c1c;
  --accent-soft: rgba(255, 92, 28, 0.16);
  --text-main: #f7f7f7;
  --text-muted: #a0a0b5;
  --text-soft: #d2d2e0;
  --shadow-strong: 0 22px 60px rgba(0, 0, 0, 0.9);
  --radius-lg: 22px;
  --radius-md: 16px;
  --radius-pill: 999px;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
  min-height: 100%;
}

body {
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI',
    sans-serif;
  color: var(--text-main);
  /* UM ÚNICO BACKGROUND PRA TUDO */
  background: radial-gradient(circle at top left, #171727 0, transparent 55%),
    radial-gradient(circle at bottom right, #211321 0, transparent 55%),
    var(--bg-main);
}

#app {
  min-height: 100vh;
}
</style>
