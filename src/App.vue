<template>
  <v-app>
    <v-app-bar app color="primary" dark>
      <v-app-bar-title>Informatički projekt 2</v-app-bar-title>
      <v-spacer />
      <v-btn to="/" variant="text">Početna</v-btn>
      <v-btn to="/users" variant="text">Korisnici</v-btn>
    </v-app-bar>

    <v-main>
      <v-container class="py-6">
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
// prazno
</script>
