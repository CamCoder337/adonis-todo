/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

router.get('/', async () => {
  return {
    message: 'ATodo API - Application de gestion de tâches',
    version: '1.0.0',
  }
})

// Routes d'authentification
router
  .group(() => {
    router.post('/register', '#controllers/auth_controller.register')
    router.post('/login', '#controllers/auth_controller.login')

    // Routes protégées par authentification
    router
      .group(() => {
        router.get('/me', '#controllers/auth_controller.me')
        router.post('/logout', '#controllers/auth_controller.logout')
      })
      .middleware(middleware.auth())
  })
  .prefix('/auth')

// Routes des tâches
router
  .group(() => {
    // Tâches publiques (accessible sans auth)
    router.get('/public', '#controllers/tasks_controller.public')

    // Routes protégées
    router
      .group(() => {
        router.get('/', '#controllers/tasks_controller.index')
        router.post('/', '#controllers/tasks_controller.store')
        router.get('/mine', '#controllers/tasks_controller.mine')
        router.get('/:id', '#controllers/tasks_controller.show')
        router.put('/:id', '#controllers/tasks_controller.update')
        router.delete('/:id', '#controllers/tasks_controller.destroy')
      })
      .middleware(middleware.auth())
  })
  .prefix('/tasks')

// Routes des abonnements
router
  .group(() => {
    router.post('/tasks/:id/subscribe', '#controllers/task_subscriptions_controller.subscribe')
    router.delete(
      '/tasks/:id/unsubscribe',
      '#controllers/task_subscriptions_controller.unsubscribe'
    )
    router.get('/subscriptions', '#controllers/task_subscriptions_controller.mySubscriptions')
    router.get(
      '/tasks/:id/subscribers',
      '#controllers/task_subscriptions_controller.taskSubscribers'
    )
  })
  .middleware(middleware.auth())

// Routes des notifications
router
  .group(() => {
    router.get('/', '#controllers/notifications_controller.index')
    router.get('/unread-count', '#controllers/notifications_controller.unreadCount')
    router.patch('/:id/read', '#controllers/notifications_controller.markAsRead')
    router.patch('/read-all', '#controllers/notifications_controller.markAllAsRead')
    router.delete('/:id', '#controllers/notifications_controller.destroy')
  })
  .prefix('/notifications')
  .middleware(middleware.auth())
