
import { createRouter, createWebHistory } from 'vue-router'
import LoginPage from '../views/LoginPage.vue'
import SignUp from '../views/Signup.vue'
import HomeView from '../views/HomeView.vue'
import WelcomePage from '../views/WelcomePage.vue'
import PropertiesPage from '../views/PropertiesPage.vue'
import AboutView from '../views/AboutView.vue'
import LandlordDashboard from '@/views/LandlordDashboard.vue'
import TokenService from '../services/tokenService.js'
import RegisterPage from '@/views/RegisterPage.vue'
import OwnerRegistration from '../views/OwnerRegistration.vue'
import PropertiesDetails from '@/views/PropertiesDetails.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },

    {
      path: '/login',
      name: 'LoginPage',
      component: LoginPage,
      meta: { guestOnly: true },
    },

    {
      path: '/sign-up',
      name: 'SignUp',
      component: SignUp,
      meta: { guestOnly: true },
    },

    {
      path: '/register',
      name: 'Register',
      component: RegisterPage,
      meta: { guestOnly: true },
    },

    {
      path: '/about',
      name: 'About',
      component: AboutView,
    },

    {
      path: '/properties',
      name: 'Properties',
      component: PropertiesPage,
    },

    {
      path: '/landlord',
      name: 'LandlordDashboard',
      component: LandlordDashboard,
      meta: { requiresAuth: true, ownerOnly: true },
    },

    {
      path: '/owner-registration',
      name: 'ownerRegistration',
      component: OwnerRegistration,
    },

    {
      path: '/properties/:id',
      name: 'PropertyDetails',
      component: PropertiesDetails,
    },

    {
      path: '/welcome',
      name: 'Welcome',
      component: WelcomePage,
      meta: { requiresAuth: true },
    },
  ],
})

// Navigation guard
router.beforeEach((to) => {
  const loggedIn = TokenService.isAuthenticated()

  // Prevent guests from accessing protected pages
  if (to.meta.requiresAuth && !loggedIn) {
    return {
      name: 'LoginPage',
      query: { redirect: to.fullPath },
    }
  }

  if (to.meta.ownerOnly && !TokenService.hasRole('owner')) {
    return '/properties'
  }

  // Prevent logged-in users from returning to login/register
  if (to.meta.guestOnly && loggedIn) {
    return TokenService.hasRole('owner') ? '/landlord' : '/properties'
  }

  return true
})

export default router
