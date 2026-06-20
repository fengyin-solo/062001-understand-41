import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import './style.css'

import Dashboard from './views/Dashboard.vue'
import Students from './views/Students.vue'
import Calendar from './views/Calendar.vue'
import Archive from './views/Archive.vue'

const routes = [
  { path: '/', component: Dashboard },
  { path: '/students', component: Students },
  { path: '/calendar', component: Calendar },
  { path: '/archive', component: Archive }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

const pinia = createPinia()
const app = createApp(App)

app.use(pinia)
app.use(router)
app.mount('#app')
