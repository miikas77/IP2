<template>
  <v-card>
    <v-img :src="imageSrc" height="180" cover />
    <v-card-title class="d-flex align-center justify-space-between">
      <span>{{ fullName }}</span>
      <v-chip
        v-if="user._source === 'local'"
        size="x-small"
        color="primary"
        variant="flat"
        class="ml-2"
      >
        Local
      </v-chip>
    </v-card-title>
    <v-card-subtitle>{{ email }}</v-card-subtitle>
    <v-card-text>
      <div>{{ country }}</div>
    </v-card-text>

    <!-- Akcije se prikazuju samo za lokalne zapise (za CRUD kasnije) -->
    <v-card-actions v-if="user._source === 'local'">
      <v-btn size="small" variant="text" @click="$emit('edit', user)">Uredi</v-btn>
      <v-btn size="small" variant="text" color="error" @click="$emit('delete', user)">Obriši</v-btn>
    </v-card-actions>
  </v-card>
</template>

<script setup>
const props = defineProps({
  user: { type: Object, required: true }
})

// Ime i prezime — radi i za API korisnike i za lokalne
const fullName =
  (props.user.name?.first && props.user.name?.last)
    ? `${props.user.name.first} ${props.user.name.last}`
    : `${props.user.firstName ?? ''} ${props.user.lastName ?? ''}`.trim()

const email = props.user.email ?? ''
const country = props.user.location?.country ?? props.user.country ?? ''

// Slika: API ima picture.large; lokalni mogu imati user.avatar (ako dodaš kasnije)
// Fallback stavljamo na placeholder kako ne bi bila “slomljena” slika
const imageSrc = props.user.picture?.large || props.user.avatar || 'https://via.placeholder.com/400x300?text=User'
</script>
