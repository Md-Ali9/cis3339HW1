
<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app">
    <header>
      <h1>Student Management System</h1>

      <nav>
        <RouterLink to="/">Students</RouterLink>
        <RouterLink to="/courses">Courses</RouterLink>
        <RouterLink to="/enrollments">Enrollments</RouterLink>
      </nav>
    </header>

    <main>
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
}

header {
  background: #163b63;
  color: white;
  padding: 24px;
  text-align: center;
}

h1 {
  margin: 0 0 20px;
}

nav {
  display: flex;
  justify-content: center;
  gap: 24px;
  flex-wrap: wrap;
}

nav a {
  color: white;
  text-decoration: none;
  font-weight: bold;
}

nav a.router-link-exact-active {
  color: #72dfb0;
}

main {
  max-width: 1100px;
  margin: 30px auto;
  padding: 20px;
}
</style>
