import type { HttpContext } from '@adonisjs/core/http'
import { Notification } from '#models/notification'

export default class NotificationsController {
  // Récupérer toutes les notifications de l'utilisateur
  async index({ auth, request }: HttpContext) {
    const user = auth.user!
    const page = request.input('page', 1)
    const limit = request.input('limit', 20)
    const unreadOnly = request.input('unread_only', false)

    const query = Notification.query()
      .where('user_id', user.id)
      .preload('relatedTask', (taskQuery) => {
        taskQuery.preload('owner')
      })
      .orderBy('created_at', 'desc')

    if (unreadOnly) {
      query.where('is_read', false)
    }

    const notifications = await query.paginate(page, limit)
    return notifications
  }

  // Marquer une notification comme lue
  async markAsRead({ auth, params }: HttpContext) {
    const user = auth.user!
    const notification = await Notification.query()
      .where('id', params.id)
      .where('user_id', user.id)
      .firstOrFail()

    notification.isRead = true
    await notification.save()

    return { message: 'Notification marquée comme lue' }
  }

  // Marquer toutes les notifications comme lues
  async markAllAsRead({ auth }: HttpContext) {
    const user = auth.user!

    await Notification.query()
      .where('user_id', user.id)
      .where('is_read', false)
      .update({ is_read: true })

    return { message: 'Toutes les notifications ont été marquées comme lues' }
  }

  // Supprimer une notification
  async destroy({ auth, params }: HttpContext) {
    const user = auth.user!
    const notification = await Notification.query()
      .where('id', params.id)
      .where('user_id', user.id)
      .firstOrFail()

    await notification.delete()

    return { message: 'Notification supprimée' }
  }

  // Compter les notifications non lues
  async unreadCount({ auth }: HttpContext) {
    const user = auth.user!

    const count = await Notification.query()
      .where('user_id', user.id)
      .where('is_read', false)
      .count('* as total')

    return { unreadCount: count[0].$extras.total }
  }
}