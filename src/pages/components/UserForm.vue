<template>
  <v-form v-model="valid" @submit.prevent="onSubmit">
    <v-row dense>
      <v-col cols="12" sm="6">
        <v-text-field v-model="form.firstName" :rules="[req]" label="Ime" />
      </v-col>
      <v-col cols="12" sm="6">
        <v-text-field v-model="form.lastName" :rules="[req]" label="Prezime" />
      </v-col>
      <v-col cols="12" sm="6">
        <v-text-field v-model="form.email" :rules="[req, emailRule]" label="Email" />
      </v-col>
      <v-col cols="12" sm="6">
        <v-select
          v-model="form.gender"
          :items="genderItems"
          item-title="title"
          item-value="value"
          label="Spol"
          clearable
        />
      </v-col>
      <v-col cols="12" sm="6">
        <v-text-field v-model="form.country" label="Država" />
      </v-col>
      <v-col cols="12" sm="6">
        <v-text-field v-model="form.dob" type="date" label="Datum rođenja" />
      </v-col>
    </v-row>

    <div class="d-flex justify-end gap-2 mt-4">
      <v-btn variant="text" @click="$emit('cancel')">Odustani</v-btn>
      <v-btn color="primary" type="submit">Spremi</v-btn>
    </div>
  </v-form>
</template>

<script setup>
import { reactive, watch, ref } from 'vue'

const props = defineProps({
  initial: { type: Object, default: null } // ako uređujemo, dobijemo početne vrijednosti
})
const emit = defineEmits(['submit', 'cancel'])

const genderItems = [
  { title: 'Muški', value: 'male' },
  { title: 'Ženski', value: 'female' },
]

const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  gender: '',
  country: '',
  dob: '' // yyyy-mm-dd
})

watch(() => props.initial, (val) => {
  if (val) {
    form.firstName = val.firstName ?? val.name?.first ?? ''
    form.lastName  = val.lastName  ?? val.name?.last  ?? ''
    form.email     = val.email     ?? ''
    form.gender    = val.gender    ?? ''
    form.country   = val.country   ?? val.location?.country ?? ''
    form.dob       = (val.dob && (val.dob.date || val.dob)) ? (val.dob.date ?? val.dob).slice(0,10) : ''
  } else {
    form.firstName = ''
    form.lastName = ''
    form.email = ''
    form.gender = ''
    form.country = ''
    form.dob = ''
  }
}, { immediate: true })

const valid = ref(false)
const req = v => !!v || 'Obavezno'
const emailRule = v => /.+@.+\..+/.test(v) || 'Nevažeći email'

function onSubmit() {
  if (!valid.value) return
  emit('submit', { ...form })
}
</script>
