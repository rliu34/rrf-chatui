<script setup>
import { ref } from 'vue';
import Chat from './components/Chat.vue';
import conditions from './assets/conditions.js'

// Use the first chat condition as default
const defaultCondition = Object.keys(conditions)
  .find(key => key.startsWith('chat_'));

const componentProps = ref(conditions[defaultCondition]);
</script>

<template>
  <div class="min-h-screen p-4">
    <main class="wrapper">
      <Chat :group="componentProps" />
    </main>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400&display=swap');

body {
  font-family: 'Space Grotesk', sans-serif !important;
}
</style>
