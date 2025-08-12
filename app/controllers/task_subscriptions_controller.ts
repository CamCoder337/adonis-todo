import type { HttpContext } from '@adonisjs/core/http'
import Task from '#models/task'
import TaskSubscription from '#models/task_subscription'
import { Notification, NotificationType } from '#models/notification'

export default class TaskSubscriptionsController {
  // S'abonner à une tâche
  async subscribe({ auth, params }: HttpContext) {
    const user = auth.user!
    const taskId = params.id

    const task = await Task.findOrFail(taskId)

    // Vérifier que la tâche est publique
    if (!task.isPublic) {
      return { error: "Vous ne pouvez vous abonner qu'aux tâches publiques", status: 403 }
    }

    // Vérifier que l'utilisateur n'est pas le propriétaire
    if (task.userId === user.id) {
      return { error: 'Vous ne pouvez pas vous abonner à vos propres tâches', status: 400 }
    }

    // Vérifier si déjà abonné
    const existing = await TaskSubscription.query()
      .where('user_id', user.id)
      .where('task_id', taskId)
      .first()

    if (existing) {
      return { error: 'Vous êtes déjà abonné à cette tâche', status: 400 }
    }

    // Créer l'abonnement
    const subscription = await TaskSubscription.create({
      userId: user.id,
      taskId: taskId,
    })

    // Notifier le propriétaire de la tâche
    await Notification.create({
      userId: task.userId,
      message: `${user.fullName || user.email} s'est abonné à votre tâche "${task.title}"`,
      type: NotificationType.NEW_SUBSCRIBER,
      relatedTaskId: taskId,
    })

    return { message: 'Abonnement créé avec succès', subscription }
  }

  // Se désabonner d'une tâche
  async unsubscribe({ auth, params }: HttpContext) {
    const user = auth.user!
    const taskId = params.id

    const subscription = await TaskSubscription.query()
      .where('user_id', user.id)
      .where('task_id', taskId)
      .first()

    if (!subscription) {
      return { error: "Vous n'êtes pas abonné à cette tâche", status: 404 }
    }

    await subscription.delete()

    return { message: 'Désabonnement réussi' }
  }

  // Récupérer mes abonnements
  async mySubscriptions({ auth, request }: HttpContext) {
    const user = auth.user!
    const page = request.input('page', 1)
    const limit = request.input('limit', 10)

    const subscriptions = await TaskSubscription.query()
      .where('user_id', user.id)
      .preload('task', (query) => {
        query.preload('owner')
      })
      .orderBy('created_at', 'desc')
      .paginate(page, limit)

    return subscriptions
  }

  // Récupérer les abonnés d'une tâche (pour le propriétaire)
  async taskSubscribers({ auth, params }: HttpContext) {
    const user = auth.user!
    const task = await Task.findOrFail(params.id)

    if (task.userId !== user.id) {
      return { error: 'Accès non autorisé', status: 403 }
    }

    const subscribers = await TaskSubscription.query()
      .where('task_id', task.id)
      .preload('user')
      .orderBy('created_at', 'desc')

    return subscribers
  }
}
