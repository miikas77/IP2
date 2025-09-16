<template>
  <div>
    <h2 class="mb-4">Korisnici:</h2>
    
    <v-row class="mb-2" align="center">
      <v-col cols="12" md="6">
        <v-text-field
          v-model="search"
          label="Pretraga po imenu"
          prepend-inner-icon="mdi-magnify"
          clearable
        />
      </v-col>
      <v-col cols="12" md="3">
        <v-select
          v-model="gender"
          :items="genderItems"
          item-title="title"
          item-value="value"
          label="Spol"
          clearable
        />
      </v-col>
      <v-col cols="12" md="3" class="d-flex justify-end">
        <v-btn color="primary" prepend-icon="mdi-plus" @click="openCreate">
          Dodaj korisnika
        </v-btn>
      </v-col>
    </v-row>

    <v-alert v-if="error" type="error" class="mb-4" :text="error" />

    <div v-if="loading" class="d-flex justify-center my-8">
      <v-progress-circular indeterminate size="48" />
    </div>

    <div v-else>
      <div class="text-medium-emphasis mb-2">
        Pronađeno: <strong>{{ filtered.length }}</strong>
      </div>

      <v-row dense>
        <v-col
          v-for="u in paginated"
          :key="getKey(u)"
          cols="12" sm="6" md="4" lg="3"
        >
          <UserCard :user="u" @edit="startEdit" @delete="confirmDelete" />
        </v-col>
      </v-row>

      <div class="d-flex justify-center mt-6">
        <v-pagination v-model="page" :length="pageCount" total-visible="7" />
      </div>
    </div>

    <!-- DIALOG: CREATE/EDIT -->
    <v-dialog v-model="showForm" max-width="640">
      <v-card>
        <v-card-title class="text-h6">
          {{ editingId ? 'Uredi korisnika' : 'Dodaj korisnika' }}
        </v-card-title>
        <v-card-text>
          <UserForm :initial="formInitial" @submit="handleSubmit" @cancel="closeForm" />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- DIALOG: Potvrda brisanja -->
    <v-dialog v-model="showConfirmDelete" max-width="460">
      <v-card>
        <v-card-title class="text-h6">Obriši korisnika?</v-card-title>
        <v-card-text>Ova radnja se ne može poništiti.</v-card-text>
        <v-card-actions class="justify-end">
          <v-btn variant="text" @click="showConfirmDelete=false">Odustani</v-btn>
          <v-btn color="error" @click="doDelete">Obriši</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- SNACKBAR -->
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="2500">
      {{ snackbar.text }}
    </v-snackbar>
  </div>
</template>

<script setup>
import axios from 'axios'
import { ref, computed, onMounted, watch } from 'vue'
import UserCard from './components/UserCard.vue'
import UserForm from './components/UserForm.vue'
import { getLocalUsers, createLocalUser, updateLocalUser, deleteLocalUser } from '../composables/useLocalUsers'

// Remote (API) i lokalni podaci
const users = ref([])       // iz API-ja
const localUsers = ref([])  // iz localStorage
const loading = ref(false)
const error = ref('')

// Pretraga/Filtri
const search = ref('')
const gender = ref('')
const genderItems = [
  { title: 'Muški', value: 'male' },
  { title: 'Ženski', value: 'female' },
]

// Paginacija
const page = ref(1)
const perPage = 12

// Dialog Form (create/edit)
const showForm = ref(false)
const editingId = ref(null)   // _localId ako uređujemo lokalnog
const formInitial = ref(null) // početne vrijednosti za formu

// Dialog Delete
const showConfirmDelete = ref(false)
const deleteId = ref(null)

// Snackbar
const snackbar = ref({ show: false, text: '', color: 'success' })
function notify(text, color='success') {
  snackbar.value = { show: true, text, color }
}

function refreshLocal() {
  localUsers.value = getLocalUsers()
}

onMounted(async () => {
  refreshLocal()
  loading.value = true
  try {
    const { data } = await axios.get('https://randomuser.me/api', { params: { results: 48 } })
    users.value = data.results
  } catch (e) {
    error.value = 'Ne mogu dohvatiti korisnike. Pokušaj osvježiti stranicu.'
    console.error(e)
  } finally {
    loading.value = false
  }
})

const allUsers = computed(() => [...localUsers.value, ...users.value])

// Helperi za polja (da radi i za API i za lokalne)
function getName(u) {
  if (u.name?.first || u.name?.last) return `${u.name.first} ${u.name.last}`
  return `${u.firstName ?? ''} ${u.lastName ?? ''}`.trim()
}
function getEmail(u) {
  return u.email ?? ''
}
function getGender(u) {
  return u.gender ?? ''
}
function getCountry(u) {
  return u.location?.country ?? u.country ?? ''
}
function getKey(u) {
  return u.login?.uuid ?? u._localId
}
function isLocal(u) {
  return u._source === 'local'
}

// Filtriranje (pretraga + spol)
const filtered = computed(() => {
  const s = search.value.trim().toLowerCase()
  return allUsers.value.filter(u => {
    const name = getName(u).toLowerCase()
    const email = getEmail(u).toLowerCase()
    const matchesSearch = !s || name.includes(s) || email.includes(s)
    const matchesGender = !gender.value || getGender(u) === gender.value
    return matchesSearch && matchesGender
  })
})

// reset paginacije na promjenu filtera/liste
watch([search, gender, users, localUsers], () => { page.value = 1 })

const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const paginated = computed(() => {
  const start = (page.value - 1) * perPage
  return filtered.value.slice(start, start + perPage)
})

// CREATE
function openCreate() {
  editingId.value = null
  formInitial.value = null
  showForm.value = true
}
// EDIT
function startEdit(u) {
  if (!isLocal(u)) return
  editingId.value = u._localId
  formInitial.value = { ...u } // proslijedimo postojeće vrijednosti u formu
  showForm.value = true
}
// DELETE
function confirmDelete(u) {
  if (!isLocal(u)) return
  deleteId.value = u._localId
  showConfirmDelete.value = true
}
function doDelete() {
  deleteLocalUser(deleteId.value)
  refreshLocal()
  showConfirmDelete.value = false
  notify('Korisnik obrisan', 'success')
}

// SUBMIT iz forme (create ili update)
function handleSubmit(payload) {
  if (editingId.value) {
    updateLocalUser(editingId.value, payload)
    notify('Korisnik ažuriran', 'success')
  } else {
    createLocalUser(payload)
    notify('Korisnik dodan', 'success')
  }
  refreshLocal()
  closeForm()
}
function closeForm() {
  showForm.value = false
  formInitial.value = null
  editingId.value = null
}
</script>
